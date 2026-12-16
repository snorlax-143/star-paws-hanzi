"""Make a compact, local resource set. Run from hanzi-pc with Python 3."""
import os, json, shutil, sys
from pathlib import Path
root=Path(__file__).resolve().parents[2]
os.chdir(root)
src=Path('materials')
out=Path('game/data')
def read(k):
    return json.loads((src/(k+'.json')).read_text('utf8'))
def dump(file,rows):
    Path(file).write_text(json.dumps(rows,ensure_ascii=False,separators=(',',':')),'utf8')
cards=read('characters')
fleet=read('vehicles')
# Keep the reading material separate from the reference atlas.
for d in cards:
    for key in ['id','word_id','word_ids','kind']:
        d.pop(key)
images=set()
for d in cards+fleet:
    path=d['image']
    assert path.startswith(('words/','vehicles/')) and '..' not in path
    images.add(path)
    (out/path).parent.mkdir(exist_ok=True)
    if not (out/path).exists():
        shutil.copyfile(src/path,out/path)
dump(out/'cards.json',cards)
dump(out/'trucks.json',fleet)
print(len(cards),'cards',len(images),'pictures',flush=True)
# A single script feeds the game, the web teaching cards and the voice generator.
if '--voice' in sys.argv:
    import subprocess
    subprocess.run(['node', 'game-source/tools/narration.cjs'], check=True)
    subprocess.run([sys.executable, 'game-source/tools/qinqin.py', *sys.argv[sys.argv.index('--voice')+1:]], check=True)
    print('Review the WAV files in .cache/qinqin before running pack_voice.py')
