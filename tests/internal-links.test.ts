import {test} from 'node:test';
import assert from 'node:assert/strict';
import {languages} from '../src/lib/site';
import {linkPages,internalLinks,journeyCopy,internalDestination} from '../src/lib/internal-links';
import sitemap from '../src/app/sitemap';

test('all contextual journeys have six unique, same-language, published destinations',()=>{
 const published=new Set(sitemap().map(item=>new URL(item.url).pathname));
 for(const lang of languages){
  assert.ok(journeyCopy[lang].next&&journeyCopy[lang].related&&journeyCopy[lang].context);
  for(const page of linkPages){
   const links=internalLinks(lang,page),self=internalDestination(lang,page).href;
   assert.equal(links.length,6,`${lang}/${page}`);
   assert.equal(new Set(links.map(l=>l.href)).size,links.length);
   for(const link of links){
    assert.ok(link.href.startsWith(`/${lang}/`));
    assert.ok(published.has(link.href.split('#')[0]),link.href);
    assert.ok(link.label.trim().length>1);
    assert.notEqual(link.href,self);
   }
  }
 }
});
test('key search-intent journeys link examples back to their actual tool, not always to profile',()=>{
 assert.equal(internalLinks('ko','caption-spacing')[0].href,'/ko/caption/');
 assert.equal(internalLinks('es','symbol-guide')[0].href,'/es/symbols/');
 assert.equal(internalLinks('ja','reels-cover')[0].href,'/ja/resizer/#resize');
 assert.equal(internalLinks('ko','profile')[1].href,'/ko/resizer/#round');
 assert.equal(internalLinks('en','qr-code')[0].href,'/en/short-links/');
});
