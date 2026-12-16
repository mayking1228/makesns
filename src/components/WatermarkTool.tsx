'use client';
import {useEffect,useRef,useState} from 'react';
import {Download,ImagePlus,Package,Trash2,Grid3x3} from 'lucide-react';
import type {Lang} from '@/lib/site';
import {watermarkCopy} from '@/lib/media-copy';
import {validateBatch,formatOfType,mimeOf,outName,type OutFormat} from '@/lib/batch-images';
import {markPositions,placeMark,tileCentres,logoSize,type MarkLayout} from '@/lib/watermark';
import {readImage,saveBlob} from '@/lib/images';
import {trackUsage} from '@/lib/analytics-client';

type Item={id:string;name:string;type:string;url:string};
type Settings={mark:'text'|'logo';text:string;color:'white'|'black';textSize:number;logoSize:number;opacity:number;layout:MarkLayout};
const arrows=['↖','↑','↗','←','•','→','↙','↓','↘'];

/** Draws the photo and its watermark onto `canvas` at `scale` (1 for export, smaller for the preview). */
function drawMarked(canvas:HTMLCanvasElement,img:HTMLImageElement,logo:HTMLImageElement|null,s:Settings,scale:number,opaque:boolean){
 const W=Math.max(1,Math.round(img.naturalWidth*scale)),H=Math.max(1,Math.round(img.naturalHeight*scale));canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');if(opaque){ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);}ctx.drawImage(img,0,0,W,H);
 let mw:number,mh:number,paint:(x:number,y:number)=>void;
 if(s.mark==='logo'){if(!logo)return;const size=logoSize(W,logo.naturalWidth,logo.naturalHeight,s.logoSize/100);mw=size.width;mh=size.height;paint=(x,y)=>ctx.drawImage(logo,x,y,mw,mh);}
 else{const text=s.text.trim();if(!text)return;const px=Math.max(8,W*s.textSize/100);ctx.font=`700 ${px}px -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans KR","Noto Sans JP","Noto Sans Thai",sans-serif`;ctx.textBaseline='top';mw=ctx.measureText(text).width;mh=px*1.15;
  ctx.fillStyle=s.color==='white'?'#ffffff':'#111111';ctx.shadowColor=s.color==='white'?'rgba(0,0,0,.45)':'rgba(255,255,255,.4)';ctx.shadowBlur=px*.12;paint=(x,y)=>ctx.fillText(text,x,y);}
 ctx.globalAlpha=s.opacity/100;
 if(s.layout==='tile'){for(const c of tileCentres(W,H,mw,mh)){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(-Math.PI/6);paint(-mw/2,-mh/2);ctx.restore();}}
 else{const b=placeMark(W,H,mw,mh,s.layout);paint(b.x,b.y);}
 ctx.globalAlpha=1;ctx.shadowBlur=0;
}

export function WatermarkTool({lang}:{lang:Lang}){
 const c=watermarkCopy[lang];
 const [items,setItems]=useState<Item[]>([]),[active,setActive]=useState(0),[logo,setLogo]=useState<{url:string;img:HTMLImageElement}|null>(null),[format,setFormat]=useState<'keep'|OutFormat>('keep'),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const [s,setS]=useState<Settings>({mark:'text',text:'@my.account',color:'white',textSize:4,logoSize:18,opacity:60,layout:'bottom-right'});
 const [photo,setPhoto]=useState<{id:string;img:HTMLImageElement}|null>(null);
 const input=useRef<HTMLInputElement>(null),logoInput=useRef<HTMLInputElement>(null),preview=useRef<HTMLCanvasElement>(null),urls=useRef(new Set<string>());
 useEffect(()=>{const all=urls.current;return ()=>all.forEach(u=>URL.revokeObjectURL(u));},[]);
 const item=items[active];
 useEffect(()=>{let alive=true;if(!item){setPhoto(null);return;}readImage(item.url).then(img=>{if(alive)setPhoto({id:item.id,img});}).catch(()=>{if(alive)setNotice(c.errorDecode);});return ()=>{alive=false;};},[item?.id]);// eslint-disable-line react-hooks/exhaustive-deps
 useEffect(()=>{if(!preview.current||!photo)return;const scale=Math.min(1,720/Math.max(photo.img.naturalWidth,photo.img.naturalHeight));drawMarked(preview.current,photo.img,logo?.img??null,s,scale,false);},[photo,logo,s]);
 const set=(patch:Partial<Settings>)=>setS(old=>({...old,...patch}));

 function add(files:FileList|null){const list=[...(files??[])];if(!list.length)return;const error=validateBatch(list,items.length);if(error){setNotice(error==='count'?c.errorCount:error==='type'?c.errorType:c.errorSize);return;}
  const added=list.map(f=>{const url=URL.createObjectURL(f);urls.current.add(url);return {id:url,name:f.name,type:f.type,url};});setItems(p=>[...p,...added]);setNotice('');}
 async function chooseLogo(files:FileList|null){const f=files?.[0];if(!f)return;if(validateBatch([f])){setNotice(c.errorType);return;}const url=URL.createObjectURL(f);urls.current.add(url);try{const img=await readImage(url);if(logo)URL.revokeObjectURL(logo.url);setLogo({url,img});set({mark:'logo'});setNotice('');}catch{setNotice(c.errorDecode);}}
 function clear(){items.forEach(i=>URL.revokeObjectURL(i.url));setItems([]);setActive(0);setNotice('');}
 async function render(it:Item){const img=await readImage(it.url),fmt=format==='keep'?formatOfType(it.type):format,canvas=document.createElement('canvas');try{drawMarked(canvas,img,logo?.img??null,s,1,fmt==='jpg');const blob=await new Promise<Blob|null>(r=>canvas.toBlob(r,mimeOf[fmt],.92));if(!blob)throw Error('export');return {blob,fmt:formatOfType(blob.type)};}finally{canvas.width=canvas.height=0;}}
 async function save(all:boolean){
  if(busy||!item)return;if(s.mark==='logo'&&!logo){setNotice(c.noLogo);return;}setBusy(true);setNotice(c.preparing);
  try{const chosen=all?items:[item];let fmt:OutFormat='jpg';
   if(chosen.length===1){const r=await render(chosen[0]);fmt=r.fmt;saveBlob(r.blob,outName(chosen[0].name,'watermark',r.fmt));}
   else{const zip=new (await import('jszip')).default();for(const [i,it] of chosen.entries()){setNotice(c.preparing+' '+(i+1)+' / '+chosen.length);const r=await render(it);fmt=r.fmt;zip.file(outName(it.name,'watermark-'+(i+1),r.fmt),r.blob);}saveBlob(await zip.generateAsync({type:'blob',compression:'STORE'}),'makesns-watermark.zip');}
   trackUsage('watermark_download',{mark:s.mark,layout:s.layout==='tile'?'tile':'single',format:fmt,count:chosen.length});setNotice(c.done);
  }catch{setNotice(c.errorDecode);}finally{setBusy(false);}
 }

 return <section className="tool-panel batch-tool" aria-label={c.h1} aria-busy={busy}>
  <div className="batch-head">
   <button type="button" className="button primary" onClick={()=>input.current?.click()} disabled={busy}><ImagePlus size={18} aria-hidden="true"/>{c.add}</button>
   <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e=>{add(e.target.files);e.target.value='';}}/>
   <span className="feed-hint">{c.addHint} · {items.length}/20</span>
   {items.length>0&&<button type="button" className="text-button" onClick={clear} disabled={busy}><Trash2 size={14} aria-hidden="true"/>{c.clear}</button>}
  </div>
  {items.length===0?<button type="button" className="feed-drop" onClick={()=>input.current?.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.files);}}><ImagePlus size={32} aria-hidden="true"/><span>{c.add}</span><small>{c.addHint}</small></button>:<>
   <div className="batch-thumbs">{items.map((it,i)=><button type="button" key={it.id} aria-pressed={i===active} onClick={()=>setActive(i)} title={it.name}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={it.url} alt=""/></button>)}</div>
   <div className="batch-layout">
    <div className="batch-preview"><canvas ref={preview} role="img" aria-label={c.preview}/></div>
    <div className="batch-controls">
     <fieldset className="feed-seg"><legend>{c.mark}</legend>{(['text','logo'] as const).map(m=><label key={m}><input type="radio" name="wm-mark" checked={s.mark===m} onChange={()=>set({mark:m})}/><span>{c[m]}</span></label>)}</fieldset>
     {s.mark==='text'?<><label className="feed-field"><span>{c.textLabel}</span><input value={s.text} maxLength={60} placeholder={c.textPlaceholder} onChange={e=>set({text:e.target.value})}/></label>
      <fieldset className="feed-seg"><legend>{c.color}</legend>{(['white','black'] as const).map(col=><label key={col}><input type="radio" name="wm-color" checked={s.color===col} onChange={()=>set({color:col})}/><span>{c[col]}</span></label>)}</fieldset>
      <label className="feed-range"><span>{c.size}</span><input type="range" min={2} max={15} step={.5} value={s.textSize} onChange={e=>set({textSize:Number(e.target.value)})}/></label></>
     :<><div className="batch-logo"><button type="button" className="button" onClick={()=>logoInput.current?.click()}>{c.chooseLogo}</button>{logo&&/* eslint-disable-next-line @next/next/no-img-element */<img src={logo.url} alt=""/>}<input ref={logoInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e=>{void chooseLogo(e.target.files);e.target.value='';}}/></div><p className="panel-note">{c.logoHint}</p>
      <label className="feed-range"><span>{c.size}</span><input type="range" min={5} max={50} step={1} value={s.logoSize} onChange={e=>set({logoSize:Number(e.target.value)})}/></label></>}
     <label className="feed-range"><span>{c.opacity}</span><input type="range" min={10} max={100} step={5} value={s.opacity} onChange={e=>set({opacity:Number(e.target.value)})}/><b>{s.opacity}%</b></label>
     <div className="batch-position" role="group" aria-label={c.position}><span className="hashtag-label">{c.position}</span><div className="position-grid">{markPositions.map((p,i)=><button type="button" key={p} aria-pressed={s.layout===p} aria-label={c.positions[i]} title={c.positions[i]} onClick={()=>set({layout:p})}>{arrows[i]}</button>)}</div><button type="button" className="position-tile" aria-pressed={s.layout==='tile'} onClick={()=>set({layout:'tile'})}><Grid3x3 size={15} aria-hidden="true"/>{c.tile}</button></div>
     <label className="feed-field"><span>{c.format}</span><select value={format} onChange={e=>setFormat(e.target.value as 'keep'|OutFormat)}><option value="keep">{c.keep}</option><option value="jpg">JPG</option><option value="png">PNG</option><option value="webp">WebP</option></select></label>
     <div className="feed-actions"><button type="button" className="button" disabled={busy} onClick={()=>void save(false)}><Download size={16} aria-hidden="true"/>{c.save}</button><button type="button" className="button primary" disabled={busy} onClick={()=>void save(true)}><Package size={16} aria-hidden="true"/>{c.saveAll}</button></div>
    </div>
   </div>
  </>}
  <p className="tool-notice" role="status" aria-live="polite">{notice}</p>
 </section>;
}
