import {test} from 'node:test';import assert from 'node:assert/strict';
import {qrGuide} from '../src/lib/guides/qr-code';
import {shortLinksGuide} from '../src/lib/guides/short-links';
import {fontsGuide} from '../src/lib/guides/fonts';
import {symbolsGuide} from '../src/lib/guides/symbols';
import {profileGuide} from '../src/lib/guides/profile';
import {captionGuide} from '../src/lib/guides/caption';
import {resizerGuide} from '../src/lib/guides/resizer';
import {reelsCoverGuide} from '../src/lib/guides/reels-cover';
import {examplesIndexGuide} from '../src/lib/guides/examples-index';
import {captionExampleGuide,symbolsExampleGuide} from '../src/lib/guides/examples-pages';
import {storyGuide,watermarkGuide} from '../src/lib/guides/story-watermark';
import {feedSplitGuide,feedPreviewGuide,compressGuide} from '../src/lib/guides/feed-compress';
import {hashtagsGuide,nicknameGuide,invisibleGuide,shortsGuide} from '../src/lib/guides/last-tools';
import {privacyMetadata} from '../src/lib/seo';
import {languages} from '../src/lib/site';

const text=(g:typeof qrGuide[keyof typeof qrGuide])=>[g.uses.title,...g.uses.items.flat(),...(g.how?[g.how.title,...g.how.steps]:[]),g.tips.title,...g.tips.items,g.faq.title,...g.faq.items.flat()].join('');
test('QR guide: full sections in every language, long enough, and written per language',()=>{
 for(const lang of languages){const g=qrGuide[lang];assert.ok(g.uses.items.length>=4&&(g.how?.steps.length??4)>=4&&g.tips.items.length>=5&&g.faq.items.length>=7,lang);
  const n=[...text(g)].length,min=['ko','ja'].includes(lang)?1500:lang==='th'?2200:2600;assert.ok(n>=min,`${lang} ${n}`);
  for(const [q,a] of g.faq.items){assert.ok(q.trim()&&a.length>=40,lang+q);}
  assert.match(text(g),/1[,.]?500/);assert.match(text(g),/2048/);}
 assert.equal(new Set(languages.map(l=>qrGuide[l].faq.items[0][0])).size,languages.length);
});
test('short-links guide: full sections, long enough, and only claims the real options',()=>{
 for(const lang of languages){const g=shortLinksGuide[lang];assert.ok(g.uses.items.length>=4&&(g.how?.steps.length??4)>=4&&g.tips.items.length>=5&&g.faq.items.length>=7,lang);
  const n=[...text(g)].length,min=['ko','ja'].includes(lang)?1500:lang==='th'?2200:2600;assert.ok(n>=min,`${lang} ${n}`);
  for(const [q,a] of g.faq.items){assert.ok(q.trim()&&a.length>=40,lang+q);}
  const all=text(g);assert.match(all,/makesns\.com\/s\//);assert.match(all,/\/info/);assert.match(all,/50/);assert.match(all,/12/);assert.match(all,/30/);}
 assert.equal(new Set(languages.map(l=>shortLinksGuide[l].faq.items[0][0])).size,languages.length);
});
/* Pages that already carried their own steps and questions get a shorter supplementary guide (scale < 1). */
for(const [name,guide,marks,minFaq,scale] of [['fonts',fontsGuide,[/26/,/500/],7,1],['symbols',symbolsGuide,[/1[,.]?596/,/24/,/500/],7,1],['profile',profileGuide,[/13/,/150/],7,1],['caption',captionGuide,[/U\+2800/,/10[,.]000/],6,0.66],['resizer',resizerGuide,[/ZIP/,/HEIC/],6,0.66],['reels-cover',reelsCoverGuide,[/9:16/,/3:4/,/PNG/],5,0.66],['examples',examplesIndexGuide,[/13/],6,0.8],['caption-example',captionExampleGuide,[/📍/],5,0.45],['symbols-example',symbolsExampleGuide,[/☆/],5,0.45],['story-maker',storyGuide,[/1080×1920/,/160/],5,0.55],['watermark',watermarkGuide,[/60/,/20/],5,0.55],['feed-split',feedSplitGuide,[/1080×1440/,/ZIP/],5,0.55],['feed-preview',feedPreviewGuide,[/30/,/PNG/],5,0.55],['image-compress',compressGuide,[/WebP/,/KB/],5,0.55],['hashtags',hashtagsGuide,[/15/,/Threads|スレッズ|스레드/],5,0.55],['nickname',nicknameGuide,[/25/,/40/,/U\+3164/],5,0.55],['invisible-character',invisibleGuide,[/U\+2800/,/50/],5,0.55],['shorts-cover',shortsGuide,[/1080×1920/,/16:9/],5,0.55]] as const){
 test(name+' guide: full sections, long enough, written per language',()=>{
  for(const lang of languages){const g=guide[lang];assert.ok(g.uses.items.length>=4&&(g.how?.steps.length??4)>=4&&g.tips.items.length>=5&&g.faq.items.length>=minFaq,lang);
   const n=[...text(g)].length,min=(['ko','ja'].includes(lang)?1500:lang==='th'?2200:2600)*scale;assert.ok(n>=min,`${name} ${lang} ${n}`);
   for(const [q,a] of g.faq.items){assert.ok(q.trim()&&a.length>=40,lang+q);}
   for(const m of marks)assert.match(text(g),m,`${name} ${lang} ${m}`);}
  assert.equal(new Set(languages.map(l=>guide[l].faq.items[0][0])).size,languages.length);
 });
}
test('privacy pages stay out of the index but keep links followable',()=>{for(const lang of languages){const m=privacyMetadata(lang);assert.deepEqual(m.robots,{index:false,follow:true});assert.equal(m.alternates.canonical,'/'+lang+'/privacy/');}});
