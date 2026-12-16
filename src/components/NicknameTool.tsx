'use client';
import {useMemo,useState} from 'react';
import {CopyChip} from './CopyChip';
import {nicknames,type NickMood} from '@/lib/nickname';
import {nicknameCopy} from '@/lib/new-tools-copy';
import type {Lang} from '@/lib/site';
export function NicknameTool({lang}:{lang:Lang}){
 const c=nicknameCopy[lang],[name,setName]=useState(c.sample),[mood,setMood]=useState<NickMood|'all'>('all'),[blank,setBlank]=useState(false);
 const rows=useMemo(()=>nicknames(lang,name,blank).filter(n=>mood==='all'||n.mood===mood),[lang,name,blank,mood]);
 return <div className="tool-panel nickname-tool">
  <label className="field-heading" htmlFor="nickname-input">{c.input}</label>
  <input id="nickname-input" className="big-input" value={name} maxLength={40} placeholder={c.placeholder} onChange={e=>setName(e.target.value)} autoComplete="off" spellCheck={false}/>
  <div className="nickname-controls">
   <div className="symbol-tabs" role="group" aria-label={c.input}>{(['all','cool','cute','simple'] as const).map(m=><button key={m} type="button" data-state={mood===m?'active':'inactive'} aria-pressed={mood===m} onClick={()=>setMood(m)}>{c[m]}</button>)}</div>
   <label className="check-label"><input type="checkbox" checked={blank} onChange={e=>setBlank(e.target.checked)}/>{c.blank}</label>
  </div>
  {rows.length?<div className="chip-grid labeled nickname-grid">{rows.map(r=><CopyChip key={r.value} lang={lang} value={r.value} label={r.length+' '+c.chars}/>)}</div>:<p className="panel-note">{c.empty}</p>}
  <p className="panel-note">{c.note}</p>
 </div>;
}
