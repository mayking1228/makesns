import {SeoGraph} from '@/components/SeoGraph';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';
import {Header,Footer} from '@/components/SiteChrome';
import {copy,isLang,type Lang} from '@/lib/site';
import {commonMetadata} from '@/lib/seo';
import {aboutCopy,familySites} from '@/lib/about';
import {FeedbackForm} from '@/components/FeedbackForm';
const meta=(lang:Lang)=>commonMetadata(lang,'/about/',aboutCopy[lang].title,aboutCopy[lang].description,true);
export async function generateMetadata({params}:{params:Promise<{lang:string}>}){const {lang}=await params;return isLang(lang)?meta(lang):{};}
export default async function About({params}:{params:Promise<{lang:string}>}){const {lang}=await params;if(!isLang(lang))notFound();const m=meta(lang),c=aboutCopy[lang];return <><Header lang={lang} tool="about"/><main id="main" className="site-width privacy-page about-page"><div className="breadcrumbs"><Link href={`/${lang}/`}>{copy[lang].home}</Link><span>›</span><span>{c.nav}</span></div><span className="eyebrow">MAKESNS</span><h1>{c.h1}</h1><p className="about-lead">{c.lead}</p>
<section aria-labelledby="about-story"><h2 id="about-story">{c.storyTitle}</h2>{c.story.map(p=><p key={p}>{p}</p>)}</section>
<section aria-labelledby="about-promise"><h2 id="about-promise">{c.promiseTitle}</h2><ul className="search-tips">{c.promises.map(p=><li key={p}>{p}</li>)}</ul></section>
<section id="request" aria-labelledby="about-request"><h2 id="about-request">{c.requestTitle}</h2><p>{c.request}</p><FeedbackForm lang={lang}/></section>
<section aria-labelledby="about-team"><h2 id="about-team">{c.teamTitle}</h2><p>{c.team}</p><ul className="about-sites">{familySites.map(s=><li key={s.url}><a href={s.url} target="_blank" rel="noopener">{lang==='ko'?s.name:s.latin} <span>{s.host}</span><ArrowUpRight size={14}/></a></li>)}</ul><p>{c.sitesNote}</p><p>{c.closing}</p></section>
<SeoGraph lang={lang} path={`/${lang}/about/`} title={m.title} description={m.description}/></main><Footer lang={lang}/></>;}
