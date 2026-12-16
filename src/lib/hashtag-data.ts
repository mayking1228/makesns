import type {Lang} from './site';

/**
 * Hashtag suggestions by topic. Local tags are written for each language as people there tag posts
 * (Vietnamese tags are usually typed without tone marks); global tags are the common English ones.
 * Popularity numbers are not shown anywhere because we have no source for them.
 */
export const hashtagCategories=['travel','food','cafe','fashion','beauty','fitness','pets','photo','daily','shop'] as const;
export type HashtagCategory=typeof hashtagCategories[number];
type Entry={keywords:string;tags:string};

const english:Record<HashtagCategory,Entry>={
 travel:{keywords:'travel,trip,vacation,holiday,beach,hotel,journey',tags:'travel travelgram wanderlust travelphotography instatravel explore vacation trip travelblogger beautifuldestinations holiday adventure'},
 food:{keywords:'food,recipe,restaurant,dinner,lunch,cooking,meal',tags:'food foodie foodstagram instafood yummy delicious homecooking foodlover dinner lunch foodphotography eat'},
 cafe:{keywords:'cafe,coffee,dessert,cake,latte,brunch,bakery',tags:'cafe coffee coffeetime cafestagram coffeelover latte dessert cafehopping coffeeshop brunch cake latteart'},
 fashion:{keywords:'fashion,outfit,ootd,style,clothes,look',tags:'fashion ootd style outfit outfitoftheday streetstyle fashionista instafashion lookbook whatiwore stylish dailylook'},
 beauty:{keywords:'beauty,makeup,skincare,nail,nails,hair,cosmetics',tags:'beauty makeup skincare makeuplook beautytips skincareroutine nails hair glowup selfcare cosmetics makeupoftheday'},
 fitness:{keywords:'fitness,gym,workout,diet,running,yoga,training,pilates',tags:'fitness workout gym fitnessmotivation fit training health healthylifestyle running yoga homeworkout fitfam'},
 pets:{keywords:'dog,cat,pet,puppy,kitten',tags:'pets dogsofinstagram catsofinstagram dog cat puppy kitten petstagram doglover catlover instadog instacat'},
 photo:{keywords:'photo,photography,sunset,sky,landscape,camera,film',tags:'photography photooftheday picoftheday photo naturephotography sunset landscape streetphotography mobilephotography nature sky instagood'},
 daily:{keywords:'daily,life,weekend,today,selfie,friends',tags:'daily dailylife life instadaily happy weekend mood today selfie friends memories goodvibes'},
 shop:{keywords:'store,business,brand,sale,handmade,smallbusiness,onlineshop,shopsmall',tags:'smallbusiness shopsmall handmade supportsmallbusiness onlineshop newarrivals shoplocal entrepreneur sale brand smallbusinessowner business'},
};

const local:Record<Exclude<Lang,'en'>,Record<HashtagCategory,Entry>>={
 ko:{
  travel:{keywords:'여행,여행지,투어,해외,국내,제주,부산,바다,호텔,캠핑,휴가',tags:'여행 여행스타그램 국내여행 해외여행 여행에미치다 여행기록 여행사진 주말여행 여행일기 제주여행 부산여행 휴가'},
  food:{keywords:'맛집,음식,요리,먹방,밥,저녁,점심,식당,레시피,먹스타',tags:'맛집 먹스타그램 맛스타그램 맛집추천 오늘뭐먹지 집밥 요리스타그램 맛집탐방 먹방 저녁메뉴 점심메뉴 존맛탱'},
  cafe:{keywords:'카페,커피,디저트,빵,케이크,라떼,브런치,베이커리',tags:'카페 카페스타그램 카페투어 카페추천 커피스타그램 디저트 디저트카페 감성카페 신상카페 베이커리카페 브런치카페 커피'},
  fashion:{keywords:'패션,옷,코디,룩,데일리룩,오오티디,스타일',tags:'데일리룩 오오티디 코디 패션스타그램 옷스타그램 오늘의코디 패션 일상룩 출근룩 데일리코디 룩북 코디추천'},
  beauty:{keywords:'뷰티,화장,메이크업,스킨케어,네일,헤어,피부',tags:'뷰티스타그램 메이크업 데일리메이크업 스킨케어 화장품추천 네일아트 네일 헤어스타일 피부관리 코덕 뷰티 셀프네일'},
  fitness:{keywords:'운동,헬스,다이어트,필라테스,요가,러닝,홈트,바디프로필',tags:'운동스타그램 헬스타그램 오운완 운동하는여자 운동하는남자 필라테스 홈트 러닝 다이어트 바디프로필 헬스 운동일기'},
  pets:{keywords:'강아지,고양이,반려견,반려묘,댕댕이,냥이,펫',tags:'강아지 고양이 댕댕이 멍스타그램 냥스타그램 반려견 반려묘 강아지스타그램 고양이스타그램 집사 견주 냥이'},
  photo:{keywords:'사진,풍경,노을,하늘,필름,카메라,출사',tags:'사진 사진스타그램 풍경사진 하늘 노을 감성사진 필름사진 일상사진 사진찍기 출사 폰카 사진기록'},
  daily:{keywords:'일상,데일리,주말,오늘,기록,셀카,친구',tags:'일상 데일리 일상스타그램 소통해요 셀카 셀스타그램 주말 오늘 일상기록 감성 행복 힐링'},
  shop:{keywords:'가게,쇼핑몰,판매,오픈,신상,창업,스토어,브랜드,공방',tags:'소상공인 쇼핑몰 신상 오픈 창업 스마트스토어 공방 핸드메이드 신상품 이벤트 브랜드 가게'},
 },
 ja:{
  travel:{keywords:'旅行,旅,観光,ホテル,温泉,海外,国内',tags:'旅行 旅 旅行好き 国内旅行 海外旅行 旅スタグラム 女子旅 旅行記 観光 温泉 週末旅行 旅の記録'},
  food:{keywords:'グルメ,ご飯,ごはん,料理,ランチ,ディナー,レシピ',tags:'グルメ 飯テロ おうちごはん ランチ ディナー グルメ好き 料理 手料理 食べスタグラム 美味しい グルメ巡り 自炊'},
  cafe:{keywords:'カフェ,コーヒー,スイーツ,ケーキ,パン,ラテ',tags:'カフェ カフェ巡り カフェ好き カフェスタグラム コーヒー スイーツ カフェタイム 喫茶店 パン屋 ケーキ おしゃれカフェ カフェ活'},
  fashion:{keywords:'ファッション,コーデ,服,今日のコーデ',tags:'コーデ 今日のコーデ ファッション プチプラコーデ 大人カジュアル シンプルコーデ コーディネート おしゃれさんと繋がりたい ファッション好き きれいめコーデ カジュアルコーデ 服好き'},
  beauty:{keywords:'メイク,コスメ,美容,スキンケア,ネイル,ヘア',tags:'メイク コスメ 美容 スキンケア コスメ好きさんと繋がりたい ネイル ネイルデザイン ヘアアレンジ 美容好き 今日のメイク プチプラコスメ デパコス'},
  fitness:{keywords:'筋トレ,ダイエット,ジム,ヨガ,ランニング,トレーニング',tags:'筋トレ 筋トレ女子 ダイエット ジム トレーニング ヨガ ランニング 宅トレ ボディメイク 健康 筋トレ男子 ピラティス'},
  pets:{keywords:'犬,猫,ペット,いぬ,ねこ,わんこ,にゃんこ',tags:'犬 猫 犬のいる暮らし 猫のいる暮らし いぬすたぐらむ ねこすたぐらむ わんこ にゃんこ ペット 犬好きさんと繋がりたい 猫好きさんと繋がりたい 愛犬'},
  photo:{keywords:'写真,風景,空,夕日,夕焼け,カメラ,フィルム',tags:'写真 写真好きな人と繋がりたい ファインダー越しの私の世界 風景写真 空 夕焼け カメラ好きな人と繋がりたい フィルム写真 スマホ写真 写真撮ってる人と繋がりたい 東京カメラ部 ポートレート'},
  daily:{keywords:'日常,今日,休日,週末,暮らし',tags:'日常 暮らし 今日の一枚 休日 週末 日常の一コマ 丁寧な暮らし いい日 記録 思い出 おうち時間 ひとりごと'},
  shop:{keywords:'お店,ショップ,販売,ハンドメイド,オープン,新作,ブランド',tags:'ハンドメイド 新作 通販 オンラインショップ お店 ショップ 販売中 オープン 個人事業主 ハンドメイド作家 入荷 セレクトショップ'},
 },
 es:{
  travel:{keywords:'viaje,viajes,viajar,turismo,vacaciones,playa,hotel',tags:'viajes viajar viajeros turismo vacaciones viajarporelmundo fotodeviaje playa escapada mochilero instaviajes findesemana'},
  food:{keywords:'comida,receta,recetas,restaurante,cena,almuerzo,cocina',tags:'comida comidacasera recetas cocina comidasana restaurante delicioso cena almuerzo gastronomia comidarica recetasfaciles'},
  cafe:{keywords:'café,cafe,cafetería,cafeteria,postre,pastel,desayuno,brunch',tags:'cafe cafeteria cafecito amantesdelcafe postres desayuno brunch pasteleria horadelcafe cafeconleche reposteria meriendas'},
  fashion:{keywords:'moda,ropa,outfit,look,estilo',tags:'moda estilo outfit lookdeldia modafemenina modamasculina tendencias ropa ropademoda conjunto inspiracion modamujer'},
  beauty:{keywords:'maquillaje,belleza,skincare,uñas,pelo,cabello',tags:'maquillaje belleza cuidadodelapiel uñas maquillajenatural cabello peinados skincare bellezanatural uñasdecoradas cosmetica rutinadebelleza'},
  fitness:{keywords:'gimnasio,ejercicio,entrenamiento,fitness,dieta,correr,yoga',tags:'gimnasio ejercicio entrenamiento vidasana motivacion saludable correr yoga entrenamientoencasa deporte dieta pilates'},
  pets:{keywords:'perro,gato,mascota,perrito,gatito',tags:'perro perros gato gatos mascotas perrito gatito amoranimal perrosdeinstagram gatosdeinstagram adoptanocompres mascotasfelices'},
  photo:{keywords:'foto,fotografía,fotografia,paisaje,atardecer,cielo,cámara',tags:'fotografia foto fotodeldia paisaje atardecer cielo naturaleza fotografiamovil fotografo retrato fotografiacallejera instafoto'},
  daily:{keywords:'día,dia,hoy,vida,finde,fin de semana',tags:'diaadia vida felicidad findesemana hoy buenosdias amigos recuerdos momentos selfie buenavibra rutina'},
  shop:{keywords:'tienda,negocio,emprendimiento,venta,nuevo,marca',tags:'emprendimiento emprendedores tiendaonline hechoamano negociolocal ventas nuevacoleccion compralocal pymes marca ofertas artesania'},
 },
 ms:{
  travel:{keywords:'melancong,cuti,percutian,pantai,hotel,jalan',tags:'melancong cuticutimalaysia percutian jalanjalan pantai pelancongan hujungminggu bercuti destinasimenarik travelmalaysia'},
  food:{keywords:'makan,makanan,resepi,masak,restoran,kedai makan',tags:'makanan makansedap resepi masakan masakanrumah jalanjalancarimakan sedap kedaimakan makananmalaysia resepimudah'},
  cafe:{keywords:'kafe,kopi,pencuci mulut,kek,roti,sarapan',tags:'kafe kopi kafehopping pencucimulut kek sarapan brunch kopiais kedaikopi kafecantik'},
  fashion:{keywords:'fesyen,baju,pakaian,gaya,ootd,tudung',tags:'fesyen ootdmalaysia gaya bajukurung tudung hijabstyle fesyenmuslimah pakaian fesyenterkini muslimahstyle'},
  beauty:{keywords:'solekan,kecantikan,penjagaan kulit,kuku,rambut,mekap',tags:'kecantikan solekan penjagaankulit skincaremalaysia mekap kuku rambut cantik produkkecantikan makeupmalaysia'},
  fitness:{keywords:'senaman,gim,diet,larian,yoga,kecergasan',tags:'senaman kecergasan gim diet sihat gayahidupsihat larian yoga senamanrumah turunberat'},
  pets:{keywords:'kucing,anjing,haiwan peliharaan,anak kucing',tags:'kucing kucingcomel anakkucing kucingmalaysia haiwanpeliharaan anjing pencintakucing petmalaysia'},
  photo:{keywords:'gambar,fotografi,pemandangan,matahari terbenam,langit,senja',tags:'fotografi gambar pemandangan matahariterbenam langit alamsemulajadi fotografimalaysia jurugambar potret senja'},
  daily:{keywords:'harian,hari ini,hujung minggu,kehidupan',tags:'harian kehidupan hujungminggu harini kenangan bahagia kawan keluarga santai selfie'},
  shop:{keywords:'kedai,perniagaan,jualan,produk baru,jenama,bisnes',tags:'perniagaankecil usahawan kedaionline jualanonline produkbaru bisnesonline buatantangan sokongperniagaantempatan promosi jenamatempatan'},
 },
 'pt-BR':{
  travel:{keywords:'viagem,viajar,turismo,férias,ferias,praia,hotel',tags:'viagem viajar viagens turismo ferias praia viajandopelomundo instaviagem viajantes mochilao fimdesemana dicasdeviagem'},
  food:{keywords:'comida,receita,receitas,restaurante,jantar,almoço,almoco,cozinha',tags:'comida comidacaseira receitas culinaria gastronomia delicia almoco jantar comidaboa receitafacil restaurante comidinha'},
  cafe:{keywords:'café,cafe,cafeteria,sobremesa,bolo,doce,brunch',tags:'cafe cafeteria cafezinho amocafe sobremesa doces bolo brunch confeitaria cafedamanha horadocafe padaria'},
  fashion:{keywords:'moda,roupa,look,estilo,outfit',tags:'moda lookdodia estilo modafeminina modamasculina looks tendencia roupas inspiracao lookbasico estilopessoal modaparatodas'},
  beauty:{keywords:'maquiagem,beleza,skincare,unhas,cabelo',tags:'maquiagem beleza skincare unhas unhasdecoradas cabelo make cuidadoscomapele belezanatural penteado autocuidado cosmeticos'},
  fitness:{keywords:'academia,treino,exercício,exercicio,dieta,corrida,yoga',tags:'academia treino foco vidasaudavel saude corrida treinoemcasa yoga dieta emagrecimento musculacao bemestar'},
  pets:{keywords:'cachorro,gato,pet,cão,cao,gatinho',tags:'cachorro gato pet cachorros gatos gatinho cachorrinho amocachorro amogatos adotenaocompre petsdoinstagram'},
  photo:{keywords:'foto,fotografia,paisagem,pôr do sol,por do sol,céu,ceu',tags:'fotografia foto fotododia paisagem pordosol ceu natureza fotografiamobile fotografo retrato fotografiaderua instafoto'},
  daily:{keywords:'dia,hoje,vida,fim de semana',tags:'diaadia vida gratidao fimdesemana hoje bomdia amigos momentos felicidade boasvibes selfie rotina'},
  shop:{keywords:'loja,negócio,negocio,empreender,venda,novidade,marca',tags:'empreendedorismo lojavirtual feitoamao pequenosnegocios vendas novidades lojaonline compredopequeno artesanato marca promocao empreendedora'},
 },
 id:{
  travel:{keywords:'jalan,jalan-jalan,liburan,wisata,pantai,hotel,traveling',tags:'jalanjalan liburan wisata wisataindonesia pantai pesonaindonesia liburanseru backpacker wonderfulindonesia healing staycation explore'},
  food:{keywords:'makan,makanan,kuliner,resep,masak,restoran',tags:'kuliner makanan kulinerindonesia resep masakanrumahan makanenak jajanan wisatakuliner makansiang makanmalam resepmudah enak'},
  cafe:{keywords:'kafe,kopi,ngopi,dessert,kue,roti',tags:'kopi ngopi kafe kafekekinian kopisusu ngopiyuk nongkrong kue sarapan brunch'},
  fashion:{keywords:'fashion,baju,outfit,gaya,ootd,hijab',tags:'ootdindo fashionindo outfithariini gaya hijabstyle hijabootd fashionhijab styleindo inspirasioutfit bajumurah'},
  beauty:{keywords:'makeup,kecantikan,skincare,kuku,rambut,riasan',tags:'kecantikan makeupindonesia skincareindonesia skincarerutin riasan perawatanwajah kuku rambut cantik reviewskincare'},
  fitness:{keywords:'olahraga,gym,diet,lari,yoga,senam',tags:'olahraga gym diet hidupsehat sehat lari yoga olahragadirumah fitnessindonesia turunberatbadan'},
  pets:{keywords:'kucing,anjing,hewan peliharaan,anak kucing',tags:'kucing kucinglucu anakkucing kucingindonesia pecintakucing anjing anjinglucu hewanpeliharaan kucingoren'},
  photo:{keywords:'foto,fotografi,pemandangan,senja,langit',tags:'fotografi foto pemandangan senja langit alam fotografiindonesia fotografer potret keindahanalam'},
  daily:{keywords:'sehari-hari,hari ini,akhir pekan,kehidupan',tags:'keseharian hariini akhirpekan kehidupan kenangan bahagia teman keluarga santai selfie'},
  shop:{keywords:'toko,usaha,jualan,produk baru,brand,umkm',tags:'umkm umkmindonesia olshop jualanonline produkbaru bisnisonline buatantangan tokoonline promo brandlokal'},
 },
 tr:{
  travel:{keywords:'seyahat,gezi,tatil,deniz,otel,yolculuk',tags:'seyahat gezi tatil gezgin geziyorum tatilzamanı yolculuk keşfet gezilecekyerler haftasonu türkiye'},
  food:{keywords:'yemek,tarif,restoran,akşam yemeği,mutfak',tags:'yemek yemektarifleri lezzet evyemekleri mutfak tarif afiyetolsun lezzetli kahvaltı yemekfotoğrafı akşamyemeği'},
  cafe:{keywords:'kafe,kahve,tatlı,pasta,kahvaltı',tags:'kahve kahvekeyfi kahvezamanı kafe tatlı pasta kahvaltı türkkahvesi kahvemolası kafeler brunch'},
  fashion:{keywords:'moda,kıyafet,kombin,stil,ootd',tags:'moda kombin gününkombini stil tarz kadınmoda erkekmoda kıyafet trend şıklık'},
  beauty:{keywords:'makyaj,güzellik,cilt bakımı,tırnak,saç',tags:'makyaj güzellik ciltbakımı cilt tırnak saç saçmodelleri doğalgüzellik kozmetik makyajönerisi'},
  fitness:{keywords:'spor,fitness,diyet,koşu,yoga,egzersiz',tags:'spor sporsalonu antrenman diyet sağlıklıyaşam koşu yoga evdespor motivasyon sağlık'},
  pets:{keywords:'kedi,köpek,evcil hayvan,yavru',tags:'kedi kediler köpek köpekler evcilhayvan yavrukedi kedisevgisi patili kedisever köpeksever'},
  photo:{keywords:'fotoğraf,manzara,gün batımı,gökyüzü,kamera',tags:'fotoğraf fotoğrafçılık manzara günbatımı gökyüzü doğa anıyakala mobilfotoğrafçılık portre sokakfotoğrafçılığı'},
  daily:{keywords:'günlük,bugün,hafta sonu,hayat',tags:'günlük hayat haftasonu bugün mutluluk anılar arkadaşlar aile keyif selfie'},
  shop:{keywords:'dükkan,mağaza,satış,yeni ürün,marka,işletme',tags:'elyapımı elemeği onlinealışveriş yeniürün kadıngirişimci butik satış indirim yerelmarka girişimci'},
 },
 vi:{
  travel:{keywords:'du lịch,phượt,khách sạn,biển,nghỉ dưỡng,đi chơi',tags:'dulich dulichvietnam phuot checkin dulichbui bien nghiduong dichoi reviewdulich vietnam'},
  food:{keywords:'ăn uống,món ăn,đồ ăn,nấu ăn,nhà hàng,công thức',tags:'anuong monngon amthuc reviewanuong nauan monngonmoingay anvat quanngon comnha foodvietnam'},
  cafe:{keywords:'cà phê,cafe,quán cà phê,bánh,trà sữa',tags:'caphe cafedep quancafe checkincafe trasua banhngot caphesua cafechill'},
  fashion:{keywords:'thời trang,quần áo,phối đồ,outfit',tags:'thoitrang phoido thoitrangnu thoitrangnam mixdo phongcach localbrand aodai'},
  beauty:{keywords:'trang điểm,làm đẹp,skincare,móng,tóc',tags:'lamdep trangdiem duongda mypham nail lammong toc reviewmypham chamsocda'},
  fitness:{keywords:'tập gym,thể dục,giảm cân,chạy bộ,yoga',tags:'tapgym thethao giamcan songkhoe chaybo yoga tapluyen eatclean suckhoe gymvietnam'},
  pets:{keywords:'chó,mèo,thú cưng,cún',tags:'meo cho thucung meocute cuncon boss senmeo chocon meomeo yeuthucung'},
  photo:{keywords:'ảnh,chụp ảnh,phong cảnh,hoàng hôn,bầu trời',tags:'chupanh nhiepanh phongcanh hoanghon bautroi thiennhien anhdep chandung chupanhdienthoai'},
  daily:{keywords:'hằng ngày,hôm nay,cuối tuần,cuộc sống',tags:'cuocsong hangngay cuoituan homnay kiniem hanhphuc banbe giadinh chill selfie'},
  shop:{keywords:'cửa hàng,shop,bán hàng,kinh doanh,sản phẩm mới,thương hiệu',tags:'shoponline banhangonline kinhdoanh hangmoive sanphammoi localbrandvietnam khuyenmai thuonghieu freeship'},
 },
 th:{
  travel:{keywords:'เที่ยว,ท่องเที่ยว,ทะเล,โรงแรม,ทริป',tags:'เที่ยว ท่องเที่ยว เที่ยวไทย เที่ยวทะเล ทริป ไปเที่ยว เที่ยวต่างประเทศ พักผ่อน เที่ยวไหนดี เที่ยวเมืองไทย'},
  food:{keywords:'อาหาร,ร้านอาหาร,ทำอาหาร,เมนู,ของกิน,สูตร',tags:'อาหาร ของกิน ร้านอาหาร อร่อย รีวิวอาหาร ทำอาหาร เมนูง่ายๆ ของอร่อย กินเที่ยว อาหารไทย'},
  cafe:{keywords:'คาเฟ่,กาแฟ,ขนม,เค้ก,ของหวาน',tags:'คาเฟ่ กาแฟ คาเฟ่สวย ของหวาน เค้ก ขนม คาเฟ่ลับ รีวิวคาเฟ่ ร้านกาแฟ คาเฟ่เปิดใหม่'},
  fashion:{keywords:'แฟชั่น,เสื้อผ้า,แต่งตัว,ลุค',tags:'แฟชั่น แต่งตัว ลุคประจำวัน เสื้อผ้า สไตล์ แฟชั่นผู้หญิง แฟชั่นผู้ชาย แต่งตัวง่ายๆ ไอเดียแต่งตัว เสื้อผ้าแฟชั่น'},
  beauty:{keywords:'แต่งหน้า,ความงาม,สกินแคร์,ทำเล็บ,ทรงผม',tags:'แต่งหน้า ความงาม สกินแคร์ ดูแลผิว ทำเล็บ เล็บเจล ทรงผม รีวิวเครื่องสำอาง เครื่องสำอาง บิวตี้'},
  fitness:{keywords:'ออกกำลังกาย,ฟิตเนส,ลดน้ำหนัก,วิ่ง,โยคะ',tags:'ออกกำลังกาย ฟิตเนส ลดน้ำหนัก วิ่ง โยคะ สุขภาพ สุขภาพดี ออกกำลังกายที่บ้าน คนรักสุขภาพ เวทเทรนนิ่ง'},
  pets:{keywords:'แมว,หมา,สุนัข,สัตว์เลี้ยง',tags:'แมว หมา ทาสแมว สัตว์เลี้ยง แมวน่ารัก หมาน่ารัก ลูกแมว ลูกหมา คนรักแมว คนรักหมา'},
  photo:{keywords:'รูป,ถ่ายรูป,วิว,พระอาทิตย์ตก,ท้องฟ้า',tags:'ถ่ายรูป ภาพถ่าย วิวสวย พระอาทิตย์ตก ท้องฟ้า ธรรมชาติ ช่างภาพ ถ่ายรูปสวย ภาพวิว ถ่ายด้วยมือถือ'},
  daily:{keywords:'ชีวิตประจำวัน,วันนี้,วันหยุด,เสาร์อาทิตย์',tags:'ชีวิตประจำวัน วันนี้ วันหยุด ความสุข ความทรงจำ เพื่อน ครอบครัว ชิลๆ เซลฟี่ บันทึก'},
  shop:{keywords:'ร้าน,ขายของ,ธุรกิจ,สินค้าใหม่,แบรนด์',tags:'ขายของออนไลน์ ร้านค้าออนไลน์ สินค้าใหม่ ธุรกิจ แม่ค้าออนไลน์ ของมันต้องมี โปรโมชั่น งานแฮนด์เมด แบรนด์ไทย ส่งฟรี'},
 },
};

const split=(s:string)=>s.split(/\s+/).filter(Boolean);
const list=(s:string)=>s.split(',').map(k=>k.trim().toLowerCase()).filter(Boolean);
/** Keywords (single words or phrases) that pick a topic, in this language plus English, since people often type English topic words. */
export function categoryKeywords(lang:Lang,category:HashtagCategory){return [...list(english[category].keywords),...(lang==='en'?[]:list(local[lang][category].keywords))];}
export function localTags(lang:Lang,category:HashtagCategory){return lang==='en'?[]:split(local[lang][category].tags);}
export function globalTags(category:HashtagCategory){return split(english[category].tags);}
