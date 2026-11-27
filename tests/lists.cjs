const {_electron:electron}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {Store}=require('../src/store.cjs'),L=require('../src/model.cjs');
(async()=>{
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'jp-lists-')),store=new Store(dir),id='f'.repeat(32);
Object.assign(store.data,{layout:L.leaf([id]),notes:{[id]:{id,title:'列表缩进',body:'# 列表排版'}},appearance:'light'});store.data.language='zh';store.save();let app;const errors=[];
const snippets={
 tasks:'正文基线\n\n- [ ] 第一项\n  - [x] 第二级\n    - [ ] 第三级\n- [x] 另一项',
 ordinary:'正文基线\n\n- 第一项\n  - 第二级\n    - 第三级',
 ordered:'正文基线\n\n1. 第一项\n   1. 第二级\n      1. 第三级',
 mixed:'正文基线\n\n- [ ] 第一项\n- 普通条目\n  - [x] 普通条目里的任务\n- [x] 父任务\n  - 普通子条目\n  - [ ] 子任务',
 loose:'正文基线\n\n- [ ] 第一项\n\n  补充说明\n\n- [x] 另一项\n\n  补充说明'
};
try{
app=await electron.launch({...(process.env.JOPLINPANES_EXEC?{executablePath:process.env.JOPLINPANES_EXEC,args:['--no-sandbox']}:{args:[path.join(__dirname,'..'),'--no-sandbox']}),env:{...process.env,JOPLINPANES_CONFIG:dir}});const p=await app.firstWindow();p.on('pageerror',e=>errors.push(e.message));await p.waitForSelector('.note');
for(const density of ['comfortable','compact']){
 await p.evaluate(density=>api.invoke('settings',{density}),density);await p.waitForFunction(density=>document.documentElement.dataset.density===density,density);
 for(const [name,body]of Object.entries(snippets)){
  await p.locator('.note').evaluate((host,body)=>{window.listChanges='';renderMarkdown(body,host,next=>window.listChanges=next)},body);
  await p.waitForFunction(()=>{const r=document.querySelector('.note').shadowRoot;return parseFloat(getComputedStyle(r.querySelector('ul,ol')).paddingInlineStart)<30});
  const m=await p.locator('.note').evaluate(host=>{const root=host.shadowRoot,base=root.querySelector('.note-body'),font=parseFloat(getComputedStyle(base).fontSize);return {base:base.getBoundingClientRect().left,step:font*1.5,items:[...root.querySelectorAll('li')].map(li=>{const control=li.querySelector(':scope>input,:scope>p>input'),parent=li.parentElement.closest('li');return {x:li.getBoundingClientRect().left,task:li.classList.contains('task-list-item'),checkbox:control?.getBoundingClientRect().left,parent:parent?.getBoundingClientRect().left,style:getComputedStyle(li).listStyleType}})}});
  for(const item of m.items){const origin=item.parent??m.base;assert.ok(Math.abs(item.x-origin-(item.task&&item.parent===undefined?0:m.step))<1,`${density}/${name}: ${JSON.stringify(item)}`);if(item.task){assert.equal(item.style,'none');assert.ok(Math.abs(item.checkbox-item.x)<1)}else assert.notEqual(item.style,'none')}
  if(name==='tasks'){
   await p.locator('.note input[type=checkbox]').first().check();assert.match(await p.evaluate(()=>window.listChanges),/^- \[x\] 第一项/m);
  }
 }
}
await p.locator('.note').evaluate(host=>renderMarkdown('正文基线\n\n- [ ] 第一项\n  - [x] 第二级\n    - [ ] 第三级\n\n普通列表\n\n- 第一项\n  - 第二级\n    - 第三级\n\n混合列表\n\n- [ ] 顶层任务\n- 普通项目\n  - [ ] 子任务',host,()=>{}));await p.waitForTimeout(100);fs.mkdirSync(path.join(__dirname,'../test-results'),{recursive:true});await p.screenshot({path:path.join(__dirname,'../test-results/list-spacing.png')});assert.deepEqual(errors,[]);console.log('PASS: 宽松和紧凑模式；顶层任务无预缩进，复选框左对齐；普通/有序/混合/松散列表与三级嵌套每级 1.5em，勾选源文准确');
}finally{if(app)await app.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
