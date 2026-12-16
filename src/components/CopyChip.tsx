'use client';
import {useEffect,useRef,useState} from 'react';
import {Check,Copy} from 'lucide-react';
import {copyText} from '@/lib/clipboard';
import {trackUsage} from '@/lib/analytics-client';
import {copy,type Lang} from '@/lib/site';

/** One-tap copy for a symbol, blank character or ready-made phrase. Only the selection is copied; nothing is stored. */
export function CopyChip({lang,value,label,note,invisible=false}:{lang:Lang;value:string;label?:string;note?:string;invisible?:boolean}){
 const [state,setState]=useState<''|'done'|'error'>(''),timer=useRef<ReturnType<typeof setTimeout>|null>(null),c=copy[lang];
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 async function run(){const ok=await copyText(value);setState(ok?'done':'error');if(ok)trackUsage('copy_complete');if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>setState(''),2000);}
 return <button type="button" className={'copy-chip'+(invisible?' invisible-chip':'')+(label?' labeled':'')} onClick={run} aria-label={`${c.copy}: ${label||value}`}>
  <span className="chip-value" aria-hidden="true">{invisible?<span className="blank-box">{value.includes('\n')?'↵ ↵ ↵':'␣'}</span>:value}</span>
  {label&&<span className="chip-label">{label}{note&&<small>{note}</small>}</span>}
  <span className="chip-state" role="status">{state==='done'?<><Check size={13}/>{c.copied}</>:state==='error'?c.copyError:<Copy size={13} aria-hidden="true"/>}</span>
 </button>;
}
