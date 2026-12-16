import {CopyChip} from './CopyChip';
import {searchBlocks,type SearchBlock,type SearchPage} from '@/lib/search-content';
import type {Lang} from '@/lib/site';

/** Server-rendered, language-specific how-to and copy collections placed under the tool, so the tool stays first. */
export function SearchContent({lang,page}:{lang:Lang;page:SearchPage}){
 const blocks=searchBlocks(lang,page);
 if(!blocks.length)return null;
 // Symbol blocks show combos right after single symbols; guide blocks show the checklist before example phrases.
 const combos=(b:SearchBlock)=>b.combos&&<><h3>{b.combosLabel}</h3><div className="chip-grid combos">{b.combos.map(value=><CopyChip key={value} lang={lang} value={value}/>)}</div></>;
 return <>{blocks.map(b=><section key={b.id} id={b.id} className="search-block" aria-labelledby={b.id+'-title'}>
  <span className="eyebrow">{b.eyebrow}</span>
  <h2 id={b.id+'-title'}>{b.title}</h2>
  <p className="search-intro">{b.intro}</p>
  {b.items&&<><h3>{b.itemsLabel}</h3><div className={'chip-grid'+(b.items.some(i=>i.label)?' labeled':'')}>{b.items.map(item=><CopyChip key={item.value+(item.label||'')} lang={lang} value={item.value} label={item.label} note={item.note} invisible={item.invisible}/>)}</div></>}
  {b.items&&combos(b)}
  {b.steps&&<><h3>{b.stepsLabel}</h3><ol className="search-steps">{b.steps.map(step=><li key={step}>{step}</li>)}</ol></>}
  {b.tips&&<><h3>{b.tipsLabel}</h3><ul className="search-tips">{b.tips.map(tip=><li key={tip}>{tip}</li>)}</ul></>}
  {!b.items&&combos(b)}
  {b.faq&&<div className="search-faq"><h3>{b.faqLabel}</h3>{b.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>}
 </section>)}</>;
}
