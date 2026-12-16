import {ArrowRight} from 'lucide-react';

type Shot={src:string;alt:string;caption:string;width:number;height:number};
/** A before → after pair of sample pictures, so a visitor sees what the tool does before reading anything. */
export function BeforeAfter({title,before,after}:{title:string;before:Shot;after:Shot}){
 return <section className="before-after" aria-label={title}>
  <h2>{title}</h2>
  <div className="before-after-pair">
   <figure>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={before.src} alt={before.alt} width={before.width} height={before.height} decoding="async"/><figcaption>{before.caption}</figcaption></figure>
   <span className="before-after-arrow" aria-hidden="true"><ArrowRight size={22}/></span>
   <figure>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={after.src} alt={after.alt} width={after.width} height={after.height} decoding="async"/><figcaption>{after.caption}</figcaption></figure>
  </div>
 </section>;
}
