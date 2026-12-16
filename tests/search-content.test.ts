import {test} from 'node:test';import assert from 'node:assert/strict';
import {searchContent,searchPages,searchBlocks,BRAILLE_BLANK,HANGUL_FILLER,EM_SPACE} from '../src/lib/search-content';
import {languages} from '../src/lib/site';
import {captionSpace,plainFancyText} from '../src/lib/text';
import {seoTitles,seoDescriptions} from '../src/lib/seo';
import {reelsMetadata} from '../src/lib/reels-cover';

const hangul=/[가-힣ㄱ-ㅎㅏ-ㅣ]/u,kana=/[ぁ-んァ-ン]/u;
test('search blocks are written natively: no Korean outside ko, no Japanese kana outside ja, no duplicate ids',()=>{
 for(const page of searchPages)for(const lang of languages){const blocks=searchBlocks(lang,page);const text=JSON.stringify(blocks.map(b=>({...b,combos:undefined,items:b.items?.map(i=>({label:i.label,note:i.note}))})));
  if(lang!=='ko')assert.ok(!hangul.test(text),`${page}/${lang} contains Korean`);
  if(lang!=='ja')assert.ok(!kana.test(text),`${page}/${lang} contains Japanese kana`);
  assert.equal(new Set(blocks.map(b=>b.id)).size,blocks.length);
  for(const b of blocks){assert.ok(b.title&&b.intro&&b.eyebrow);if(b.items)assert.ok(b.itemsLabel);if(b.combos)assert.ok(b.combosLabel);if(b.steps)assert.ok(b.stepsLabel);if(b.tips)assert.ok(b.tipsLabel);if(b.faq)assert.ok(b.faqLabel&&b.faq.every(([q,a])=>q&&a));}
 }
});
test('blank characters copy the exact invisible code points, and the braille blank matches the caption tool',()=>{
 assert.equal(BRAILLE_BLANK.codePointAt(0),0x2800);assert.equal(HANGUL_FILLER.codePointAt(0),0x3164);assert.equal(EM_SPACE.codePointAt(0),0x2003);
 assert.equal(captionSpace('a\n\nb').split('\n')[1],BRAILLE_BLANK);
 for(const lang of languages){const items=searchBlocks(lang,'caption').find(b=>b.id==='blank-characters')?.items;assert.ok(items,`${lang} has blank characters`);assert.deepEqual(items.map(i=>i.value),[BRAILLE_BLANK,HANGUL_FILLER,EM_SPACE,[BRAILLE_BLANK,BRAILLE_BLANK,BRAILLE_BLANK].join('\n')]);assert.ok(items.every(i=>i.invisible&&i.label&&/U\+|3|Tres|Three|Três|Tiga|Üç|Ba |สาม/.test(i.label)));}
});
test('bubble collection is available in every language with unique single symbols and combos',()=>{
 for(const lang of languages){const b=searchBlocks(lang,'symbols').find(x=>x.id==='bubbles');assert.ok(b,lang);assert.equal(new Set(b.items!.map(i=>i.value)).size,b.items!.length);assert.equal(new Set(b.combos).size,b.combos!.length);assert.ok(b.items!.length>=15&&b.combos!.length>=10);}
});
test('Spanish font samples are real styled text that reads back as the plain name',()=>{
 const b=searchContent.fonts.es![0];assert.equal(b.items!.length,8);for(const item of b.items!){assert.notEqual(item.value,'Valentina');assert.equal(plainFancyText(item.value).toLowerCase(),'valentina');}
 assert.equal(new Set(b.items!.map(i=>i.value)).size,8);
 assert.match(seoTitles.es.fonts,/letras bonitas/i);assert.match(seoDescriptions.es.fonts,/copiar y pegar/);
 for(const lang of languages)if(!['es','vi','th'].includes(lang))assert.equal(searchBlocks(lang,'fonts').length,0,'fonts blocks exist only where written natively');
});
test('reel cover guidance states the sizes the tool really exports and keeps meta within limits',()=>{
 for(const lang of ['ko','pt-BR'] as const){const text=JSON.stringify(searchBlocks(lang,'reels-cover'));assert.ok(text.includes('1080×1920')&&text.includes('1080×1440'));}
 assert.match(seoTitles.ko.caption,/공백/);assert.match(seoTitles.ko.reels,/썸네일/);
 for(const lang of languages){assert.ok(reelsMetadata(lang).description.length<=80);assert.ok(seoDescriptions[lang].caption.length<=80&&seoDescriptions[lang].fonts.length<=80);}
});
test('Vietnamese and Thai launch with native game-name, blank-space and font guidance',()=>{
 for(const lang of ['vi','th'] as const){assert.ok(searchBlocks(lang,'symbols').some(b=>b.id==='game-names'));assert.ok(searchBlocks(lang,'caption').some(b=>b.id==='blank-characters'));assert.equal(searchBlocks(lang,'fonts').length,1);}
 const vi=searchBlocks('vi','fonts')[0];for(const item of vi.items!)assert.equal(plainFancyText(item.value),'Nguyễn Thảo Vy');
 assert.ok(!/[ก-๙]/u.test(JSON.stringify(searchBlocks('vi','symbols'))));assert.ok(/[ก-๙]/u.test(JSON.stringify(searchBlocks('th','fonts'))));
});
