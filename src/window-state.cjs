const WINDOW_SIZES={main:{width:1200,height:800,minWidth:520,minHeight:350},settings:{width:700,height:720,minWidth:500,minHeight:450},picker:{width:850,height:720,minWidth:500,minHeight:450}};
function fitWindow(preferred,workArea,minimum,anchor=workArea){
 // Leave room for native decorations and fractional display scaling.
 const margin=24;
 const maxWidth=Math.max(1,Math.floor(workArea.width-margin*2));
 const maxHeight=Math.max(1,Math.floor(workArea.height-margin*2));
 const minWidth=Math.min(minimum.minWidth,maxWidth),minHeight=Math.min(minimum.minHeight,maxHeight);
 const width=Math.round(Math.max(minWidth,Math.min(maxWidth,preferred.width)));
 const height=Math.round(Math.max(minHeight,Math.min(maxHeight,preferred.height)));
 const clamp=(value,low,high)=>Math.round(Math.max(low,Math.min(high,value)));
 const x=Number.isFinite(preferred.x)?preferred.x:anchor.x+(anchor.width-width)/2;
 const y=Number.isFinite(preferred.y)?preferred.y:anchor.y+(anchor.height-height)/2;
 return {width,height,minWidth,minHeight,x:clamp(x,workArea.x+margin,workArea.x+workArea.width-margin-width),y:clamp(y,workArea.y+margin,workArea.y+workArea.height-margin-height)};
}
module.exports={WINDOW_SIZES,fitWindow};
