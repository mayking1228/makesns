import {test} from 'node:test';
import assert from 'node:assert/strict';
import {languages} from '../src/lib/site';
import {aboutCopy,familySites} from '../src/lib/about';
import {commonMetadata} from '../src/lib/seo';
import sitemap from '../src/app/sitemap';

test('about page: friendly native copy, the four promises, operator and family sites',()=>{
 const hangul=/[\uAC00-\uD7A3]/;
 for(const lang of languages){const c=aboutCopy[lang],m=commonMetadata(lang,'/about/',c.title,c.description);
  assert.ok(String(m.title).length<=60,`${lang} title ${String(m.title).length}`);assert.ok(c.description.length<=80,`${lang} ${c.description.length}`);
  assert.equal(c.story.length,3);assert.equal(c.promises.length,4);assert.match(c.team,/EnterCrews Inc\./);
  if(lang!=='ko')assert.ok(!hangul.test(JSON.stringify(c)),lang);
  assert.ok(sitemap().some(e=>e.url.endsWith(`/${lang}/about/`)),lang);}
 assert.deepEqual(familySites.map(s=>s.host),['360photo.kr','360ai.kr','aiphotobooth.kr','네컷포토.com']);
});
