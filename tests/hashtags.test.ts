import {test} from 'node:test';import assert from 'node:assert/strict';
import {detectCategories,inputTags,suggestHashtags,defaultPicks,cleanHashtags,normalizeTag,hashtagLimits,formatTags} from '../src/lib/hashtags';
import {hashtagCategories,localTags,globalTags,categoryKeywords} from '../src/lib/hashtag-data';
import {hashtagCopy} from '../src/lib/hashtag-copy';
import {languages} from '../src/lib/site';
import {commonMetadata} from '../src/lib/seo';
import {findNavigation} from '../src/lib/navigation';
import {usageEvent} from '../src/lib/analytics-policy';

test('topics are detected per language without matching tiny words',()=>{
 assert.deepEqual(detectCategories('ko','제주 카페 여행'),['travel','cafe']);assert.deepEqual(detectCategories('vi','Quán cà phê Đà Lạt'),['cafe']);
 assert.ok(!detectCategories('es','un día en la ciudad de noche').includes('shop'));assert.deepEqual(detectCategories('en','coffee shop'),['cafe']);
 assert.ok(detectCategories('en','travelling with my dog').includes('travel'));assert.ok(detectCategories('en','travelling with my dog').includes('pets'));
 assert.deepEqual(detectCategories('th','คาเฟ่เชียงใหม่'),['cafe']);assert.deepEqual(detectCategories('ja','',),[]);
});
test('typed words become clean tags in each script',()=>{
 assert.deepEqual(inputTags('ko','제주 카페 여행'),['제주카페여행','제주','카페','여행']);
 assert.deepEqual(inputTags('es','Fin de semana en la playa',['travel','daily']),['playa']);
 assert.deepEqual(inputTags('vi','Quán cà phê Đà Lạt',['cafe']),['dalat']);assert.deepEqual(inputTags('vi','Quán ăn ngon ở Hà Nội',['food']),['quananngon','hanoi']);
 assert.deepEqual(inputTags('tr','İstanbul kahve'),['istanbulkahve','istanbul','kahve']);assert.equal(normalizeTag('#café!! time'),'cafétime');
});
test('suggestions never repeat and default picks respect the platform limit',()=>{
 for(const lang of languages){const c=hashtagCopy[lang],cats=detectCategories(lang,c.sampleTopic),g=suggestHashtags(lang,c.sampleTopic,cats),all=[...g.input,...g.local,...g.global];
  assert.ok(cats.length>0,lang);assert.equal(new Set(all.map(t=>t.toLowerCase())).size,all.length,lang);
  const picks=defaultPicks(g,5);assert.equal(picks.length,5,lang);assert.equal(defaultPicks(g,1).length,1);assert.ok(all.every(t=>t===normalizeTag(t)&&t.length>0),lang);}
 assert.equal(hashtagLimits.instagram,5);assert.equal(hashtagLimits.threads,1);assert.equal(formatTags(['a','b']),'#a #b');
});
test('every topic has local and English tags in every language',()=>{
 for(const cat of hashtagCategories){assert.ok(globalTags(cat).length>=10);for(const lang of languages){assert.ok(categoryKeywords(lang,cat).length>=4,lang+cat);if(lang!=='en')assert.ok(localTags(lang,cat).length>=8,lang+cat);assert.ok(hashtagCopy[lang].cats[cat].trim());}}
});
test('cleanup keeps each tag once and drops symbols',()=>{
 assert.deepEqual(cleanHashtags('#여행 #여행, #Travel #travel 일상 #카페!! #cafe_time'),['여행','Travel','카페','cafe_time']);assert.deepEqual(cleanHashtags('a, b c a'),['a','b','c']);assert.deepEqual(cleanHashtags('  '),[]);
});
test('page copy, SEO, navigation and private analytics',()=>{
 for(const lang of languages){const c=hashtagCopy[lang];assert.ok(c.description.length<=80,lang);assert.ok(c.title.length<=60,lang);
  assert.equal(commonMetadata(lang,'/hashtags/',c.title,c.description).alternates.canonical,'/'+lang+'/hashtags/');assert.ok(findNavigation(c.nav,lang).some(t=>t.id==='hashtags'),lang);
  for(const p of ['instagram','threads','youtube','tiktok'] as const)assert.ok(c.limits[p].trim());}
 assert.equal(new Set(languages.map(l=>hashtagCopy[l].title)).size,languages.length);
 assert.deepEqual(usageEvent('copy_complete','/ja/hashtags/',{text:'#secret'}),{name:'copy_complete',params:{tool_name:'hashtags',ui_language:'ja'}});
});
