const {_electron:electron}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const {Store}=require('../src/store.cjs'),L=require('../src/model.cjs');
(async()=>{
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'jp-resize-'));const ids=['a','b','c'].map(c=>c.repeat(32));
const body='- [ ] 待办\n- [x] 完成\n- 普通项目\n  - [ ] 子任务\n\n- [ ] 松散任务\n\n  补充说明\n\n```markdown\n- [ ] 代码示例\n```';
const notes=Object.fromEntries(ids.map((id,i)=>[id,{id,title:'面板 '+i,body}]));
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(notes[new URL(req.url,'http://localhost').pathname.split('/')[2]]||{}))});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const store=new Store(dir);let layout=L.leaf([...ids]);const first=layout.id;layout=L.move(layout,ids[1],first,'right');layout=L.move(layout,ids[2],first,'bottom');assert.ok(L.leaves(layout).every(p=>p.tabs.length===1&&notes[p.tabs[0]]));Object.assign(store.data,{layout,notes,apiUrl:'http://127.0.0.1:'+server.address().port,appearance:'light'});store.data.language='zh';store.save();let app;const errors=[];
try{
app=await electron.launch({...(process.env.JOPLINPANES_EXEC?{executablePath:process.env.JOPLINPANES_EXEC,args:['--no-sandbox']}:{args:[path.join(__dirname,'..'),'--no-sandbox']}),env:{...process.env,JOPLINPANES_CONFIG:dir}});const p=await app.firstWindow();p.on('pageerror',e=>errors.push(e.message));await p.waitForSelector('.divider');
for(const density of ['comfortable','compact']){
 await p.evaluate(density=>api.invoke('settings',{density}),density);await p.waitForFunction(density=>document.documentElement.dataset.density===density,density);
 for(const axis of ['row','column']){
  const selector='.split.'+axis+' > .divider';const divider=p.locator(selector).first();
  for(const limit of ['min','max']){
   const dims=await divider.evaluate(n=>{const r=n.parentElement.getBoundingClientRect(),d=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,dx:d.x,dy:d.y,dw:d.width,dh:d.height}});
   await divider.evaluate(n=>{window.resizeDivider=n;n.addEventListener('pointerdown',e=>window.resizePointer=e.pointerId,{once:true})});
   const start={x:dims.dx+dims.dw/2,y:dims.dy+dims.dh/2};await p.mouse.move(start.x,start.y);await p.mouse.down();
   function target(ratio){return axis==='row'?{x:dims.x+(dims.width-dims.dw)*ratio+dims.dw/2,y:start.y}:{x:start.x,y:dims.y+(dims.height-dims.dh)*ratio+dims.dh/2}}
   const boundary=target(limit==='min'?.015:.985);await p.mouse.move(boundary.x,boundary.y,{steps:6});
   const ratio=()=>p.evaluate(axis=>{const divider=window.resizeDivider;const split=divider.parentElement;return split?split.firstElementChild.getBoundingClientRect()[axis==='row'?'width':'height']/(split.getBoundingClientRect()[axis==='row'?'width':'height']-divider.getBoundingClientRect()[axis==='row'?'width':'height']):null},axis);
   const expected=limit==='min'?.1:.9;assert.ok(Math.abs(await ratio()-expected)<.015,'尺寸应停在边界');
   await p.waitForTimeout(1250);
   assert.equal(await p.evaluate(()=>window.resizeDivider.isConnected&&window.resizeDivider.hasPointerCapture(window.resizePointer)),true,'每秒状态更新期间应保持拖动和捕获');
   assert.ok(Math.abs(await ratio()-expected)<.015,'同步刷新后边界尺寸应保持');
   if(density==='comfortable'&&axis==='row'&&limit==='min'){
    notes[ids[0]].body='# 远程更新\n\n'+body;await p.evaluate(()=>api.invoke('sync'));assert.equal(await p.evaluate(()=>window.resizeDivider.isConnected&&window.resizeDivider.hasPointerCapture(window.resizePointer)),true,'正文拉取期间应保持拖动');
   }
   const back=target(.43);await p.mouse.move(back.x,back.y,{steps:6});assert.ok(Math.abs(await ratio()-.43)<.015,'鼠标返回有效范围后应继续跟随');await p.mouse.up();await p.waitForTimeout(100);
   const saved=JSON.parse(fs.readFileSync(store.file)).layout;assert.ok(Math.abs((axis==='row'?saved.ratio:saved.a.ratio)-.43)<.015,'松开后应保存当前尺寸');
  }
 }
}
await p.waitForFunction(()=>{const root=document.querySelector('.note').shadowRoot;return [...root.querySelectorAll('li')].some(n=>n.classList.contains('task-list-item'))});
const lists=await p.locator('.note').first().evaluate(n=>[...n.shadowRoot.querySelectorAll('li')].map(li=>({text:li.firstChild.textContent.trim(),task:li.classList.contains('task-list-item'),style:getComputedStyle(li).listStyleType,display:getComputedStyle(li).display})));
assert.equal(lists.filter(n=>n.task).length,4);assert.ok(lists.filter(n=>n.task).every(n=>n.style==='none'));assert.ok(lists.filter(n=>!n.task).every(n=>n.style==='disc'));assert.equal(await p.locator('.note').first().locator('pre input').count(),0);
const checkbox=p.locator('.note').first().locator('input[type=checkbox]').first();await checkbox.check();await p.waitForTimeout(100);assert.match(JSON.parse(fs.readFileSync(store.file)).notes[ids[0]].body,/- \[x\] 待办/);
fs.mkdirSync(path.join(__dirname,'../test-results'),{recursive:true});await p.screenshot({path:path.join(__dirname,'../test-results/task-list.png')});assert.deepEqual(errors,[]);console.log('PASS: 宽松/紧凑 × 横/纵 × 最小/最大边界拖动；状态刷新、正文拉取期间保持捕获，返回有效范围继续跟随，松开保存；任务列表隐藏 bullets，普通列表与代码示例保留');
}finally{if(app)await app.close();await new Promise(r=>server.close(r));fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
