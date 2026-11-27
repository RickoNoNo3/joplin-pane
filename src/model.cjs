(function(root,factory){if(typeof module==='object')module.exports=factory();else root.Layout=factory()})(globalThis,()=>{
const id=()=>globalThis.crypto.randomUUID();
const leaf=(tabs=[])=>({id:id(),tabs,active:tabs[0]||null});
const leaves=n=>n.tabs?[n]:[...leaves(n.a),...leaves(n.b)];
const find=(n,key)=>n.id===key?n:n.tabs?null:find(n.a,key)||find(n.b,key);
function replace(n,key,value){if(n.id===key)return value;if(!n.tabs){n.a=replace(n.a,key,value);n.b=replace(n.b,key,value)}return n}
function compact(n){if(n.tabs)return n.tabs.length?n:null;n.a=compact(n.a);n.b=compact(n.b);return !n.a?n.b:!n.b?n.a:n}
function move(tree,note,target,zone='center',index){let dst=find(tree,target);if(!dst?.tabs) return tree;const src=leaves(tree).find(p=>p.tabs.includes(note));if(src===dst&&zone!=='center'&&src.tabs.length===1)return tree;
if(src){src.tabs.splice(src.tabs.indexOf(note),1);if(src.active===note)src.active=src.tabs[0]||null}
if(zone==='center'){dst.tabs.splice(index??dst.tabs.length,0,note);dst.active=note}
else {const fresh=leaf([note]);const before=zone==='left'||zone==='top';const split={id:id(),axis:zone==='left'||zone==='right'?'row':'column',ratio:.5,a:before?fresh:dst,b:before?dst:fresh};tree=replace(tree,target,split)}return compact(tree)||leaf()}
function close(tree,note){for(const p of leaves(tree)){p.tabs=p.tabs.filter(x=>x!==note);if(p.active===note)p.active=p.tabs[0]||null}return compact(tree)||leaf()}
return {id,leaf,leaves,find,move,close};
});
