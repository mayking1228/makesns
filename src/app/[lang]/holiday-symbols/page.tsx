import {InternalLinks} from '@/components/InternalLinks';
import {SeoGraph} from '@/components/SeoGraph';
import {CopyChip} from '@/components/CopyChip';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {isLang,copy,type Lang} from '@/lib/site';
import {commonMetadata} from '@/lib/seo';
import {holidayCopy,holidaySets,nameFrames} from '@/lib/holiday-symbols';
import {Header,Footer} from '@/components/SiteChrome';
const meta=(lang:Lang)=>commonMetadata(lang,'/holiday-symbols/',holidayCopy[lang].title,holidayCopy[lang].description);
export async function generateMetadata({params}:{params:Promise<{lang:string}>}){const {lang}=await params;return isLang(lang)?meta(lang):{};}
function Chips({lang,title,values,id}:{lang:Lang;title:string;values:readonly string[];id:string}){return <section id={id} className="search-block" aria-labelledby={id+'-title'}><h2 id={id+'-title'}>{title}</h2><div className="chip-grid">{values.map(v=><CopyChip key={v} lang={lang} value={v}/>)}</div></section>;}
export default async function Page({params}:{params:Promise<{lang:string}>}){const {lang}=await params;if(!isLang(lang))notFound();const m=meta(lang),c=holidayCopy[lang];return <><Header lang={lang} tool="holiday-symbols"/><main id="main" className="site-width tool-page"><div className="breadcrumbs"><Link href={`/${lang}/`}>{copy[lang].home}</Link><span>›</span><span>{c.nav}</span></div><div className="tool-page-heading"><div><h1>{c.h1}</h1><p>{c.intro}</p></div><span className="free-pill">{copy[lang].free}</span></div>
<Chips lang={lang} id="christmas" title={c.christmas} values={holidaySets.christmas}/>
<Chips lang={lang} id="new-year" title={c.newYear} values={holidaySets.newYear}/>
<Chips lang={lang} id="marks" title={c.marks} values={holidaySets.marks}/>
<Chips lang={lang} id="combos" title={c.combos} values={holidaySets.combos}/>
<Chips lang={lang} id="dividers" title={c.dividers} values={holidaySets.dividers}/>
<section id="names" className="search-block" aria-labelledby="names-title"><h2 id="names-title">{c.names}</h2><p className="search-intro">{c.namesNote}</p><div className="chip-grid combos">{nameFrames(c.sample).map(v=><CopyChip key={v} lang={lang} value={v}/>)}</div></section>
<section id="greetings" className="search-block" aria-labelledby="greetings-title"><h2 id="greetings-title">{c.greetings}</h2><div className="chip-grid combos">{c.greetingList.map(v=><CopyChip key={v} lang={lang} value={v}/>)}</div></section>
<InternalLinks lang={lang} page="holiday-symbols" placement="next"/>
<section className="search-block"><h2>{c.howto}</h2><ol className="search-steps">{c.steps.map(s=><li key={s}>{s}</li>)}</ol><h3>{c.tipsTitle}</h3><ul className="search-tips">{c.tips.map(t=><li key={t}>{t}</li>)}</ul><div className="search-faq"><h3>{c.faqTitle}</h3>{c.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
<InternalLinks lang={lang} page="holiday-symbols"/><SeoGraph lang={lang} path={`/${lang}/holiday-symbols/`} title={m.title} description={m.description} application/></main><Footer lang={lang}/></>;}
