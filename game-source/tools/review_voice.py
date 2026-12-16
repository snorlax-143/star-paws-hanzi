"""Offline ASR spotter. A transcript difference is a cue to review, not a verdict."""
import argparse
import json
import re
from pathlib import Path
from functools import lru_cache
from pypinyin import pinyin, Style
from qinqin import CACHE, LINES, CARDS, clip_path, unique_keys, reading
import soundfile as sf


@lru_cache(None)
def sounds(char):
    return set(pinyin(char, style=Style.NORMAL, heteronym=True)[0])


def clean(s):
    from cn2an import transform
    if re.search('[0-9]',s):
        s=transform(s,'an2cn')
    return re.sub('[^一-龥]','',s)


def distance(k,heard):
    text=clean(LINES[k])
    target=[{x[:-1]} for x in reading(CARDS[int(k)-1])] if k.isdigit() else [sounds(c) for c in text]
    actual=[sounds(c) for c in clean(heard)]
    row=list(range(len(actual)+1))
    for i,expected in enumerate(target):
        prev,row=row,[i+1]
        for j,got in enumerate(actual):
            row.append(min(row[j]+1,prev[j+1]+1,prev[j]+int(not expected.intersection(got))))
    return row[-1]


def audit(paths,device,modeldir):
    from funasr import AutoModel
    m=AutoModel(model=str(modeldir),disable_update=True,device=device,disable_pbar=True,ncpu=3)
    for i in range(0,len(paths),16):
        group=paths[i:i+16]
        rows=m.generate(input=[str(f) for f in group],batch_size=16)
        assert len(rows)==len(group)
        for path,row in zip(group,rows):
            assert row['key']==path.stem
            yield path,row['text']


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--model',type=Path,required=True)
    p.add_argument('--device',default='cuda')
    p.add_argument('--take',type=int,default=0)
    p.add_argument('--show',action='store_true')
    p.add_argument('--only',nargs='+')
    args=p.parse_args()
    keys=args.only or unique_keys.values()
    paths={clip_path(k,args.take):k for k in keys if clip_path(k,args.take).is_file()}
    store=CACHE/f'review-{args.take}.json'
    seen=json.loads(store.read_text('utf8')) if store.exists() else {}
    pending=[f for f in paths if f.name not in seen]
    if pending:
        print(f'Reviewing {len(pending)} clips',flush=True)
        for i,(f,text) in enumerate(audit(pending,args.device,args.model)):
            seen[f.name]=text
            if i%160==159:
                store.write_text(json.dumps(seen,ensure_ascii=False,indent=1),'utf8')
                print(i+1,flush=True)
        store.write_text(json.dumps(seen,ensure_ascii=False,indent=1),'utf8')
    flags=[]
    for f,k in paths.items():
        dur=sf.info(f).duration
        line=LINES[k]
        n=len(clean(line))
        heard=seen[f.name]
        delta=distance(k,heard)
        suspicious=dur<max(.36,.12*n) or dur>1.5+n*.59
        if delta or suspicious or args.show:
            print(k,round(dur,2),'*' if suspicious else '-',delta,line,'=>',heard)
        if delta or suspicious: flags.append(k)
    print(len(paths),'clips checked,',len(flags),'to review')
