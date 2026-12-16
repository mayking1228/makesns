'use client';
import dynamic from 'next/dynamic';
import {useEffect,useRef,useState,type CSSProperties,type ComponentType} from 'react';
import type {CropperProps} from 'react-easy-crop';
import {Download,ImagePlus,Package} from 'lucide-react';
import type {Lang} from '@/lib/site';
import {feedSplitCopy} from '@/lib/feed-copy';
import {splitRows,splitShapes,splitAspect,splitTiles,tileFileName,type SplitShape,type SplitTile} from '@/lib/feed';
import {validateFiles,readImage,drawImageCanvas,saveBlob,type CropArea} from '@/lib/images';
import {trackUsage} from '@/lib/analytics-client';

// react-easy-crop fills every other prop from its defaultProps; the dynamic wrapper hides that from TypeScript.
const Cropper=dynamic(()=>import('react-easy-crop'),{ssr:false,loading:()=> <span className="crop-loading">…</span>}) as unknown as ComponentType<Partial<CropperProps>>;
type Source={url:string;name:string;width:number;height:number};
type Format='jpg'|'png';

/** CSS background that shows one tile of the source without drawing a canvas. */
function tileStyle(source:Source,tile:SplitTile):CSSProperties{
 const {x,y,width,height}=tile.area,px=source.width-width,py=source.height-height;
 return {backgroundImage:`url("${source.url}")`,backgroundSize:`${source.width/width*100}% ${source.height/height*100}%`,backgroundPosition:`${px>0?x/px*100:0}% ${py>0?y/py*100:0}%`};
}

export function FeedSplitTool({lang}:{lang:Lang}){
 const c=feedSplitCopy[lang];
 const [source,setSource]=useState<Source|null>(null),[rows,setRows]=useState<number>(1),[shape,setShape]=useState<SplitShape>('grid'),[format,setFormat]=useState<Format>('jpg');
 const [crop,setCrop]=useState({x:0,y:0}),[zoom,setZoom]=useState(1),[area,setArea]=useState<CropArea|null>(null),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const input=useRef<HTMLInputElement>(null),busyRef=useRef(false);
 useEffect(()=>()=>{if(source)URL.revokeObjectURL(source.url);},[source]);
 const aspect=splitAspect(rows,shape),tiles=area?splitTiles(area,rows):[];

 async function choose(files:FileList|null){
  const file=files?.[0];if(!file||busyRef.current)return;
  const error=validateFiles([file]);if(error){setNotice(error==='type'?c.errorType:c.errorSize);return;}
  const url=URL.createObjectURL(file);
  try{const img=await readImage(url);setSource({url,name:file.name,width:img.naturalWidth,height:img.naturalHeight});setCrop({x:0,y:0});setZoom(1);setArea(null);setNotice('');}
  catch{URL.revokeObjectURL(url);setNotice(c.errorPixels);}
 }
 async function render(img:HTMLImageElement,tile:SplitTile){
  const s=splitShapes[shape],canvas=document.createElement('canvas'),type=format==='png'?'image/png':'image/jpeg';
  try{drawImageCanvas(img,canvas,{width:s.width,height:s.height,type,mode:'crop',area:tile.area});const blob=await new Promise<Blob|null>(r=>canvas.toBlob(r,type,.92));if(!blob)throw Error('export');return blob;}finally{canvas.width=canvas.height=0;}
 }
 async function save(chosen:SplitTile[]){
  if(!source||busyRef.current||!chosen.length)return;busyRef.current=true;setBusy(true);setNotice(c.preparing);
  try{
   const img=await readImage(source.url);
   if(chosen.length===1){saveBlob(await render(img,chosen[0]),tileFileName(source.name,chosen[0].upload,format));}
   else{const zip=new (await import('jszip')).default();for(const tile of [...chosen].sort((a,b)=>a.upload-b.upload))zip.file(tileFileName(source.name,tile.upload,format),await render(img,tile));saveBlob(await zip.generateAsync({type:'blob'}),tileFileName(source.name,0,'zip').replace('-00.zip','-grid.zip'));}
   trackUsage('split_download',{format,shape,count:chosen.length});setNotice(c.saved);
  }catch{setNotice(c.errorPixels);}
  finally{busyRef.current=false;setBusy(false);}
 }

 return <section className="tool-panel feed-split" aria-label={c.h1}>
  <div className="feed-split-controls">
   <button type="button" className="button primary" onClick={()=>input.current?.click()}><ImagePlus size={18} aria-hidden="true"/>{source?c.change:c.choose}</button>
   <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e=>{void choose(e.target.files);e.target.value='';}}/>
   <span className="feed-hint">{c.dropHint}</span>
   <fieldset className="feed-seg"><legend>{c.rows}</legend>{splitRows.map(n=><label key={n}><input type="radio" name="split-rows" checked={rows===n} onChange={()=>{setRows(n);setArea(null);}}/><span>3×{n}</span></label>)}</fieldset>
   <fieldset className="feed-seg"><legend>{c.shape}</legend>{(['grid','square'] as const).map(s=><label key={s}><input type="radio" name="split-shape" checked={shape===s} onChange={()=>{setShape(s);setArea(null);}}/><span>{c[s]}</span></label>)}</fieldset>
   <p className="feed-note">{c.shapeNote}</p>
  </div>
  {source?<div className="feed-split-layout">
   <div>
    <div className="crop-stage split-stage">
     <Cropper key={source.url+rows+shape} image={source.url} crop={crop} zoom={zoom} aspect={aspect} showGrid={false} classes={{cropAreaClassName:'split-crop-area'}} style={{cropAreaStyle:{'--rows':rows} as CSSProperties}} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={(_,p)=>{if([p.x,p.y,p.width,p.height].every(Number.isFinite)&&p.width>0&&p.height>0)setArea({x:Math.max(0,p.x),y:Math.max(0,p.y),width:Math.min(p.width,source.width),height:Math.min(p.height,source.height)});}}/>
    </div>
    <label className="feed-range"><span>{c.zoom}</span><input type="range" min={1} max={3} step={0.01} value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label>
   </div>
   <div className="feed-split-result">
    <h2>{c.preview}</h2>
    <p className="feed-note">{c.order}</p>
    <div className={'feed-grid feed-grid-'+shape} aria-label={c.tiles}>
     {tiles.map(tile=><figure key={tile.row+'-'+tile.col} className="feed-tile" style={tileStyle(source,tile)}>
      <span className="feed-tile-number" aria-hidden="true">{tile.upload}</span>
      <button type="button" className="feed-tile-save" disabled={busy} onClick={()=>void save([tile])} aria-label={c.save+' '+tile.upload}><Download size={15} aria-hidden="true"/></button>
     </figure>)}
    </div>
    <div className="feed-actions">
     <fieldset className="feed-seg compact"><legend>{c.format}</legend>{(['jpg','png'] as const).map(f=><label key={f}><input type="radio" name="split-format" checked={format===f} onChange={()=>setFormat(f)}/><span>{f.toUpperCase()}</span></label>)}</fieldset>
     <button type="button" className="button primary" disabled={busy||!tiles.length} onClick={()=>void save(tiles)}><Package size={18} aria-hidden="true"/>{c.saveAll}</button>
    </div>
   </div>
  </div>:<button type="button" className="feed-drop" onClick={()=>input.current?.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void choose(e.dataTransfer.files);}}><ImagePlus size={32} aria-hidden="true"/><span>{c.choose}</span><small>{c.dropHint}</small></button>}
  <p className="tool-notice" role="status" aria-live="polite">{notice}</p>
 </section>;
}
