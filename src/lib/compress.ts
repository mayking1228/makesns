/** Longest edge choices for compression; 0 keeps the original size. */
export const maxEdges=[0,2560,1920,1280,1080] as const;
export function fitEdge(width:number,height:number,maxEdge:number){if(!maxEdge||Math.max(width,height)<=maxEdge)return {width,height};const s=maxEdge/Math.max(width,height);return {width:Math.max(1,Math.round(width*s)),height:Math.max(1,Math.round(height*s))};}
/**
 * Finds the highest quality whose file fits `targetBytes`, by halving the range (7 encodes at most).
 * Returns the smallest result when even the lowest quality is too big. PNG has no quality setting, so it is encoded once.
 */
export async function encodeToTarget(encode:(quality:number)=>Promise<Blob>,targetBytes:number,lossy:boolean,maxQuality=.92){
 if(!lossy)return encode(1);
 const top=await encode(maxQuality);if(top.size<=targetBytes)return top;
 let low=.1,high=maxQuality,best:Blob|null=null,smallest=top;
 for(let i=0;i<7;i++){const q=(low+high)/2,blob=await encode(q);if(blob.size<smallest.size)smallest=blob;if(blob.size<=targetBytes){best=blob;low=q;}else high=q;}
 return best??smallest;
}
