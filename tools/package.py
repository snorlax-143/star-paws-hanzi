"""Create two standalone offline libraries. Artwork in reference stays separate."""
import hashlib,json,os,re,zipfile
from pathlib import Path
from render import page

root=Path(__file__).resolve().parents[1]
os.chdir(root)
summaries=[]
def archive(is_ref):
    dst=Path('reference-atlas.zip' if is_ref else 'hanzi-materials.zip')
    base=Path('reference') if is_ref else Path('.')
    dirs=[base] if is_ref else [Path(n) for n in ('materials','licenses','tables')]
    files=[] if is_ref else [Path('source/dictionary-prompts.txt'),Path('source/vehicle-prompts.txt')]
    for folder in dirs:
        files += sorted(p for p in folder.rglob('*') if p.is_file() and p.suffix in {'.md','.csv','.png','.jpg','.webp','.json','.txt'})
    with zipfile.ZipFile(dst,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        if not is_ref:
            text=Path('README.md').read_text('utf8').split('## 识字图鉴',1)[1]
            text=text.split('游戏使用的素材和许可',1)[0].rstrip()
            z.writestr('README.md',('# 汉字小图鉴'+text+'\n').encode('utf8'))
        z.writestr('index.html',page(reference=is_ref,links=False).encode('utf8'))
        for file in files:
            z.write(file,file.relative_to(base).as_posix(),compress_type=(zipfile.ZIP_STORED if file.suffix in ('.jpg','.png','.webp') else zipfile.ZIP_DEFLATED))
    with zipfile.ZipFile(dst) as z:
        assert z.testzip() is None
        names=set(z.namelist())
        assert len(names)==len(z.namelist())
        html=z.read('index.html').decode('utf8')
        doc=z.read('README.md').decode('utf8')
        for link in re.findall(r'\]\(([^)]+)\)',doc):
            assert link.startswith('https://') or link in names,link
        payload=json.loads(re.search(r'<script type="application/json" id="data">(.*?)</script>',html,re.S)[1])
        assert 'jump' not in payload
        if is_ref:
            assert set(payload)=={'g1','walle'}
            for d in payload['g1']+payload['walle']:
                assert d['image'] in names
                if 'study' in d:assert d['study']['image'] in names
        else:
            assert set(payload)=={'characters','words','vehicles','levels'}
            assert not any(x.startswith(('g1/','walle/','reference/'))for x in names)
            for d in payload['words']:
                assert all('materials/'+pic in names for pic in d['images'])
        for k in payload:
            assert payload[k]==json.loads(z.read(('' if is_ref else 'materials/')+k+'.json'))
    msg=f'PASS | {dst} | {len(names)} files | {dst.stat().st_size} bytes | CRC, README links, JSON, local image paths'
    print(msg)
    summaries.append(msg+'\nSHA-256 '+hashlib.sha256(dst.read_bytes()).hexdigest())
archive(False)
if Path('reference/g1.json').exists() and Path('reference/walle.json').exists():archive(True)
Path('checks').mkdir(exist_ok=True)
Path('checks/archives.txt').write_text('\n'.join(summaries)+'\n','utf8')
