import {test} from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';
import {pickLanguage,rootRedirectScript,languagePreferenceKey} from '../src/lib/language-redirect';
import {languageCodes} from '../src/lib/language-registry';
const codes=languageCodes;
test('browser languages map to published locales in order, with a saved choice first and English as fallback',()=>{
 assert.equal(pickLanguage(['ko-KR','en-US'],null,codes),'ko');assert.equal(pickLanguage(['fr-FR','vi-VN'],null,codes),'vi');assert.equal(pickLanguage(['pt-PT'],null,codes),'pt-BR');assert.equal(pickLanguage(['pt-BR'],null,codes),'pt-BR');
 assert.equal(pickLanguage(['th'],null,codes),'th');assert.equal(pickLanguage(['in-ID'],null,codes),'id');assert.equal(pickLanguage(['es-MX'],null,codes),'es');assert.equal(pickLanguage(['ms-MY'],null,codes),'ms');assert.equal(pickLanguage(['ja'],null,codes),'ja');
 assert.equal(pickLanguage(['fr-FR','de'],null,codes),'en');assert.equal(pickLanguage([],null,codes),'en');
 assert.equal(pickLanguage(['ko-KR'],'tr',codes),'tr');assert.equal(pickLanguage(['ko-KR'],'xx',codes),'ko');
});
function run(search:string,languages:string[],saved:string|null=null,hash=''){let target:string|null=null;const store:Record<string,string>=saved?{[languagePreferenceKey]:saved}:{};
 vm.runInNewContext(rootRedirectScript(),{location:{search,hash,replace:(u:string)=>{target=u;}},navigator:{languages,language:languages[0]},localStorage:{getItem:(k:string)=>store[k]??null}});return target;}
test('the inlined root script redirects before render, honours ?choose and survives blocked storage',()=>{
 assert.equal(run('',['vi-VN','en']),'/vi/');assert.equal(run('',['ko'],'th'),'/th/');assert.equal(run('',['en-GB'],null,'#x'),'/en/#x');
 assert.equal(run('?choose',['ko']),null);assert.equal(run('?choose=1',['ko']),null);
 let target:string|null=null;vm.runInNewContext(rootRedirectScript(),{location:{search:'',hash:'',replace:(u:string)=>{target=u;}},navigator:{languages:['ja-JP']},localStorage:{getItem:()=>{throw new Error('blocked');}}});assert.equal(target,'/ja/');
});
