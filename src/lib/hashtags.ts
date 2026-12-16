import type {Lang} from './site';
import {hashtagCategories,categoryKeywords,localTags,globalTags,type HashtagCategory} from './hashtag-data';

/** Most tags a post can carry. Instagram allows 5 per post or reel since December 2025, Threads 1, and YouTube ignores every tag when a video has more than 15. TikTok sets no number. */
export const hashtagLimits={instagram:5,threads:1,youtube:15,tiktok:null} as const;
export type HashtagPlatform=keyof typeof hashtagLimits;

const noSpaceScript=/[฀-๿぀-ヿ㐀-鿿가-힯]/u;
/** A hashtag body: letters, marks, digits and underscores only, no leading '#'. */
export function normalizeTag(value:string){return value.normalize('NFC').replace(/^#+/,'').replace(/[^\p{L}\p{M}\p{N}_]/gu,'').slice(0,60);}
function plainVietnamese(value:string){return value.normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d').replace(/Đ/g,'D');}
function words(text:string){return text.normalize('NFC').toLowerCase().split(/[^\p{L}\p{M}\p{N}_-]+/u).filter(Boolean);}

/** Topics the text mentions, in a fixed order. Latin keywords must match a whole word (or start one, from 4 letters); Korean, Japanese and Thai keywords match anywhere because those scripts do not separate words with spaces. */
export function detectCategories(lang:Lang,text:string):HashtagCategory[]{
 const lower=text.normalize('NFC').toLowerCase(),tokens=words(text),joined=' '+tokens.join(' ')+' ';
 return hashtagCategories.filter(category=>categoryKeywords(lang,category).some(k=>noSpaceScript.test(k)?lower.includes(k):k.includes(' ')?joined.includes(' '+k+' '):tokens.some(t=>t===k||k.length>=4&&t.startsWith(k))));
}

const stopwords:Partial<Record<Lang,string>>={en:'the and with for from at in on of my our your to by',es:'el la los las de del en con por para un una y al mi',ms:'di ke dari dan yang untuk dengan ini itu saya',id:'di ke dari dan yang untuk dengan ini itu aku',tr:'ve ile bir bu için de da',vi:'ở và của tại với cho là có',  'pt-BR':'o a os as de do da dos das em no na com para um uma e meu'};
function lowerFor(lang:Lang,t:string){return noSpaceScript.test(t)?t:t.toLocaleLowerCase(lang==='tr'?'tr':undefined);}
/**
 * Tags built from the visitor's own words. Short function words are dropped. Korean, Japanese, Thai and Latin words become tags
 * one by one, plus the words joined when there are two or three. Vietnamese words are single syllables, so tags come from
 * neighbouring pairs left after removing topic phrases (Đà Lạt → dalat), in the toneless spelling people usually tag with.
 */
export function inputTags(lang:Lang,text:string,categories:readonly HashtagCategory[]=[]){
 const stop=new Set((stopwords[lang]??'').split(' '));
 // Multi-word topic phrases (fin de semana, quán cà phê) already have their own tags, so lift them out first, longest first.
 let rest=' '+text.normalize('NFC').toLocaleLowerCase(lang==='tr'?'tr':undefined).replace(/[\s,，、#.!?;:/]+/gu,' ')+' ';
 for(const ph of categories.flatMap(c=>categoryKeywords(lang,c)).filter(k=>k.includes(' ')).sort((a,b)=>b.length-a.length))rest=rest.split(' '+ph+' ').join(' | ');
 // A dropped word (too short, or a function word) ends a run, so pairs never bridge across it.
 const runs=rest.split('|').flatMap(r=>{const out:string[][]=[[]];for(const t of r.split(' ').map(normalizeTag).map(t=>lowerFor(lang,t))){if(!t)continue;if(t.length<2||stop.has(t))out.push([]);else out[out.length-1].push(t);}return out;}).filter(r=>r.length);
 if(lang==='vi')return unique(runs.filter(r=>r.length>=2).flatMap(r=>r.length<=4?[r.join('')]:r.slice(0,-1).map((w,i)=>w+r[i+1])).map(plainVietnamese).filter(t=>t.length>=3));
 const parts=runs.flat().slice(0,8);
 return unique([...(parts.length>=2&&parts.length<=3?[parts.join('')]:[]),...parts]);
}
function unique(list:string[],seen=new Set<string>()){return list.filter(t=>{const k=t.toLowerCase();if(!t||seen.has(k))return false;seen.add(k);return true;});}

export type HashtagGroups={input:string[];local:string[];global:string[];leads:string[]};
/** Suggestions in three groups, each tag listed once: the visitor's words first, then local tags, then English ones. */
export function suggestHashtags(lang:Lang,text:string,categories:readonly HashtagCategory[]):HashtagGroups{
 const seen=new Set<string>(),input=unique(inputTags(lang,text,categories),seen);
 const local=unique(categories.flatMap(c=>localTags(lang,c)),seen),global=unique(categories.flatMap(c=>globalTags(c)),seen);
 // The first local tag of each topic (English when the language has none), so mixed topics all get a starting pick.
 const leads=categories.map(c=>(localTags(lang,c)[0]??globalTags(c)[0])).filter(t=>t&&!input.some(i=>i.toLowerCase()===t.toLowerCase()));
 return {input,local,global,leads};
}
/** Starting picks for a post: up to four of the visitor's own words, then the leading local tag of each topic in turn, then English tags. */
export function defaultPicks(groups:HashtagGroups,limit:number){return unique([...groups.input.slice(0,4),...groups.leads,...groups.local.slice(0,2),...groups.global.slice(0,1),...groups.input,...groups.local,...groups.global]).slice(0,limit);}

/** Cleans pasted hashtags: keeps each tag once (case-insensitive), drops symbols and spaces inside tags. */
export function cleanHashtags(text:string){
 const found=text.includes('#')?[...text.matchAll(/#([\p{L}\p{M}\p{N}_]+)/gu)].map(m=>m[1]):text.split(/[\s,，、]+/u);
 return unique(found.map(normalizeTag).filter(t=>t.length>0));
}
export function formatTags(tags:readonly string[]){return tags.map(t=>'#'+t).join(' ');}
