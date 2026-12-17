"""Generate reusable qinqin recordings locally. No model or reference leaves the machine."""
from __future__ import annotations

import argparse
import contextlib
import hashlib
import json
import os
from pathlib import Path
import runpy
import sys
import time
import unicodedata

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / '.cache' / 'qinqin'
DATA = ROOT / 'game' / 'data'
SCRIPT = ROOT / 'game-source' / 'narration.json'
CARDS = json.loads((DATA / 'cards.json').read_text('utf8'))
LINES = json.loads(SCRIPT.read_text('utf8'))
SPECIAL = '车狗猫山水火星小大飞一二三手人耳目行乐长都爪绿数为和的'
LEAD = ['start','mine','pairs','fly','fight','race','jump','factory','win','go','q0_0','v0']


def tone(spelling):
    decomposed = unicodedata.normalize('NFD', spelling).replace('u\u0308','v')
    marks = '\u0304\u0301\u030c\u0300'
    pitch = next((marks.index(c)+1 for c in decomposed if c in marks), 5)
    return ''.join(c for c in decomposed if c.isalpha()) + str(pitch)


def reading(d,line=None):
    # The isolated character keeps the textbook tone. Inside the example
    # word, use natural tone sandhi (e.g. 一颗星 and 小狗).
    sequence = [tone(p) for p in d['word_pinyin'].split()]
    assert len(sequence)==len(d['word'])
    for i,h in enumerate(d['word'][:-1]):
        after = sequence[i+1][-1]
        if h=='一' and (i==0 or d['word'][i-1]!='第') and after!='5':
            sequence[i]='yi2' if after=='4' else 'yi4'
        elif h=='不' and after=='4':
            sequence[i]='bu2'
        elif sequence[i].endswith('3') and after=='3':
            sequence[i]=sequence[i][:-1]+'2'
    pitch=tone(d['pinyin'])
    if line is None:line=LINES[str(d['rank'])]
    if line=='么在怎么里读轻声。':
        return [pitch,'zai4']+sequence+['li3','du2','qing1','sheng1']
    before=['gen1','wo3','du2'] if line.startswith('跟我读，') else []
    after=['de5',pitch] if line.endswith(d['word']+'的'+d['hanzi']+'。') else []
    if line==d['word']+'的'+d['hanzi']+'。':return sequence+after
    return before+[pitch]+sequence+after


def unique():
    items={}
    for k,txt in LINES.items():
        items.setdefault(txt,k)
    return items


def clip_path(k,version=0):
    key = unique_keys[LINES[k]]
    suffix = '-' + str(version) if version else ''
    text = LINES[key] + (' '.join(reading(CARDS[int(key)-1])) if key.isdigit() else '')
    tag = hashlib.sha1(text.encode()).hexdigest()[:10]
    return CACHE / 'wav' / f'{key}-{tag}{suffix}.wav'


unique_keys = unique()


def prepare_model(args,lines=LINES,card_hints=None):
    helper = runpy.run_path(str(args.helper.resolve()))
    repo = (args.repo or helper['DEFAULT_REPO']).resolve()
    profile = helper['profile_defaults'](repo, 'qinqin')
    ref = (args.ref or Path(profile['ref'])).resolve()
    for item in [ref, Path(profile['gpt']), Path(profile['sovits'])]:
        if not item.is_file():
            raise FileNotFoundError(item)
    os.chdir(repo)
    sys.path[:0]=[str(repo),str(repo/'GPT_SoVITS')]
    from GPT_SoVITS.TTS_infer_pack.TTS import TTS,TTS_Config
    from text import cleaned_text_to_sequence
    from text.chinese2 import pinyin_to_symbol_map
    import torch
    device='cuda' if torch.cuda.is_available() else 'cpu'
    base=repo/'GPT_SoVITS'/'pretrained_models'
    tts=TTS(TTS_Config({'custom':{
        'device':device,'version':'v2ProPlus','is_half':device=='cuda',
        't2s_weights_path':profile['gpt'],'vits_weights_path':profile['sovits'],
        'bert_base_path':str(base/'chinese-roberta-wwm-ext-large'),
        'cnhuhbert_base_path':str(base/'chinese-hubert-base'),
    }}))
    pre=tts.text_preprocessor

    def feature(k,version):
        text=lines[k].replace('“','').replace('”','')
        if k.isdigit() or (card_hints and k in card_hints):
            # Supply the textbook phonemes to the model without substituting
            # homophones in its BERT text or relying on isolated polyphones.
            d=CARDS[int(k)-1] if k.isdigit() else card_hints[k]
            # An optional spoken lead-in stabilizes very short utterances.
            # Trim it and recheck the result before selecting that take.
            norm=('跟我读.' if args.lead else '.')+text.replace('，',',').replace('。','.')
            syllables=iter((['gen1','wo3','du2'] if args.lead else [])+reading(d,text))
            ph=[]
            lengths=[]
            for c in norm:
                if c in '.,':
                    ph.append(c)
                    lengths.append(1)
                else:
                    p=next(syllables)
                    initial,final=pinyin_to_symbol_map[p[:-1]].split()
                    ph.extend([initial,final+p[-1]])
                    lengths.append(2)
            assert next(syllables,None) is None
            phones=cleaned_text_to_sequence(ph,version)
            bert=pre.get_bert_inf(phones,lengths,norm,'zh')
        else:
            if args.lead:text='跟我读。'+text
            phones,bert,norm=pre.segment_and_extract_feature_for_text(text,'zh',version)
        return {'phones':phones,'bert_features':bert,'norm_text':norm}

    # Keep every cue separate, even short single words that the standard
    # paragraph segmenter would merge. Use the model's batch inference.
    pre.preprocess=lambda text,lang,method,version: [feature(k,version) for k in text.split()]
    def individual(audio,sr,indices,speed,split,*args):
        assert not split
        return sr,[x.detach().float().cpu().numpy() for batch in audio for x in batch]
    tts.audio_postprocess=individual
    def render(keys,seed):
        inputs=dict(text=' '.join(keys),text_lang='zh',prompt_text=args.prompt or profile['prompt'],
                    prompt_lang='zh',ref_audio_path=str(ref),seed=seed,top_k=args.top_k,top_p=1.0,
                    temperature=args.temperature,text_split_method='cut1',batch_size=len(keys),
                    split_bucket=False,parallel_infer=True,repetition_penalty=1.35,
                    speed_factor=args.speed,fragment_interval=0)
        [(sr,wavs)]=list(tts.run(inputs))
        assert sr==32000 and len(wavs)==len(keys)
        return sr,wavs
    return render


def normalize(samples,sr):
    if not np.isfinite(samples).all() or max(abs(samples))<.004:
        raise ValueError('Empty or invalid waveform')
    chunk=sr//100
    rms=np.mean(samples[:len(samples)//chunk*chunk].reshape(-1,chunk)**2,axis=1)**.5
    front=np.flatnonzero(rms>max(.0015,.018*rms.max()))
    start=max(0,front[0]-7)*chunk
    end=(front[-1]+13)*chunk
    wave=samples[start:end].copy()
    # Preserve quiet onsets and consonants, even out the speech levels.
    active=rms[rms>rms.max()*.095]
    gain=min(.93/np.abs(wave).max(), .145/np.sqrt(np.mean(active**2)))
    wave*=gain
    fade=min(sr//120,len(wave)//2)
    wave[:fade]*=np.linspace(0,1,fade)
    wave[-fade:]*=np.linspace(1,0,fade)
    return wave


def cut_lead(data,sr):
    """Find the phrase break after 跟我读. Do not guess if there isn't one."""
    step=sr//100
    level=np.mean(data[:len(data)//step*step].reshape(-1,step)**2,axis=1)**.5
    quiet=level<max(.004,level.max()*.02)
    gaps=np.flatnonzero(np.diff(np.r_[False,quiet,False])).reshape(-1,2)
    candidates=[(abs(left-89)-min(right-left,38)*.4,left,right) for left,right in gaps
                if 68<=left<=144 and right-left>=9 and len(level)-right>=48]
    if not candidates:return None
    _,left,right=min(candidates)
    start=max((left+right)//2,right-9)*step
    out=data[start:].copy()
    out[:step]*=np.linspace(0,1,step)
    return out


def synthesize(args):
    (CACHE/'wav').mkdir(exist_ok=True,parents=True)
    ranks=[str(next(d['rank'] for d in CARDS if d['hanzi']==h)) for h in SPECIAL]
    initial=LEAD+ranks+['m'+k for k in ranks[:10]]+['s'+k for k in ranks[:10]]+['h'+k for k in ranks[:10]]
    ordered=sorted(unique_keys.values(),key=lambda k:(not k.isdigit(),len(LINES[k]),k))
    source=args.only or (initial if args.sample else initial+ordered)
    if args.list: source=args.list.read_text('utf8').split()
    keys=list(dict.fromkeys(unique_keys[LINES[k]] for k in source))
    if args.group=='guide':keys=[k for k in keys if not k.isdigit()]
    if args.group=='cards':keys=[k for k in keys if k.isdigit()]
    todo=[k for k in keys if not clip_path(k,args.take).exists()]
    print(f'{len(todo)} new of {len(keys)} unique cues',flush=True)
    if not todo:return
    log=(CACHE/f'infer-{args.group or "all"}-{args.take}.log').open('w',encoding='utf8')
    with contextlib.redirect_stdout(log),contextlib.redirect_stderr(log):
        render=prepare_model(args)
    start=time.monotonic()
    missing=[]
    for offset in range(0,len(todo),args.batch):
        group=todo[offset:offset+args.batch]
        seed=123457+args.take*500000+int(hashlib.md5(' '.join(group).encode()).hexdigest()[:6],16)
        with contextlib.redirect_stdout(log),contextlib.redirect_stderr(log):
            sr,wavs=render(group,seed)
        log.flush()
        seconds=0
        for k,raw in zip(group,wavs):
            try:
                data=normalize(raw,sr)
                if args.lead:
                    data=cut_lead(data,sr)
                    if data is None:
                        raise ValueError('Missing lead-in pause')
            except ValueError:
                print('Invalid waveform for',k,flush=True)
                missing.append(k)
                continue
            dest=clip_path(k,args.take)
            tmp=dest.with_suffix('.tmp')
            sf.write(tmp,data,sr,format='WAV',subtype='PCM_16')
            os.replace(tmp,dest)
            seconds+=len(data)/sr
        print(f'{offset+len(group)}/{len(todo)} {group[0]}..{group[-1]} {seconds:.1f}s audio, {time.monotonic()-start:.1f}s elapsed',flush=True)
    if missing:raise SystemExit('Retry invalid recordings: '+' '.join(missing))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--helper',type=Path,default=Path.home()/'.codex/skills/gpt-sovits-inference/scripts/infer_local.py')
    parser.add_argument('--repo',type=Path)
    parser.add_argument('--ref',type=Path)
    parser.add_argument('--prompt')
    parser.add_argument('--temperature',type=float,default=.88)
    parser.add_argument('--top-k',type=int,default=15)
    parser.add_argument('--list',type=Path)
    parser.add_argument('--sample',action='store_true')
    parser.add_argument('--lead',action='store_true',help='Use and remove a short lead-in. Reject missing pauses.')
    parser.add_argument('--batch',type=int,default=18)
    parser.add_argument('--take',type=int,default=0)
    parser.add_argument('--speed',type=float,default=.96)
    parser.add_argument('--only',nargs='+')
    parser.add_argument('--group',choices=('guide','cards'))
    synthesize(parser.parse_args())
