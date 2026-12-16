import type {StoryTemplate} from './shorts-story-copy';

export const STORY_W=1080,STORY_H=1920;
export type Palette={id:string;bg:[string,string];accent:string;ink:string;paper:string};
export const palettes:readonly Palette[]=[
 {id:'peach',bg:['#ffd9cc','#ffb3c8'],accent:'#e8436a',ink:'#3a1d2b',paper:'#fffaf7'},
 {id:'mint',bg:['#d8f5e5','#a8e6cf'],accent:'#1f8a5b',ink:'#123b2a',paper:'#f8fffb'},
 {id:'sky',bg:['#dbeeff','#b7d3ff'],accent:'#2f6fd6',ink:'#142a4f',paper:'#f8fbff'},
 {id:'night',bg:['#1f2140','#43306b'],accent:'#ffcf5c',ink:'#ffffff',paper:'#2b2d55'},
 {id:'lemon',bg:['#fff6c7','#ffe08a'],accent:'#f08c00',ink:'#3d2a00',paper:'#fffdf3'},
];
export type StoryInput={template:StoryTemplate;title:string;sub:string;label:string;days:number;palette:Palette;photo:HTMLImageElement|null;lang:string;today:Date};

/** Splits text for line breaking: words where the language uses spaces, otherwise word-like pieces (Thai, Japanese) or characters. */
export function segments(text:string,lang:string):string[]{
 const Seg=(Intl as unknown as {Segmenter?:new(l:string,o:{granularity:'word'})=>{segment(t:string):Iterable<{segment:string}>}}).Segmenter;
 if(/\s/.test(text.trim()))return text.split(/(\s+)/).filter(Boolean);
 if(Seg)return [...new Seg(lang,{granularity:'word'}).segment(text)].map(s=>s.segment);
 return [...text];
}
/** Greedy line wrapping by measured width; explicit line breaks are kept, and at most `maxLines` lines are returned. */
export function wrapLines(text:string,maxWidth:number,measure:(s:string)=>number,lang:string,maxLines=4):string[]{
 const out:string[]=[];
 for(const para of text.split('\n')){let line='';for(const piece of segments(para,lang)){const next=line+piece;if(line&&measure(next.trimEnd())>maxWidth){out.push(line.trimEnd());line=piece.trimStart();}else line=next;}out.push(line.trimEnd());}
 return out.slice(0,maxLines);
}
/** Countdown label: D-7, D-Day on the day. */
export function dayLabel(days:number){const n=Math.max(0,Math.min(999,Math.round(days)));return n===0?'D-Day':`D-${n}`;}

const FONT='"Noto Sans JP Variable","Noto Sans KR","Noto Sans Thai",-apple-system,"Segoe UI",sans-serif';
function cover(ctx:CanvasRenderingContext2D,img:HTMLImageElement,w:number,h:number){const s=Math.max(w/img.naturalWidth,h/img.naturalHeight),sw=w/s,sh=h/s;ctx.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,0,0,w,h);}
function round(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function text(ctx:CanvasRenderingContext2D,value:string,x:number,y:number,size:number,weight:number,color:string,maxWidth:number,lang:string,maxLines=3,shadow=false){
 ctx.font=`${weight} ${size}px ${FONT}`;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
 if(shadow){ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=size*.18;}
 const lines=wrapLines(value,maxWidth,s=>ctx.measureText(s).width,lang,maxLines),lh=size*1.22,top=y-(lines.length-1)*lh/2;
 lines.forEach((l,i)=>ctx.fillText(l,x,top+i*lh));ctx.shadowBlur=0;return lines.length*lh;
}

/** Draws one story template at 1080×1920. A photo, when given, becomes the background with an overlay that keeps text readable. */
export function drawStory(canvas:HTMLCanvasElement,s:StoryInput){
 canvas.width=STORY_W;canvas.height=STORY_H;const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');const W=STORY_W,H=STORY_H,p=s.palette,photo=s.photo;
 const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,p.bg[0]);g.addColorStop(1,p.bg[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(photo)cover(ctx,photo,W,H);
 const onPhoto=Boolean(photo),ink=onPhoto?'#ffffff':p.ink;
 switch(s.template){
  case 'birthday':{
   if(onPhoto){ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(0,0,W,H);}
   let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
   for(let i=0;i<70;i++){ctx.fillStyle=[p.accent,'#ffffff',p.bg[1],'#ffd166'][i%4];ctx.globalAlpha=.85;const x=rnd()*W,y=rnd()*H*.55+(rnd()<.5?0:H*.6);if(i%3){ctx.beginPath();ctx.arc(x,y,6+rnd()*10,0,Math.PI*2);ctx.fill();}else{ctx.save();ctx.translate(x,y);ctx.rotate(rnd()*Math.PI);ctx.fillRect(-14,-5,28,10);ctx.restore();}}
   ctx.globalAlpha=1;
   [[300,430,p.accent],[540,360,'#ffd166'],[780,430,onPhoto?'#ffffff':p.paper]].forEach(([x,y,c])=>{ctx.fillStyle=c as string;ctx.beginPath();ctx.ellipse(x as number,y as number,82,104,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=onPhoto?'rgba(255,255,255,.8)':p.ink;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x as number,(y as number)+104);ctx.quadraticCurveTo((x as number)+30,(y as number)+200,x as number,(y as number)+300);ctx.stroke();});
   text(ctx,s.title,W/2,960,124,900,ink,900,s.lang,3,onPhoto);text(ctx,s.sub,W/2,1200,56,600,ink,860,s.lang,3,onPhoto);break;}
  case 'notice':{
   if(onPhoto){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,W,H);}
   ctx.fillStyle=p.paper;ctx.shadowColor='rgba(0,0,0,.18)';ctx.shadowBlur=40;round(ctx,90,560,900,820,52);ctx.fill();ctx.shadowBlur=0;
   ctx.font=`800 46px ${FONT}`;const lw=Math.min(700,ctx.measureText(s.label).width+90);ctx.fillStyle=p.accent;round(ctx,(W-lw)/2,520,lw,88,44);ctx.fill();text(ctx,s.label,W/2,564,46,800,'#ffffff',640,s.lang,1);
   text(ctx,s.title,W/2,800,80,900,p.ink,780,s.lang,3);ctx.fillStyle=p.accent;ctx.fillRect(W/2-60,930,120,8);text(ctx,s.sub,W/2,1130,48,500,p.ink,780,s.lang,5);break;}
  case 'qna':{
   if(onPhoto){ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(0,0,W,H);}
   const x=130,w=820,y=700;ctx.shadowColor='rgba(0,0,0,.2)';ctx.shadowBlur=40;ctx.fillStyle='#ffffff';round(ctx,x,y,w,420,48);ctx.fill();ctx.shadowBlur=0;
   ctx.save();round(ctx,x,y,w,420,48);ctx.clip();const hg=ctx.createLinearGradient(x,y,x+w,y+200);hg.addColorStop(0,p.accent);hg.addColorStop(1,p.id==='night'?'#7b5cff':p.ink);ctx.fillStyle=hg;ctx.fillRect(x,y,w,200);ctx.restore();
   text(ctx,s.title,W/2,y+100,60,800,'#ffffff',w-80,s.lang,2);ctx.fillStyle='#f1f1f4';round(ctx,x+50,y+250,w-100,120,30);ctx.fill();text(ctx,s.sub,W/2,y+310,44,500,'#8a8a96',w-160,s.lang,1);break;}
  case 'daily':{
   const band=ctx.createLinearGradient(0,H*.62,0,H);band.addColorStop(0,'rgba(0,0,0,0)');band.addColorStop(1,onPhoto?'rgba(0,0,0,.6)':'rgba(0,0,0,.12)');ctx.fillStyle=band;ctx.fillRect(0,H*.62,W,H*.38);
   const date=new Intl.DateTimeFormat(s.lang,{year:'numeric',month:'long',day:'numeric',weekday:'short'}).format(s.today);
   ctx.textAlign='left';ctx.textBaseline='top';ctx.font=`800 52px ${FONT}`;ctx.fillStyle=ink;if(onPhoto){ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=12;}ctx.fillText(date,90,230);ctx.shadowBlur=0;ctx.fillStyle=onPhoto?'#ffffff':p.accent;ctx.fillRect(90,310,90,8);
   text(ctx,s.title,W/2,1500,92,900,onPhoto?'#ffffff':p.ink,900,s.lang,2,onPhoto);text(ctx,s.sub,W/2,1650,52,500,onPhoto?'#ffffff':p.ink,900,s.lang,2,onPhoto);break;}
  case 'dday':{
   if(onPhoto){ctx.fillStyle='rgba(0,0,0,.38)';ctx.fillRect(0,0,W,H);}
   text(ctx,s.title,W/2,720,68,800,ink,900,s.lang,2,onPhoto);text(ctx,dayLabel(s.days),W/2,940,260,900,onPhoto?'#ffffff':p.accent,1000,s.lang,1,onPhoto);
   ctx.strokeStyle=onPhoto?'rgba(255,255,255,.85)':p.ink;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(W/2-120,1110);ctx.lineTo(W/2+120,1110);ctx.stroke();text(ctx,s.sub,W/2,1200,58,600,ink,900,s.lang,2,onPhoto);break;}
  case 'sale':{
   ctx.fillStyle=onPhoto?'rgba(0,0,0,.35)':p.accent;ctx.fillRect(0,0,W,H);if(!onPhoto){ctx.save();ctx.globalAlpha=.14;ctx.fillStyle=p.paper;for(let x=-H;x<W;x+=120){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+60,0);ctx.lineTo(x+60+H,H);ctx.lineTo(x+H,H);ctx.closePath();ctx.fill();}ctx.restore();}
   ctx.strokeStyle='#ffffff';ctx.lineWidth=8;ctx.setLineDash([26,18]);round(ctx,110,620,860,680,40);ctx.stroke();ctx.setLineDash([]);
   text(ctx,s.title,W/2,880,190,900,'#ffffff',800,s.lang,2,true);text(ctx,s.sub,W/2,1120,60,700,'#ffffff',760,s.lang,3,true);break;}
 }
 ctx.textAlign='left';ctx.textBaseline='alphabetic';
}
