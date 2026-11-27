const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');const L=require('../src/model.cjs'),{Store,configDir}=require('../src/store.cjs'),{Sync,Joplin}=require('../src/sync.cjs');
test('局部递归拆分、合并与折叠保持其他格的身份和比例',()=>{let t=L.leaf(['a','b','c','d']);const original=t.id;t=L.move(t,'b',original,'right');t.ratio=.63;const right=t.b;const left=t.a;t=L.move(t,'c',left.id,'bottom');assert.equal(t.ratio,.63);assert.equal(t.b,right);assert.equal(t.a.axis,'column');t=L.move(t,'d',t.a.a.id,'right');assert.equal(L.leaves(t).length,4);assert.equal(t.b,right);t=L.move(t,'d',right.id);assert.equal(L.leaves(t).length,3);assert.deepEqual(right.tabs,['b','d']);t=L.close(t,'c');assert.equal(t.a.id,left.id);assert.equal(t.ratio,.63);for(const id of ['a','b','d'])t=L.close(t,id);assert.deepEqual(t.tabs,[])});
test('同格排序、单标签拖至格边缘和无效目标',()=>{let t=L.leaf(['a','b']);t=L.move(t,'b',t.id,'center',0);assert.deepEqual(t.tabs,['b','a']);assert.equal(L.move(t,'a','invalid'),t);let s=L.leaf(['x']);assert.equal(L.move(s,'x',s.id,'left'),s)});
test('配置位置和原子持久化保留布局及未上传正文',()=>{assert.equal(configDir('win32','/user'),'/user/AppData/LocalLow/JoplinPanes');assert.equal(configDir('darwin','/user'),'/user/.config/JoplinPanes');const dir=fs.mkdtempSync(path.join(os.tmpdir(),'jp-'));try{const s=new Store(dir);s.data.notes.a={body:'未上传',dirty:true};s.save();assert.equal(new Store(dir).data.notes.a.body,'未上传');assert.equal(fs.statSync(s.file).mode&0o777,0o600)}finally{fs.rmSync(dir,{recursive:true})}});
function fixture(){
 let now=100000;
 const store={data:{notes:{a:{id:'a',body:'原文',version:0}},layout:L.leaf(['a']),syncMinutes:1,autoSync:true},save(){}};
 const remote={a:{id:'a',body:'原文',title:'标题'}};
 const calls=[];
 const api={async call(route,params,method='GET',body){
  calls.push({route,method,body});
  const note=remote[route.split('/')[1]];
  if(method==='PUT')Object.assign(note,body);
  return {...note};
 }};
 const sync=new Sync(store,api,()=>{},()=>now);
 return {store,api,sync,calls,remote,setTime:n=>now=n};
}
test('十秒保护、分钟定时拉取与修改上传',async()=>{
 const f=fixture();
 f.sync.edit('a','本地');
 await f.sync.tick();
 assert.deepEqual(f.calls.map(call=>call.method),['GET','PUT']);
 assert.equal(f.remote.a.body,'本地');
 assert.equal(f.store.data.notes.a.dirty,false);
 assert.equal(await f.sync.pull(),false);
 f.remote.a.body='远程';
 f.setTime(110000);
 assert.equal(await f.sync.pull(),true);
 assert.equal(f.store.data.notes.a.body,'远程');
 f.setTime(160000);
 await f.sync.tick();
 assert.equal(f.calls.length,4);
});
test('上传期间的新修改保留 dirty，失败后手动同步保留正文',async()=>{
 const f=fixture(),call=f.api.call;
 f.sync.edit('a','第一稿');
 f.api.call=async(...args)=>{
  if(args[2]==='PUT')f.sync.edit('a','第二稿');
  return call(...args);
 };
 await f.sync.upload();
 assert.equal(f.store.data.notes.a.dirty,true);
 assert.equal(f.remote.a.body,'第一稿');
 f.api.call=async()=>{throw Error('离线')};
 assert.equal(await f.sync.pull(true),false);
 assert.equal(f.store.data.notes.a.body,'第二稿');
 assert.equal(f.sync.status().error,'离线');
 f.api.call=call;
 await f.sync.upload();
 assert.equal(f.remote.a.body,'第二稿');
 assert.equal(f.store.data.notes.a.dirty,false);
});
test('冲突保留两份正文，其他草稿继续上传，正文一致后自动解除冲突',async()=>{
 const f=fixture();
 f.store.data.notes.b={id:'b',body:'另一篇原文'};
 f.remote.b={id:'b',body:'另一篇原文'};
 f.remote.a.body='Joplin 的新版本';
 f.sync.edit('a','旧版本上的本地编辑');
 f.sync.edit('b','正常草稿');
 await f.sync.pull(true);
 assert.equal(f.remote.a.body,'Joplin 的新版本');
 assert.equal(f.store.data.notes.a.body,'旧版本上的本地编辑');
 assert.equal(f.store.data.notes.a.dirty,true);
 assert.equal(f.remote.b.body,'正常草稿');
 assert.equal(f.sync.status().errorKey,'syncConflict');
 f.remote.a.body=f.store.data.notes.a.body;
 await f.sync.upload();
 assert.equal(f.sync.status().error,'');
 assert.equal(f.store.data.notes.a.dirty,false);
 assert.deepEqual(f.calls.filter(call=>call.method==='PUT').map(call=>call.route),['notes/b']);
});
test('旧版遗留草稿没有基线时不覆盖 Joplin',async()=>{
 const f=fixture();
 Object.assign(f.store.data.notes.a,{body:'旧版应用留下的草稿',dirty:true});
 await f.sync.upload();
 assert.equal(f.sync.status().errorKey,'syncConflict');
 assert.equal(f.store.data.notes.a.dirty,true);
 assert.equal(f.remote.a.body,'原文');
 assert.deepEqual(f.calls.map(call=>call.method),['GET']);
});
test('拉取等待网络期间的本地修改优先',async()=>{const f=fixture();f.api.call=async()=>{f.sync.edit('a','输入中');return {id:'a',body:'旧远程'}};await f.sync.pull();assert.equal(f.store.data.notes.a.body,'输入中')});
test('Joplin API 分页和参数编码',async()=>{const http=require('node:http');let count=0;const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');assert.equal(u.searchParams.get('token'),'test-token');count++;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({items:[{id:String(count)}],has_more:count<2}))});await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const api=new Joplin(()=>({apiUrl:'http://127.0.0.1:'+server.address().port,token:'test-token'}));assert.equal((await api.all('search',{query:'tag:项目 测试'})).length,2)}finally{server.close()}});
