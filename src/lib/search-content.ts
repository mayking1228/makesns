import {fancyText,fancyTextKeepMarks,type FontStyle} from './text';
import type {Lang} from './site';

/**
 * Search-intent content written natively per language.
 * A block is only published for the languages written here: no machine fallback, no empty sections.
 */
export type CopyItem={value:string;label?:string;note?:string;invisible?:boolean};
export type SearchBlock={id:string;eyebrow:string;title:string;intro:string;itemsLabel?:string;items?:CopyItem[];combosLabel?:string;combos?:string[];stepsLabel?:string;steps?:string[];tipsLabel?:string;tips?:string[];faqLabel?:string;faq?:[string,string][]};
export const searchPages=['caption','symbols','fonts','reels-cover'] as const;
export type SearchPage=typeof searchPages[number];

export const BRAILLE_BLANK='⠀',HANGUL_FILLER='ㅤ',EM_SPACE=' ';
const blankLines=[BRAILLE_BLANK,BRAILLE_BLANK,BRAILLE_BLANK].join('\n');

function blanks(labels:[string,string,string,string],notes:[string,string,string,string]):CopyItem[]{
 return [BRAILLE_BLANK,HANGUL_FILLER,EM_SPACE,blankLines].map((value,i)=>({value,label:labels[i],note:notes[i],invisible:true}));
}

/* ── Caption: invisible spaces & line breaks ─────────────────────────── */
const caption:Partial<Record<Lang,SearchBlock[]>>={
 ko:[
  {id:'blank-characters',eyebrow:'투명 공백 복붙',title:'인스타 투명 공백 문자, 바로 복사하기',intro:'빈 줄이나 소개글 들여쓰기에 쓰는 보이지 않는 공백 문자예요. 필요한 문자를 눌러 복사한 뒤 원하는 위치에 붙여넣으세요. 캡션 전체의 빈 줄을 정리할 때는 위의 줄바꿈 도구가 더 편해요.',itemsLabel:'눌러서 복사',
   items:blanks(['점자 공백 (U+2800)','한글 채움 문자 (U+3164)','넓은 공백 (U+2003)','빈 줄 3줄 세트'],['빈 줄 유지에 가장 많이 써요. 위 도구도 이 문자를 넣어요.','빈 이름 칸·공백 닉네임에 자주 쓰여요. 앱에 따라 지워질 수 있어요.','줄 앞에 넣어 들여쓰기나 가운데 정렬처럼 맞출 때 써요.','문단 사이를 넓게 띄울 때 한 번에 붙여넣기.'])},
  {id:'line-break-fix',eyebrow:'줄바꿈 해결',title:'인스타 줄바꿈이 안 될 때 이렇게 해보세요',intro:'인스타그램은 비어 있는 줄을 하나로 합치는 경우가 있어요. 빈 줄 자리에 보이지 않는 문자를 넣으면 문단 사이 간격을 그대로 남길 수 있습니다.',stepsLabel:'순서',
   steps:['위 입력칸에 캡션을 쓰고, 문단 사이에 엔터로 빈 줄을 넣으세요.','‘빈 줄 유지하기’가 켜진 상태에서 결과를 복사하세요. 빈 줄에만 점자 공백이 들어가고 문구는 바뀌지 않아요.','새 게시물·릴스 캡션에 붙여넣고 공유 전 미리보기에서 간격을 확인하세요.','소개글은 프로필 편집의 소개 칸에 붙여넣어요. 첫 줄을 비우고 싶다면 맨 앞에 투명 공백을 한 줄 넣어보세요.'],
   faqLabel:'자주 묻는 질문',faq:[
    ['빈 줄 자리에 마침표(.)를 꼭 찍어야 하나요?','점을 찍는 방법도 쓰이지만, 점 대신 투명 공백을 넣으면 화면에는 아무것도 보이지 않으면서 빈 줄을 남길 수 있어요.'],
    ['캡션 첫 줄을 비우고 싶어요.','맨 앞에 점자 공백(U+2800)을 붙여넣고 엔터를 누르세요. 앱이 맨 앞의 빈 줄을 지우는 경우도 있으니 게시 전 미리보기로 확인하세요.'],
    ['소개글을 가운데 정렬할 수 있나요?','인스타 소개글에는 정렬 기능이 없어서 줄 앞에 넓은 공백을 넣어 가운데처럼 맞춥니다. 휴대폰 화면 폭에 따라 위치가 달라질 수 있어요.'],
    ['스레드·틱톡에서도 되나요?','대부분 같은 방법으로 붙여넣을 수 있지만 앱마다 공백 처리 방식이 달라요. 붙여넣은 뒤 각 앱의 미리보기에서 확인하세요.']]}
 ],
 en:[{id:'blank-characters',eyebrow:'INVISIBLE SPACES',title:'Invisible space characters for Instagram',intro:'Copy a blank character to keep an empty line or indent a line in your bio. To space a whole caption, the tool above is quicker.',itemsLabel:'Tap to copy',
  items:blanks(['Braille blank (U+2800)','Hangul filler (U+3164)','Em space (U+2003)','Three blank lines'],['The most common way to keep empty lines. The tool above uses it too.','Often used for a blank name field. Some apps remove it.','Put it before a line to indent or roughly center it.','Paste a wider gap between paragraphs in one go.']),
  faqLabel:'Good to know',faq:[['Why does Instagram remove my line breaks?','Instagram can collapse empty lines. Putting an invisible character on the empty line keeps the gap without showing anything.'],['Can I center my Instagram bio?','There is no alignment setting, so people add wide spaces before a line. The result depends on screen width.']]}],
 ja:[{id:'blank-characters',eyebrow:'空白文字コピペ',title:'インスタで使える空白文字（透明文字）',intro:'空行を残したり、自己紹介の行頭をそろえたりするときに使う見えない文字です。押してコピーし、入れたい位置に貼り付けてください。投稿文全体の改行は、上のツールが便利です。',itemsLabel:'押してコピー',
  items:blanks(['点字の空白（U+2800）','ハングルの埋め字（U+3164）','全角より広い空白（U+2003）','空行3行セット'],['空行を残すときによく使われます。上のツールもこの文字を使います。','空欄の名前などに使われます。アプリによって消える場合があります。','行頭に入れて字下げや中央寄せ風にそろえるときに。','段落の間を広くあけたいときにまとめて貼り付け。']),
  faqLabel:'よくある質問',faq:[['インスタで改行が消えるのはなぜ？','空行がまとめられることがあります。空行に見えない文字を入れると、何も表示せずに行間を残せます。'],['自己紹介を中央寄せにできますか？','中央寄せの設定はないため、行頭に空白を入れて調整します。画面の幅によって位置が変わります。']]}],
 es:[{id:'blank-characters',eyebrow:'ESPACIO INVISIBLE',title:'Espacio invisible para Instagram: copiar y pegar',intro:'Copia un carácter en blanco para mantener un salto de línea vacío o sangrar una línea de tu bio. Para separar todo un pie de foto, la herramienta de arriba es más rápida.',itemsLabel:'Toca para copiar',
  items:blanks(['Espacio braille (U+2800)','Relleno hangul (U+3164)','Espacio eme (U+2003)','Tres líneas vacías'],['El más usado para conservar líneas vacías. La herramienta de arriba también lo usa.','Se usa para dejar el nombre en blanco. Algunas apps lo eliminan.','Ponlo al inicio de una línea para sangrarla o centrarla un poco.','Pega un espacio más amplio entre párrafos de una vez.']),
  faqLabel:'Preguntas frecuentes',faq:[['¿Por qué Instagram borra mis saltos de línea?','Instagram puede juntar las líneas vacías. Si pones un carácter invisible en la línea vacía, el espacio se mantiene sin que se vea nada.'],['¿Puedo centrar mi bio de Instagram?','No hay opción de alineación, así que se añaden espacios anchos al inicio de la línea. El resultado depende del ancho de la pantalla.']]}],
 'pt-BR':[{id:'blank-characters',eyebrow:'ESPAÇO INVISÍVEL',title:'Espaço invisível para copiar e colar',intro:'Copie um caractere em branco para manter uma linha vazia ou recuar uma linha da bio. Para espaçar a legenda inteira, a ferramenta acima é mais rápida.',itemsLabel:'Toque para copiar',
  items:blanks(['Espaço braille (U+2800)','Preenchimento hangul (U+3164)','Espaço largo (U+2003)','Três linhas vazias'],['O mais usado para manter linhas vazias. A ferramenta acima também usa.','Usado para deixar o nome em branco. Alguns apps removem.','Coloque no começo da linha para recuar ou centralizar.','Cole um espaço maior entre parágrafos de uma vez.']),
  faqLabel:'Perguntas frequentes',faq:[['Por que o Instagram apaga minhas quebras de linha?','O Instagram pode juntar linhas vazias. Com um caractere invisível na linha vazia, o espaço fica sem aparecer nada.'],['Dá para centralizar a bio do Instagram?','Não existe opção de alinhamento, então se usam espaços largos no começo da linha. O resultado muda com a largura da tela.']]}],
 ms:[{id:'blank-characters',eyebrow:'RUANG KOSONG',title:'Aksara ruang kosong untuk Instagram',intro:'Salin aksara kosong untuk mengekalkan baris kosong atau mengengsot baris dalam bio. Untuk menjarakkan seluruh kapsyen, alat di atas lebih cepat.',itemsLabel:'Ketik untuk salin',
  items:blanks(['Ruang braille (U+2800)','Pengisi hangul (U+3164)','Ruang em (U+2003)','Tiga baris kosong'],['Paling biasa digunakan untuk baris kosong. Alat di atas juga menggunakannya.','Digunakan untuk nama kosong. Sesetengah aplikasi membuangnya.','Letak di awal baris untuk engsotan atau tengah.','Tampal jarak lebih luas antara perenggan sekali gus.'])}],
 id:[{id:'blank-characters',eyebrow:'SPASI KOSONG',title:'Karakter spasi kosong untuk Instagram',intro:'Salin karakter kosong untuk mempertahankan baris kosong atau menjorokkan baris di bio. Untuk merapikan seluruh caption, alat di atas lebih cepat.',itemsLabel:'Ketuk untuk menyalin',
  items:blanks(['Spasi braille (U+2800)','Pengisi hangul (U+3164)','Spasi em (U+2003)','Tiga baris kosong'],['Paling sering dipakai untuk baris kosong. Alat di atas juga memakainya.','Dipakai untuk nama kosong. Beberapa aplikasi menghapusnya.','Taruh di awal baris untuk menjorok atau rata tengah.','Tempel jarak lebih lebar antarparagraf sekaligus.'])}],
 vi:[{id:'blank-characters',eyebrow:'KÝ TỰ KHOẢNG TRỐNG',title:'Ký tự khoảng trống (tàng hình) để copy',intro:'Copy ký tự trống để giữ dòng trống trong chú thích, thụt đầu dòng tiểu sử hoặc chèn khoảng cách vào tên. Để ngắt dòng cả chú thích, hãy dùng công cụ ở trên.',itemsLabel:'Nhấn để sao chép',
  items:blanks(['Khoảng trống chữ nổi (U+2800)','Ký tự lấp đầy Hangul (U+3164)','Khoảng trống rộng (U+2003)','Ba dòng trống'],['Hay dùng nhất để giữ dòng trống. Công cụ ở trên cũng dùng ký tự này.','Hay dùng làm khoảng trống trong tên game và tên hiển thị. Một số game có thể chặn.','Đặt ở đầu dòng để thụt lề hoặc căn giữa tương đối.','Dán khoảng cách rộng giữa các đoạn một lần.']),
  faqLabel:'Câu hỏi thường gặp',faq:[['Vì sao Instagram làm mất dòng trống?','Instagram có thể gộp các dòng trống. Đặt một ký tự vô hình vào dòng trống sẽ giữ khoảng cách mà không hiện gì.'],['Dùng khoảng trống trong tên Free Fire được không?','Nhiều người chơi dán ký tự trống như ㅤ (U+3164) vì không gõ được dấu cách thường trong tên. Game có thể chặn một số ký tự sau mỗi bản cập nhật, nếu bị từ chối hãy thử ký tự khác.']]}],
 th:[{id:'blank-characters',eyebrow:'ช่องว่างล่องหน',title:'อักษรล่องหนและช่องว่างสำหรับคัดลอก',intro:'คัดลอกอักขระว่างเพื่อคงบรรทัดว่างในแคปชัน ย่อหน้าในไบโอ หรือเว้นระยะในชื่อ หากต้องการเว้นบรรทัดทั้งแคปชัน ใช้เครื่องมือด้านบนจะเร็วกว่า',itemsLabel:'แตะเพื่อคัดลอก',
  items:blanks(['ช่องว่างอักษรเบรลล์ (U+2800)','อักขระเติมฮันกึล (U+3164)','ช่องว่างกว้าง (U+2003)','บรรทัดว่างสามบรรทัด'],['นิยมใช้คงบรรทัดว่างมากที่สุด เครื่องมือด้านบนก็ใช้ตัวนี้','นิยมใช้เว้นวรรคในชื่อเกมและชื่อที่แสดง บางเกมอาจบล็อก','วางไว้ต้นบรรทัดเพื่อย่อหน้าหรือจัดให้ดูเหมือนอยู่กลาง','วางระยะห่างกว้าง ๆ ระหว่างย่อหน้าได้ในครั้งเดียว']),
  faqLabel:'คำถามที่พบบ่อย',faq:[['ทำไม Instagram ลบบรรทัดว่าง?','Instagram อาจรวมบรรทัดว่างเข้าด้วยกัน การใส่อักขระล่องหนในบรรทัดว่างช่วยคงระยะห่างไว้โดยไม่แสดงอะไร'],['ใช้ช่องว่างในชื่อฟีฟายหรือ LINE ได้ไหม?','หลายคนวางอักขระว่างอย่าง ㅤ (U+3164) เพราะพิมพ์เว้นวรรคปกติในชื่อเกมไม่ได้ แต่ละเกมและแอปมีกฎต่างกัน และอาจบล็อกบางตัวหลังอัปเดต หากไม่ผ่านให้ลองตัวอื่น']]}],
 tr:[{id:'blank-characters',eyebrow:'GÖRÜNMEZ BOŞLUK',title:'Instagram için görünmez boşluk karakteri',intro:'Boş bir satırı korumak ya da biyografide bir satırı içeri almak için boş karakteri kopyala. Tüm açıklamayı düzenlemek için yukarıdaki araç daha hızlıdır.',itemsLabel:'Kopyalamak için dokun',
  items:blanks(['Braille boşluğu (U+2800)','Hangul dolgu (U+3164)','Geniş boşluk (U+2003)','Üç boş satır'],['Boş satırları korumak için en yaygın olanı. Yukarıdaki araç da bunu kullanır.','Boş isim alanı için kullanılır. Bazı uygulamalar siler.','Satırı içeri almak veya ortalamak için başa ekle.','Paragraflar arasına tek seferde geniş boşluk yapıştır.'])}]
};

/* ── Symbols: bubble collection ──────────────────────────────────────── */
const bubbleItems:CopyItem[]=['°','˚','º','｡','∘','◦','⚬','○','◯','◌','◎','⊙','❍','⦾','ᵒ','ₒ','゜','🫧'].map(value=>({value}));
const bubbleCombos=['。°。°。°','˚｡⋆🫧⋆｡˚','○°。','。o○','.｡o○ ○o｡.','⋆｡°✩','°•. ✿ .•°','∘₊✧──────✧₊∘','🫧 ˚₊‧','˚ ༘ ♡ ⋆｡˚','ﾟ｡⋆ ○ ⋆｡ﾟ','◦°˚ ( ˘ᵕ˘ ) ˚°◦'];
function bubbles(eyebrow:string,title:string,intro:string,itemsLabel:string,combosLabel:string,tipsLabel:string,tips:string[]):SearchBlock{return {id:'bubbles',eyebrow,title,intro,itemsLabel,items:bubbleItems,combosLabel,combos:bubbleCombos,tipsLabel,tips};}
const gameItems:CopyItem[]=['꧁','꧂','༺','༻','亗','彡','★','✪','♛','♔','⚔','⚡','ᥫᩣ','×͜×','╰‿╯','ツ','☯','ღ'].map(value=>({value}));
function gameNames(eyebrow:string,title:string,intro:string,itemsLabel:string,combosLabel:string,combos:string[],faqLabel:string,faq:[string,string][]):SearchBlock{return {id:'game-names',eyebrow,title,intro,itemsLabel,items:gameItems,combosLabel,combos,faqLabel,faq};}
const symbols:Partial<Record<Lang,SearchBlock[]>>={
 ko:[bubbles('거품 특수문자','거품·비눗방울 특수문자 모음','동그라미와 작은 점을 섞어 보글보글한 느낌을 내는 특수문자예요. 하나씩 복사하거나 바로 쓸 수 있는 조합을 골라 소개글·닉네임·캡션에 붙여넣으세요.','하나씩 복사','바로 쓰는 조합','이렇게 쓰면 예뻐요',['작은 원(°, ˚, ｡)과 큰 원(○, ◯)을 섞으면 거품이 떠오르는 모양이 돼요.','🫧은 컬러 이모지라 기기마다 모양이 달라요. 단색 느낌을 원하면 ○ ◦ ° 조합을 써보세요.','소개글 첫 줄이나 구분선에 한 번만 넣어도 분위기가 충분히 살아요.'])],
 en:[bubbles('BUBBLE SYMBOLS','Bubble symbols to copy and paste','Mix small dots and circles to get a floating-bubble look. Copy single symbols or pick a ready-made combo for your bio, name or caption.','Single symbols','Ready-made combos','Tips',['Mix small circles (°, ˚, ｡) with larger ones (○, ◯) so the bubbles look like they are rising.','🫧 is a color emoji and looks different on each device. For a monochrome look, use ○ ◦ °.'])],
 ja:[bubbles('泡の記号','泡・シャボン玉の記号（特殊文字）','小さな点と丸を組み合わせて、ぷくぷくした雰囲気を出せる記号です。1文字ずつコピーするか、組み合わせ例を選んで自己紹介や投稿文に貼り付けてください。','1文字ずつコピー','組み合わせ例','使い方のコツ',['小さな丸（°、˚、｡）と大きな丸（○、◯）を混ぜると、泡が浮かんでいるように見えます。','🫧はカラー絵文字なので端末によって見た目が変わります。単色にしたいときは ○ ◦ ° を使いましょう。'])],
 es:[bubbles('BURBUJAS','Símbolos de burbujas para copiar y pegar','Combina puntos y círculos pequeños para lograr un efecto de burbujas. Copia un símbolo o elige una combinación lista para tu bio, nombre o pie de foto.','Símbolos sueltos','Combinaciones listas','Consejos',['Mezcla círculos pequeños (°, ˚, ｡) con otros más grandes (○, ◯) para que parezca que las burbujas suben.','🫧 es un emoji a color y cambia según el dispositivo. Para un estilo de un solo color, usa ○ ◦ °.'])],
 'pt-BR':[bubbles('BOLHAS','Símbolos de bolhas para copiar e colar','Misture pontinhos e círculos para criar um efeito de bolhas. Copie um símbolo ou escolha uma combinação pronta para a bio, o nome ou a legenda.','Símbolos avulsos','Combinações prontas','Dicas',['Misture círculos pequenos (°, ˚, ｡) com maiores (○, ◯) para parecer que as bolhas estão subindo.','🫧 é um emoji colorido e muda conforme o aparelho. Para um visual de uma cor só, use ○ ◦ °.'])],
 ms:[bubbles('SIMBOL BUIH','Simbol buih untuk salin dan tampal','Gabungkan titik dan bulatan kecil untuk kesan buih. Salin satu simbol atau pilih gabungan siap untuk bio, nama atau kapsyen.','Simbol tunggal','Gabungan siap','Petua',['Campurkan bulatan kecil (°, ˚, ｡) dengan bulatan besar (○, ◯) supaya buih kelihatan terapung.','🫧 ialah emoji berwarna dan rupanya berbeza mengikut peranti.'])],
 id:[bubbles('SIMBOL GELEMBUNG','Simbol gelembung untuk salin dan tempel','Gabungkan titik dan lingkaran kecil untuk efek gelembung. Salin satu simbol atau pilih kombinasi siap pakai untuk bio, nama, atau caption.','Simbol satuan','Kombinasi siap pakai','Tips',['Campur lingkaran kecil (°, ˚, ｡) dengan yang besar (○, ◯) agar gelembung tampak melayang.','🫧 adalah emoji berwarna dan tampilannya berbeda di tiap perangkat.'])],
 vi:[gameNames('KÍ TỰ TÊN GAME','Kí tự đặc biệt đặt tên game: FF, Liên Quân','Các ký hiệu hay dùng để đặt tên nhân vật cho đẹp và khó trùng. Copy từng ký tự hoặc chọn mẫu tên rồi thay bằng tên của bạn.','Ký hiệu phổ biến','Mẫu tên có sẵn',['꧁༺Huy༻꧂','★彡Linh彡★','亗 Khang 亗','×͜× Bảo','♛ Ngọc ♛','ᥫᩣ Vy ᥫᩣ','⚔ Minh ⚔','ツ Nam ツ'],'Câu hỏi thường gặp',[['Vì sao game báo tên không hợp lệ?','Mỗi game có giới hạn độ dài và danh sách ký tự riêng. Một số ký tự có thể bị chặn sau bản cập nhật; hãy rút ngắn tên hoặc đổi sang ký hiệu khác.'],['Có dùng được trong TikTok, Facebook, Zalo không?','Phần lớn ký hiệu dán được vào tên hiển thị và tiểu sử. Thiết bị không có phông chữ phù hợp sẽ hiện ô vuông, hãy kiểm tra lại trên điện thoại.']]),bubbles('KÍ TỰ BONG BÓNG','Kí tự bong bóng, bọt xà phòng để copy','Kết hợp chấm nhỏ và vòng tròn để tạo hiệu ứng bong bóng. Copy từng ký tự hoặc chọn mẫu có sẵn cho tiểu sử, tên hoặc chú thích.','Từng ký tự','Mẫu có sẵn','Mẹo nhỏ',['Trộn vòng tròn nhỏ (°, ˚, ｡) với vòng lớn (○, ◯) để bong bóng trông như đang bay lên.','🫧 là emoji màu nên hiển thị khác nhau trên từng thiết bị. Muốn một màu, hãy dùng ○ ◦ °.'])],
 th:[gameNames('อักษรพิเศษชื่อเกม','อักษรพิเศษตั้งชื่อเกม: ปีกนก ฟีฟาย','สัญลักษณ์ที่นิยมใช้แต่งชื่อตัวละครให้เท่และไม่ซ้ำใคร คัดลอกทีละตัว หรือเลือกรูปแบบชื่อแล้วเปลี่ยนเป็นชื่อของคุณ','สัญลักษณ์ยอดนิยม','รูปแบบชื่อสำเร็จรูป',['꧁༺มะลิ༻꧂','꧁★ต้นกล้า★꧂','★彡ฟ้า彡★','亗 ภูมิ 亗','♛ แพรว ♛','⚔ เก่ง ⚔','✿ มิ้นท์ ✿','ツ บีม ツ'],'คำถามที่พบบ่อย',[['ทำไมเกมแจ้งว่าชื่อใช้ไม่ได้?','แต่ละเกมจำกัดความยาวและอักขระที่ใช้ได้ต่างกัน บางตัวอาจถูกบล็อกหลังอัปเดต ลองย่อชื่อหรือเปลี่ยนสัญลักษณ์'],['ใช้กับ LINE, TikTok หรือ Instagram ได้ไหม?','สัญลักษณ์ส่วนใหญ่วางในชื่อที่แสดงและไบโอได้ หากอุปกรณ์ไม่มีฟอนต์รองรับจะเห็นเป็นสี่เหลี่ยม ตรวจบนมือถือก่อนบันทึก']]),bubbles('สัญลักษณ์ฟองสบู่','สัญลักษณ์ฟองสบู่ คัดลอกได้','ผสมจุดเล็กกับวงกลมให้ดูเหมือนฟองสบู่ คัดลอกทีละตัว หรือเลือกชุดสำเร็จรูปไปใช้ในไบโอ ชื่อ หรือแคปชัน','ทีละตัว','ชุดสำเร็จรูป','เคล็ดลับ',['ผสมวงกลมเล็ก (°, ˚, ｡) กับวงกลมใหญ่ (○, ◯) ให้ดูเหมือนฟองลอยขึ้น','🫧 เป็นอีโมจิสีและแสดงต่างกันในแต่ละอุปกรณ์ หากอยากได้สีเดียว ใช้ ○ ◦ °'])],
 tr:[bubbles('BALONCUK','Kopyalanabilir baloncuk sembolleri','Küçük nokta ve daireleri birleştirerek baloncuk görünümü elde et. Tek bir sembol kopyala ya da biyografin, adın veya açıklaman için hazır bir kombinasyon seç.','Tek semboller','Hazır kombinasyonlar','İpuçları',['Küçük daireleri (°, ˚, ｡) büyüklerle (○, ◯) karıştırınca baloncuklar yükseliyormuş gibi görünür.','🫧 renkli bir emojidir ve cihaza göre farklı görünür.'])]
};

/* ── Fonts: Spanish "letras bonitas" ─────────────────────────────────── */
const esStyles:[FontStyle,string][]=[['boldScript','Cursiva elegante'],['script','Cursiva fina'],['boldFraktur','Gótica'],['double','Doble trazo'],['sansBold','Negrita'],['smallCaps','Versalitas'],['circle','En círculos'],['mono','Máquina de escribir']];
const viStyles:[FontStyle,string][]=[['boldScript','Viết tay đậm'],['script','Viết tay'],['sansBold','Không chân đậm'],['bold','Có chân đậm'],['double','Nét đôi'],['boldFraktur','Fraktur đậm']];
const name='Valentina';
const fonts:Partial<Record<Lang,SearchBlock[]>>={
 vi:[{id:'font-tieng-viet',eyebrow:'FONT TIẾNG VIỆT CÓ DẤU',title:'Font chữ đẹp giữ nguyên dấu tiếng Việt',intro:'Nhiều công cụ đổi font làm chữ có dấu bị lẫn hai kiểu. MakeSNS đổi kiểu chữ cái gốc và giữ lại dấu thanh, nên tên như Nguyễn Thảo Vy vẫn đọc đúng. Chữ đ giữ nguyên.',itemsLabel:'Ví dụ: Nguyễn Thảo Vy',
  items:viStyles.map(([style,label])=>({value:fancyTextKeepMarks('Nguyễn Thảo Vy',style),label})),
  combosLabel:'Tên trang trí có sẵn',combos:['꧁༺ '+fancyTextKeepMarks('Thảo Vy','boldScript')+' ༻꧂','✿ '+fancyTextKeepMarks('Ngọc Hân','script')+' ✿','⋆｡˚ '+fancyTextKeepMarks('Minh Khôi','double')+' ˚｡⋆',fancyTextKeepMarks('Tiệm Bánh Mây','sansBold')+' 🧁'],
  faqLabel:'Câu hỏi thường gặp',faq:[['Dấu có hiển thị đúng trên mọi điện thoại không?','Dấu được ghép lên chữ đã đổi kiểu bằng ký tự Unicode kết hợp. Hầu hết điện thoại hiển thị tốt, nhưng vị trí dấu có thể lệch nhẹ tùy phông chữ; hãy kiểm tra trước khi lưu.'],['Có dùng làm tên người dùng (@) Instagram được không?','Không. Tên người dùng chỉ nhận chữ cái, số, dấu chấm và gạch dưới. Hãy dùng chữ kiểu cho tên hiển thị và tiểu sử.']]}],
 th:[{id:'thai-name-decor',eyebrow:'แต่งชื่อภาษาไทย',title:'แต่งชื่อภาษาไทยให้สวย ด้วยกรอบและสัญลักษณ์',intro:'ฟอนต์ไอจีเปลี่ยนได้เฉพาะตัวอักษรอังกฤษและตัวเลข ตัวอักษรไทยจะคงเดิม หากอยากแต่งชื่อภาษาไทย ให้ครอบด้วยกรอบหรือวางสัญลักษณ์ไว้หน้าและหลังชื่อ',itemsLabel:'กรอบสำหรับชื่อ',
  items:['꧁༺ มะลิ ༻꧂','꧁ มะลิ ꧂','✿ มะลิ ✿','⋆｡˚ มะลิ ˚｡⋆','୨୧ มะลิ ୨୧','♡ มะลิ ♡','【 มะลิ 】','✦ มะลิ ✦'].map(value=>({value})),
  combosLabel:'ชื่ออังกฤษแบบฟอนต์ไอจี',combos:['✿ '+fancyText('Mali','boldScript')+' ✿','꧁ '+fancyText('Ploy','script')+' ꧂','⋆｡˚ '+fancyText('Mint','double')+' ˚｡⋆',fancyText('Beam','sansBold')+' ✦'],
  faqLabel:'คำถามที่พบบ่อย',faq:[['ทำไมตัวอักษรไทยไม่เปลี่ยนเป็นฟอนต์อื่น?','ฟอนต์ไอจีคืออักขระ Unicode ที่หน้าตาเหมือนตัวอักษรอังกฤษแบบต่าง ๆ ซึ่งไม่มีชุดสำหรับตัวอักษรไทย จึงแต่งชื่อไทยด้วยกรอบและสัญลักษณ์แทน'],['ใช้เป็นชื่อผู้ใช้ (@) Instagram ได้ไหม?','ไม่ได้ ชื่อผู้ใช้รับเฉพาะตัวอักษร ตัวเลข จุด และขีดล่าง ใช้ฟอนต์และสัญลักษณ์กับชื่อที่แสดงและไบโอแทน']]}],
 es:[{id:'letras-bonitas',eyebrow:'LETRAS BONITAS',title:'Letras bonitas para copiar y pegar',intro:'Escribe tu nombre arriba para verlo en todos los estilos, o copia uno de estos ejemplos y cambia el nombre. Puedes pegarlas en el nombre y la bio de Instagram, en TikTok o en WhatsApp.',itemsLabel:'Estilos más usados',
  items:esStyles.map(([style,label])=>({value:fancyText(name,style),label})),
  combosLabel:'Nombres decorados listos',combos:['꧁༺ '+fancyText(name,'boldScript')+' ༻꧂','✿ '+fancyText(name,'script')+' ✿','⋆｡˚ '+fancyText(name,'double')+' ˚｡⋆','ʚ '+fancyText(name,'smallCaps')+' ɞ',fancyText('Valentina | Fotos','sansBold'),'♡ '+fancyText('Mateo','boldScript')+' ♡'],
  stepsLabel:'Cómo poner letras bonitas en Instagram',steps:['Escribe tu nombre o una frase corta en el cuadro de arriba.','Elige el estilo que más te guste y pulsa Copiar.','En Instagram, entra en Editar perfil y pega el texto en Nombre o en Presentación.','Revisa cómo se ve en tu móvil antes de guardar.'],
  faqLabel:'Preguntas frecuentes',faq:[
   ['¿Puedo usar letras bonitas en mi nombre de usuario?','No. El nombre de usuario (@) de Instagram solo admite letras, números, puntos y guiones bajos. Usa las letras bonitas en el campo Nombre y en tu bio.'],
   ['¿Por qué algunas letras salen como cuadrados?','Ese móvil o app no tiene el carácter. Prueba otro estilo, como negrita o cursiva, que se ven en más dispositivos.'],
   ['¿Funcionan con tildes y la ñ?','Los estilos cambian letras latinas sin tilde y números. La á, la é, la ñ y otros caracteres se quedan igual, así que revisa el resultado.'],
   ['¿Sirven para nicks de juegos como Free Fire?','Muchos juegos aceptan algunos símbolos, pero cada uno tiene sus reglas y su límite de caracteres. Prueba primero con un nombre corto.']]}]
};

/* ── Reel covers: crop-safe covers (Korean & Brazilian Portuguese) ────── */
const reels:Partial<Record<Lang,SearchBlock[]>>={
 ko:[{id:'crop-safe',eyebrow:'잘림 방지',title:'릴스 썸네일이 잘리지 않게 만드는 법',intro:'릴스는 세로 9:16(1080×1920)으로 재생되지만 프로필 그리드에서는 가운데 3:4 부분만 보여요. 제목과 얼굴은 가운데에 두고, 아래쪽 캡션·버튼이 겹치는 자리는 비워두세요.',tipsLabel:'저장 전 체크리스트',
  tips:['제목은 위아래 여백을 두고 가운데 3:4 영역 안에 넣으세요. 위 도구에서 ‘프로필 그리드 3:4’ 가이드를 켜면 바로 확인할 수 있어요.','작은 그리드에서도 읽히도록 글자는 크게, 2줄 이내로 써보세요.','밝은 영상 위에는 외곽선이나 배경 스타일을 골라 글자가 묻히지 않게 하세요.','시리즈 릴스는 글꼴·위치·색을 똑같이 맞추면 프로필 그리드가 정돈돼 보여요.'],
  combosLabel:'썸네일 문구 아이디어 (복사해서 바꿔 쓰세요)',combos:['주말 브이로그','성수 카페 추천 3곳','5분 완성 자취 요리','직장인 아침 루틴','일주일 출근룩','제주 2박 3일 코스','다이소 추천템 5','오늘의 공부 기록'],
  faqLabel:'자주 묻는 질문',faq:[
   ['릴스 썸네일 크기는 얼마인가요?','전체 커버는 1080×1920(9:16)으로 저장하세요. 프로필 그리드에 보이는 부분은 가운데 1080×1440(3:4) 영역이며, 이 도구에서 두 크기 모두 저장할 수 있어요.'],
   ['게시한 뒤에도 커버를 바꿀 수 있나요?','앱 버전에 따라 게시물 수정 메뉴에서 커버를 다시 고를 수 있어요. 메뉴가 보이지 않으면 업로드할 때 커버 편집에서 저장한 이미지를 선택하세요.'],
   ['영상의 원하는 장면을 썸네일로 쓰려면?','영상을 불러와 재생 위치를 옮긴 뒤 ‘이 장면으로 커버 만들기’를 누르세요. 그 장면에 제목을 얹어 이미지로 저장할 수 있어요.']]}],
 'pt-BR':[{id:'crop-safe',eyebrow:'SEM CORTES',title:'Capa de Reels sem cortes: o que conferir',intro:'O Reels toca na vertical 9:16 (1080×1920), mas a grade do perfil mostra só a parte central em 3:4. Deixe o título e os rostos no centro e evite a parte de baixo, onde ficam a legenda e os botões.',tipsLabel:'Checklist antes de salvar',
  tips:['Coloque o título dentro da área central 3:4, com margem em cima e embaixo. Ative o guia “Grade do perfil 3:4” na ferramenta acima para conferir.','Use letras grandes e no máximo duas linhas para ler bem na grade.','Em vídeos claros, escolha contorno ou fundo para o texto não sumir.','Em séries, repita fonte, posição e cor para deixar o perfil organizado.'],
  combosLabel:'Ideias de título para a capa (copie e adapte)',combos:['Receita fácil em 5 minutos','Minha rotina da manhã','Look da semana','Vlog de fim de semana','3 dicas que funcionam','Antes e depois','Tour pelo apê','Café bom em São Paulo'],
  faqLabel:'Perguntas frequentes',faq:[
   ['Qual o tamanho da capa do Reels?','Salve a capa inteira em 1080×1920 (9:16). Na grade aparece a parte central de 1080×1440 (3:4); esta ferramenta salva os dois tamanhos.'],
   ['Posso trocar a capa depois de publicar?','Dependendo da versão do app, dá para escolher outra capa ao editar a publicação. Se a opção não aparecer, selecione a imagem salva na edição da capa ao publicar.'],
   ['Como usar uma cena do vídeo como capa?','Abra o vídeo, avance até a cena desejada e toque em “Usar este quadro”. Depois adicione o título e salve a imagem.']]}]
};

export const searchContent:Record<SearchPage,Partial<Record<Lang,SearchBlock[]>>>={caption,symbols,fonts,'reels-cover':reels};
export function searchBlocks(lang:Lang,page:SearchPage):SearchBlock[]{return searchContent[page][lang]??[];}
