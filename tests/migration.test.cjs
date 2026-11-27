const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {migrateConfig}=require('../src/migration.cjs');
test('迁移完整配置并保留正文、布局、权限和会话数据',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'jp-migration-')),legacy=path.join(root,'JoplinTasks'),destination=path.join(root,'JoplinPanes');
 try{fs.mkdirSync(path.join(legacy,'session'),{recursive:true,mode:0o700});const settings=JSON.stringify({token:'fixture',notes:{a:{body:'待上传正文',dirty:true}},layout:{tabs:['a']},density:'ultracompact',autostart:true});fs.writeFileSync(path.join(legacy,'settings.json'),settings,{mode:0o600});fs.writeFileSync(path.join(legacy,'session','Preferences'),'session');assert.equal(migrateConfig(destination),true);assert.equal(fs.existsSync(legacy),false);assert.equal(fs.readFileSync(path.join(destination,'settings.json'),'utf8'),settings);assert.equal(fs.statSync(path.join(destination,'settings.json')).mode&0o777,0o600);assert.equal(fs.readFileSync(path.join(destination,'session','Preferences'),'utf8'),'session');assert.equal(migrateConfig(destination),false)}finally{fs.rmSync(root,{recursive:true,force:true})}
});
test('已有配置优先使用，缺少旧目录时由存储层创建新配置',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'jp-migration-')),destination=path.join(root,'JoplinPanes'),legacy=path.join(root,'JoplinTasks');
 try{assert.equal(migrateConfig(destination),false);fs.mkdirSync(destination);fs.mkdirSync(legacy);fs.writeFileSync(path.join(destination,'settings.json'),'current');fs.writeFileSync(path.join(legacy,'settings.json'),'legacy');assert.equal(migrateConfig(destination),false);assert.equal(fs.readFileSync(path.join(destination,'settings.json'),'utf8'),'current');assert.equal(fs.readFileSync(path.join(legacy,'settings.json'),'utf8'),'legacy')}finally{fs.rmSync(root,{recursive:true,force:true})}
});
