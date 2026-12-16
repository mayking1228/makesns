import {test} from 'node:test';import assert from 'node:assert/strict';
import {wrapLines,segments,dayLabel,palettes} from '../src/lib/story';
import {shortsCopy,storyCopy,storyTemplates} from '../src/lib/shorts-story-copy';
import {languages} from '../src/lib/site';
import {commonMetadata} from '../src/lib/seo';
import {findNavigation} from '../src/lib/navigation';
import {usageEvent} from '../src/lib/analytics-policy';

const width=(s:string)=>s.length*10;
test('story text wraps by words, or by word pieces where there are no spaces',()=>{
 assert.deepEqual(wrapLines('Happy birthday to you',120,width,'en'),['Happy','birthday to','you']);
 assert.deepEqual(wrapLines('line one\nline two',500,width,'en'),['line one','line two']);
 assert.deepEqual(wrapLines('a b c d e f g h i j',30,width,'en',2),['a b','c d']);
 assert.equal(segments('สุขสันต์วันเกิด','th').join(''),'สุขสันต์วันเกิด');assert.ok(segments('お誕生日おめでとう','ja').length>1);
 assert.ok(wrapLines('お誕生日おめでとうございます',60,width,'ja').every(l=>width(l)<=60||l.length===1));
 assert.equal(dayLabel(7),'D-7');assert.equal(dayLabel(0),'D-Day');assert.equal(dayLabel(-3),'D-Day');assert.equal(dayLabel(5000),'D-999');
 assert.equal(new Set(palettes.map(p=>p.id)).size,palettes.length);
});
test('copy, defaults, SEO and navigation for both pages',()=>{
 for(const lang of languages){
  for(const [path,c] of [['/shorts-cover/',shortsCopy[lang]],['/story-maker/',storyCopy[lang]]] as const){assert.ok(c.description.length<=80,lang+path+c.description.length);assert.ok(c.title.length<=60,lang+path);assert.equal(c.steps.length,3);assert.equal(commonMetadata(lang,path,c.title,c.description).alternates.canonical,'/'+lang+path);}
  for(const t of storyTemplates){assert.ok(storyCopy[lang].templates[t].trim(),lang+t);assert.ok(storyCopy[lang].defaults[t].title.trim(),lang+t);}
  assert.ok(storyCopy[lang].defaults.notice.label?.trim(),lang);
  assert.ok(findNavigation(shortsCopy[lang].nav,lang).some(t=>t.id==='shorts-cover'),lang);assert.ok(findNavigation(storyCopy[lang].nav,lang).some(t=>t.id==='story-maker'),lang);}
 for(const c of [shortsCopy,storyCopy])assert.equal(new Set(languages.map(l=>c[l].title)).size,languages.length);
});
test('downloads are measured without content',()=>{
 assert.deepEqual(usageEvent('story_download','/ko/story-maker/',{template:'dday',format:'png',background:'photo',text:'secret'}),{name:'story_download',params:{tool_name:'story-maker',ui_language:'ko',template:'dday',format:'png',background:'photo'}});
 assert.equal(usageEvent('story_download','/ko/story-maker/',{template:'other',format:'png',background:'photo'}),null);
 assert.deepEqual(usageEvent('cover_download','/en/shorts-cover/',{format:'png',preset:'shorts'}),{name:'cover_download',params:{tool_name:'shorts-cover',ui_language:'en',format:'png',preset:'shorts'}});
 assert.equal(usageEvent('cover_download','/en/shorts-cover/',{format:'png',preset:'grid'}),null);assert.ok(usageEvent('cover_download','/en/reels-cover/',{format:'jpg',preset:'grid'}));
});
