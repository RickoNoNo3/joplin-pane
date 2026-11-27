const {createHash}=require('node:crypto');
const I18n=require('./i18n.js');
const {leaves}=require('./model.cjs');

const noteFields='id,title,body,updated_time,parent_id';
const bodyHash=body=>createHash('sha256').update(body).digest('hex');

class Joplin{
constructor(config){this.config=config}
async call(route,params={},method='GET',body){const c=this.config();const url=new URL(c.apiUrl.replace(/\/$/,'')+'/'+route);url.searchParams.set('token',c.token);for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);let r;try{r=await fetch(url,{method,headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(12000)})}catch(e){throw I18n.error(e.name==='TimeoutError'?'timeout':'networkFailed')}if(!r.ok)throw I18n.error('requestFailed',{status:r.status});try{return await r.json()}catch{throw I18n.error('responseFailed')}}
async all(route,params={}){let out=[],page=1;for(;;){const r=await this.call(route,{...params,page,limit:100});out.push(...r.items);if(!r.has_more)return out;page++}}
}

class Sync{
 constructor(store,api,notify=()=>{},clock=()=>Date.now()){
  this.store=store;
  this.api=api;
  this.notify=notify;
  this.clock=clock;
  this.lastEdit=0;
  this.uploadTask=null;
  this.pulling=false;
  this.uploadError=null;
  this.pullError=null;
  this.conflicts=new Map();
  this.nextPull=clock()+store.data.syncMinutes*60000;
 }
 status(){
  const issue=this.uploadError||this.conflicts.values().next().value||this.pullError;
  return {
   error:issue?.message||'',errorKey:issue?.key||'operationFailed',errorValues:issue?.values,
   pending:Object.values(this.store.data.notes).filter(note=>note.dirty).length,
   lastEdit:this.lastEdit,busy:!!this.uploadTask||this.pulling
  };
 }
 edit(id,body,baseBody){
  const note=this.store.data.notes[id];
  if(!note)throw I18n.error('noteNotLoaded');
  const baseline=baseBody??note.body;
  if(!note.dirty&&typeof baseline==='string')note.baseHash=bodyHash(baseline);
  note.body=body;
  note.dirty=true;
  note.version=(note.version||0)+1;
  this.lastEdit=this.clock();
  this.store.save();
  this.notify();
 }
 upload(){
  if(this.uploadTask)return this.uploadTask;
  const drafts=Object.entries(this.store.data.notes).filter(([,note])=>note.dirty);
  if(!drafts.length)return Promise.resolve(true);
  this.uploadTask=this.uploadNotes(drafts).finally(()=>{
   this.uploadTask=null;
   this.notify();
  });
  return this.uploadTask;
 }
 async uploadNotes(drafts){
  try{
   for(const [id,note] of drafts){
    const route='notes/'+id;
    const {apiUrl,token}=this.store.data;
    const remote=await this.api.call(route,{fields:'body'});
    if(apiUrl!==this.store.data.apiUrl||token!==this.store.data.token)return false;
    if(typeof remote.body!=='string')throw I18n.error('responseFailed');
    const {body,version}=note;
    if(remote.body!==body){
     // Older saved drafts may lack a baseline. Keep them rather than guessing.
     if(bodyHash(remote.body)!==note.baseHash){
      this.conflicts.set(id,I18n.error('syncConflict',{title:note.title||id}));
      continue;
     }
     await this.api.call(route,{},'PUT',{body});
    }
    this.conflicts.delete(id);
    if(note.version===version){
     note.dirty=false;
     note.syncedAt=this.clock();
     delete note.baseHash;
    }else{
     // A newer local draft was saved while the PUT was in flight.
     note.baseHash=bodyHash(body);
    }
    this.store.save();
   }
   this.uploadError=null;
   return true;
  }catch(error){
   this.uploadError=error;
   return false;
  }
 }
 async pull(manual=false){
  if(this.pulling||(!manual&&this.clock()-this.lastEdit<10000))return false;
  this.pulling=true;
  try{
   if(manual&&!await this.upload())return false;
   const ids=leaves(this.store.data.layout).flatMap(p=>p.tabs);
   for(const id of ids){
    const old=this.store.data.notes[id];
    if(old?.dirty)continue;
    const version=old?.version;
    const remote=await this.api.call('notes/'+id,{fields:noteFields});
    const current=this.store.data.notes[id];
    if(!current?.dirty&&current?.version===version&&(manual||this.clock()-this.lastEdit>=10000)){
     this.store.data.notes[id]={...current,...remote};
    }
   }
   this.store.save();
   this.pullError=null;
   return true;
  }catch(error){
   this.pullError=error;
   return false;
  }finally{
   this.pulling=false;
   this.notify();
  }
 }
 async tick(){
  await this.upload();
  const config=this.store.data;
  if(config.autoSync&&this.clock()>=this.nextPull){
   this.nextPull=this.clock()+config.syncMinutes*60000;
   await this.pull();
  }
 }
}
module.exports={Joplin,Sync,noteFields};
