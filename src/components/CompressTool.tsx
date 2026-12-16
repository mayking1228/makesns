'use client';
import {useEffect,useRef,useState} from 'react';
import {Download,ImagePlus,Package,Trash2,Zap} from 'lucide-react';
import type {Lang} from '@/lib/site';
import {compressCopy} from '@/lib/media-copy';
import {validateBatch,formatOfType,mimeOf,outName,formatBytes,savedPercent,type OutFormat} from '@/lib/batch-images';
import {maxEdges,fitEdge,encodeToTarget} from '@/lib/compress';
import {readImage,saveBlob} from '@/lib/images';
import {trackUsage} from '@/lib/analytics-client';

type Item={id:string;name:string;type:string;size:number;url:string};
type Result={blob:Blob;format:OutFormat;width:number;height:number};

export function CompressTool({lang}:{lang:Lang}){
 const c=compressCopy[lang];
 const [items,setItems]=useState<Item[]>([]),[format,setFormat]=useState<'keep'|OutFormat>('jpg'),[quality,setQuality]=useState(80),[edge,setEdge]=useState<number>(0),[target,setTarget]=useState('');
 const [results,setResults]=useState<Record<string,Result>>({}),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const input=useRef<HTMLInputElement>(null),urls=useRef(new Set<string>());
 useEffect(()=>{const all=urls.current;return ()=>all.forEach(u=>URL.revokeObjectURL(u));},[]);
 // Any change to the settings makes earlier results stale.
 useEffect(()=>{setResults({});},[format,quality,edge,target]);

 function add(files:FileList|null){const list=[...(files??[])];if(!list.length)return;const error=validateBatch(list,items.length);if(error){setNotice(error==='count'?c.errorCount:error==='type'?c.errorType:c.errorSize);return;}
  const added=list.map(f=>{const url=URL.createObjectURL(f);urls.current.add(url);return {id:url,name:f.name,type:f.type,size:f.size,url};});setItems(p=>[...p,...added]);setNotice('');}
 function clear(){items.forEach(i=>URL.revokeObjectURL(i.url));setItems([]);setResults({});setNotice('');}
 async function compressOne(it:Item):Promise<Result>{
  const img=await readImage(it.url),fmt=format==='keep'?formatOfType(it.type):format,size=fitEdge(img.naturalWidth,img.naturalHeight,edge),canvas=document.createElement('canvas');
  canvas.width=size.width;canvas.height=size.height;const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');
  if(fmt==='jpg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,size.width,size.height);}ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,size.width,size.height);
  const encode=(q:number)=>new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('export')),mimeOf[fmt],q));
  try{const kb=Number(target),blob=kb>0?await encodeToTarget(encode,kb*1024,fmt!=='png',quality/100):await encode(quality/100);return {blob,format:formatOfType(blob.type),...size};}
  finally{canvas.width=canvas.height=0;}
 }
 async function run(){if(busy||!items.length)return;setBusy(true);const next:Record<string,Result>={};try{for(const [i,it] of items.entries()){setNotice(c.preparing+' '+(i+1)+' / '+items.length);next[it.id]=await compressOne(it);setResults({...next});}setNotice(c.done);}catch{setNotice(c.errorDecode);}finally{setBusy(false);}}
 function saveOne(it:Item){const r=results[it.id];if(!r)return;saveBlob(r.blob,outName(it.name,'compressed',r.format));trackUsage('compress_download',{format:r.format,count:1});}
 async function saveAll(){const done=items.filter(it=>results[it.id]);if(!done.length||busy)return;setBusy(true);try{const zip=new (await import('jszip')).default();done.forEach((it,i)=>{const r=results[it.id];zip.file(outName(it.name,'compressed-'+(i+1),r.format),r.blob);});saveBlob(await zip.generateAsync({type:'blob',compression:'STORE'}),'makesns-compressed.zip');trackUsage('compress_download',{format:results[done[0].id].format,count:done.length});}finally{setBusy(false);}}
 const total=items.reduce((n,i)=>n+i.size,0),done=items.filter(i=>results[i.id]),after=done.reduce((n,i)=>n+results[i.id].blob.size,0),before=done.reduce((n,i)=>n+i.size,0);

 return <section className="tool-panel batch-tool" aria-label={c.h1} aria-busy={busy}>
  <div className="batch-head">
   <button type="button" className="button primary" onClick={()=>input.current?.click()} disabled={busy}><ImagePlus size={18} aria-hidden="true"/>{c.add}</button>
   <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e=>{add(e.target.files);e.target.value='';}}/>
   <span className="feed-hint">{c.addHint} · {items.length}/20{items.length>0&&<> · {formatBytes(total,lang)}</>}</span>
   {items.length>0&&<button type="button" className="text-button" onClick={clear} disabled={busy}><Trash2 size={14} aria-hidden="true"/>{c.clear}</button>}
  </div>
  <div className="compress-controls">
   <label className="feed-field"><span>{c.format}</span><select value={format} onChange={e=>setFormat(e.target.value as 'keep'|OutFormat)}><option value="jpg">JPG</option><option value="webp">WebP</option><option value="png">PNG</option><option value="keep">{c.keep}</option></select></label>
   <label className="feed-range"><span>{c.quality}</span><input type="range" min={10} max={100} step={5} value={quality} disabled={format==='png'} onChange={e=>setQuality(Number(e.target.value))}/><b>{format==='png'?'—':quality}</b></label>
   <label className="feed-field"><span>{c.maxEdge}</span><select value={edge} onChange={e=>setEdge(Number(e.target.value))}>{maxEdges.map(m=><option key={m} value={m}>{m?m+' px':c.original}</option>)}</select></label>
   <label className="feed-field"><span>{c.target}</span><input inputMode="numeric" value={target} placeholder="500" onChange={e=>setTarget(e.target.value.replace(/\D/g,'').slice(0,6))} aria-describedby="compress-target-hint"/><small id="compress-target-hint">{c.targetHint}</small></label>
  </div>
  {format==='png'&&<p className="panel-note">{c.qualityNote}</p>}
  {items.length===0?<button type="button" className="feed-drop" onClick={()=>input.current?.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.files);}}><ImagePlus size={32} aria-hidden="true"/><span>{c.add}</span><small>{c.addHint}</small></button>:<>
   <div className="feed-actions compress-run"><button type="button" className="button primary" disabled={busy} onClick={()=>void run()}><Zap size={16} aria-hidden="true"/>{c.compress}</button>{done.length>0&&<><span className="compress-total">{formatBytes(before,lang)} → <b>{formatBytes(after,lang)}</b> ({savedPercent(before,after)}%)</span><button type="button" className="button" disabled={busy} onClick={()=>void saveAll()}><Package size={16} aria-hidden="true"/>{c.saveAll}</button></>}</div>
   <div className="compress-table" role="table">
    <div role="row" className="compress-row head"><span role="columnheader"/><span role="columnheader">{c.sizeBefore}</span><span role="columnheader">{c.sizeAfter}</span><span role="columnheader">{c.saved}</span><span role="columnheader"/></div>
    {items.map(it=>{const r=results[it.id],pct=r?savedPercent(it.size,r.blob.size):null;return <div role="row" className="compress-row" key={it.id}>
     <span role="cell" className="compress-file">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={it.url} alt=""/><span>{it.name}</span></span>
     <span role="cell">{formatBytes(it.size,lang)}</span>
     <span role="cell">{r?<>{formatBytes(r.blob.size,lang)}<small>{r.width}×{r.height} · {r.format.toUpperCase()}</small></>:'—'}</span>
     <span role="cell" className={pct!==null&&pct<0?'compress-worse':''}>{pct===null?'—':pct<0?c.bigger:pct+'%'}</span>
     <span role="cell"><button type="button" className="button" disabled={!r||busy} onClick={()=>saveOne(it)} aria-label={c.save+' '+it.name}><Download size={15} aria-hidden="true"/></button></span>
    </div>;})}
   </div>
  </>}
  <p className="tool-notice" role="status" aria-live="polite">{notice}</p>
 </section>;
}
