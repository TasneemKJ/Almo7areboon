export interface FeatherCanvas {
 fillStyle(color:number,alpha?:number):unknown;
 fillRect(x:number,y:number,w:number,h:number):unknown;
}

/** Paint a vertical alpha fade with fillStyle+fillRect strips so CanvasRenderer works identically to WebGL (fillGradientStyle renders solid black in Phaser CanvasRenderer). */
export function paintVerticalFeather(
 g:FeatherCanvas,x:number,y:number,w:number,h:number,color:number,topAlpha:number,botAlpha:number,steps=8,
):void {
 if(h<=0||w<=0||typeof g.fillRect!=='function')return;
 const count=Math.max(1,Math.round(steps)),sliceH=h/count;
 for(let i=0;i<count;i++){
  const t=count===1?0.5:i/(count-1),alpha=Math.max(0,Math.min(1,topAlpha+(botAlpha-topAlpha)*t));
  if(alpha<=0.004)continue;
  const sy=y+i*sliceH,sh=i===count-1?Math.max(0,y+h-sy):sliceH+0.5;
  g.fillStyle(color,alpha);g.fillRect(x,sy,w,sh);
 }
}
