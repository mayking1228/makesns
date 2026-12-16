/** Nine anchor positions plus a repeating diagonal pattern. */
export const markPositions=['top-left','top','top-right','left','center','right','bottom-left','bottom','bottom-right'] as const;
export type MarkPosition=typeof markPositions[number];
export type MarkLayout=MarkPosition|'tile';
export type Box={x:number;y:number;width:number;height:number};

/** Where a single mark goes: anchored to one of nine spots, kept `margin` (share of the shorter side) from the edges. */
export function placeMark(imageW:number,imageH:number,markW:number,markH:number,position:MarkPosition,margin=.04):Box{
 if(![imageW,imageH,markW,markH].every(v=>Number.isFinite(v)&&v>0))throw Error('size');
 const m=Math.min(imageW,imageH)*margin,col=position.endsWith('left')?0:position.endsWith('right')?2:1,row=position.startsWith('top')?0:position.startsWith('bottom')?2:1;
 const x=col===0?m:col===2?imageW-markW-m:(imageW-markW)/2,y=row===0?m:row===2?imageH-markH-m:(imageH-markH)/2;
 return {x,y,width:markW,height:markH};
}
/** Centres for a tiled mark: a staggered grid with `gap` (share of the mark size) between copies, covering the whole picture once rotated. */
export function tileCentres(imageW:number,imageH:number,markW:number,markH:number,gap=.9){
 const stepX=markW*(1+gap),stepY=markH*(2.6+gap),reach=Math.hypot(imageW,imageH),out:{x:number;y:number}[]=[];
 for(let row=-Math.ceil(reach/stepY);row<=Math.ceil(reach/stepY);row++)for(let col=-Math.ceil(reach/stepX);col<=Math.ceil(reach/stepX);col++){const x=imageW/2+col*stepX+(row%2?stepX/2:0),y=imageH/2+row*stepY;if(x>-markW-reach/2&&x<imageW+markW+reach/2&&y>-markH-reach/2&&y<imageH+markH+reach/2)out.push({x,y});}
 return out;
}
/** Logo size from a share of the picture's width, keeping the logo's own proportions. */
export function logoSize(imageW:number,logoW:number,logoH:number,share:number){const w=imageW*share;return {width:w,height:w*logoH/logoW};}
