import {ArrowRight} from 'lucide-react';
import type {Lang} from '@/lib/site';
import {internalLinks,journeyCopy,type LinkPage} from '@/lib/internal-links';
import {NavigationLink} from './NavigationLink';

/** Server-rendered, same-language links: discoverable without clicking menus or running tool JS. */
export function InternalLinks({lang,page,placement='related'}:{lang:Lang;page:LinkPage;placement?:'next'|'related'|'context'}){
 const all=internalLinks(lang,page),c=journeyCopy[lang];
 const links=placement==='next'?all.slice(0,2):placement==='context'?all.filter(l=>l.href.includes('/examples/')).slice(0,2):all.slice(2);
 if(!links.length)return null;
 if(placement==='context')return <aside className="journey-context"><p>{c.context}</p><ul>{links.map(link=><li key={link.id}><NavigationLink href={link.href}>{link.label}</NavigationLink></li>)}</ul></aside>;
 return <nav className={`internal-journey journey-${placement}`} aria-label={placement==='next'?c.next:c.related}><h2>{placement==='next'?c.next:c.related}</h2><ul>{links.map(link=><li key={link.id}><NavigationLink href={link.href}><span>{link.label}</span><ArrowRight size={15} aria-hidden="true"/></NavigationLink></li>)}</ul></nav>;
}
