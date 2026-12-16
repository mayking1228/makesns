import {test} from 'node:test';import assert from 'node:assert/strict';
import {splitTiles,splitAspect,tileFileName,movePost,validatePreviewFiles,PREVIEW_MAX} from '../src/lib/feed';
import {feedSplitCopy,feedPreviewCopy} from '../src/lib/feed-copy';
import {languages} from '../src/lib/site';
import {commonMetadata} from '../src/lib/seo';
import {findNavigation} from '../src/lib/navigation';
import {usageEvent} from '../src/lib/analytics-policy';
import {internalLinks} from '../src/lib/internal-links';

test('feed split cuts the crop into equal tiles and numbers them in posting order',()=>{
 assert.equal(splitAspect(1,'grid'),2.25);assert.equal(splitAspect(3,'square'),1);
 const tiles=splitTiles({x:100,y:50,width:900,height:800},2);assert.equal(tiles.length,6);
 assert.deepEqual(tiles[0],{row:0,col:0,area:{x:100,y:50,width:300,height:400},upload:6});
 assert.deepEqual(tiles[5].area,{x:700,y:450,width:300,height:400});assert.equal(tiles[5].upload,1);
 assert.deepEqual([...tiles].sort((a,b)=>a.upload-b.upload).map(t=>[t.row,t.col]),[[1,2],[1,1],[1,0],[0,2],[0,1],[0,0]]);
 assert.throws(()=>splitTiles({x:0,y:0,width:900,height:300},6));assert.throws(()=>splitTiles({x:0,y:0,width:0,height:300},1));
 assert.equal(tileFileName('My trip.photo.JPG',1,'jpg'),'My-trip-photo-01.jpg');assert.equal(tileFileName('',12,'png'),'feed-12.png');
});
test('feed preview limits, reordering and file checks',()=>{
 assert.deepEqual(movePost(['a','b','c','d'],3,0),['d','a','b','c']);assert.deepEqual(movePost(['a','b'],0,5),['a','b']);
 const ok={type:'image/jpeg',size:1000};assert.equal(validatePreviewFiles([ok],0),null);assert.equal(validatePreviewFiles([ok],PREVIEW_MAX),'count');
 assert.equal(validatePreviewFiles([{type:'image/heic',size:10}],0),'type');assert.equal(validatePreviewFiles([{type:'image/png',size:13*1024*1024}],0),'size');
});
test('both tools have native copy, SEO limits, navigation entries, links and private analytics in every language',()=>{
 for(const lang of languages){for(const [path,c] of [['/feed-split/',feedSplitCopy[lang]],['/feed-preview/',feedPreviewCopy[lang]]] as const){
  assert.ok(c.description.length<=80,lang+path+c.description.length);assert.ok(c.title.length<=60,lang+path);assert.equal(c.steps.length,3);assert.ok(c.faq.length>=3);
  assert.equal(commonMetadata(lang,path,c.title,c.description).alternates.canonical,'/'+lang+path);}
  assert.ok(findNavigation(feedSplitCopy[lang].nav,lang).some(t=>t.id==='feed-split'),lang);assert.ok(findNavigation(feedPreviewCopy[lang].nav,lang).some(t=>t.id==='feed-preview'),lang);
  assert.ok(internalLinks(lang,'feed-split').every(l=>l.href.startsWith('/'+lang+'/')));}
 for(const c of [feedSplitCopy,feedPreviewCopy])assert.equal(new Set(languages.map(l=>c[l].title)).size,languages.length);
 assert.ok(findNavigation('instagram grid','en').some(t=>t.id==='feed-split'));assert.ok(findNavigation('피드 분할','ko').some(t=>t.id==='feed-split'));
 assert.deepEqual(usageEvent('split_download','/ko/feed-split/',{format:'jpg',shape:'grid',count:9,filename:'secret.jpg'}),{name:'split_download',params:{tool_name:'feed-split',ui_language:'ko',format:'jpg',shape:'grid',file_count:9}});
 assert.equal(usageEvent('split_download','/ko/feed-split/',{format:'gif',shape:'grid',count:3}),null);assert.equal(usageEvent('split_download','/ko/resizer/',{format:'jpg',shape:'grid',count:3}),null);
 assert.deepEqual(usageEvent('preview_download','/th/feed-preview/',{ratio:'tall',count:12}),{name:'preview_download',params:{tool_name:'feed-preview',ui_language:'th',ratio:'tall',file_count:12}});
 assert.equal(usageEvent('preview_download','/th/feed-preview/',{ratio:'tall',count:31}),null);
});
