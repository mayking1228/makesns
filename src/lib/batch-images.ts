import type {Lang} from './site';

/** Batch tools take up to 20 photos at once, 12MB each and 120MB in total, decoded only in this browser. */
export const BATCH_MAX=20,BATCH_FILE=12*1024*1024,BATCH_TOTAL=120*1024*1024;
export const batchTypes=['image/jpeg','image/png','image/webp'] as const;
export function validateBatch(files:Pick<File,'type'|'size'>[],existing=0){if(!files.length||existing+files.length>BATCH_MAX)return 'count';if(files.some(f=>!(batchTypes as readonly string[]).includes(f.type)))return 'type';if(files.some(f=>f.size>BATCH_FILE)||files.reduce((n,f)=>n+f.size,0)>BATCH_TOTAL)return 'size';return null;}
export type OutFormat='jpg'|'png'|'webp';
export const mimeOf:Record<OutFormat,string>={jpg:'image/jpeg',png:'image/png',webp:'image/webp'};
export function formatOfType(type:string):OutFormat{return type==='image/png'?'png':type==='image/webp'?'webp':'jpg';}
/** File name for a processed photo: the original name with a suffix and the new extension. */
export function outName(name:string,suffix:string,format:OutFormat){const base=name.replace(/\.[^.]+$/,'').replace(/[^\p{L}\p{N}_-]/gu,'-').slice(0,60)||'image';return `${base}-${suffix}.${format}`;}
/** Human file size in the visitor's number format: 980 KB, 4.8 MB. */
export function formatBytes(bytes:number,lang:Lang){const nf=(n:number,d:number)=>n.toLocaleString(lang,{maximumFractionDigits:d});return bytes<1024*1024?nf(Math.max(1,Math.round(bytes/1024)),0)+' KB':nf(bytes/1024/1024,1)+' MB';}
export function savedPercent(before:number,after:number){return before>0?Math.round((1-after/before)*100):0;}
