import {languageCodes} from './language-registry';
import {isExampleSlug} from './example-routes';
import {platforms,platformPresetIds} from './platform-sizes';
import {storyTemplates} from './shorts-story-copy';
const imagePresetIds=['square','portrait','story','landscape'];
// This module only defines the analytics contract. It does not load Google scripts or send data.
export type AnalyticsChoice='accepted'|'declined';
export const analyticsPreferenceKey='makesns.analytics.v1';
export function analyticsChoice(value:unknown):AnalyticsChoice|null{return value==='accepted'||value==='declined'?value:null;}
export function validMeasurementId(value:unknown):value is string{return typeof value==='string'&&/^G-[A-Z0-9]{6,20}$/.test(value);}
const toolNames=['caption','fonts','symbols','resizer','profile','reels-cover','qr-code','short-links','nickname','invisible-character','holiday-symbols','feed-split','feed-preview','hashtags','watermark','image-compress','shorts-cover','story-maker'] as const;
export function analyticsContext(path:string){const clean=path.split(/[?#]/)[0],parts=clean.split('/').filter(Boolean);if(parts.length===0)return {language:'entry',tool:'home',path:'/'};if(!(languageCodes as readonly string[]).includes(parts[0]))return null;if(parts[1]==='examples'){if(parts.length===2||parts.length===3&&isExampleSlug(parts[2]))return {language:parts[0],tool:'examples',path:'/'+parts.join('/')+'/'};return null;}if(parts.length>2)return null;const tool=parts[1]||'home';if(![...toolNames,'home','privacy'].includes(tool as typeof toolNames[number]))return null;return {language:parts[0],tool,path:'/'+parts.join('/')+'/'};}
export function usageEvent(name:string,path:string,details:Record<string,unknown>={}){
 const context=analyticsContext(path);if(!context)return null;const params:Record<string,string|number>={tool_name:context.tool,ui_language:context.language};
 if(name==='copy_complete'){if(!['home','caption','fonts','symbols','profile','examples','short-links','nickname','invisible-character','holiday-symbols','hashtags'].includes(context.tool))return null;}
 else if(name==='qr_generate'){if(context.tool!=='qr-code')return null;}
 else if(name==='qr_download'){if(context.tool!=='qr-code'||!['png','svg'].includes(String(details.format))||![512,1024,2048].includes(Number(details.size)))return null;params.format=String(details.format);params.size=Number(details.size);}
 else if(name==='link_create'){if(context.tool!=='short-links')return null;}
 else if(name==='profile_complete'){if(context.tool!=='profile'||!['name','bio','all'].includes(String(details.part)))return null;params.copy_part=String(details.part);}
 else if(name==='cover_download'){if(!(context.tool==='reels-cover'&&['reels','grid'].includes(String(details.preset))||context.tool==='shorts-cover'&&details.preset==='shorts')||!['png','jpg'].includes(String(details.format)))return null;params.format=String(details.format);params.preset=String(details.preset);}
 else if(name==='split_download'){if(context.tool!=='feed-split'||!['jpg','png'].includes(String(details.format))||!['grid','square'].includes(String(details.shape))||!Number.isInteger(details.count)||Number(details.count)<1||Number(details.count)>15)return null;params.format=String(details.format);params.shape=String(details.shape);params.file_count=Number(details.count);}
 else if(name==='preview_download'){if(context.tool!=='feed-preview'||!['tall','square'].includes(String(details.ratio))||!Number.isInteger(details.count)||Number(details.count)<1||Number(details.count)>30)return null;params.ratio=String(details.ratio);params.file_count=Number(details.count);}
 else if(name==='story_download'){if(context.tool!=='story-maker'||!(storyTemplates as readonly string[]).includes(String(details.template))||!['png','jpg'].includes(String(details.format))||!['photo','color'].includes(String(details.background)))return null;params.template=String(details.template);params.format=String(details.format);params.background=String(details.background);}
 else if(name==='watermark_download'){if(context.tool!=='watermark'||!['text','logo'].includes(String(details.mark))||!['single','tile'].includes(String(details.layout))||!['jpg','png','webp'].includes(String(details.format))||!Number.isInteger(details.count)||Number(details.count)<1||Number(details.count)>20)return null;params.mark=String(details.mark);params.layout=String(details.layout);params.format=String(details.format);params.file_count=Number(details.count);}
 else if(name==='compress_download'){if(context.tool!=='image-compress'||!['jpg','png','webp'].includes(String(details.format))||!Number.isInteger(details.count)||Number(details.count)<1||Number(details.count)>20)return null;params.format=String(details.format);params.file_count=Number(details.count);}
 else if(name==='platform_zip'){if(context.tool!=='resizer'||!(platforms as readonly string[]).includes(String(details.platform))||!['jpg','png','webp'].includes(String(details.format))||!Number.isInteger(details.count)||Number(details.count)<1||Number(details.count)>8||!['crop','contain'].includes(String(details.fit_mode)))return null;params.platform=String(details.platform);params.format=String(details.format);params.file_count=Number(details.count);params.fit_mode=String(details.fit_mode);}
 else if(name==='image_download'||name==='zip_download'){
  if(context.tool!=='resizer'||!['jpg','png','webp'].includes(String(details.format))||![...imagePresetIds,...platformPresetIds].includes(String(details.preset)))return null;
  const count=name==='image_download'?1:details.count;if(typeof count!=='number'||!Number.isInteger(count)||count<1||count>5)return null;
  params.format=String(details.format);params.preset=String(details.preset);params.file_count=count;if(details.fit_mode!==undefined){if(!['crop','contain'].includes(String(details.fit_mode)))return null;params.fit_mode=String(details.fit_mode);}
 }else return null;
 return {name,params};
}
