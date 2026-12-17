import {InternalLinks} from '@/components/InternalLinks';
import {ToolGuideSection} from '@/components/ToolGuideSection';
import {invisibleGuide} from '@/lib/guides/last-tools';
import {SeoGraph} from '@/components/SeoGraph';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {isLang,copy} from '@/lib/site';
import {commonMetadata} from '@/lib/seo';
import {invisibleCopy} from '@/lib/new-tools-copy';
import {Header,Footer} from '@/components/SiteChrome';
import {InvisibleTool} from '@/components/InvisibleTool';
import {platformChars,codeLabel} from '@/lib/invisible';
const meta=(lang:Parameters<typeof commonMetadata>[0])=>commonMetadata(lang,'/invisible-character/',invisibleCopy[lang].title,invisibleCopy[lang].description);
export async function generateMetadata({params}:{params:Promise<{lang:string}>}){const {lang}=await params;return isLang(lang)?meta(lang):{};}
export default async function Page({params}:{params:Promise<{lang:string}>}){const {lang}=await params;if(!isLang(lang))notFound();const m=meta(lang),c=invisibleCopy[lang];return <><Header lang={lang} tool="invisible-character"/><main id="main" className="site-width tool-page"><div className="breadcrumbs"><Link href={`/${lang}/`}>{copy[lang].home}</Link><span>›</span><span>{c.nav}</span></div><div className="tool-page-heading"><div><h1>{c.h1}</h1><p>{c.intro}</p></div><span className="free-pill">{copy[lang].free}</span></div><InvisibleTool lang={lang}/><InternalLinks lang={lang} page="invisible-character" placement="next"/><section className="search-block"><h2>{c.howto}</h2><ol className="search-steps">{c.steps.map(step=><li key={step}>{step}</li>)}</ol><h3>{c.platforms}</h3><table className="platform-table"><thead><tr><th scope="col">{c.platformCol}</th><th scope="col">{c.useCol}</th><th scope="col">{c.charCol}</th></tr></thead><tbody>{c.rows.map(([where,use],i)=><tr key={where}><td>{where}</td><td>{use}</td><td><code>{codeLabel(platformChars[i])}</code></td></tr>)}</tbody></table><p className="panel-note">{c.platformNote}</p><div className="search-faq"><h3>{c.faqTitle}</h3>{c.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section><ToolGuideSection guide={invisibleGuide[lang]}/><InternalLinks lang={lang} page="invisible-character" placement="context"/><InternalLinks lang={lang} page="invisible-character"/><SeoGraph lang={lang} path={`/${lang}/invisible-character/`} title={m.title} description={m.description} application/></main><Footer lang={lang}/></>;}
