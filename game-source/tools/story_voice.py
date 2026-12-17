"""Create the optional web teaching bank locally. Models are never shipped."""
import argparse
from contextlib import redirect_stderr, redirect_stdout
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import subprocess
import time

import numpy as np
import soundfile as sf

from qinqin import ROOT, prepare_model, normalize

BASE=ROOT/'.cache'/'story'
TEXT=json.loads(subprocess.check_output(['node','web/dialogue.cjs'],cwd=ROOT))
UNIQUE={}
for key,line in TEXT.items():
    UNIQUE.setdefault(line,key)


def path_of(key,take=0):
    name=UNIQUE[TEXT[key]].replace('/','_')
    tag=sha256(TEXT[key].encode()).hexdigest()[:10]
    return BASE/'wav'/f'{name}-{tag}-{take}.wav'


def save(key,take,wave,rate):
    wave=normalize(wave,rate)
    if len(wave)<rate*.24:raise ValueError('Very short recording: '+key)
    path=path_of(key,take)
    temp=path.with_suffix('.tmp')
    sf.write(temp,wave,rate,format='WAV',subtype='PCM_16')
    os.replace(temp,path)


def english(args,keys):
    import onnxruntime as rt
    from kokoro_onnx import Kokoro
    options=rt.SessionOptions()
    options.intra_op_num_threads=4
    options.inter_op_num_threads=1
    session=rt.InferenceSession(str(args.model),sess_options=options,providers=['CPUExecutionProvider'])
    engine=Kokoro.from_session(session,str(args.voices))
    start=time.monotonic()
    for i,key in enumerate(keys):
        line=TEXT[key]
        wave,rate=engine.create(line+'.',voice=args.voice,speed=args.speed,lang='en-us',trim=False)
        save(key,args.take,wave,rate)
        if i<4 or i%40==39:print(key,line,round(len(wave)/rate,2),f'{i+1}/{len(keys)} in {time.monotonic()-start:.1f}s',flush=True)


def chinese(args,keys):
    # Bind each worksite word to its contextual pronunciation (钻孔 and 钻石).
    hints=json.loads(subprocess.check_output(['node','web/dialogue.cjs','--site-words'],cwd=ROOT))
    with (BASE/f'generate-{args.take}.log').open('w',encoding='utf8') as log:
        with redirect_stdout(log),redirect_stderr(log):
            render=prepare_model(args,TEXT,hints)
        for i in range(0,len(keys),args.batch):
            group=keys[i:i+args.batch]
            with redirect_stdout(log),redirect_stderr(log):
                rate,waves=render(group,314159+args.take*101+i*79)
            for key,wave in zip(group,waves):
                save(key,args.take,wave,rate)
            print(f'{i+len(group)}/{len(keys)} lines recorded',flush=True)


def pack(selection):
    from pack_voice import strip_padding
    from scipy.signal import resample_poly
    chosen=json.loads(selection.read_text('utf8')) if selection else {}
    chunks=[]
    duration=0
    for key in UNIQUE.values():
        source=path_of(key,chosen.get(key,0))
        data,sr=sf.read(source,dtype='float32')
        assert sr in (24000,32000) and .24<len(data)/sr<12,source
        duration+=len(data)/sr
        if sr==32000:data=resample_poly(data,3,4)
        stream=BytesIO()
        sf.write(stream,data,24000,format='OGG',subtype='OPUS',compression_level=.956)
        b=strip_padding(stream.getvalue())
        check,_=sf.read(BytesIO(b),dtype='float32')
        assert abs(len(data)-len(check))<4 and np.max(np.abs(check))>.02,key
        chunks.append(b)
    raw=json.dumps(TEXT,ensure_ascii=False,separators=(',',':')).encode()
    info=dict(sha256=sha256(raw).hexdigest(),lengths=list(map(len,chunks)))
    dest=ROOT/'web'/'dialogue.bank'
    tmp=dest.with_suffix('.tmp')
    with tmp.open('wb') as out:
        out.write(json.dumps(info,separators=(',',':')).encode()+b'\n')
        out.writelines(chunks)
    os.replace(tmp,dest)
    print(dest.name,dest.stat().st_size,'bytes',len(chunks),'clips',round(duration,1),'sec')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode',choices=['english','chinese','pack'])
    parser.add_argument('--selection',type=Path)
    parser.add_argument('--take',type=int,default=0)
    parser.add_argument('--only',nargs='+')
    parser.add_argument('--list',type=Path)
    parser.add_argument('--model',type=Path,default=BASE/'kokoro-v1.0.onnx')
    parser.add_argument('--voices',type=Path,default=BASE/'voices-v1.0.bin')
    parser.add_argument('--voice',default='af_heart')
    parser.add_argument('--speed',type=float,default=.94)
    parser.add_argument('--helper',type=Path,default=Path.home()/'.codex/skills/gpt-sovits-inference/scripts/infer_local.py')
    parser.add_argument('--repo',type=Path)
    parser.add_argument('--ref',type=Path)
    parser.add_argument('--prompt')
    parser.add_argument('--batch',type=int,default=18)
    parser.add_argument('--temperature',type=float,default=.9)
    parser.add_argument('--top-k',type=int,default=14)
    args=parser.parse_args()
    args.lead=False
    (BASE/'wav').mkdir(parents=True,exist_ok=True)
    if args.mode=='pack':
        pack(args.selection)
    else:
        requested=args.list.read_text('utf8').split() if args.list else (args.only or UNIQUE.values())
        keys=list(dict.fromkeys(UNIQUE[TEXT[k]] for k in requested if k.startswith('e')==(args.mode=='english') and not path_of(k,args.take).exists()))
        print(len(keys),'to generate',flush=True)
        if keys:(english if args.mode=='english' else chinese)(args,keys)
