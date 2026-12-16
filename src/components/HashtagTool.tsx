'use client';
import {useEffect,useMemo,useState} from 'react';
import {Check,Hash,Plus,X} from 'lucide-react';
import type {Lang} from '@/lib/site';
import {hashtagCopy} from '@/lib/hashtag-copy';
import {hashtagCategories,type HashtagCategory} from '@/lib/hashtag-data';
import {detectCategories,suggestHashtags,defaultPicks,cleanHashtags,formatTags,hashtagLimits,type HashtagPlatform} from '@/lib/hashtags';
import {CopyButton} from './CopyButton';

const platformLabels:Record<Exclude<HashtagPlatform,'tiktok'>,string>={instagram:'Instagram',threads:'Threads',youtube:'YouTube'};

export function HashtagTool({lang}:{lang:Lang}){
 const c=hashtagCopy[lang];
 const [topic,setTopic]=useState(''),[chosen,setChosen]=useState<HashtagCategory[]|null>(null),[platform,setPlatform]=useState<HashtagPlatform>('instagram'),[picks,setPicks]=useState<string[]>([]),[paste,setPaste]=useState('');
 const detected=useMemo(()=>detectCategories(lang,topic),[lang,topic]),categories=chosen??detected;
 const groups=useMemo(()=>suggestHashtags(lang,topic,categories),[lang,topic,categories]);
 const limit=hashtagLimits[platform],groupKey=JSON.stringify(groups);
 // New suggestions start with a fresh set of picks sized to the platform. Switching platform keeps the visitor's picks and only warns when they are over the limit.
 useEffect(()=>{setPicks(defaultPicks(groups,limit??5));},[groupKey]);// eslint-disable-line react-hooks/exhaustive-deps
 const cleaned=useMemo(()=>cleanHashtags(paste),[paste]),over=limit!==null&&picks.length>limit;
 const toggle=(tag:string)=>setPicks(p=>p.includes(tag)?p.filter(t=>t!==tag):[...p,tag]);
 const toggleCategory=(cat:HashtagCategory)=>setChosen(()=>categories.includes(cat)?categories.filter(x=>x!==cat):[...categories,cat]);
 const any=groups.input.length+groups.local.length+groups.global.length>0;

 return <section className="tool-panel hashtag-tool" aria-label={c.h1}>
  <label className="hashtag-topic"><span>{c.topic}</span><input value={topic} maxLength={80} placeholder={c.placeholder} onChange={e=>{setTopic(e.target.value);setChosen(null);}}/></label>
  <div className="hashtag-cats" role="group" aria-label={c.categories}><span className="hashtag-label">{c.categories}</span>{hashtagCategories.map(cat=><button type="button" key={cat} aria-pressed={categories.includes(cat)} onClick={()=>toggleCategory(cat)}>{c.cats[cat]}</button>)}</div>
  <div className="hashtag-layout">
   <div className="hashtag-suggestions">
    {!any&&<p className="panel-note">{c.empty}</p>}
    {([['input',c.fromInput],['local',c.local],['global',c.global]] as const).map(([key,title])=>groups[key].length>0&&<div key={key} className="hashtag-group"><h3>{title}</h3><div className="hashtag-chips">{groups[key].map(tag=>{const on=picks.includes(tag);return <button type="button" key={tag} aria-pressed={on} onClick={()=>toggle(tag)}>{on?<Check size={13} aria-hidden="true"/>:<Plus size={13} aria-hidden="true"/>}#{tag}</button>;})}</div></div>)}
   </div>
   <aside className="hashtag-picked">
    <h3>{c.selected}</h3>
    <div className="hashtag-platforms" role="group" aria-label={c.platform}>{(Object.keys(hashtagLimits) as HashtagPlatform[]).map(p=><button type="button" key={p} aria-pressed={platform===p} onClick={()=>setPlatform(p)}>{p==='tiktok'?c.tiktok:platformLabels[p]}</button>)}</div>
    <p className={'hashtag-count'+(over?' over':'')}><Hash size={15} aria-hidden="true"/>{picks.length}{limit!==null&&<> / {limit}</>}</p>
    <div className="hashtag-picked-list">{picks.map(tag=><button type="button" key={tag} onClick={()=>toggle(tag)} aria-label={'#'+tag+' ×'}>#{tag}<X size={12} aria-hidden="true"/></button>)}</div>
    <p className="panel-note">{c.limits[platform]}</p>{over&&<p className="hashtag-over" role="status">{c.over}</p>}
    <div className="feed-actions"><CopyButton text={formatTags(picks)} lang={lang} label={c.copy} className="primary"/><button type="button" className="button" disabled={!picks.length} onClick={()=>setPicks([])}>{c.clearPicks}</button></div>
   </aside>
  </div>
  <div className="hashtag-clean">
   <h3>{c.cleanTitle}</h3><p className="panel-note">{c.cleanHint}</p>
   <textarea value={paste} rows={3} maxLength={3000} placeholder={c.cleanPlaceholder} onChange={e=>setPaste(e.target.value)}/>
   {cleaned.length>0&&<div className="hashtag-clean-result"><p><b>{cleaned.length}</b> {c.cleanCount}</p><p className="hashtag-clean-text">{formatTags(cleaned)}</p><CopyButton text={formatTags(cleaned)} lang={lang} label={c.copy}/></div>}
  </div>
 </section>;
}
