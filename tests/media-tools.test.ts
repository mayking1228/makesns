import {test} from 'node:test';import assert from 'node:assert/strict';
import {validateBatch,outName,formatBytes,savedPercent,formatOfType,BATCH_MAX} from '../src/lib/batch-images';
import {placeMark,tileCentres,logoSize,markPositions} from '../src/lib/watermark';
import {fitEdge,encodeToTarget} from '../src/lib/compress';
import {watermarkCopy,compressCopy} from '../src/lib/media-copy';
import {languages} from '../src/lib/site';
import {commonMetadata} from '../src/lib/seo';
import {findNavigation} from '../src/lib/navigation';
import {usageEvent} from '../src/lib/analytics-policy';

test('batch limits, names and sizes',()=>{
 const ok={type:'image/png',size:1000};assert.equal(validateBatch([ok]),null);assert.equal(validateBatch([ok],BATCH_MAX),'count');assert.equal(validateBatch([{type:'image/heic',size:1}]),'type');assert.equal(validateBatch([{type:'image/png',size:13*1024*1024}]),'size');
 assert.equal(outName('My photo.PNG','watermark','webp'),'My-photo-watermark.webp');assert.equal(formatOfType('image/webp'),'webp');assert.equal(formatOfType('image/jpeg'),'jpg');
 assert.equal(formatBytes(2855981,'en'),'2.7 MB');assert.equal(formatBytes(368440,'en'),'360 KB');assert.equal(savedPercent(1000,250),75);assert.equal(savedPercent(100,120),-20);
});
test('watermark placement stays inside the photo',()=>{
 for(const p of markPositions){const b=placeMark(1000,800,200,50,p);assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=1000&&b.y+b.height<=800,p);}
 assert.deepEqual(placeMark(1000,800,200,50,'bottom-right'),{x:768,y:718,width:200,height:50});assert.deepEqual(placeMark(1000,800,200,50,'center'),{x:400,y:375,width:200,height:50});
 const tiles=tileCentres(1000,800,200,50);assert.ok(tiles.length>=20);assert.ok(tiles.some(t=>t.x<100&&t.y<100)&&tiles.some(t=>t.x>900&&t.y>700));
 assert.deepEqual(logoSize(1000,400,200,.2),{width:200,height:100});assert.throws(()=>placeMark(0,1,1,1,'top'));
});
test('compression resizing and target search',async()=>{
 assert.deepEqual(fitEdge(4000,3000,1920),{width:1920,height:1440});assert.deepEqual(fitEdge(800,600,1920),{width:800,height:600});assert.deepEqual(fitEdge(800,600,0),{width:800,height:600});
 const fake=(q:number)=>Promise.resolve(new Blob([new Uint8Array(Math.round(q*1000))]));
 assert.equal((await encodeToTarget(fake,2000,true)).size,920);
 const fit=await encodeToTarget(fake,500,true);assert.ok(fit.size<=500&&fit.size>=440,String(fit.size));
 const none=await encodeToTarget(fake,10,true);assert.ok(none.size>100&&none.size<110,String(none.size));// nothing fits: the smallest attempt (quality just above 0.1) is returned
 assert.equal((await encodeToTarget(fake,10,false)).size,1000);
});
test('both tools: copy, SEO, navigation, private analytics',()=>{
 for(const lang of languages){for(const [path,c] of [['/watermark/',watermarkCopy[lang]],['/image-compress/',compressCopy[lang]]] as const){assert.ok(c.description.length<=80,lang+path);assert.ok(c.title.length<=60,lang+path);assert.equal(c.steps.length,3);assert.equal(commonMetadata(lang,path,c.title,c.description).alternates.canonical,'/'+lang+path);}
  assert.equal(watermarkCopy[lang].positions.length,9);assert.ok(findNavigation(watermarkCopy[lang].nav,lang).some(t=>t.id==='watermark'),lang);assert.ok(findNavigation(compressCopy[lang].nav,lang).some(t=>t.id==='image-compress'),lang);}
 for(const c of [watermarkCopy,compressCopy])assert.equal(new Set(languages.map(l=>c[l].title)).size,languages.length);
 assert.deepEqual(usageEvent('watermark_download','/ko/watermark/',{mark:'logo',layout:'tile',format:'png',count:3,filename:'x.png'}),{name:'watermark_download',params:{tool_name:'watermark',ui_language:'ko',mark:'logo',layout:'tile',format:'png',file_count:3}});
 assert.deepEqual(usageEvent('compress_download','/en/image-compress/',{format:'webp',count:20}),{name:'compress_download',params:{tool_name:'image-compress',ui_language:'en',format:'webp',file_count:20}});
 assert.equal(usageEvent('compress_download','/en/image-compress/',{format:'gif',count:1}),null);assert.equal(usageEvent('watermark_download','/en/resizer/',{mark:'text',layout:'single',format:'jpg',count:1}),null);
});
