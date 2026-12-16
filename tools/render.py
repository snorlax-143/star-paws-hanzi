"""Build the offline indexes. Local JSON is embedded so file URLs work offline."""
from pathlib import Path
import os,json
os.chdir(Path(__file__).resolve().parents[1])
def page(reference=False,links=True):
 keys=['g1','walle'] if reference else ['characters','words','vehicles','levels']
 root=Path('reference' if reference else 'materials')
 data={k:json.loads((root/(k+'.json')).read_text('utf8'))for k in keys}
 if links:data['jump']='../index.html' if reference else 'reference/index.html'
 text=Path('tools/viewer.html').read_text('utf8')
 for k,v in dict(TITLE='角色参考图鉴' if reference else '汉字小图鉴',MARK='图' if reference else '字',CODE=Path('tools/viewer.js').read_text('utf8'),DATA=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')).items():
  text=text.replace('@@'+k+'@@',v)
 return text
if __name__=='__main__':
 Path('index.html').write_text(page(links=False),encoding='utf8')
 if Path('reference/g1.json').exists() and Path('reference/walle.json').exists():
  Path('reference/index.html').write_text(page(reference=True),encoding='utf8')
