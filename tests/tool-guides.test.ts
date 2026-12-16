import {test} from 'node:test';import assert from 'node:assert/strict';
import {qrGuide} from '../src/lib/guides/qr-code';
import {shortLinksGuide} from '../src/lib/guides/short-links';
import {fontsGuide} from '../src/lib/guides/fonts';
import {symbolsGuide} from '../src/lib/guides/symbols';
import {profileGuide} from '../src/lib/guides/profile';
import {privacyMetadata} from '../src/lib/seo';
import {languages} from '../src/lib/site';

const text=(g:typeof qrGuide[keyof typeof qrGuide])=>[g.uses.title,...g.uses.items.flat(),g.how.title,...g.how.steps,g.tips.title,...g.tips.items,g.faq.title,...g.faq.items.flat()].join('');
test('QR guide: full sections in every language, long enough, and written per language',()=>{
 for(const lang of languages){const g=qrGuide[lang];assert.ok(g.uses.items.length>=4&&g.how.steps.length>=4&&g.tips.items.length>=5&&g.faq.items.length>=7,lang);
  const n=[...text(g)].length,min=['ko','ja'].includes(lang)?1500:lang==='th'?2200:2600;assert.ok(n>=min,`${lang} ${n}`);
  for(const [q,a] of g.faq.items){assert.ok(q.trim()&&a.length>=40,lang+q);}
  assert.match(text(g),/1[,.]?500/);assert.match(text(g),/2048/);}
 assert.equal(new Set(languages.map(l=>qrGuide[l].faq.items[0][0])).size,languages.length);
});
test('short-links guide: full sections, long enough, and only claims the real options',()=>{
 for(const lang of languages){const g=shortLinksGuide[lang];assert.ok(g.uses.items.length>=4&&g.how.steps.length>=4&&g.tips.items.length>=5&&g.faq.items.length>=7,lang);
  const n=[...text(g)].length,min=['ko','ja'].includes(lang)?1500:lang==='th'?2200:2600;assert.ok(n>=min,`${lang} ${n}`);
  for(const [q,a] of g.faq.items){assert.ok(q.trim()&&a.length>=40,lang+q);}
  const all=text(g);assert.match(all,/makesns\.com\/s\//);assert.match(all,/\/info/);assert.match(all,/50/);assert.match(all,/12/);assert.match(all,/30/);}
 assert.equal(new Set(languages.map(l=>shortLinksGuide[l].faq.items[0][0])).size,languages.length);
});
for(const [name,guide,marks] of [['fonts',fontsGuide,[/26/,/500/]],['symbols',symbolsGuide,[/1[,.]?596/,/24/,/500/]],['profile',profileGuide,[/13/,/150/]]] as const){
 test(name+' guide: full sections, long enough, written per language',()=>{
  for(const lang of languages){const g=guide[lang];assert.ok(g.uses.items.length>=4&&g.how.steps.length>=4&&g.tips.items.length>=5&&g.faq.items.length>=7,lang);
   const n=[...text(g)].length,min=['ko','ja'].includes(lang)?1500:lang==='th'?2200:2600;assert.ok(n>=min,`${name} ${lang} ${n}`);
   for(const [q,a] of g.faq.items){assert.ok(q.trim()&&a.length>=40,lang+q);}
   for(const m of marks)assert.match(text(g),m,`${name} ${lang} ${m}`);}
  assert.equal(new Set(languages.map(l=>guide[l].faq.items[0][0])).size,languages.length);
 });
}
test('privacy pages stay out of the index but keep links followable',()=>{for(const lang of languages){const m=privacyMetadata(lang);assert.deepEqual(m.robots,{index:false,follow:true});assert.equal(m.alternates.canonical,'/'+lang+'/privacy/');}});
