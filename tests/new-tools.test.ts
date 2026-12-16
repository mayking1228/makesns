import {test} from 'node:test';import assert from 'node:assert/strict';
import {nicknames,graphemeLength} from '../src/lib/nickname';
import {invisibleChars,findInvisible,platformChars} from '../src/lib/invisible';
import {nicknameCopy,invisibleCopy} from '../src/lib/new-tools-copy';
import {commonMetadata} from '../src/lib/seo';
import {languages} from '../src/lib/site';
import {plainFancyText} from '../src/lib/text';
import {usageEvent} from '../src/lib/analytics-policy';
import {findNavigation} from '../src/lib/navigation';
test('nickname generator: varied, unique results in every mood, Vietnamese marks kept, blank-space option',()=>{
 const rows=nicknames('en','Nova');assert.ok(rows.length>=20);assert.equal(new Set(rows.map(r=>r.value)).size,rows.length);for(const m of ['cool','cute','simple'])assert.ok(rows.some(r=>r.mood===m));
 assert.ok(rows.every(r=>r.length===graphemeLength(r.value)));assert.deepEqual(nicknames('en','   '),[]);
 assert.ok(nicknames('vi','Thảo Vy').some(r=>plainFancyText(r.value).includes('Thảo Vy')));
 const blank=nicknames('en','Nova Star',true);assert.ok(blank.every(r=>!r.value.includes('Nova Star')));assert.ok(blank.some(r=>r.value.includes('\u3164')));
 assert.ok(nicknames('th','บีม').every(r=>r.value.includes('บีม')));
});
test('invisible characters are the exact code points and the checker finds them',()=>{
 assert.deepEqual(invisibleChars.map(c=>c.codePointAt(0)),[0x3164,0x2800,0x200B,0x2003,0x00A0]);
 assert.deepEqual(findInvisible('a\u3164b\u2800 c\u200B'),[0x3164,0x2800,0x200B]);assert.deepEqual(findInvisible('plain text'),[]);
 for(const lang of languages)assert.equal(invisibleCopy[lang].rows.length,platformChars.length);
});
test('both pages have native, bounded metadata in every language and are searchable and measurable',()=>{
 const hangul=/[가-힣]/u;
 for(const lang of languages){for(const c of [nicknameCopy[lang],invisibleCopy[lang]]){assert.ok(c.description.length<=80,lang+' '+c.description.length);assert.ok(c.title.length<=60);if(lang!=='ko')assert.ok(!hangul.test(JSON.stringify(c)),lang);}
  const m=commonMetadata(lang,'/nickname/',nicknameCopy[lang].title,nicknameCopy[lang].description);assert.equal(m.alternates.canonical,'/'+lang+'/nickname/');
  assert.ok(findNavigation(nicknameCopy[lang].nav,lang).some(t=>t.id==='nickname'),lang);assert.ok(findNavigation(invisibleCopy[lang].nav,lang).some(t=>t.id==='invisible-character'),lang);}
 assert.equal(new Set(languages.map(l=>nicknameCopy[l].title)).size,languages.length);
 assert.deepEqual(usageEvent('copy_complete','/vi/nickname/',{text:'secret'}),{name:'copy_complete',params:{tool_name:'nickname',ui_language:'vi'}});
 assert.deepEqual(usageEvent('copy_complete','/th/invisible-character/'),{name:'copy_complete',params:{tool_name:'invisible-character',ui_language:'th'}});
});
