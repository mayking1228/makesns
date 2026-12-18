'use client';
import {useEffect,useRef,useState} from 'react';
import {Send} from 'lucide-react';
import type {Lang} from '@/lib/site';
import {feedbackCopy,feedbackEndpoint,feedbackMaxLength} from '@/lib/feedback';

/** Inline feature-request box. Sends only the text, page language and page path to our own server; nothing goes to analytics. */
export function FeedbackForm({lang}:{lang:Lang}){
 const c=feedbackCopy[lang];
 const [text,setText]=useState('');const [busy,setBusy]=useState(false);const [status,setStatus]=useState<{kind:'ok'|'error';text:string}|null>(null);
 const started=useRef(0),trap=useRef<HTMLInputElement>(null);
 useEffect(()=>{started.current=Date.now();},[]);
 const length=[...text].length;
 async function submit(e:React.FormEvent){
  e.preventDefault();if(busy)return;
  if([...text.trim()].length<2){setStatus({kind:'error',text:c.tooShort});return;}
  setBusy(true);setStatus(null);
  try{
   const response=await fetch(feedbackEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,lang,page:window.location.pathname,website:trap.current?.value||'',elapsed:Date.now()-started.current}),signal:AbortSignal.timeout(15000)});
   if(response.ok){setText('');setStatus({kind:'ok',text:c.sent});}
   else setStatus({kind:'error',text:response.status===429?c.limit:response.status===400?c.tooShort:c.error});
  }catch{setStatus({kind:'error',text:c.error});}
  finally{setBusy(false);}
 }
 return <form className="feedback-form" onSubmit={submit} noValidate>
  <label htmlFor="feedback-text">{c.label}</label>
  <textarea id="feedback-text" value={text} onChange={e=>{setText(e.target.value);if(status?.kind==='ok')setStatus(null);}} maxLength={feedbackMaxLength} rows={4} placeholder={c.placeholder} aria-describedby="feedback-hint feedback-status"/>
  <div className="feedback-trap" aria-hidden="true"><label>Website<input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off"/></label></div>
  <div className="feedback-row"><span id="feedback-hint">{c.hint}</span><span className="feedback-count">{length}/{feedbackMaxLength}</span></div>
  <div className="feedback-row"><button type="submit" className="button primary" disabled={busy}><Send size={15}/>{busy?c.sending:c.button}</button><p id="feedback-status" role="status" className={status?.kind==='error'?'feedback-status error':'feedback-status'}>{status?.text||''}</p></div>
 </form>;
}
