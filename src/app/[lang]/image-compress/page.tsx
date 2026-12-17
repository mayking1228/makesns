import {InternalLinks} from '@/components/InternalLinks';
import {SeoGraph} from '@/components/SeoGraph';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {isLang,copy} from '@/lib/site';
import {commonMetadata} from '@/lib/seo';
import {compressCopy} from '@/lib/media-copy';
import {Header,Footer} from '@/components/SiteChrome';
import {CompressTool} from '@/components/CompressTool';
import {ToolGuideSection} from '@/components/ToolGuideSection';
import {compressGuide} from '@/lib/guides/feed-compress';
import {BeforeAfter} from '@/components/BeforeAfter';

const meta=(lang:Parameters<typeof commonMetadata>[0])=>commonMetadata(lang,'/image-compress/',compressCopy[lang].title,compressCopy[lang].description);
export async function generateMetadata({params}:{params:Promise<{lang:string}>}){const {lang}=await params;return isLang(lang)?meta(lang):{};}
export default async function Page({params}:{params:Promise<{lang:string}>}){const {lang}=await params;if(!isLang(lang))notFound();const m=meta(lang),c=compressCopy[lang];return <><Header lang={lang} tool="image-compress"/><main id="main" className="site-width tool-page"><div className="breadcrumbs"><Link href={`/${lang}/`}>{copy[lang].home}</Link><span>›</span><span>{c.nav}</span></div><div className="tool-page-heading"><div><h1>{c.h1}</h1><p>{c.intro}</p></div><span className="free-pill">{copy[lang].free}</span></div><BeforeAfter title={c.sampleTitle} before={{src:'/samples/compress-before.webp',alt:c.beforeAlt,caption:c.before,width:600,height:900}} after={{src:'/samples/compress-after.webp',alt:c.afterAlt,caption:c.after,width:600,height:900}}/><CompressTool lang={lang}/><InternalLinks lang={lang} page="image-compress" placement="next"/><section className="search-block"><h2>{c.howto}</h2><ol className="search-steps">{c.steps.map(step=><li key={step}>{step}</li>)}</ol><div className="search-faq"><h3>{c.faqTitle}</h3>{c.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section><ToolGuideSection guide={compressGuide[lang]}/><InternalLinks lang={lang} page="image-compress" placement="context"/><InternalLinks lang={lang} page="image-compress"/><SeoGraph lang={lang} path={`/${lang}/image-compress/`} title={m.title} description={m.description} application/></main><Footer lang={lang}/></>;}
