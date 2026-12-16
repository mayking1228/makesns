import {test} from 'node:test';import assert from 'node:assert/strict';
import {platformPresets,platforms,presetsFor,ratioLabel,sizeCopy,platformPresetIds} from '../src/lib/platform-sizes';
import {languages} from '../src/lib/site';
import {usageEvent} from '../src/lib/analytics-policy';

test('platform sizes: unique ids, every platform covered, readable ratios',()=>{
 assert.equal(new Set(platformPresetIds).size,platformPresets.length);for(const p of platforms)assert.ok(presetsFor(p).length>=1,p);
 assert.ok(platformPresets.every(p=>Number.isInteger(p.width)&&Number.isInteger(p.height)&&p.width>=300&&p.height>=300||p.id==='fb-cover'));
 assert.equal(ratioLabel(1080,1920),'9:16');assert.equal(ratioLabel(1080,1440),'3:4');assert.equal(ratioLabel(1500,500),'3:1');assert.equal(ratioLabel(1584,396),'4:1');assert.equal(ratioLabel(851,315),'2.7:1');assert.equal(ratioLabel(1200,627),'1.9:1');
 assert.deepEqual(presetsFor('instagram').map(p=>[p.width,p.height]),[[1080,1080],[1080,1350],[1080,1440],[1080,1920]]);
});
test('size copy has every label in every language',()=>{
 const kinds=new Set(platformPresets.map(p=>p.kind));
 for(const lang of languages){const c=sizeCopy[lang];for(const k of kinds)assert.ok(c.kinds[k]?.trim(),lang+k);for(const v of [c.tabs,c.ratios,c.allZip,c.guideTitle,c.before,c.after,c.beforeAlt,c.afterAlt])assert.ok(v.trim(),lang);}
});
test('platform downloads are measured without file details',()=>{
 assert.deepEqual(usageEvent('image_download','/ko/resizer/',{format:'jpg',preset:'yt-thumbnail',fit_mode:'crop',filename:'me.jpg'}),{name:'image_download',params:{tool_name:'resizer',ui_language:'ko',format:'jpg',preset:'yt-thumbnail',file_count:1,fit_mode:'crop'}});
 assert.deepEqual(usageEvent('platform_zip','/en/resizer/',{platform:'youtube',format:'png',count:3,fit_mode:'contain'}),{name:'platform_zip',params:{tool_name:'resizer',ui_language:'en',platform:'youtube',format:'png',file_count:3,fit_mode:'contain'}});
 assert.equal(usageEvent('platform_zip','/en/resizer/',{platform:'myspace',format:'png',count:3,fit_mode:'crop'}),null);assert.equal(usageEvent('platform_zip','/en/fonts/',{platform:'x',format:'png',count:2,fit_mode:'crop'}),null);
 assert.equal(usageEvent('image_download','/ko/resizer/',{format:'jpg',preset:'unknown',fit_mode:'crop'}),null);
});
