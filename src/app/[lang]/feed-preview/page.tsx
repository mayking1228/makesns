import {InternalLinks} from '@/components/InternalLinks';
import {SeoGraph} from '@/components/SeoGraph';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {isLang,copy} from '@/lib/site';
import {commonMetadata} from '@/lib/seo';
import {feedPreviewCopy} from '@/lib/feed-copy';
import {Header,Footer} from '@/components/SiteChrome';
import {FeedPreviewTool} from '@/components/FeedPreviewTool';
import {ToolGuideSection} from '@/components/ToolGuideSection';
import {feedPreviewGuide} from '@/lib/guides/feed-compress';
import {BeforeAfter} from '@/components/BeforeAfter';

const meta=(lang:Parameters<typeof commonMetadata>[0])=>commonMetadata(lang,'/feed-preview/',feedPreviewCopy[lang].title,feedPreviewCopy[lang].description);
export async function generateMetadata({params}:{params:Promise<{lang:string}>}){const {lang}=await params;return isLang(lang)?meta(lang):{};}
export default async function Page({params}:{params:Promise<{lang:string}>}){const {lang}=await params;if(!isLang(lang))notFound();const m=meta(lang),c=feedPreviewCopy[lang];return <><Header lang={lang} tool="feed-preview"/><main id="main" className="site-width tool-page"><div className="breadcrumbs"><Link href={`/${lang}/`}>{copy[lang].home}</Link><span>›</span><span>{c.nav}</span></div><div className="tool-page-heading"><div><h1>{c.h1}</h1><p>{c.intro}</p></div><span className="free-pill">{copy[lang].free}</span></div><BeforeAfter title={c.sampleTitle} before={{src:'/samples/feed-preview-before.webp',alt:c.beforeAlt,caption:c.before,width:1200,height:1000}} after={{src:'/samples/feed-preview-after.webp',alt:c.afterAlt,caption:c.after,width:600,height:1000}}/><FeedPreviewTool lang={lang}/><InternalLinks lang={lang} page="feed-preview" placement="next"/><section className="search-block"><h2>{c.howto}</h2><ol className="search-steps">{c.steps.map(step=><li key={step}>{step}</li>)}</ol><div className="search-faq"><h3>{c.faqTitle}</h3>{c.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section><ToolGuideSection guide={feedPreviewGuide[lang]}/><InternalLinks lang={lang} page="feed-preview" placement="context"/><InternalLinks lang={lang} page="feed-preview"/><SeoGraph lang={lang} path={`/${lang}/feed-preview/`} title={m.title} description={m.description} application/></main><Footer lang={lang}/></>;}
