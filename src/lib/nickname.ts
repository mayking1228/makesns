import {fancyTextFor,type FontStyle} from './text';
import {HANGUL_FILLER} from './search-content';
export type NickMood='cool'|'cute'|'simple';
export type Nickname={value:string;mood:NickMood;length:number};
// Frames people use around game and social names. Each is paired with a different text style so results stay varied.
const frames:{mood:NickMood;open:string;close:string;style:FontStyle|null}[]=[
 {mood:'cool',open:'꧁༺',close:'༻꧂',style:'boldScript'},{mood:'cool',open:'★彡',close:'彡★',style:'sansBold'},{mood:'cool',open:'亗 ',close:' 亗',style:'boldFraktur'},{mood:'cool',open:'×͜× ',close:'',style:'bold'},{mood:'cool',open:'⚔ ',close:' ⚔',style:'double'},{mood:'cool',open:'♛ ',close:' ♛',style:'script'},{mood:'cool',open:'『',close:'』',style:'smallCaps'},{mood:'cool',open:'【',close:'】',style:'sansBold'},{mood:'cool',open:'⚡',close:'⚡',style:'mono'},{mood:'cool',open:'☯ ',close:'',style:'boldScript'},
 {mood:'cute',open:'ʚ ',close:' ɞ',style:'script'},{mood:'cute',open:'✿ ',close:' ✿',style:'boldScript'},{mood:'cute',open:'⋆｡˚ ',close:' ˚｡⋆',style:'double'},{mood:'cute',open:'୨୧ ',close:' ୨୧',style:'smallCaps'},{mood:'cute',open:'ᥫᩣ ',close:' ᥫᩣ',style:'script'},{mood:'cute',open:'♡ ',close:' ♡',style:'sansBold'},{mood:'cute',open:'˚₊‧꒰ ',close:' ꒱‧₊˚',style:null},{mood:'cute',open:'🎀 ',close:' 🎀',style:'boldScript'},
 {mood:'simple',open:'',close:'',style:'sansBold'},{mood:'simple',open:'',close:'',style:'smallCaps'},{mood:'simple',open:'· ',close:' ·',style:null},{mood:'simple',open:'ツ ',close:'',style:'mono'},{mood:'simple',open:'— ',close:' —',style:'script'},{mood:'simple',open:'「',close:'」',style:null}
];
export function graphemeLength(text:string){return [...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text)].length;}
export function nicknames(lang:string,name:string,blankSpaces=false):Nickname[]{
 const clean=name.replace(/\s+/g,' ').trim().slice(0,40);if(!clean)return [];
 const seen=new Set<string>();const out:Nickname[]=[];
 for(const f of frames){let body=f.style?fancyTextFor(lang,clean,f.style):clean;if(blankSpaces)body=body.replace(/ /g,HANGUL_FILLER);const value=f.open+body+f.close;if(seen.has(value))continue;seen.add(value);out.push({value,mood:f.mood,length:graphemeLength(value)});}
 return out;
}
