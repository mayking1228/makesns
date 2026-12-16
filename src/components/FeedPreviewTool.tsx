'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeftRight,ChevronLeft,ChevronRight,Download,ImagePlus,Trash2,X} from 'lucide-react';
import type {Lang} from '@/lib/site';
import {feedPreviewCopy} from '@/lib/feed-copy';
import {validatePreviewFiles,movePost,previewRatios,PREVIEW_MAX,type PreviewRatio} from '@/lib/feed';
import {readImage,saveBlob} from '@/lib/images';
import {trackUsage} from '@/lib/analytics-client';

type Post={id:string;url:string};
const SAMPLE_COUNTS=[1284,312];

/** Draws the preview (profile header + grid) to a PNG, cropping each photo to its cell like the app does. */
async function drawPreview(posts:Post[],ratio:PreviewRatio,text:{username:string;name:string;bio:string;posts:string;followers:string;following:string},lang:Lang){
 const W=1080,pad=48,gap=4,cell=(W-gap*2)/3,cellH=cell*previewRatios[ratio],rows=Math.ceil(posts.length/3),head=420,H=head+rows*(cellH+gap);
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=Math.round(H);const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');
 const font='-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans KR","Noto Sans Thai",sans-serif';
 ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.fillStyle='#111';ctx.font=`700 40px ${font}`;ctx.fillText(text.username||'username',pad,80);
 const g=ctx.createLinearGradient(pad,250,pad+170,100);g.addColorStop(0,'#f9b233');g.addColorStop(.5,'#e8435c');g.addColorStop(1,'#9b45c9');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(pad+85,195,85,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(pad+85,195,77,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#e9eee5';ctx.beginPath();ctx.arc(pad+85,195,71,0,Math.PI*2);ctx.fill();ctx.fillStyle='#50784e';ctx.font=`700 64px ${font}`;ctx.textAlign='center';ctx.fillText((text.username||'U').slice(0,1).toUpperCase(),pad+85,218);
 const nums=[posts.length,...SAMPLE_COUNTS],labels=[text.posts,text.followers,text.following];
 nums.forEach((n,i)=>{const x=pad+330+i*230;ctx.fillStyle='#111';ctx.font=`700 38px ${font}`;ctx.fillText(n.toLocaleString(lang),x,190);ctx.font=`400 28px ${font}`;ctx.fillText(labels[i],x,232);});
 ctx.textAlign='left';ctx.fillStyle='#111';ctx.font=`700 30px ${font}`;ctx.fillText(text.name,pad,330);ctx.font=`400 30px ${font}`;text.bio.split('\n').slice(0,2).forEach((line,i)=>ctx.fillText(line,pad,372+i*38));
 for(const [i,post] of posts.entries()){
  const img=await readImage(post.url),x=(i%3)*(cell+gap),y=head+Math.floor(i/3)*(cellH+gap),scale=Math.max(cell/img.naturalWidth,cellH/img.naturalHeight),sw=cell/scale,sh=cellH/scale;
  ctx.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,x,y,cell,cellH);
 }
 const blob=await new Promise<Blob|null>(r=>canvas.toBlob(r,'image/png'));canvas.width=canvas.height=0;if(!blob)throw Error('export');return blob;
}

export function FeedPreviewTool({lang}:{lang:Lang}){
 const c=feedPreviewCopy[lang];
 const [posts,setPosts]=useState<Post[]>([]),[ratio,setRatio]=useState<PreviewRatio>('tall'),[selected,setSelected]=useState<number|null>(null),[drag,setDrag]=useState<number|null>(null);
 const [username,setUsername]=useState('my.feed'),[name,setName]=useState(''),[bio,setBio]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const input=useRef<HTMLInputElement>(null),urls=useRef(new Set<string>());
 useEffect(()=>{const all=urls.current;return ()=>all.forEach(u=>URL.revokeObjectURL(u));},[]);

 function add(files:FileList|null){
  const list=[...(files??[])];if(!list.length)return;const error=validatePreviewFiles(list,posts.length);
  if(error){setNotice(error==='count'?c.errorCount:error==='type'?c.errorType:c.errorSize);return;}
  const added=list.map(f=>{const url=URL.createObjectURL(f);urls.current.add(url);return {id:url,url};});setPosts(p=>[...added,...p]);setNotice('');setSelected(null);
 }
 function drop(index:number){setPosts(p=>{const post=p[index];URL.revokeObjectURL(post.url);urls.current.delete(post.url);return p.filter((_,i)=>i!==index);});setSelected(null);}
 function clear(){posts.forEach(p=>{URL.revokeObjectURL(p.url);urls.current.delete(p.url);});setPosts([]);setSelected(null);}
 function tap(index:number){if(selected===null){setSelected(index);return;}setPosts(p=>movePost(p,selected,index));setSelected(null);}
 async function save(){if(!posts.length||busy)return;setBusy(true);try{saveBlob(await drawPreview(posts,ratio,{username,name,bio,posts:c.posts,followers:c.followers,following:c.following},lang),'feed-preview.png');trackUsage('preview_download',{ratio,count:posts.length});}catch{setNotice(c.errorType);}finally{setBusy(false);}}

 return <section className="tool-panel feed-preview" aria-label={c.h1}>
  <div className="feed-preview-layout">
   <div className="feed-preview-side">
    <button type="button" className="button primary" onClick={()=>input.current?.click()} disabled={posts.length>=PREVIEW_MAX}><ImagePlus size={18} aria-hidden="true"/>{c.add}</button>
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e=>{add(e.target.files);e.target.value='';}}/>
    <span className="feed-hint">{c.addHint} · {posts.length}/{PREVIEW_MAX}</span>
    <label className="feed-field"><span>{c.username}</span><input value={username} maxLength={30} onChange={e=>setUsername(e.target.value)}/></label>
    <label className="feed-field"><span>{c.name}</span><input value={name} maxLength={40} onChange={e=>setName(e.target.value)}/></label>
    <label className="feed-field"><span>{c.bio}</span><textarea value={bio} maxLength={150} rows={2} onChange={e=>setBio(e.target.value)}/></label>
    <fieldset className="feed-seg"><legend>{c.ratio}</legend>{(['tall','square'] as const).map(r=><label key={r}><input type="radio" name="preview-ratio" checked={ratio===r} onChange={()=>setRatio(r)}/><span>{c[r]}</span></label>)}</fieldset>
    <div className="feed-actions">
     <button type="button" className="button" disabled={posts.length<2} onClick={()=>setPosts(p=>[...p].reverse())}><ArrowLeftRight size={16} aria-hidden="true"/>{c.reverse}</button>
     <button type="button" className="button" disabled={!posts.length} onClick={clear}><Trash2 size={16} aria-hidden="true"/>{c.clear}</button>
     <button type="button" className="button primary" disabled={!posts.length||busy} onClick={()=>void save()}><Download size={16} aria-hidden="true"/>{c.save}</button>
    </div>
   </div>
   <div className="feed-phone">
    <div className="feed-phone-screen">
     <p className="feed-phone-user">{username||'username'}</p>
     <div className="feed-phone-head">
      <span className="feed-phone-avatar" aria-hidden="true"><span>{(username||'U').slice(0,1).toUpperCase()}</span></span>
      {[posts.length,...SAMPLE_COUNTS].map((n,i)=><span key={i} className="feed-phone-stat"><b>{n.toLocaleString(lang)}</b>{[c.posts,c.followers,c.following][i]}</span>)}
     </div>
     {name&&<p className="feed-phone-name">{name}</p>}{bio&&<p className="feed-phone-bio">{bio}</p>}
     {posts.length?<ul className={'feed-phone-grid ratio-'+ratio}>
      {posts.map((post,i)=><li key={post.id} className={(selected===i?'selected ':'')+(drag===i?'dragging':'')} draggable onDragStart={()=>setDrag(i)} onDragEnd={()=>setDrag(null)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(drag!==null)setPosts(p=>movePost(p,drag,i));setDrag(null);}}>
       {/* eslint-disable-next-line @next/next/no-img-element */}
       <button type="button" className="feed-post" onClick={()=>tap(i)} aria-pressed={selected===i} aria-label={String(i+1)}><img src={post.url} alt=""/></button>
       <span className="feed-post-tools">
        <button type="button" disabled={i===0} onClick={()=>setPosts(p=>movePost(p,i,i-1))} aria-label={c.moveLeft}><ChevronLeft size={14} aria-hidden="true"/></button>
        <button type="button" onClick={()=>drop(i)} aria-label={c.remove}><X size={14} aria-hidden="true"/></button>
        <button type="button" disabled={i===posts.length-1} onClick={()=>setPosts(p=>movePost(p,i,i+1))} aria-label={c.moveRight}><ChevronRight size={14} aria-hidden="true"/></button>
       </span>
      </li>)}
     </ul>:<button type="button" className="feed-phone-empty" onClick={()=>input.current?.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.files);}}><ImagePlus size={28} aria-hidden="true"/><span>{c.empty}</span></button>}
    </div>
   </div>
  </div>
  <p className="tool-notice" role="status" aria-live="polite">{notice}</p>
 </section>;
}
