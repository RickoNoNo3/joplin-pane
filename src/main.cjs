const {app,BrowserWindow,ipcMain,Tray,Menu,nativeImage,shell,dialog,screen,nativeTheme}=require('electron');
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const {Store,configDir}=require('./store.cjs'),{Joplin,Sync,noteFields}=require('./sync.cjs'),L=require('./model.cjs');
const {WINDOW_SIZES,fitWindow}=require('./window-state.cjs');
const {migrateConfig}=require('./migration.cjs');
const I18n=require('./i18n.js');
app.setName('JoplinPanes');
if(process.platform==='win32')app.setAppUserModelId('org.joplinpanes.desktop');
const customDir=process.env.JOPLINPANES_CONFIG;
const dir=customDir||configDir();
const migrated=!customDir&&migrateConfig(dir);app.setPath('userData',dir);app.setPath('sessionData',path.join(dir,'session'));
let store,api,sync,win,tray,quitting=false,timer;
const icon=path.join(__dirname,'../assets/icon.png');
function broadcast(){for(const w of BrowserWindow.getAllWindows())if(!w.isDestroyed())w.webContents.send('state',snapshot())}
function locale(){return I18n.resolve(store?.data.language,app.getPreferredSystemLanguages())}
function t(key,values){return I18n.t(locale(),key,values)}
function errorMessage(e){return t(e.key||'operationFailed',e.values)}
function editItems(){return [{role:'undo',label:t('undo')},{role:'redo',label:t('redo')},{type:'separator'},{role:'cut',label:t('cut')},{role:'copy',label:t('copy')},{role:'paste',label:t('paste')},{type:'separator'},{role:'selectAll',label:t('selectAll')}]}
function refreshMenus(){Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'JoplinPanes',submenu:[{label:t('showApp'),click:()=>{win?.show();win?.focus()}},{type:'separator'},{role:'quit',label:t('quit')}]},{label:t('editMenu'),submenu:editItems()}]));if(tray)tray.setContextMenu(Menu.buildFromTemplate([{label:t('showApp'),click:()=>{win.show();win.focus()}},{label:t('syncNow'),click:()=>sync.pull(true)},{label:t('quit'),click:()=>app.quit()}]))}
function snapshot(){return {...store.data,locale:locale(),token:store.data.token,status:sync.status(),configDir:dir,appVersion:app.getVersion()}}
function initialTheme(){return nativeTheme.shouldUseDarkColors?'dark':'light'}
function backgroundColor(){return initialTheme()==='dark'?'#181c1b':'#e9efec'}
function syncNativeTheme(){if(nativeTheme.themeSource!==store.data.appearance)nativeTheme.themeSource=store.data.appearance;for(const w of BrowserWindow.getAllWindows())w.setBackgroundColor(backgroundColor())}
function windowOptions(kind,preferred,parent){
 const reference=parent?parent.getBounds():preferred;
 const display=Number.isFinite(reference.x)&&Number.isFinite(reference.y)?screen.getDisplayMatching(reference):screen.getPrimaryDisplay();
 return {...fitWindow(preferred,display.workArea,WINDOW_SIZES[kind],parent?reference:display.workArea),show:false,backgroundColor:backgroundColor()};
}
function pageZoom(){return store.data.density==='ultracompact'?0.8:1}
function loadWindow(w,kind){
 w.webContents.setZoomFactor(pageZoom());
 // Reveal only after both the native first paint and the populated renderer are ready.
 let painted=false,populated=false;
 const reveal=()=>{if(painted&&populated&&!w.isDestroyed()){if(w.startMaximized)w.maximize();w.show();fitWindowToScreen(w)}};
 w.once('ready-to-show',()=>{painted=true;reveal()});
 w.reveal=()=>{populated=true;reveal()};
 w.loadFile(path.join(__dirname,'index.html'),{query:{view:kind,theme:initialTheme(),density:store.data.density,locale:locale()}});
}
function child(kind,parent=win){const existing=BrowserWindow.getAllWindows().find(w=>w.kind===kind);if(existing){existing.focus();return}const w=new BrowserWindow({...windowOptions(kind,WINDOW_SIZES[kind],parent),parent,modal:true,icon,autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,zoomFactor:pageZoom()}});w.kind=kind;secure(w);loadWindow(w,kind)}
function fitWindowToScreen(w){const kind=w.kind||'main';const bounds=w.getNormalBounds();const display=screen.getDisplayMatching(bounds);const fitted=fitWindow(bounds,display.workArea,WINDOW_SIZES[kind]);w.setMinimumSize(fitted.minWidth,fitted.minHeight);if(!w.isMaximized()&&['x','y','width','height'].some(key=>Math.abs(fitted[key]-bounds[key])>1))w.setBounds({x:fitted.x,y:fitted.y,width:fitted.width,height:fitted.height})}
function fitOpenWindows(){for(const w of BrowserWindow.getAllWindows())fitWindowToScreen(w)}
function secure(w){w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',e=>e.preventDefault())}
function autostart(enabled){const exec=process.env.APPIMAGE||process.execPath;const args=app.isPackaged?[]:[app.getAppPath()];if(process.platform==='linux'){const file=path.join(os.homedir(),'.config','autostart','JoplinPanes.desktop');if(enabled){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,`[Desktop Entry]\nType=Application\nName=JoplinPanes\nExec=${[exec,...args].map(s=>'"'+s.replace(/["`$\\]/g,'\\$&')+'"').join(' ')}\nIcon=${icon}\nTerminal=false\nX-GNOME-Autostart-enabled=true\n`)}else fs.rmSync(file,{force:true})}else app.setLoginItemSettings({openAtLogin:enabled,path:exec,args})}
function register(){ipcMain.handle('invoke',async(e,op,arg)=>{const sender=BrowserWindow.fromWebContents(e.sender);try{switch(op){case 'ready':sender.reveal?.();return;case 'state':return snapshot();case 'dialog':child(arg,sender);return;case 'dismiss':sender.close();return;case 'settings':{const allowed=['apiUrl','token','alwaysOnTop','closeToTray','autostart','autoSync','syncMinutes','appearance','density','language'];const next={...store.data};for(const k of allowed)if(k in arg)next[k]=arg[k];if(!['system','light','dark'].includes(next.appearance))throw I18n.error('invalidAppearance');if(!['comfortable','compact','ultracompact'].includes(next.density))throw I18n.error('invalidDensity');if(next.language!=='system'&&!I18n.languages.some(([id])=>id===next.language))throw I18n.error('invalidLanguage');let u;try{u=new URL(next.apiUrl)}catch{throw I18n.error('invalidUrl')}if(!['http:','https:'].includes(u.protocol))throw I18n.error('invalidUrl');next.syncMinutes=Number(next.syncMinutes);if(!Number.isFinite(next.syncMinutes)||next.syncMinutes<1)throw I18n.error('invalidInterval');if(next.autostart!==store.data.autostart)autostart(next.autostart);const densityChanged=next.density!==store.data.density;const languageChanged=next.language!==store.data.language;Object.assign(store.data,next);if(languageChanged)refreshMenus();if(densityChanged)for(const w of BrowserWindow.getAllWindows())w.webContents.setZoomFactor(pageZoom());syncNativeTheme();sync.nextPull=Date.now()+next.syncMinutes*60000;win.setAlwaysOnTop(next.alwaysOnTop);store.save();broadcast();return}
case 'context-menu':{const items=arg.editable?[{role:'undo',label:t('undo')},{role:'redo',label:t('redo')},{type:'separator'},{role:'cut',label:t('cut'),enabled:arg.selected&&!arg.password},{role:'copy',label:t('copy'),enabled:arg.selected&&!arg.password},{role:'paste',label:t('paste')},{type:'separator'},{role:'selectAll',label:t('selectAll')}]:[{role:'copy',label:t('copy'),enabled:arg.selected},{label:t('selectAll'),click:()=>finish('select-all')}];let finish;return new Promise(resolve=>{finish=resolve;Menu.buildFromTemplate(items).popup({window:sender,callback:()=>resolve(null)})})}
case 'locale-refresh':refreshMenus();broadcast();return;
case 'toolbar-position':if(arg&&Number.isFinite(arg.x)&&Number.isFinite(arg.y))store.data.toolbarPosition={x:Math.max(0,arg.x),y:Math.max(0,arg.y)};store.save();broadcast();return;
case 'layout':store.data.layout=arg;store.save();broadcast();return;
case 'mode':store.data.notes[arg.id].mode=arg.mode;store.save();broadcast();return;
case 'edit':sync.edit(arg.id,arg.body,arg.baseBody);return;
case 'close':for(const id of arg)store.data.layout=L.close(store.data.layout,id);store.save();broadcast();return;
case 'open':{const n=await api.call('notes/'+arg,{fields:noteFields});if(!store.data.notes[arg]?.dirty)store.data.notes[arg]={...store.data.notes[arg],...n};const panels=L.leaves(store.data.layout),found=panels.find(p=>p.tabs.includes(arg));if(found)found.active=arg;else{panels[0].tabs.push(arg);panels[0].active=arg}store.save();broadcast();return}
case 'folders':return api.all('folders',{fields:'id,title,parent_id'});
case 'notes':return api.all('folders/'+arg+'/notes',{fields:'id,title,parent_id'});
case 'search':if(/^[a-f0-9]{32}$/i.test(arg.trim()))return [await api.call('notes/'+arg.trim(),{fields:'id,title,parent_id'})];return api.all('search',{query:arg,type:'note',fields:'id,title,parent_id'});
case 'favorite':{const f=store.data.favorites;const i=f.findIndex(n=>n.id===arg.id);if(i<0)f.push({id:arg.id,title:arg.title});else f.splice(i,1);store.save();broadcast();return i<0}
case 'sync':{await sync.pull(true);const {error,errorKey,errorValues}=sync.status();if(error)throw I18n.error(errorKey,errorValues);return}
case 'resource':{const c=store.data;const u=new URL(c.apiUrl.replace(/\/$/,'')+'/resources/'+arg+'/file');u.searchParams.set('token',c.token);const r=await fetch(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw I18n.error('resourceFailed');return 'data:'+r.headers.get('content-type')+';base64,'+Buffer.from(await r.arrayBuffer()).toString('base64')}
case 'external':{const url=new URL(arg);if(['https:','http:','mailto:'].includes(url.protocol))await shell.openExternal(url.href);return}
}}catch(error){return {__error:true,message:errorMessage(error)}}})}
if(!app.requestSingleInstanceLock())app.quit();else{
app.on('second-instance',()=>{win?.show();win?.focus()});
app.whenReady().then(()=>{try{store=new Store(dir)}catch(e){dialog.showErrorBox('JoplinPanes',errorMessage(e));app.quit();return}if(migrated&&store.data.autostart)autostart(true);if(migrated&&process.platform==='linux')fs.rmSync(path.join(os.homedir(),'.config','autostart','JoplinTasks.desktop'),{force:true});syncNativeTheme();nativeTheme.on('updated',()=>{for(const w of BrowserWindow.getAllWindows())w.setBackgroundColor(backgroundColor())});api=new Joplin(()=>store.data);sync=new Sync(store,api,broadcast);register();win=new BrowserWindow({...windowOptions('main',store.data.bounds),icon,alwaysOnTop:store.data.alwaysOnTop,autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,zoomFactor:pageZoom()}});secure(win);win.startMaximized=!!store.data.maximized;loadWindow(win,'main');screen.on('display-metrics-changed',fitOpenWindows);screen.on('display-removed',fitOpenWindows);let saveTimer;const saveBounds=()=>{clearTimeout(saveTimer);saveTimer=setTimeout(()=>{if(!win.isDestroyed()){store.data.bounds=win.getNormalBounds();store.data.maximized=win.isMaximized();store.save()}},250)};win.on('resize',saveBounds);win.on('move',saveBounds);win.on('close',e=>{store.data.bounds=win.getNormalBounds();store.data.maximized=win.isMaximized();store.save();if(!quitting&&store.data.closeToTray&&tray){e.preventDefault();win.hide()}});
tray=new Tray(nativeImage.createFromPath(icon).resize({width:24,height:24}));tray.setToolTip('JoplinPanes');refreshMenus();tray.on('click',()=>{win.show();win.focus()});timer=setInterval(()=>sync.tick(),1000);sync.pull();});
app.on('before-quit',()=>{quitting=true;clearInterval(timer);store?.save()});app.on('window-all-closed',()=>app.quit());app.on('activate',()=>win?.show());}
