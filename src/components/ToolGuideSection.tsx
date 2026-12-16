import type {ToolGuide} from '@/lib/tool-guide';

/** Renders a tool guide (the steps block is optional for pages that already show their own steps) as plain server HTML, so search engines read the full text without running scripts. */
export function ToolGuideSection({guide}:{guide:ToolGuide}){
 return <div className="tool-guide">
  <section className="search-block"><h2>{guide.uses.title}</h2><div className="tool-guide-uses">{guide.uses.items.map(([t,d])=><div key={t}><h3>{t}</h3><p>{d}</p></div>)}</div></section>
  {guide.how&&<section className="search-block"><h2>{guide.how.title}</h2><ol className="search-steps">{guide.how.steps.map(s=><li key={s}>{s}</li>)}</ol></section>}
  <section className="search-block"><h2>{guide.tips.title}</h2><ul className="tool-guide-tips">{guide.tips.items.map(s=><li key={s}>{s}</li>)}</ul></section>
  <section className="search-block"><h2>{guide.faq.title}</h2><div className="search-faq">{guide.faq.items.map(([q,a])=><details key={q} open><summary>{q}</summary><p>{a}</p></details>)}</div></section>
 </div>;
}
