import {languageCodes,type LanguageCode} from './language-registry';
export const languagePreferenceKey='makesns.lang';
/**
 * Picks the published language for a visitor: an explicit earlier choice first, then the browser's language list in order, then English.
 * Written as self-contained plain JavaScript so the same function is inlined into the root page before it renders.
 */
export function pickLanguage(browser:readonly string[],saved:string|null,codes:readonly string[]):string{
 if(saved&&codes.indexOf(saved)>=0)return saved;
 for(var i=0;i<browser.length;i++){
  var lower=String(browser[i]||'').toLowerCase(),base=lower.split('-')[0];
  if(base==='pt'&&codes.indexOf('pt-BR')>=0)return 'pt-BR';
  if(base==='in')base='id';
  for(var j=0;j<codes.length;j++){var code=codes[j].toLowerCase();if(code===lower||code===base)return codes[j];}
 }
 return 'en';
}
/** Inline script for "/": runs in <head>, so visitors land on their language without seeing the chooser. "/?choose" keeps the chooser. */
export function rootRedirectScript(){
 return '(function(){try{if(/[?&]choose(=|&|$)/.test(location.search))return;var s=null;try{s=localStorage.getItem('+JSON.stringify(languagePreferenceKey)+')}catch(e){}'
  +'var b=navigator.languages&&navigator.languages.length?Array.prototype.slice.call(navigator.languages):[navigator.language||"en"];'
  +'var p=('+pickLanguage.toString()+')(b,s,'+JSON.stringify(languageCodes)+');location.replace("/"+p+"/"+location.hash)}catch(e){}})();';
}
/** Remembers an explicit language choice. Storage can be blocked; the choice then only applies to this visit. */
export function rememberLanguage(lang:LanguageCode){try{localStorage.setItem(languagePreferenceKey,lang);}catch{}}
