const {app,BrowserWindow}=require('electron');
globalThis.windowChecks=[];
app.on('browser-window-created',(_event,w)=>{
 const entry={id:w.id,background:w.getBackgroundColor(),initialVisible:w.isVisible()};globalThis.windowChecks.push(entry);queueMicrotask(()=>{entry.background=w.getBackgroundColor();entry.initialVisible=w.isVisible()});
 w.on('show',async()=>{try{entry.kind=w.kind||'main';entry.shown=await w.webContents.executeJavaScript('({theme:document.documentElement.dataset.theme,background:getComputedStyle(document.documentElement).backgroundColor,content:document.querySelector("#app").children.length})');const image=await w.webContents.capturePage();entry.pixel=[...image.getBitmap().subarray(0,3)]}catch(e){entry.error=e.message}});
});
app.whenReady().then(()=>{if(process.env.JP_TEST_SYSTEM_DARK){const {nativeTheme}=require('electron');const descriptor=Object.getOwnPropertyDescriptor(nativeTheme,'themeSource');let selected='system';nativeTheme.themeSource='dark';Object.defineProperty(nativeTheme,'themeSource',{get:()=>selected,set:value=>{selected=value;descriptor.set.call(nativeTheme,value==='system'?'dark':value)}})}if(!process.env.JP_TEST_WORKAREA)return;const {screen}=require('electron'),size=JSON.parse(process.env.JP_TEST_WORKAREA),display=screen.getPrimaryDisplay();globalThis.originalDisplay=display;const simulated={...display,workArea:{...display.workArea,...size}};screen.getPrimaryDisplay=()=>simulated;screen.getDisplayMatching=()=>simulated});
require('../src/main.cjs');
