let state,drag=null,resizing=null,toastTimer;const view=new URLSearchParams(location.search).get('view')||'main';const appEl=document.querySelector('#app');
function t(key,values){return I18n.t(state?.locale||I18n.resolve(state?.language,navigator.languages),key,values)}
function el(tag,attrs={},...children){const n=document.createElement(tag);for(const [k,v]of Object.entries(attrs)){if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(k==='class')n.className=v;else if(k==='text')n.textContent=v;else n.setAttribute(k,v)}for(const c of children.flat())if(c)n.append(typeof c==='string'?document.createTextNode(c):c);return n}
function toast(text){const n=document.querySelector('#toast');n.textContent=text;n.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.style.display='none',5000)}function showError(e){toast(e.message||String(e))}async function call(op,arg){try{return await api.invoke(op,arg)}catch(e){showError(e);throw e}}
function button(text,title,action,cls=''){return el('button',{text,title,'aria-label':title,class:cls,onclick:()=>Promise.resolve(action()).catch(()=>{})})}
async function persistLayout(){renderMain();await call('layout',state.layout)}
const ICONS={
plus:'<path d="M12 5v14M5 12h14"/>',
sync:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 7a7 7 0 0 1 11.6-1L20 9M4 15l2.3 3A7 7 0 0 0 18 17"/>',
settings:'<path d="m9 4 1-2h4l1 2 2 1 2-.2 2 3.4-1.2 1.8v2l1.2 1.8-2 3.4-2-.2-2 1-1 2h-4l-1-2-2-1-2 .2-2-3.4L4.2 12v-2L3 8.2l2-3.4L7 5Z"/><circle cx="12" cy="11" r="3"/>',
grip:'<circle cx="9" cy="5" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="19" r="1"/>',
edit:'<path d="m16 3 5 5-12 12-6 1 1-6Z M13 6l5 5"/>',
preview:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>'
};
function icon(name){const wrap=document.createElement('span');wrap.className='icon';wrap.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;return wrap}
function iconButton(name,title,action){const b=button('',title,action);b.dataset.action=name;b.append(icon(name));return b}
const systemTheme=matchMedia('(prefers-color-scheme: dark)');
function applyAppearance(){const choice=state.appearance||'system';document.documentElement.dataset.theme=choice==='system'?(systemTheme.matches?'dark':'light'):choice;document.documentElement.dataset.density=state.density||'comfortable';document.documentElement.dataset.view=view;document.documentElement.lang=state.locale||I18n.resolve(state.language,navigator.languages);document.documentElement.dir='ltr';document.title=view==='main'?'JoplinPanes':t(view==='settings'?'settings':'openNote')+' — JoplinPanes'}
systemTheme.addEventListener('change',()=>{if(state)applyAppearance()});
function status(){const n=document.querySelector('[data-action="sync"]');if(!n)return;const label=state.status.error?t('syncFailed',{error:state.status.errorKey?t(state.status.errorKey,state.status.errorValues):state.status.error}):state.status.pending?t('pendingUploads',{count:state.status.pending}):state.status.busy?t('syncing'):t('synced');n.title=label;n.classList.toggle('sync-error',!!state.status.error);n.classList.toggle('sync-busy',!!state.status.busy)}
function toolbarBounds(tools,x,y){const rect=tools.getBoundingClientRect();return {x:Math.max(0,Math.min(innerWidth-rect.width,x)),y:Math.max(0,Math.min(innerHeight-rect.height,y))}}
function placeToolbar(tools,position=state.toolbarPosition){if(state.density==='comfortable')return;if(!position){tools.style.left='';tools.style.top='';tools.style.right='';return}const p=toolbarBounds(tools,position.x,position.y);tools.style.left=p.x+'px';tools.style.top=p.y+'px';tools.style.right='auto'}
function makeToolbar(){const tools=el('div',{class:'tools','aria-label':t('toolbar')});const grip=iconButton('grip',t('dragToolbar'),()=>{});grip.className='toolbar-grip';tools.append(grip,iconButton('plus',t('openNote'),()=>call('dialog','picker')),iconButton('sync',t('syncNow'),()=>call('sync')),iconButton('settings',t('settings'),()=>call('dialog','settings')));
let moving=false,lastPosition;grip.addEventListener('pointerdown',e=>{if(state.density==='comfortable'||e.button!==0)return;e.preventDefault();moving=true;grip.setPointerCapture(e.pointerId);const rect=tools.getBoundingClientRect();const dx=e.clientX-rect.left,dy=e.clientY-rect.top;lastPosition={x:rect.left,y:rect.top};tools.classList.add('dragging');const move=event=>{lastPosition=toolbarBounds(tools,event.clientX-dx,event.clientY-dy);placeToolbar(tools,lastPosition)};const finish=()=>{moving=false;tools.classList.remove('dragging');grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',finish);grip.removeEventListener('pointercancel',finish);state.toolbarPosition=lastPosition;call('toolbar-position',lastPosition)};grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',finish);grip.addEventListener('pointercancel',finish)});
grip.addEventListener('keydown',e=>{if(state.density==='comfortable'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const r=tools.getBoundingClientRect(),step=e.shiftKey?24:8;const p=toolbarBounds(tools,r.left+(e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0),r.top+(e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0));state.toolbarPosition=p;placeToolbar(tools,p);call('toolbar-position',p)});return tools}
window.addEventListener('resize',()=>{const tools=document.querySelector('.tools');if(tools)placeToolbar(tools)});
// Compare intrinsic tab widths with the pane width without changing draggable nodes.
function fitTabs(bar){
 let required=0;
 for(const tab of bar.children){
  const style=getComputedStyle(tab),title=tab.querySelector('.title'),range=document.createRange();range.selectNodeContents(title);
  const textWidth=range.getBoundingClientRect().width;
  required+=textWidth+[...tab.querySelectorAll('button')].reduce((sum,b)=>sum+b.getBoundingClientRect().width,0)+parseFloat(getComputedStyle(tab.querySelector('.blank')).minWidth)+parseFloat(style.columnGap)*3+parseFloat(style.paddingLeft)+parseFloat(style.paddingRight)+parseFloat(style.borderLeftWidth)+parseFloat(style.borderRightWidth);
 }
 bar.classList.toggle('equal-tabs',required>bar.clientWidth+0.5);
}
const tabSizes=new ResizeObserver(entries=>{for(const {target}of entries)fitTabs(target)});
document.fonts.ready.then(()=>document.querySelectorAll('.tabbar').forEach(fitTabs));
function renderMain(){if(resizing)return;tabSizes.disconnect();applyAppearance();const oldScroll=new Map([...document.querySelectorAll('.note')].map(n=>[n.dataset.note,n.scrollTop]));const tools=makeToolbar();appEl.replaceChildren(el('header',{},el('img',{src:'../assets/icon.png'}),el('strong',{text:'JoplinPanes'}),el('small',{text:t('tagline')})),tools);const workspace=el('main',{id:'workspace'});workspace.append(renderNode(state.layout));appEl.append(workspace);for(const bar of workspace.querySelectorAll('.tabbar')){fitTabs(bar);tabSizes.observe(bar)}placeToolbar(tools);status();for(const n of document.querySelectorAll('.note'))n.scrollTop=oldScroll.get(n.dataset.note)||0}
function bindDividerResize(divider,split,a,b,node){
 divider.addEventListener('pointerdown',event=>{
  if(event.button!==0||resizing)return;
  event.preventDefault();
  const horizontal=node.axis==='row';
  const coordinate=horizontal?'clientX':'clientY',origin=horizontal?'left':'top',size=horizontal?'width':'height';
  const rect=split.getBoundingClientRect();
  const grabOffset=event[coordinate]-rect[origin]-a.getBoundingClientRect()[size];
  const session={pointerId:event.pointerId,ratio:node.ratio};
  resizing=session;
  divider.setPointerCapture(session.pointerId);
  divider.classList.add('dragging');
  document.documentElement.dataset.resizing=node.axis;
  // Keep the draft in DOM styles until release so incoming state cannot reset it.
  const move=e=>{
   if(e.pointerId!==session.pointerId)return;
   e.preventDefault();
   const bounds=split.getBoundingClientRect();
   const available=bounds[size]-divider.getBoundingClientRect()[size];
   if(available<=0)return;
   session.ratio=Math.max(.1,Math.min(.9,(e[coordinate]-bounds[origin]-grabOffset)/available));
   a.style.flex=`${session.ratio} 1 0`;
   b.style.flex=`${1-session.ratio} 1 0`;
  };
  const finish=e=>{
   if(resizing!==session||e.pointerId!==session.pointerId)return;
   resizing=null;
   divider.removeEventListener('pointermove',move);
   for(const type of ['pointerup','pointercancel','lostpointercapture'])divider.removeEventListener(type,finish);
   divider.classList.remove('dragging');
   delete document.documentElement.dataset.resizing;
   if(divider.hasPointerCapture(session.pointerId))divider.releasePointerCapture(session.pointerId);
   const current=Layout.find(state.layout,node.id);
   if(current&&!current.tabs){current.ratio=session.ratio;persistLayout().catch(()=>{})}
   else renderMain();
  };
  divider.addEventListener('pointermove',move);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])divider.addEventListener(type,finish);
 });
}
function renderNode(node){if(!node.tabs){const split=el('div',{class:'split '+node.axis});const a=el('div',{class:'branch',style:`flex:${node.ratio} 1 0`},renderNode(node.a)),b=el('div',{class:'branch',style:`flex:${1-node.ratio} 1 0`},renderNode(node.b));const divider=el('div',{class:'divider',role:'separator','aria-label':t('resizePane'),tabindex:'0','aria-orientation':node.axis==='row'?'vertical':'horizontal'});bindDividerResize(divider,split,a,b,node);divider.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();node.ratio=Math.max(.1,Math.min(.9,node.ratio+(['ArrowLeft','ArrowUp'].includes(e.key)?-.03:.03)));persistLayout()}});split.append(a,divider,b);return split}
const pane=el('section',{class:'pane','data-pane':node.id});const bar=el('div',{class:'tabbar'});for(const id of node.tabs){const note=state.notes[id]||{title:id};const tab=el('div',{class:'tab'+(node.active===id?' active':''),'data-tab':id});const title=el('span',{class:'title',text:note.title,title:note.title,dir:'auto',draggable:'true'}),blank=el('span',{class:'blank',draggable:'true'});for(const handle of [title,blank]){handle.addEventListener('dragstart',e=>{drag={note:id,pane:node.id};e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',id)});handle.addEventListener('dragend',()=>{drag=null;document.querySelectorAll('.dropzone').forEach(n=>n.remove())});handle.addEventListener('click',()=>{if(node.active!==id){node.active=id;persistLayout()}})}tab.append(title,blank,iconButton(note.mode==='edit'?'preview':'edit',note.mode==='edit'?t('previewMode'):t('editMode'),()=>call('mode',{id,mode:note.mode==='edit'?'render':'edit'})),iconButton('close',t('closeNote',{title:note.title}),()=>call('close',[id])));bar.append(tab)}pane.append(bar);
if(!node.tabs.length)pane.append(el('div',{class:'empty'},el('h2',{text:t('emptyTitle')}),el('p',{text:t('emptyHint')}),button('＋ '+t('openNote'),t('openNote'),()=>call('dialog','picker'))));
else {
 const id=node.active||node.tabs[0],note=state.notes[id];
 let displayedBody=note?.body||'';
 function edit(body){
  const baseBody=displayedBody;
  displayedBody=body;
  state.notes[id].body=body;
  call('edit',{id,body,baseBody}).catch(()=>{});
 }
 if(note?.mode==='edit'){
  const text=el('textarea',{class:'editor','aria-label':t('markdownEditor'),dir:'auto',spellcheck:'false'});
  text.value=displayedBody;
  text.addEventListener('input',()=>edit(text.value));
  pane.append(text);
 }else{
  const content=el('article',{class:'note','data-note':id});
  function updateRender(body){
   edit(body);
   const scroll=content.scrollTop;
   renderMarkdown(body,content,updateRender);
   content.scrollTop=scroll;
  }
  renderMarkdown(displayedBody,content,updateRender);
  pane.append(content);
 }
}
function getZone(e){if(e.target.closest('.tabbar'))return 'center';const r=pane.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;const distances={left:x,right:1-x,top:y,bottom:1-y};const nearest=Object.keys(distances).sort((a,b)=>distances[a]-distances[b])[0];return distances[nearest]<.24?nearest:'center'}
pane.addEventListener('dragover',e=>{if(!drag)return;e.preventDefault();e.dataTransfer.dropEffect='move';document.querySelectorAll('.dropzone').forEach(n=>n.remove());const zone=getZone(e),overlay=el('div',{class:'dropzone','data-zone':zone});const styles={left:'inset:0 50% 0 0',right:'inset:0 0 0 50%',top:'inset:0 0 50% 0',bottom:'inset:50% 0 0 0',center:'inset:3px'};overlay.style.cssText=styles[zone];pane.append(overlay)});pane.addEventListener('dragleave',e=>{if(!pane.contains(e.relatedTarget))pane.querySelector('.dropzone')?.remove()});pane.addEventListener('drop',e=>{if(!drag)return;e.preventDefault();const zone=getZone(e),tab=e.target.closest('[data-tab]');let index=tab?node.tabs.indexOf(tab.dataset.tab):undefined;if(index!==undefined&&drag.pane===node.id&&node.tabs.indexOf(drag.note)<index)index--;state.layout=Layout.move(state.layout,drag.note,node.id,zone,index);drag=null;persistLayout()});return pane}
function segmented(name,label,choices,value,onchange){const group=el('div',{class:'segmented',role:'radiogroup','aria-label':label});for(const [choice,text]of choices){const input=el('input',{type:'radio',name,value:choice,'aria-label':text});input.checked=choice===value;input.addEventListener('change',()=>{if(input.checked)onchange(choice)});group.append(el('label',{},input,el('span',{text})))}return el('div',{class:'field'},el('span',{text:label}),group)}
function renderSettings(draft={}){const form=el('div',{class:'dialog'},el('h1',{text:t('settings')}));const inputs={};const language=el('select',{'aria-label':t('language'),'data-setting':'language'});for(const [value,name]of [['system',t('system')],...I18n.languages])language.append(el('option',{value,text:name,lang:value==='system'?state.locale:value}));language.value=state.language||'system';language.addEventListener('change',()=>call('settings',{language:language.value}));form.append(el('label',{class:'field'},t('language'),language));form.append(segmented('appearance',t('appearance'),[['system',t('system')],['light',t('light')],['dark',t('dark')]],state.appearance||'system',value=>call('settings',{appearance:value})),segmented('density',t('density'),[['comfortable',t('comfortable')],['compact',t('compact')],['ultracompact',t('ultracompact')]],state.density||'comfortable',value=>call('settings',{density:value})));for(const [key,label,type]of [['apiUrl',t('apiUrl'),'url'],['token',t('apiToken'),'password']]){const input=el('input',{type,value:draft[key]??state[key],autocomplete:'off',dir:'ltr','data-setting':key});inputs[key]=input;form.append(el('label',{class:'field'},label,input))}
for(const [key,label]of [['alwaysOnTop',t('alwaysOnTop')],['closeToTray',t('closeToTray')],['autostart',t('autostart')],['autoSync',t('autoSync')]]){const input=el('input',{type:'checkbox','data-setting':key});input.checked=draft[key]??state[key];inputs[key]=input;form.append(el('label',{class:'check'},input,el('span',{text:label})))}const minutes=el('input',{type:'number',min:'1',step:'1',value:draft.syncMinutes??state.syncMinutes,'data-setting':'syncMinutes'});inputs.syncMinutes=minutes;form.append(el('label',{class:'check'},t('syncInterval'),minutes,t('minutes')),el('div',{class:'subtle',text:t('syncHint')}));const list=el('div',{class:'note-list',role:'listbox',tabindex:'0','aria-multiselectable':'true','aria-label':t('openTabs')});
let selected=new Set(draft.selected||[]),anchor=0,cursor=0;
function paintSelection(){for(const option of list.children)option.setAttribute('aria-selected',String(selected.has(option.dataset.value)));if(list.children[cursor])list.setAttribute('aria-activedescendant',list.children[cursor].id)}
function select(index,event){const items=[...list.children];if(event.shiftKey){if(!event.ctrlKey&&!event.metaKey)selected.clear();for(let i=Math.min(anchor,index);i<=Math.max(anchor,index);i++)selected.add(items[i].dataset.value)}else{const id=items[index].dataset.value;if(event.ctrlKey||event.metaKey){if(selected.has(id))selected.delete(id);else selected.add(id)}else selected=new Set([id]);anchor=index}cursor=index;paintSelection()}
function updateList(){const items=Layout.leaves(state.layout).flatMap(p=>p.tabs).map(id=>({id,title:state.notes[id]?.title||id}));const signature=JSON.stringify(items);if(list.dataset.signature===signature)return;selected=new Set([...selected].filter(id=>items.some(n=>n.id===id)));list.replaceChildren(...items.map((item,index)=>{const option=el('div',{role:'option',id:'note-option-'+item.id,'data-value':item.id,text:item.title,dir:'auto'});option.addEventListener('click',event=>{list.focus();select(index,event)});return option}));cursor=Math.min(cursor,Math.max(0,items.length-1));list.dataset.signature=signature;paintSelection()}
updateList();window.updateSettingsList=updateList;
window.readSettingsDraft=()=>({...Object.fromEntries(Object.entries(inputs).map(([key,n])=>[key,n.type==='checkbox'?n.checked:n.value])),selected:[...selected]});
const remove=async()=>{if(selected.size)await call('close',[...selected]);else toast(t('selectNotes'))};
list.addEventListener('keydown',event=>{if(event.key==='Delete'){event.preventDefault();remove();return}if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='a'){event.preventDefault();selected=new Set([...list.children].map(n=>n.dataset.value));paintSelection();return}if(!list.children.length)return;const move={ArrowDown:Math.min(cursor+1,list.children.length-1),ArrowUp:Math.max(0,cursor-1),Home:0,End:list.children.length-1};if(event.key in move){event.preventDefault();cursor=move[event.key];if(!event.ctrlKey&&!event.metaKey)select(cursor,event);else paintSelection();list.children[cursor].scrollIntoView({block:'nearest'})}else if(event.key===' '){event.preventDefault();select(cursor,{...event,ctrlKey:true,shiftKey:event.shiftKey})}});
 form.append(el('label',{class:'field'},t('openTabsHint'),list),el('div',{class:'actions'},button('＋',t('openNote'),()=>call('dialog','picker')),button('－',t('closeSelected'),remove)),el('div',{class:'subtle',text:t('configDir',{path:state.configDir})}),el('div',{class:'subtle','data-app-version':state.appVersion,text:`JoplinPanes v${state.appVersion}`}),el('div',{class:'actions'},button(t('saveSettings'),t('saveSettings'),async()=>{const values={};for(const [k,n]of Object.entries(inputs))values[k]=n.type==='checkbox'?n.checked:n.value;await call('settings',values);toast(t('saved'))},'primary'),button(t('close'),t('closeSettings'),()=>call('dismiss'))));appEl.replaceChildren(form)}
let searchSeq=0;function renderPicker(draft={}){const search=el('input',{placeholder:t('searchPlaceholder'),title:t('searchPlaceholder'),type:'search',dir:'auto','aria-label':t('searchNotes')});const tree=el('nav',{class:'tree','aria-label':t('notebookIndex')}),results=el('div',{class:'results'});const form=el('div',{class:'dialog'},el('h1',{text:t('openNote')}),el('div',{class:'search'},search,button(t('searchNotes'),t('searchNotes'),runSearch)),el('div',{class:'actions'},button('☆ '+t('favorites'),t('showFavorites'),()=>{searchSeq++;showResults(state.favorites)}),el('span',{class:'subtle',text:t('searchHint')})),el('div',{class:'picker-body'},tree,results),el('div',{class:'actions'},button(t('done'),t('closePicker'),()=>call('dismiss'))));appEl.replaceChildren(form);search.value=draft.query||'';let displayed=draft.results||state.favorites;window.readPickerDraft=()=>({query:search.value,results:displayed,expanded:[...tree.querySelectorAll('details[open]')].map(n=>n.dataset.folder)});
function row(n){const open=button(n.title||t('untitled'),t('openNamed',{title:n.title||t('untitled')}),async()=>{await call('open',n.id);toast(t('opened',{title:n.title||t('untitled')}))},'open');open.dir='auto';open.append(el('small',{text:n.id,dir:'ltr'}));const star=button(state.favorites.some(f=>f.id===n.id)?'★':'☆',t('toggleFavorite'),async()=>{star.textContent=await call('favorite',n)?'★':'☆'});return el('div',{class:'result'},open,star)}function showResults(notes){displayed=notes;results.replaceChildren(...notes.map(row));if(!notes.length)results.append(el('div',{class:'empty',text:t('noResults')}))}
async function runSearch(){const q=search.value.trim();if(!q){showResults(state.favorites);return}const seq=++searchSeq;results.textContent=t('searching');try{const found=await call('search',q);if(seq===searchSeq)showResults(found)}catch{if(seq===searchSeq)results.textContent=t('searchFailed')}}let debounce;search.addEventListener('input',()=>{clearTimeout(debounce);debounce=setTimeout(runSearch,350)});search.addEventListener('keydown',e=>{if(e.key==='Enter'){clearTimeout(debounce);runSearch()}});showResults(displayed);
call('folders').then(folders=>{function branch(parent){return folders.filter(f=>(f.parent_id||'')===parent).map(f=>{const body=el('div',{class:'folder-notes'});const d=el('details',{'data-folder':f.id},el('summary',{text:f.title,dir:'auto'}),body,...branch(f.id));let loaded=false;d.addEventListener('toggle',async()=>{if(d.open&&!loaded){loaded=true;body.textContent=t('loading');try{const seq=++searchSeq;const notes=await call('notes',f.id);body.replaceChildren(...notes.map(n=>button(n.title,t('openNamed',{title:n.title||t('untitled')}),()=>call('open',n.id))));if(seq===searchSeq)showResults(notes)}catch{loaded=false;body.textContent=t('loadFailed')}}});if(draft.expanded?.includes(f.id))d.open=true;return d})}tree.replaceChildren(...branch(''));if(!folders.length)tree.textContent=t('noNotebooks')}).catch(()=>tree.textContent=t('connectionFailed'));search.focus()}
api.subscribe(next=>{const prev=state;if(!prev)return;if(JSON.stringify(prev.layout)===JSON.stringify(next.layout))next.layout=prev.layout;state=next;applyAppearance();if(view==='main'){const changed=prev.locale!==next.locale||prev.appearance!==next.appearance||prev.density!==next.density||JSON.stringify(prev.layout)!==JSON.stringify(next.layout)||Object.keys(next.notes).some(id=>prev.notes[id]?.title!==next.notes[id].title||prev.notes[id]?.mode!==next.notes[id].mode||prev.notes[id]?.body!==next.notes[id].body);if(changed)renderMain();else status()}else if(prev.locale!==next.locale){if(view==='settings')renderSettings(window.readSettingsDraft?.());else renderPicker(window.readPickerDraft?.())}else if(view==='settings')window.updateSettingsList?.()});
api.invoke('state').then(s=>{state=s;applyAppearance();if(view==='main')renderMain();else if(view==='settings')renderSettings();else renderPicker();requestAnimationFrame(()=>api.invoke('ready'))}).catch(e=>{showError(e);api.invoke('ready')});

// Restrict native editing menus to text fields and the rendered note surface.
document.addEventListener('contextmenu',async event=>{
 event.preventDefault();
 const path=event.composedPath(),field=path.find(n=>n instanceof HTMLTextAreaElement||n instanceof HTMLInputElement&&['text','search','url','password','number','email','tel'].includes(n.type));
 const note=path.find(n=>n instanceof Element&&n.matches('article.note'));
 if(!field&&!note)return;
 const selection=note?.shadowRoot?.getSelection?.()||window.getSelection();
 const selected=field?(field.selectionStart!==null&&field.selectionEnd>field.selectionStart)||!!window.getSelection()?.toString():!!selection?.toString();
 const action=await call('context-menu',{editable:!!field,selected,password:field?.type==='password'});
 if(action==='select-all'&&note?.isConnected){const content=note.shadowRoot.querySelector('.note-body'),range=document.createRange();range.selectNodeContents(content);selection.removeAllRanges();selection.addRange(range)}
});

window.addEventListener('languagechange',()=>call('locale-refresh'));
