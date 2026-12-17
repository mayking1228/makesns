import {test} from 'node:test';
import assert from 'node:assert/strict';
import {languages} from '../src/lib/site';
import {holidayCopy,holidaySets,nameFrames,NEW_YEAR} from '../src/lib/holiday-symbols';
import {commonMetadata} from '../src/lib/seo';
import {findNavigation} from '../src/lib/navigation';
import {internalLinks} from '../src/lib/internal-links';
import sitemap from '../src/app/sitemap';

test('holiday symbols page: native copy per language, short meta, no repeated chips',()=>{
 const hangul=/[\uAC00-\uD7A3]/;
 for(const lang of languages){const c=holidayCopy[lang],m=commonMetadata(lang,'/holiday-symbols/',c.title,c.description);
  assert.ok(String(m.title).length<=60,`${lang} title ${String(m.title).length}`);assert.ok(c.description.length<=80,`${lang} description ${c.description.length}`);
  assert.equal(c.greetingList.length,5);assert.ok(c.greetingList.some(g=>g.includes(String(NEW_YEAR))),lang);assert.equal(c.steps.length,3);assert.ok(c.faq.length>=4&&c.tips.length>=4);
  if(lang!=='ko')assert.ok(!hangul.test(JSON.stringify(c)),lang);
  assert.ok(findNavigation(c.nav,lang).some(t=>t.id==='holiday-symbols'),lang);
  assert.equal(internalLinks(lang,'holiday-symbols').length,6);assert.ok(internalLinks(lang,'symbols').some(l=>l.id==='holiday-symbols'));}
 for(const set of Object.values(holidaySets))assert.equal(new Set(set).size,set.length);
 assert.equal(new Set(languages.map(l=>holidayCopy[l].title)).size,languages.length);
 assert.ok(nameFrames('Sky').every(f=>f.includes('Sky')));
 const urls=sitemap().map(e=>e.url);for(const lang of languages)assert.ok(urls.some(u=>u.endsWith(`/${lang}/holiday-symbols/`)),lang);
});
