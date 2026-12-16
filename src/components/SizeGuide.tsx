import type {Lang} from '@/lib/site';
import {platformPresets,platformNames,sizeCopy,ratioLabel} from '@/lib/platform-sizes';

/** Table of recommended sizes per platform: answers "Instagram size", "YouTube thumbnail size" searches on the page itself. */
export function SizeGuide({lang}:{lang:Lang}){
 const c=sizeCopy[lang];
 return <section className="search-block size-guide" aria-labelledby="size-guide-title">
  <h2 id="size-guide-title">{c.guideTitle}</h2><p>{c.guideIntro}</p>
  <div className="size-guide-scroll"><table><thead><tr><th scope="col">{c.platformCol}</th><th scope="col">{c.useCol}</th><th scope="col">{c.sizeCol}</th><th scope="col">{c.ratioCol}</th></tr></thead>
   <tbody>{platformPresets.map((p,i)=><tr key={p.id}>{(i===0||platformPresets[i-1].platform!==p.platform)&&<th scope="rowgroup" rowSpan={platformPresets.filter(q=>q.platform===p.platform).length}>{platformNames[p.platform]}</th>}<td>{c.kinds[p.kind]}</td><td>{p.width} × {p.height}</td><td>{ratioLabel(p.width,p.height)}</td></tr>)}</tbody></table></div>
  <p className="panel-note">{c.guideNote}</p>
 </section>;
}
