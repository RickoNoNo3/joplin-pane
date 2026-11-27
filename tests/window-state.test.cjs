const {test}=require('node:test'),assert=require('node:assert/strict');
const {WINDOW_SIZES,fitWindow}=require('../src/window-state.cjs');
test('默认窗口尺寸及低分辨率工作区限制',()=>{
 assert.deepEqual([WINDOW_SIZES.main.width,WINDOW_SIZES.main.height],[1200,800]);assert.deepEqual([WINDOW_SIZES.settings.width,WINDOW_SIZES.settings.height],[700,720]);assert.deepEqual([WINDOW_SIZES.picker.width,WINDOW_SIZES.picker.height],[850,720]);
 for(const [width,height]of [[1920,1080],[1366,728],[1024,728],[800,560],[640,440],[480,320]])for(const [kind,size]of Object.entries(WINDOW_SIZES)){
  const area={x:0,y:0,width,height};const b=fitWindow(size,area,size);assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=width&&b.y+b.height<=height,kind);assert.ok(b.minWidth<=b.width&&b.minHeight<=b.height);assert.ok(b.width<=size.width&&b.height<=size.height);
 }
});
test('恢复超大或离屏窗口到当前显示器，支持负坐标副屏',()=>{
 for(const area of [{x:0,y:0,width:800,height:560},{x:-1024,y:0,width:1024,height:728}]){
  const b=fitWindow({x:9000,y:9000,width:2000,height:1600},area,WINDOW_SIZES.main);assert.ok(b.x>=area.x&&b.y>=area.y);assert.ok(b.x+b.width<=area.x+area.width&&b.y+b.height<=area.y+area.height);
 }
});
test('对话框以父窗口为中心，靠近屏幕边缘时限制到工作区',()=>{
 const area={x:0,y:0,width:1024,height:728},parent={x:100,y:30,width:800,height:650};const b=fitWindow(WINDOW_SIZES.settings,area,WINDOW_SIZES.settings,parent);assert.equal(b.x,150);assert.ok(b.y>=12&&b.y+b.height<=716);
});
