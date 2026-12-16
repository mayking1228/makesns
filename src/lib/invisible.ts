import {BRAILLE_BLANK,HANGUL_FILLER,EM_SPACE} from './search-content';
/** Order matches invisibleCopy names: Hangul filler, Braille blank, zero-width space, em space, no-break space. */
export const invisibleChars=[HANGUL_FILLER,BRAILLE_BLANK,'​',EM_SPACE,' '] as const;
/** Characters for the "where people use them" rows, in row order. */
export const platformChars=[BRAILLE_BLANK,HANGUL_FILLER,BRAILLE_BLANK,HANGUL_FILLER,HANGUL_FILLER] as const;
const hidden=new Set([0x3164,0x2800,0x200B,0x200C,0x200D,0x2060,0xFEFF,0x00A0,0x2002,0x2003,0x2004,0x2005,0x2006,0x2007,0x2008,0x2009,0x200A,0x202F,0x205F,0x3000,0x115F,0x1160,0xFFA0,0x034F,0x180E]);
export function findInvisible(text:string){return [...text].map(ch=>ch.codePointAt(0)!).filter(cp=>hidden.has(cp));}
export function codeLabel(ch:string){return 'U+'+ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4,'0');}
