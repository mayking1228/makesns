'use client';
import {useMemo,useState} from 'react';
import {CopyChip} from './CopyChip';
import {invisibleCopy} from '@/lib/new-tools-copy';
import {invisibleChars,findInvisible} from '@/lib/invisible';
import type {Lang} from '@/lib/site';
export function InvisibleTool({lang}:{lang:Lang}){
 const c=invisibleCopy[lang],[pick,setPick]=useState(0),[count,setCount]=useState(5),[probe,setProbe]=useState('');
 const n=Math.min(50,Math.max(1,Math.round(Number(count)||1))),repeated=invisibleChars[pick].repeat(n),found=useMemo(()=>findInvisible(probe),[probe]);
 return <div className="tool-panel invisible-tool">
  <h2 className="tool-subheading">{c.chars}</h2>
  <div className="chip-grid labeled">{invisibleChars.map((ch,i)=><CopyChip key={ch} lang={lang} value={ch} label={c.names[i].name} note={c.names[i].note} invisible/>)}</div>
  <h2 className="tool-subheading">{c.repeat}</h2>
  <p className="panel-note">{c.repeatHint}</p>
  <div className="invisible-repeat">
   <select aria-label={c.chars} value={pick} onChange={e=>setPick(Number(e.target.value))}>{invisibleChars.map((ch,i)=><option key={ch} value={i}>{c.names[i].name}</option>)}</select>
   <label className="check-label">{c.count}<input type="number" min={1} max={50} value={count} onChange={e=>setCount(Number(e.target.value))}/></label>
   <CopyChip lang={lang} value={repeated} label={n+c.copyRepeat} invisible/>
  </div>
  <h2 className="tool-subheading">{c.checker}</h2>
  <p className="panel-note">{c.checkerHint}</p>
  <textarea className="invisible-probe" value={probe} onChange={e=>setProbe(e.target.value)} rows={3} aria-label={c.checker}/>
  <p className="invisible-result" role="status">{probe?(found.length?`${c.found}: ${found.length} · ${[...new Set(found)].map(cp=>'U+'+cp.toString(16).toUpperCase().padStart(4,'0')).join(', ')}`:c.none):''}</p>
 </div>;
}
