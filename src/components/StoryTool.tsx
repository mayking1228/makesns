'use client';
import {useEffect,useRef,useState} from 'react';
import {Download,ImagePlus,X} from 'lucide-react';
import type {Lang} from '@/lib/site';
import {storyCopy,storyTemplates,type StoryTemplate} from '@/lib/shorts-story-copy';
import {drawStory,palettes} from '@/lib/story';
import {validateBatch} from '@/lib/batch-images';
import {readImage,saveBlob} from '@/lib/images';
import {trackUsage} from '@/lib/analytics-client';

type Fields={title:string;sub:string;label:string;days:number};

export function StoryTool({lang}:{lang:Lang}){
 const c=storyCopy[lang];
 const [template,setTemplate]=useState<StoryTemplate>('birthday'),[palette,setPalette]=useState(0),[format,setFormat]=useState<'png'|'jpg'>('png'),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[fontTick,setFontTick]=useState(0);
 // Each template keeps its own text, so switching back and forth never loses what was typed.
 const [fields,setFields]=useState<Record<StoryTemplate,Fields>>(()=>Object.fromEntries(storyTemplates.map(t=>[t,{title:c.defaults[t].title,sub:c.defaults[t].sub,label:c.defaults[t].label??'',days:7}])) as Record<StoryTemplate,Fields>);
 const [photo,setPhoto]=useState<{url:string;img:HTMLImageElement}|null>(null);
 const canvas=useRef<HTMLCanvasElement>(null),input=useRef<HTMLInputElement>(null),today=useRef(new Date());
 const f=fields[template],set=(patch:Partial<Fields>)=>setFields(old=>({...old,[template]:{...old[template],...patch}}));
 useEffect(()=>{let alive=true;document.fonts.load(`900 80px "Noto Sans JP Variable"`,Object.values(fields).map(x=>x.title+x.sub).join('')).then(()=>{if(alive)setFontTick(t=>t+1);}).catch(()=>{});return ()=>{alive=false;};},[template]);// eslint-disable-line react-hooks/exhaustive-deps
 useEffect(()=>{if(!canvas.current)return;try{drawStory(canvas.current,{template,...f,palette:palettes[palette],photo:photo?.img??null,lang,today:today.current});}catch{setNotice(c.error);}},[template,f,palette,photo,lang,fontTick,c.error]);
 useEffect(()=>()=>{if(photo)URL.revokeObjectURL(photo.url);},[photo]);
 async function choose(files:FileList|null){const file=files?.[0];if(!file)return;if(validateBatch([file])){setNotice(c.error);return;}const url=URL.createObjectURL(file);try{const img=await readImage(url);setPhoto({url,img});setNotice('');}catch{URL.revokeObjectURL(url);setNotice(c.error);}}
 async function save(){if(!canvas.current||busy)return;setBusy(true);setNotice(c.saving);try{const type=format==='png'?'image/png':'image/jpeg',blob=await new Promise<Blob|null>(r=>canvas.current!.toBlob(r,type,.92));if(!blob)throw Error('export');saveBlob(blob,`makesns-story-${template}.${format}`);trackUsage('story_download',{template,format,background:photo?'photo':'color'});setNotice(c.done);}catch{setNotice(c.error);}finally{setBusy(false);}}

 return <section className="tool-panel story-tool" aria-label={c.h1}>
  <div className="story-layout">
   <div className="story-controls">
    <div className="story-templates" role="group" aria-label={c.template}><span className="hashtag-label">{c.template}</span>{storyTemplates.map(t=><button type="button" key={t} aria-pressed={template===t} onClick={()=>setTemplate(t)}>{c.templates[t]}</button>)}</div>
    {template==='notice'&&<label className="feed-field"><span>{c.labelLabel}</span><input value={f.label} maxLength={20} onChange={e=>set({label:e.target.value})}/></label>}
    <label className="feed-field"><span>{c.titleLabel}</span><input value={f.title} maxLength={60} onChange={e=>set({title:e.target.value})}/></label>
    {template==='dday'&&<label className="feed-field"><span>{c.daysLabel}</span><input type="number" min={0} max={999} value={f.days} onChange={e=>set({days:Math.max(0,Math.min(999,Number(e.target.value)||0))})}/></label>}
    <label className="feed-field"><span>{c.subtitleLabel}</span><textarea value={f.sub} rows={template==='notice'?3:2} maxLength={160} onChange={e=>set({sub:e.target.value})}/></label>
    <div className="story-photo"><span className="hashtag-label">{c.photo}</span><button type="button" className="button" onClick={()=>input.current?.click()}><ImagePlus size={16} aria-hidden="true"/>{c.choosePhoto}</button>{photo&&<button type="button" className="text-button" onClick={()=>setPhoto(null)}><X size={14} aria-hidden="true"/>{c.removePhoto}</button>}<input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e=>{void choose(e.target.files);e.target.value='';}}/></div>
    <div className="story-palettes" role="group" aria-label={c.palette}><span className="hashtag-label">{c.palette}</span>{palettes.map((p,i)=><button type="button" key={p.id} aria-pressed={palette===i} aria-label={p.id} onClick={()=>setPalette(i)} style={{background:`linear-gradient(135deg,${p.bg[0]},${p.bg[1]})`,boxShadow:`inset 0 0 0 4px ${p.accent}`}}/>)}</div>
    <fieldset className="feed-seg"><legend>{c.format}</legend>{(['png','jpg'] as const).map(x=><label key={x}><input type="radio" name="story-format" checked={format===x} onChange={()=>setFormat(x)}/><span>{x.toUpperCase()}</span></label>)}</fieldset>
    <button type="button" className="button primary story-save" disabled={busy} onClick={()=>void save()}><Download size={17} aria-hidden="true"/>{c.save} · 1080×1920</button>
   </div>
   <div className="story-preview"><canvas ref={canvas} role="img" aria-label={c.templates[template]}/></div>
  </div>
  <p className="tool-notice" role="status" aria-live="polite">{notice}</p>
 </section>;
}
