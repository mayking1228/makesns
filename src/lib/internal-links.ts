import type {Lang} from './site';
import {navigationItems} from './navigation';
import {exampleGuides} from './examples';
import {exampleSlugs} from './example-routes';

export const linkPages=['caption','fonts','symbols','resizer','round-photo','reels-cover','qr-code','short-links','profile','examples','profile-bio','caption-spacing','symbol-guide','nickname','invisible-character','holiday-symbols','feed-split','feed-preview','hashtags','watermark','image-compress','shorts-cover','story-maker'] as const;
export type LinkPage=typeof linkPages[number];
// Ordered by the visitor's next task, not a site-wide popularity list.
export const linkJourney:Record<LinkPage,readonly LinkPage[]>={
 caption:['caption-spacing','hashtags','invisible-character','symbols','fonts','profile'],
 fonts:['nickname','profile','symbols','profile-bio','caption','symbol-guide'],
 symbols:['symbol-guide','holiday-symbols','nickname','profile','fonts','caption'],
 resizer:['feed-split','image-compress','feed-preview','watermark','reels-cover','round-photo'],
 'round-photo':['profile','resizer','profile-bio','fonts','symbols','reels-cover'],
 'reels-cover':['resizer','feed-preview','caption','caption-spacing','fonts','profile'],
 'qr-code':['short-links','profile','resizer','caption','reels-cover','profile-bio'],
 'short-links':['qr-code','profile','caption','resizer','profile-bio','caption-spacing'],
 profile:['profile-bio','round-photo','fonts','symbols','caption','symbol-guide'],
 examples:['profile','caption','symbols','fonts','resizer','reels-cover'],
 'profile-bio':['profile','round-photo','fonts','symbols','caption','symbol-guide'],
 'caption-spacing':['caption','symbols','fonts','profile','reels-cover','symbol-guide'],
 'symbol-guide':['symbols','profile','fonts','caption','profile-bio','caption-spacing'],
 nickname:['invisible-character','symbols','holiday-symbols','fonts','profile','caption'],
 'holiday-symbols':['symbols','nickname','story-maker','caption','fonts','profile'],
 'invisible-character':['nickname','caption','symbols','fonts','caption-spacing','profile'],
 'feed-split':['feed-preview','resizer','caption','reels-cover','profile','caption-spacing'],
 'feed-preview':['feed-split','hashtags','profile','caption','resizer','reels-cover'],
 hashtags:['caption','feed-preview','fonts','symbols','profile','caption-spacing'],
 'shorts-cover':['reels-cover','resizer','fonts','story-maker','caption','hashtags'],
 'story-maker':['fonts','symbols','resizer','shorts-cover','reels-cover','caption'],
 watermark:['image-compress','resizer','feed-split','reels-cover','profile','caption'],
 'image-compress':['resizer','watermark','feed-split','reels-cover','qr-code','caption'],
};
export const journeyCopy:Record<Lang,{next:string;related:string;context:string}>={
 ko:{next:'다음 작업으로 이어가세요',related:'함께 쓰면 좋은 도구와 사용 예시',context:'사용법과 예시를 확인하고 바로 편집해보세요.'},
 en:{next:'Choose your next step',related:'Related tools and practical examples',context:'See how it works, then try it yourself.'},
 ja:{next:'次の作業へ進む',related:'関連ツールと使い方の例',context:'使い方や例を確認して、そのまま編集できます。'},
 es:{next:'Elige tu siguiente paso',related:'Herramientas y ejemplos relacionados',context:'Consulta los ejemplos y empieza a editar.'},
 ms:{next:'Pilih langkah seterusnya',related:'Alat dan contoh berkaitan',context:'Lihat panduan dan contoh, kemudian cuba sendiri.'},
 'pt-BR':{next:'Escolha o próximo passo',related:'Ferramentas e exemplos relacionados',context:'Veja os exemplos e comece a editar.'},
 id:{next:'Pilih langkah berikutnya',related:'Alat dan contoh terkait',context:'Lihat panduan dan contoh, lalu coba sendiri.'},
 vi:{next:'Chọn bước tiếp theo',related:'Công cụ và ví dụ liên quan',context:'Xem hướng dẫn và ví dụ, rồi tự thử ngay.'},
 th:{next:'เลือกขั้นตอนถัดไป',related:'เครื่องมือและตัวอย่างที่เกี่ยวข้อง',context:'ดูวิธีใช้และตัวอย่าง แล้วลองเองได้เลย'},
 tr:{next:'Sonraki adımını seç',related:'İlgili araçlar ve kullanım örnekleri',context:'Örnekleri incele ve düzenlemeye başla.'},
};
export function internalDestination(lang:Lang,id:LinkPage){
 const guideSlug=id==='symbol-guide'?'symbols':id;
 if((exampleSlugs as readonly string[]).includes(guideSlug)&&['profile-bio','caption-spacing','symbol-guide'].includes(id)){
  const guide=exampleGuides(lang).find(g=>g.slug===guideSlug)!;
  return {id,href:`/${lang}/examples/${guide.slug}/`,label:guide.title};
 }
 const item=navigationItems(lang).find(item=>item.id===id)!;
 return {id,href:item.path,label:item.label};
}
export function internalLinks(lang:Lang,page:LinkPage){return linkJourney[page].map(id=>internalDestination(lang,id));}
