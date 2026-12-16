import type {CropArea} from './images';

/** Instagram profile grids are always three posts wide. */
export const FEED_COLUMNS=3;
export const splitRows=[1,2,3,4,5] as const;
export type SplitRows=typeof splitRows[number];
/**
 * Tile shapes. Instagram's profile grid shows every post as a 3:4 crop (since 2025) and accepts 3:4 uploads,
 * so 3:4 tiles line up without trimming. Square tiles suit older layouts and other apps.
 */
export const splitShapes={grid:{width:1080,height:1440},square:{width:1080,height:1080}} as const;
export type SplitShape=keyof typeof splitShapes;
export type SplitTile={row:number;col:number;area:CropArea;upload:number};

/** Aspect ratio of the whole picture before it is cut: three tiles wide, `rows` tiles tall. */
export function splitAspect(rows:number,shape:SplitShape){const s=splitShapes[shape];return FEED_COLUMNS*s.width/(rows*s.height);}

/**
 * Cuts the chosen crop of the source into tiles, in reading order (top-left first).
 * `upload` is the order to post them in: the newest post shows top-left, so the bottom-right tile goes up first.
 */
export function splitTiles(area:CropArea,rows:number):SplitTile[]{
 if(!Number.isInteger(rows)||rows<1||rows>5||![area.x,area.y,area.width,area.height].every(Number.isFinite)||area.width<=0||area.height<=0)throw Error('split');
 const w=area.width/FEED_COLUMNS,h=area.height/rows,total=rows*FEED_COLUMNS,tiles:SplitTile[]=[];
 for(let row=0;row<rows;row++)for(let col=0;col<FEED_COLUMNS;col++){const index=row*FEED_COLUMNS+col;tiles.push({row,col,area:{x:area.x+col*w,y:area.y+row*h,width:w,height:h},upload:total-index});}
 return tiles;
}

/** File name that sorts in posting order: photo-01.jpg is posted first. */
export function tileFileName(source:string,upload:number,extension:string){const base=source.replace(/\.[^.]+$/,'').replace(/[^\p{L}\p{N}_-]/gu,'-').slice(0,50)||'feed';return `${base}-${String(upload).padStart(2,'0')}.${extension}`;}

/** Feed preview keeps up to 30 photos: ten rows of a profile grid. */
export const PREVIEW_MAX=30,PREVIEW_FILE=12*1024*1024;
export function validatePreviewFiles(files:Pick<File,'type'|'size'>[],existing:number){if(!files.length||existing+files.length>PREVIEW_MAX)return 'count';if(files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)))return 'type';if(files.some(f=>f.size>PREVIEW_FILE))return 'size';return null;}
export function movePost<T>(list:readonly T[],from:number,to:number):T[]{if(from===to||from<0||to<0||from>=list.length||to>=list.length)return [...list];const next=[...list];const [item]=next.splice(from,1);next.splice(to,0,item);return next;}
/** Instagram's profile grid shows each post as a 3:4 crop; older layouts used squares. */
export const previewRatios={tall:4/3,square:1} as const;
export type PreviewRatio=keyof typeof previewRatios;
