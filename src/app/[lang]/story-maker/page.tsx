import {InternalLinks} from '@/components/InternalLinks';
import {SeoGraph} from '@/components/SeoGraph';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {isLang,copy} from '@/lib/site';
import {commonMetadata} from '@/lib/seo';
import {storyCopy} from '@/lib/shorts-story-copy';
import {Header,Footer} from '@/components/SiteChrome';
import {StoryTool} from '@/components/StoryTool';
import {ToolGuideSection} from '@/components/ToolGuideSection';
import {storyGuide} from '@/lib/guides/story-watermark';
import {BeforeAfter} from '@/components/BeforeAfter';

const meta=(lang:Parameters<typeof commonMetadata>[0])=>commonMetadata(lang,'/story-maker/',storyCopy[lang].title,storyCopy[lang].description);
export async function generateMetadata({params}:{params:Promise<{lang:string}>}){const {lang}=await params;return isLang(lang)?meta(lang):{};}
export default async function Page({params}:{params:Promise<{lang:string}>}){const {lang}=await params;if(!isLang(lang))notFound();const m=meta(lang),c=storyCopy[lang];return <><Header lang={lang} tool="story-maker"/><main id="main" className="site-width tool-page"><div className="breadcrumbs"><Link href={`/${lang}/`}>{copy[lang].home}</Link><span>›</span><span>{c.nav}</span></div><div className="tool-page-heading"><div><h1>{c.h1}</h1><p>{c.intro}</p></div><span className="free-pill">{copy[lang].free}</span></div><BeforeAfter title={c.sampleTitle} before={{src:'/samples/story-before.webp',alt:c.beforeAlt,caption:c.before,width:540,height:960}} after={{src:'/samples/story-after.webp',alt:c.afterAlt,caption:c.after,width:540,height:960}}/><StoryTool lang={lang}/><InternalLinks lang={lang} page="story-maker" placement="next"/><section className="search-block"><h2>{c.howto}</h2><ol className="search-steps">{c.steps.map(step=><li key={step}>{step}</li>)}</ol><div className="search-faq"><h3>{c.faqTitle}</h3>{c.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section><ToolGuideSection guide={storyGuide[lang]}/><InternalLinks lang={lang} page="story-maker" placement="context"/><InternalLinks lang={lang} page="story-maker"/><SeoGraph lang={lang} path={`/${lang}/story-maker/`} title={m.title} description={m.description} application/></main><Footer lang={lang}/></>;}
