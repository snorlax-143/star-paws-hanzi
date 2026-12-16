"""Rebuild the standalone stroke data subset from the pinned npm archive, without installing Node modules."""
import base64
import hashlib
import json
from pathlib import Path
import tarfile
from urllib.request import urlopen

ROOT=Path(__file__).resolve().parents[2]
archive=ROOT/'.cache/write/data.tgz'
archive.parent.mkdir(parents=True,exist_ok=True)
url='https://registry.npmjs.org/hanzi-writer-data/-/hanzi-writer-data-2.0.1.tgz'
expected='nbQwM+MaryGoq7pBMIZLCd3lFq03nXuJuwku1+6UbjL58uU+9OULVcMkoNvNuJSoIV7f1bbPRfD4D/LQa5S7qg=='
if not archive.exists():
    with urlopen(url,timeout=90) as req:
        archive.write_bytes(req.read())
assert base64.b64encode(hashlib.sha512(archive.read_bytes()).digest()).decode()==expected
data=ROOT/'game/data'
cards=json.loads((data/'cards.json').read_text('utf8'))
wanted={f"package/{d['hanzi']}.json":d for d in cards}
glyphs={}
with tarfile.open(archive,'r|gz') as files:
    for f in files:
        if f.name=='package/ARPHICPL.TXT':
            (ROOT/'game/licenses/ARPHICPL.TXT').write_bytes(files.extractfile(f).read())
        if f.name not in wanted:continue
        item=wanted[f.name]
        obj=json.loads(files.extractfile(f).read())
        assert len(obj['medians'])==len(obj['strokes'])==item['strokes']
        assert all(len(path)>=2 for path in obj['medians'])
        glyphs[item['hanzi']]=obj
assert len(glyphs)==len(cards)==1100
out={'notice':'Copyright (C) 1999 Arphic Technology Co., Ltd. Arphic Public License, see ARPHICPL.TXT. Star Paws, 2026-12-16: combined 1,100 unaltered stroke and median records from hanzi-writer-data 2.0.1 in one JSON subset. No warranty. This data may be copied, modified and redistributed under that license.', 'source':url, 'characters':glyphs}
(data/'handwriting.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
print('Checked',len(glyphs),'characters and',sum(d['strokes'] for d in cards),'strokes')
