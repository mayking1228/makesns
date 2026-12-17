import {InternalLinks} from '@/components/InternalLinks';
import {ToolGuideSection} from '@/components/ToolGuideSection';
import {hashtagsGuide} from '@/lib/guides/last-tools';
import {SeoGraph} from '@/components/SeoGraph';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import {isLang,copy} from '@/lib/site';
import {commonMetadata} from '@/lib/seo';
import {hashtagCopy} from '@/lib/hashtag-copy';
import {detectCategories,suggestHashtags,defaultPicks} from '@/lib/hashtags';
import {Header,Footer} from '@/components/SiteChrome';
import {HashtagTool} from '@/components/HashtagTool';

const meta=(lang:Parameters<typeof commonMetadata>[0])=>commonMetadata(lang,'/hashtags/',hashtagCopy[lang].title,hashtagCopy[lang].description);
export async function generateMetadata({params}:{params:Promise<{lang:string}>}){const {lang}=await params;return isLang(lang)?meta(lang):{};}
export default async function Page({params}:{params:Promise<{lang:string}>}){
 const {lang}=await params;if(!isLang(lang))notFound();const m=meta(lang),c=hashtagCopy[lang];
 // The sample is the tool's own output for the sample topic, so it always matches what visitors get.
 const sample=defaultPicks(suggestHashtags(lang,c.sampleTopic,detectCategories(lang,c.sampleTopic)),5);
 return <><Header lang={lang} tool="hashtags"/><main id="main" className="site-width tool-page"><div className="breadcrumbs"><Link href={`/${lang}/`}>{copy[lang].home}</Link><span>›</span><span>{c.nav}</span></div><div className="tool-page-heading"><div><h1>{c.h1}</h1><p>{c.intro}</p></div><span className="free-pill">{copy[lang].free}</span></div>
  <section className="before-after" aria-label={c.sampleTitle}><h2>{c.sampleTitle}</h2><div className="before-after-pair text-sample"><figure><div className="sample-input">{c.sampleTopic}</div><figcaption>{c.before}</figcaption></figure><span className="before-after-arrow" aria-hidden="true"><ArrowRight size={22}/></span><figure><div className="sample-tags">{sample.map(t=><span key={t}>#{t}</span>)}</div><figcaption>{c.after}</figcaption></figure></div></section>
  <HashtagTool lang={lang}/><InternalLinks lang={lang} page="hashtags" placement="next"/><section className="search-block"><h2>{c.howto}</h2><ol className="search-steps">{c.steps.map(step=><li key={step}>{step}</li>)}</ol><div className="search-faq"><h3>{c.faqTitle}</h3>{c.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section><ToolGuideSection guide={hashtagsGuide[lang]}/><InternalLinks lang={lang} page="hashtags" placement="context"/><InternalLinks lang={lang} page="hashtags"/><SeoGraph lang={lang} path={`/${lang}/hashtags/`} title={m.title} description={m.description} application/></main><Footer lang={lang}/></>;}
