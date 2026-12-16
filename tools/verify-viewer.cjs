const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'), {pathToFileURL}=require('node:url');
process.chdir(path.resolve(__dirname,'..'));
const {JSDOM}=require(require.resolve("jsdom",{paths:[path.resolve('.cache/qa'),__dirname]}));
const separate=process.argv.includes('--extracted');
for(const f of ['index.html','reference/index.html'].filter(f=>fs.existsSync(f))){
 const file=separate?path.join('.cache','extracted',f):f;
 const base=path.dirname(file), errors=[];
 const dom=new JSDOM(fs.readFileSync(file,'utf8'),{url:pathToFileURL(path.resolve(file)).href,runScripts:'dangerously',beforeParse(win){
   win.addEventListener('error',ev=>errors.push(ev.message));
   win.HTMLDialogElement.prototype.showModal=function(){this.open=true};
   win.HTMLDialogElement.prototype.close=function(){this.open=false};
 }});
 const W=dom.window,d=W.document,one=sel=>d.querySelector(sel),all=sel=>Array.from(d.querySelectorAll(sel));
 const data=JSON.parse(one('#data').textContent);
 const query=q=>{one('#q').value=q;one('#q').dispatchEvent(new W.Event('input'))};
 const select=(id,v)=>{one(id).value=String(v);one(id).dispatchEvent(new W.Event('change'))};
 const tab=k=>one('[data-tab="'+k+'"]').click();
 function verify(){
  assert.ok(all('.tile.selected').length===1);
  for(const i of all('.show img,.tile img')) assert.ok(fs.existsSync(path.join(base,i.getAttribute('src'))),i.src);
  assert.equal(one('.show img').src,one('.tile.selected img').src);
  assert.ok(!one('#detail').textContent.includes('undefined'));
 }
 if(separate || !f.startsWith('ref'))assert.equal(one('nav a'),null);
 else assert.ok(fs.existsSync(path.join(base,one('nav a').getAttribute('href'))));
 for(const k of Object.keys(data).filter(k=>k!=='levels'&&k!=='jump')){
  tab(k);let n=0;
  do{
   verify();n+=all('.tile').length;all('.tile').at(-1).click();verify();
   if(one('#next').disabled)break;
   one('#next').click();
  }while(n<9999);
  assert.equal(n,data[k].length);
  one('#prev').click();verify();
  one('#bigger img').click();assert.equal(one('#box').open,true);one('#closeBox').click();
  query('无结果noresult');assert.ok(one('#clearAll'));one('#clearAll').click();verify();
  console.log('PASS',k,n);
 }
 if(!f.startsWith('ref')){
  tab('characters');select('#category',11);assert.equal(all('#lesson option').length,10);select('#lesson',9);
  assert.equal(one('#title').textContent.includes('110'),true);
  select('#category','');query('车');assert.equal(one('.hanzi span').textContent,'车');
  assert.ok(all('[data-word]').length>1);all('[data-word]').at(-1).click();assert.match(one('.term').textContent,/车/);
  query('妹');assert.equal(one('.term').textContent,'妹妹');
  query('系');assert.equal(one('.tone').textContent,'jì');
  query('八');assert.match(one('.py').textContent,/zhī/);
  tab('words');query('nvhai');assert.equal(one('.term').textContent,'女孩');query('wa jue ji');assert.equal(one('.term').textContent,'挖掘机');
  query('月饼');one('[data-img="1"]').click();assert.match(one('.show img').src,/u1f96e/);
  tab('vehicles');query('压实');assert.equal(one('.term').textContent,'压路机');
 }else{
  tab('g1');select('#category','挖地虎');assert.equal(all('.tile').length,7);
  select('#category','');query('optimusprime');assert.equal(one('.term').textContent,'擎天柱');
  tab('walle');query('EVE');assert.equal(one('.term').textContent,'伊娃');one('[data-img="1"]').click();assert.match(one('.show img').src,/eve-study/);
 }
 assert.deepEqual(errors,[]);
 dom.window.close();
}
console.log('PASS search, filters, related words, zoom, local paths, alternate pictures, pagination');
