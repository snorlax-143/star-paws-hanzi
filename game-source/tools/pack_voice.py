"""Encode reviewed local WAVs directly to Vorbis (Godot) and Opus (web).

Run with a recent soundfile (0.13+), scipy and numpy. The two releases use
the same PCM masters. No speech model is needed at build or play time.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
from struct import pack
import numpy as np
from scipy.signal import resample_poly
import soundfile as sf
from qinqin import CACHE, DATA, ROOT, LINES, unique_keys, clip_path


def strip_padding(stream):
    # libsndfile reserves space for later tag edits. In thousands of tiny
    # clips this adds up to 2.5 MB. Shorten the OpusTags page and replace
    # only its Ogg checksum. Audio packets and the pre-skip stay intact.
    start=stream.index(b'OggS',4)
    end=stream.index(b'OggS',start+4)
    tags=stream[start+27+stream[start+26]:end]
    assert tags.startswith(b'OpusTags')
    size=int.from_bytes(tags[8:12],'little')+16
    assert size<255 and not any(tags[size-4:])
    page=bytearray(stream[start:start+26]+bytes([1,size])+tags[:size])
    page[22:26]=bytes(4)
    crc=0
    for b in page:
        crc^=b<<24
        for _ in range(8):
            crc=((crc<<1)^(0x04C11DB7 if crc&0x80000000 else 0))&0xffffffff
    page[22:26]=pack('<I',crc)
    return stream[:start]+page+stream[end:]


def encode(path):
    # Save encoder outputs in the private workspace, keyed by the master.
    raw=path.read_bytes()
    cache=CACHE/'coded'/sha256(b'24000-v1'+raw).hexdigest()
    a,b=cache.with_suffix('.ogg'),cache.with_suffix('.opus')
    if a.is_file() and b.is_file():return a.read_bytes(),b.read_bytes()
    pcm,sr=sf.read(BytesIO(raw),dtype='float32')
    assert sr==32000 and pcm.ndim==1 and .3<len(pcm)/sr<15 and np.abs(pcm).max()>.02, path.name
    pcm=resample_poly(pcm,3,4)
    for target,format_,compression in [(a,'VORBIS',.86),(b,'OPUS',.956)]:
        buf=BytesIO()
        sf.write(buf,pcm,24000,format='OGG',subtype=format_,compression_level=compression)
        data=buf.getvalue() if target==a else strip_padding(buf.getvalue())
        check,_=sf.read(BytesIO(data),dtype='float32')
        assert abs(len(check)-len(pcm))<4 and np.max(np.abs(check))>.02,path.name
        target.write_bytes(data)
    return a.read_bytes(),b.read_bytes()


def main(selection):
    choices=json.loads(selection.read_text('utf8')) if selection else {}
    clips=[clip_path(k,choices.get(k,0)) for k in unique_keys.values()]
    missing=[f.name for f in clips if not f.exists()]
    if missing:raise ValueError(f'{len(missing)} missing recordings: {missing[:10]}')
    (CACHE/'coded').mkdir(parents=True,exist_ok=True)
    # Generic cues, character readings, sentences and story dialogue are
    # shared. The browser also has interactive definitions and writing tips.
    bank=DATA/'speech.bank'
    website=ROOT/'web'/'qinqin.bank'
    index=DATA/'speech.json'
    positions={}
    opus=[]
    def temp(path):return path.with_name(path.name+'.tmp')
    with ThreadPoolExecutor(max_workers=5) as workers, temp(bank).open('wb') as dst:
        for i,(k,(vorbis,voice)) in enumerate(zip(unique_keys.values(),workers.map(encode,clips))):
            if not (k[0] in 'hm' and k[1:].isdigit()):
                positions[LINES[k]]=[dst.tell(),len(vorbis)]
                dst.write(vorbis)
            opus.append(voice)
            if i%400==399:print(f'Encoded {i+1} of {len(clips)}',flush=True)
    meta={k:positions[t] for k,t in LINES.items() if t in positions}
    temp(index).write_text(json.dumps(meta,separators=(',',':')),'utf8')
    source=json.dumps(LINES,separators=(',',':'),ensure_ascii=False).encode()
    info={'sha256':sha256(source).hexdigest(),'lengths':[len(chunk) for chunk in opus]}
    with temp(website).open('wb') as f:
        f.write(json.dumps(info,separators=(',',':')).encode()+b'\n')
        f.writelines(opus)
    for file in [bank,index,website]:
        os.replace(temp(file),file)
        print(file.name,file.stat().st_size,'bytes')
    print(len(meta),'desktop cues,',len(LINES),'web cues,',len(opus),'unique')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--selection',type=Path,help='JSON map of cue id to chosen take number')
    args=parser.parse_args()
    main(args.selection)
