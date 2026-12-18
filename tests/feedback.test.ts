import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {feedbackCopy,feedbackEndpoint,feedbackMaxLength} from '../src/lib/feedback';
import {languageCodes} from '../src/lib/language-registry';

test('feature request copy exists in every public language with no blanks',()=>{
 for(const lang of languageCodes){const c=feedbackCopy[lang as keyof typeof feedbackCopy];assert.ok(c,lang);for(const [key,value] of Object.entries(c))assert.ok(typeof value==='string'&&value.trim().length>0,lang+'.'+key);assert.ok(c.privacy.length>=120,lang+' privacy text is too short');}
 const footers=languageCodes.map(l=>feedbackCopy[l as keyof typeof feedbackCopy].footer);assert.equal(new Set(footers.filter((_,i)=>languageCodes[i]!=='ko'&&languageCodes[i]!=='ja')).size,footers.length-2);
});
test('form posts to our own server path that Nginx already proxies, never to Google directly',()=>{
 assert.equal(feedbackEndpoint,'/api/short-links/feedback');assert.equal(feedbackMaxLength,1000);
 const form=readFileSync('src/components/FeedbackForm.tsx','utf8');assert.ok(!/script\.google|googleapis|trackUsage|gtag/.test(form));assert.ok(form.includes('website')&&form.includes('elapsed'));
 const server=readFileSync('services/links/server.mjs','utf8');assert.ok(server.includes("path==='/api/short-links/feedback'"));assert.ok(server.includes('length<=1000'));
});
