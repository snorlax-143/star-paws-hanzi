"""Check the local tables and all image files without a network connection."""
from pathlib import Path
import csv, hashlib, json, os
from collections import Counter
from PIL import Image
from render import page

root = Path(__file__).resolve().parents[1]
os.chdir(root)
report = []
def say(s):
    report.append(s)
    print(s)

def data(path):
    return json.loads(Path(path + '.json').read_text('utf8'))

def rows(path):
    with Path(path + '.csv').open(encoding='utf-8-sig',newline='') as f:
        return list(csv.reader(f))[1:]

def safe(base, name):
    path = (base / name).resolve()
    assert path.is_relative_to(base.resolve()) and path.is_file(), name
    return path

def validate_picture(p):
    with Image.open(p) as im:
        assert im.format == {'.png':'PNG','.jpg':'JPEG','.webp':'WEBP'}[p.suffix], p
        im.verify()
    with Image.open(p) as im:
        im.load()
        assert min(im.size) > 40, p
        if p.parent.name == 'vehicles':
            alpha=im.getchannel('A')
            lo,hi=alpha.getextrema()
            left,top,right,bottom=alpha.getbbox()
            assert im.size == (560,560) and lo==0 and hi>=250, p
            assert min(left, top, 560-right, 560-bottom)>0, p

m, ref = Path('materials'), Path('reference')
chars, words, vehicles = [data('materials/' + k) for k in ('characters','words','vehicles')]
assert len({d['hanzi'] for d in chars}) == len(chars) == 1100
assert len({d['word'] for d in words}) == len(words) == 1232
assert len({d['id'] for d in vehicles}) == len(vehicles) == 18
assert len(rows('tables/lessons')) == 110
base = rows('tables/common-3500')
assert len(base) == len({d[1] for d in base}) == 3500
assert sorted(int(d[4]) for d in base if d[4]) == list(range(1,1101))
assert {d['hanzi'] for d in chars[:300]} == {d[1] for d in base if d[3]=='是'}
assert all(d['basic']==(i<300) for i,d in enumerate(chars))
w = {d['id']:d for d in words}
assert len(w) == len(words)
for i,d in enumerate(chars):
    assert (d['rank'],d['level'],d['lesson']) == (i+1,i//100+1,i//10+1)
    assert d['word_ids'][0]==d['word_id']
    assert all(d['hanzi'] in w[j]['word'] for j in d['word_ids'])
    assert d['word'][d['target_index']]==d['hanzi']
    assert w[d['word_id']]['image']==d['image']
    assert d['word'] in d['sentence'], d
for d in words:
    assert len(d['word']) == len(d['syllables']) and d['image']==d['images'][0]
    if d['sentence']:
        assert d['word'] in d['sentence'], d
for k,table in (('characters',chars), ('words',words), ('vehicles',vehicles)):
    assert len(rows('tables/'+k)) == len(table)
pics = {name for d in words for name in d['images']}
assert len(pics)==1098 and pics == {p.relative_to(m).as_posix() for p in m.rglob('*.png')}
assert {d['image'] for d in vehicles} == {p for p in pics if p.startswith('vehicles/')}
assert pics == set(dict(rows('tables/sources')))
assert all('reference/' not in p for p in pics)
say(f'PASS | 3500 indexed characters | {len(chars)} illustrated | 110 lessons | 300 basic')
say(f'PASS | {len(words)} terms | {sum(bool(d["sentence"]) for d in words)} examples covering all {len(chars)} cards')
for name in sorted(pics):
    validate_picture(safe(m,name))
say(f'PASS | decoded {len(pics)} PNG files | 18 transparent vehicle images with clear margins | source table matched')
has_reference = (ref / 'g1.json').is_file() and (ref / 'walle.json').is_file()
if has_reference:
    photos = []
    for group,expected in [('g1',186),('walle',20)]:
        records=data('reference/'+group)
        assert len(records)==len({d['id'] for d in records})==len(rows('reference/'+group))==expected
        for d in records:
            assert all(d[k] for k in ['zh','en','form','profile','group'])
            for src in ([d,d['study']] if 'study' in d else [d]):
                assert all(src[k].startswith(('https://','http://')) for k in ['source','image_url'])
                photos.append(src['image'])
    assert len(set(photos))==len(photos)==215
    assert set(photos)=={p.relative_to(ref).as_posix()for p in ref.rglob('*') if p.suffix in {'.jpg','.webp','.png'}}
    for name in photos:
        validate_picture(safe(ref,name))
    say('PASS | 186 G1 entries | 20 WALL-E universe entries | '+str(dict(Counter(Path(p).suffix for p in photos)))+' | source links present')
for flag in ([False, True] if has_reference else [False]):
    actual=(ref if flag else Path('.'))/'index.html'
    assert actual.read_text('utf8') == page(reference=flag,links=flag)
    assert '"jump":' not in page(reference=flag,links=False)
say('PASS | local catalogs reflect the latest JSON files')
Path('checks').mkdir(exist_ok=True)
Path('checks/assets.txt').write_text('\n'.join(report)+'\n','utf8')
manifest=[]
for directory in ['materials','reference','tables','source','licenses']:
    for p in sorted(Path(directory).rglob('*')):
        if p.is_file() and p.suffix not in ('.import','.uid') and not p.name.startswith('.'):
            manifest.append(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.as_posix())
Path('checks/files.sha256').write_text('\n'.join(manifest)+'\n','utf8')
