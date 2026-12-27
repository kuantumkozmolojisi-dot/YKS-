import { AYT_EXTRA_MATEMATIK, AYT_EXTRA_FIZIK, AYT_EXTRA_KIMYA } from './aytExtraPools';
import { Difficulty, Question, buildShuffledOptions } from './types';

interface RawConceptItem {
  topic: string;
  text: string;
  correct: string;
  distractors: [string, string, string, string];
  explanation: string;
  difficulty: Difficulty;
}

// --- AYT TÜRK DİLİ VE EDEBİYATI (60 distinct items: literary facts + author/work pairings) ---
const EDEBIYAT_AUTHORS: Array<[string, string, string, string, Difficulty]> = [
  ['Halit Ziya Uşaklıgil', 'Mai ve Siyah', 'Servetifünun', 'Ahmet Cemil\'in hayal kırıklıklarını ve dönemin basın hayatını anlatan romanıdır.', 'Kolay'],
  ['Mehmet Rauf', 'Eylül', 'Servetifünun', 'Türk edebiyatının ilk psikolojik romanı olarak kabul edilir; Suat, Süreyya ve Necip üçgenini işler.', 'Kolay'],
  ['Recaizade Mahmut Ekrem', 'Araba Sevdası', 'Tanzimat II. Dönem', 'Türk edebiyatının ilk realist romanıdır; yanlış Batılılaşmayı Bihruz Bey üzerinden eleştirir.', 'Kolay'],
  ['Namık Kemal', 'İntibah', 'Tanzimat I. Dönem', 'Türk edebiyatının ilk edebi romanı olup Ali Bey\'in dramatik yaşamını konu alır.', 'Kolay'],
  ['Şemsettin Sami', 'Taaşşuk-ı Talat ve Fitnat', 'Tanzimat I. Dönem', 'Görücü usulü evliliği eleştiren ilk yerli romandır.', 'Kolay'],
  ['Samipaşazade Sezai', 'Sergüzeşt', 'Tanzimat II. Dönem', 'Esaret temasını Dilber karakteri üzerinden işleyerek romantizmden realizme geçişi gösterir.', 'Orta'],
  ['Nabizade Nazım', 'Karabibik', 'Tanzimat II. Dönem', 'Antalya\'nın Beymelik köyünde geçen ilk köy romanıdır.', 'Kolay'],
  ['Ahmet Mithat Efendi', 'Felatun Bey ile Rakım Efendi', 'Tanzimat I. Dönem', 'Doğu-Batı çatışmasını ve yanlış Batılılaşmayı karşıt karakterlerle işler.', 'Orta'],
  ['Yakup Kadri Karaosmanoğlu', 'Yaban', 'Milli Edebiyat / Cumhuriyet', 'Aydın-köylü çatışmasını Ahmet Celal\'in günlüğü üzerinden anlatan Kurtuluş Savaşı romanıdır.', 'Kolay'],
  ['Halide Edib Adıvar', 'Ateşten Gömlek', 'Milli Edebiyat', 'Kurtuluş Savaşı\'nı cephe içinden anlatan ilk romanımızdır; Peyami, Ayşe ve İhsan başlıca kişilerdir.', 'Kolay'],
  ['Reşat Nuri Güntekin', 'Çalıkuşu', 'Cumhuriyet', 'Feride\'nin Anadolu\'nun çeşitli köy ve kasabalarında öğretmenlik yapmasını işler.', 'Kolay'],
  ['Peyami Safa', 'Dokuzuncu Hariciye Koğuşu', 'Cumhuriyet (Bireyin İç Dünyası)', 'Kemik hastalığı çeken bir gencin ruhsal dünyasını otobiyografik izlerle anlatır.', 'Kolay'],
  ['Ahmet Hamdi Tanpınar', 'Saatleri Ayarlama Enstitüsü', 'Cumhuriyet (Bireyin İç Dünyası)', 'Hayri İrdal ve Halit Ayarcı üzerinden modernleşme ve bürokrasi ironisi yapar.', 'Orta'],
  ['Oğuz Atay', 'Tutunamayanlar', 'Cumhuriyet (Postmodern)', 'Turgut Özben\'in Selim Işık\'ın izini sürerken bireyin toplumla uyumsuzluğunu sorguladığı romandır.', 'Orta'],
  ['Yusuf Atılgan', 'Aylak Adam', 'Cumhuriyet (Modernist)', 'C. karakterinin kent yaşamındaki yabancılaşmasını ve gerçek sevgi arayışını işler.', 'Orta'],
  ['Orhan Pamuk', 'Benim Adım Kırmızı', 'Cumhuriyet (Postmodern)', '16. yüzyıl Osmanlı nakkaşları etrafında cinayet gizemi ve Doğu-Batı sanat anlayışını kurgular.', 'Orta'],
  ['Sabahattin Ali', 'Kuyucaklı Yusuf', 'Cumhuriyet (Toplumcu Gerçekçi)', 'Edremit\'te geçen romanda Yusuf\'un toplumsal düzene başkaldırısını realist biçimde işler.', 'Orta'],
  ['Kemal Tahir', 'Devlet Ana', 'Cumhuriyet (Toplumcu Gerçekçi)', 'Osmanlı Devleti\'nin kuruluş yıllarını toplumsal yapı ve tarih teziyle ele alır.', 'Zor'],
  ['Yaşar Kemal', 'İnce Memed', 'Cumhuriyet (Toplumcu Gerçekçi)', 'Çukurova\'da ağalık düzenine baş kaldıran halk kahramanının destansı öyküsüdür.', 'Kolay'],
  ['Orhan Kemal', 'Bereketli Topraklar Üzerinde', 'Cumhuriyet (Toplumcu Gerçekçi)', 'Üç köylü işçinin Çukurova\'daki ağır çalışma koşullarını anlatır.', 'Orta'],
  ['Tarık Buğra', 'Küçük Ağa', 'Cumhuriyet', 'Milli Mücadele\'yi Akşehir ve İstanbullu Hoca üzerinden farklı bir bakış açısıyla işler.', 'Orta'],
  ['Fakir Baykurt', 'Yılanların Öcü', 'Cumhuriyet (Toplumcu Gerçekçi)', 'Kara Bayram ve Irazca\'nın köydeki haksızlığa karşı direnişini anlatır.', 'Orta'],
  ['Bilge Karasu', 'Gece', 'Cumhuriyet (Postmodern)', 'Baskı, korku ve yazarlık sürecini alegorik ve parçalı anlatımla kurgular.', 'Zor'],
  ['Adalet Ağaoğlu', 'Ölmeye Yatmak', 'Cumhuriyet (Modernist)', 'Aysel\'in Cumhuriyet\'in ilk kuşak aydını olarak yaşadığı iç hesaplaşmayı anlatır.', 'Zor'],
  ['Latife Tekin', 'Sevgili Arsız Ölüm', 'Cumhuriyet (Büyülü Gerçekçilik)', 'Köyden kente göç eden bir ailenin yaşantısını masalsı ve gerçeküstü öğelerle sunar.', 'Zor'],
  ['İhsan Oktay Anar', 'Puslu Kıtalar Atlası', 'Cumhuriyet (Postmodern)', 'Uzun İhsan Efendi ve Bünyamin üzerinden felsefi düşlerle örülü bir Osmanlı anlatısıdır.', 'Orta'],
  ['Yusuf Has Hacib', 'Kutadgu Bilig', 'Geçiş Dönemi', 'Türk edebiyatının ilk siyasetnamesi ve aruzla yazılmış ilk mesnevisidir; alegorik dört kavram üzerine kuruludur.', 'Kolay'],
  ['Kaşgarlı Mahmud', 'Divânu Lugâti\'t-Türk', 'Geçiş Dönemi', 'Türkçenin Arapçadan üstün olduğunu göstermek için yazılan ilk sözlük ve dil bilgisi kitabıdır.', 'Kolay'],
  ['Edip Ahmet Yükneki', 'Atabetü\'l-Hakayık', 'Geçiş Dönemi', 'Bilginin değeri, cömertlik ve doğruluk gibi ahlaki öğütleri içeren didaktik eserdir.', 'Orta'],
  ['Ali Şir Nevai', 'Muhakemetü\'l-Lugateyn', 'Çağatay Edebiyatı', 'Türkçenin Farsçadan zengin bir dil olduğunu örneklerle kanıtlamayı amaçlar.', 'Orta'],
  ['Fuzuli', 'Leyla ile Mecnun', 'Divan Edebiyatı (16. yy)', 'Beşeri aşktan ilahi aşka ulaşmayı işleyen lirik mesnevidir.', 'Kolay'],
  ['Şeyh Galib', 'Hüsn ü Aşk', 'Divan Edebiyatı (18. yy)', 'Sebk-i Hindi akımının en güçlü alegorik mesnevisi olup ilahi aşk yolculuğunu anlatır.', 'Orta'],
  ['Şeyhi', 'Harname', 'Divan Edebiyatı (15. yy)', 'Türk edebiyatının ilk fabl örneği sayılan hiciv ağırlıklı mesnevidir.', 'Kolay'],
  ['Nabi', 'Hayriyye', 'Divan Edebiyatı (17. yy)', 'Hikemi tarzda oğlu Ebulhayr\'a öğütler veren didaktik mesnevidir.', 'Orta'],
  ['Katip Çelebi', 'Keşfü\'z-Zünun', 'Divan Nesri (17. yy)', 'Yaklaşık on beş bin kitabı ve on bin yazarı tanıtan ansiklopedik bibliyografya eseridir.', 'Zor'],
  ['Evliya Çelebi', 'Seyahatname', 'Divan Nesri (17. yy)', 'On ciltlik gezi yazısı olup Osmanlı ve çevre coğrafyasına dair zengin gözlemler sunar.', 'Kolay'],
  ['Ahmet Yesevi', 'Divân-ı Hikmet', 'Geçiş Dönemi', 'Tasavvufi halk şiirinin ilk örnekleri sayılan hikmetlerin toplandığı eserdir.', 'Kolay'],
  ['Mehmet Akif Ersoy', 'Safahat', 'Milli Mücadele / Bağımsız', 'Yedi kitaptan oluşan bu eser İstiklal Marşı\'nı içermez; toplumsal konuları manzum hikaye ve şiirle işler.', 'Kolay'],
  ['Yahya Kemal Beyatlı', 'Kendi Gök Kubbemiz', 'Cumhuriyet (Öz Şiir)', 'Osmanlı tarih bilincini ve İstanbul sevgisini aruz ölçüsüyle işlediği şiir kitabıdır.', 'Orta'],
  ['Necip Fazıl Kısakürek', 'Çile', 'Cumhuriyet (Öz Şiir)', 'Kaldırımlar ve Sakarya Türküsü gibi metafizik ve toplumsal şiirleri bir araya getirir.', 'Orta'],
];

const EDEBIYAT_CONCEPTS: RawConceptItem[] = [
  {
    topic: 'Söz Sanatları',
    text: '"Gül gülse daim ağlasa bülbül acep değil / Zira kimine ağla demişler kimine gül" beytindeki "gül" sözcüğüyle hem çiçek hem gülümsemek anlamına gelen söz sanatı hangisidir?',
    correct: 'Tevriye',
    distractors: ['Tenasüp', 'Hüsn-i talil', 'Tecahül-i arif', 'Kinaye'],
    explanation: 'Tevriye, bir sözcüğün birden fazla gerçek anlamının aynı dizede sezdirilmesidir ("gül" = çiçek / gülümse).',
    difficulty: 'Orta',
  },
  {
    topic: 'Söz Sanatları',
    text: '"Yeni bir ülkede yem vermek için atlarına / Nice bin atlı kapılmıştı fetih rüzgarına" dizelerinde fetih olayının gerçek nedeni yerine "atlarına yem vermek" gösterilmiştir. Bu sanat hangisidir?',
    correct: 'Hüsn-i talil',
    distractors: ['İstiare', 'Mecaz-ı mürsel', 'Telmih', 'Mübalağa'],
    explanation: 'Hüsn-i talil, bir olayın gerçek nedenini bir kenara bırakıp onu şairane ve güzel bir nedene bağlamaktır.',
    difficulty: 'Orta',
  },
  {
    topic: 'Söz Sanatları',
    text: '"Şakaklarıma kar mı yağdı ne var? / Benim mi Allahım bu çizgili yüz?" dizelerinde şair bildiği bir gerçeği bilmezden gelerek hangi söz sanatını kullanmıştır?',
    correct: 'Tecahül-i arif',
    distractors: ['Tevriye', 'İrsal-i mesel', 'Leff ü neşr', 'Tezat'],
    explanation: 'Tecahül-i arif (bilmezlikten gelme), şairin yaşlandığını bildiği halde soru sorarak şaşırmış gibi görünmesidir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Halk Edebiyatı',
    text: 'Aşağıdakilerden hangisi Anonim Halk Edebiyatı nazım biçimlerinden biri DEĞİLDİR?',
    correct: 'Koşma',
    distractors: ['Mani', 'Türkü', 'Ninni', 'Ağıt'],
    explanation: 'Koşma, Âşık Tarzı Halk Edebiyatı\'nın en yaygın nazım biçimidir; diğerleri anonim ürünlerdir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Halk Edebiyatı',
    text: '16. yüzyılda yaşamış, "Benden selam olsun Bolu Beyi\'ne / Çıkıp şu dağlara yaslanmalıdır" dizeleriyle tanınan koçaklama ustası ozan kimdir?',
    correct: 'Köroğlu',
    distractors: ['Dadaloğlu', 'Karacaoğlan', 'Âşık Veysel', 'Pir Sultan Abdal'],
    explanation: 'Bolu Beyi\'ne karşı verdiği mücadele ve yiğitçe koçaklamalarıyla Köroğlu 16. yüzyılın önemli halk ozanıdır.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Divan Şiiri Nazım Biçimleri',
    text: 'Divan edebiyatında bir gazelin her dizesi ortasından kafiyelendirilerek dörtlük biçiminde de okunabilen gazel türüne ne ad verilir?',
    correct: 'Musammat gazel',
    distractors: ['Aşıkane gazel', 'Rindane gazel', 'Şuhane gazel', 'Hikemi gazel'],
    explanation: 'Musammat gazellerde dizeler ortalarından iç kafiye (seci) ile bölünerek bentlere dönüştürülebilir.',
    difficulty: 'Zor',
  },
  {
    topic: 'Divan Şiiri Nazım Biçimleri',
    text: 'Aşağıdakilerden hangisi tek dörtlükten oluşan ve aaxa uyak düzeniyle yazılan Divan edebiyatı nazım biçimidir?',
    correct: 'Tuyuğ',
    distractors: ['Kaside', 'Mesnevi', 'Müstezat', 'Terci-i bent'],
    explanation: 'Tuyuğ, Türklerin Divan edebiyatına kazandırdığı tek dörtlüklük ve failatün failatün failün kalıplı nazım biçimidir.',
    difficulty: 'Orta',
  },
  {
    topic: 'Divan Edebiyatı Akımları',
    text: 'Anlam kapalılığı, ince hayaller, ıstırap ve soyut benzetmelerle öne çıkan; Naili, Neşati ve Şeyh Galib\'in temsil ettiği Divan şiiri akımı hangisidir?',
    correct: 'Sebk-i Hindi',
    distractors: ['Mahallileşme', 'Türki-i basit', 'Hikemi tarz', 'Tasavvuf'],
    explanation: 'Hint üslubu olarak da bilinen Sebk-i Hindi, derin anlam ve hayal dünyasına dayalı soyut şiir akımıdır.',
    difficulty: 'Orta',
  },
  {
    topic: 'Divan Edebiyatı Bölümleri',
    text: 'Bir kasidede şairin kendisini veya sanatını övdüğü bölüme ne ad verilir?',
    correct: 'Fahriye',
    distractors: ['Nesib', 'Girizgah', 'Medhiye', 'Dua'],
    explanation: 'Fahriye bölümü şairin kendi şairlik gücünü övdüğü kısımdır; övülen kişinin methedildiği kısım ise medhiyedir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Şiir Toplulukları',
    text: '1941\'de "Garip" adlı ortak kitapla ölçü, uyak ve şairane söyleyişi reddeden Birinci Yeni (Garip) topluluğu şairleri hangi seçenekte eksiksiz verilmiştir?',
    correct: 'Orhan Veli Kanık, Melih Cevdet Anday, Oktay Rifat Horozcu',
    distractors: [
      'Cemal Süreya, Edip Cansever, Turgut Uyar',
      'Faruk Nafiz Çamlıbel, Yusuf Ziya Ortaç, Orhan Seyfi Orhon',
      'Ziya Osman Saba, Sabri Esat Siyavuşgil, Yaşar Nabi Nayır',
      'Attila İlhan, Ahmet Oktay, Yılmaz Gruda',
    ],
    explanation: 'Garip hareketi Orhan Veli, Melih Cevdet ve Oktay Rifat\'ın şiirde sadelik ve sıradan insanı merkeze almasıyla doğmuştur.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Şiir Toplulukları',
    text: 'Sürrealizm ve varoluşçuluk etkisinde imgeye, soyutlamaya ve dil deformasyonuna yönelen İkinci Yeni temsilcilerinden biri aşağıdakilerden hangisidir?',
    correct: 'Cemal Süreya',
    distractors: ['Necip Fazıl Kısakürek', 'Cahit Sıtkı Tarancı', 'Fazıl Hüsnü Dağlarca', 'Behçet Necatigil'],
    explanation: 'Cemal Süreya, İlhan Berk, Ece Ayhan, Turgut Uyar, Edip Cansever, Sezai Karakoç ve Ülkü Tamer İkinci Yeni\'nin önde gelen adlarıdır.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Şiir Toplulukları',
    text: 'Türk edebiyatında "Beş Hececiler" topluluğu içerisinde yer ALMAYAN sanatçı aşağıdakilerden hangisidir?',
    correct: 'Ziya Osman Saba',
    distractors: ['Faruk Nafiz Çamlıbel', 'Enis Behiç Koryürek', 'Halit Fahri Ozansoy', 'Orhan Seyfi Orhon'],
    explanation: 'Ziya Osman Saba, Beş Hececiler\'in değil Yedi Meşaleciler topluluğunun temsilcisidir.',
    difficulty: 'Orta',
  },
  {
    topic: 'Fecriati',
    text: '"Sanat şahsi ve muhteremdir" ilkesini bildiriyle açıklayan ancak kısa sürede dağılarak bağımsız yönelimlere evrilen edebi topluluk hangisidir?',
    correct: 'Fecriati',
    distractors: ['Servetifünun', 'Milli Edebiyat', 'Genç Kalemler', 'Hisarcılar'],
    explanation: 'Fecriati topluluğu 1909\'da beyanname yayımlayarak Türk edebiyatında bildiri yayımlayan ilk topluluk olmuştur.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Edebi Akımlar',
    text: 'Soyaçekim, determinizm ve deneysel gözlem ilkelerini romana uygulayan; Emile Zola\'nın öncülük ettiği edebi akım hangisidir?',
    correct: 'Natüralizm',
    distractors: ['Romantizm', 'Sembolizm', 'Parnasizm', 'Klasisizm'],
    explanation: 'Natüralizm, pozitivizm ve determinizmin edebiyattaki yansıması olup toplumu bir laboratuvar gibi inceler.',
    difficulty: 'Orta',
  },
  {
    topic: 'Edebi Akımlar',
    text: 'Şiirde musiki, kapalılık ve çağrışımı esas alan; Ahmet Haşim\'in Türk edebiyatındaki en güçlü temsilcilerinden olduğu akım hangisidir?',
    correct: 'Sembolizm',
    distractors: ['Realizm', 'Parnasizm', 'Sürrealizm', 'Ekspresyonizm'],
    explanation: 'Sembolizm, anlamın açık değil sezdirilerek ve müzikalite ile verilmesini savunur.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Türk Romanı İlkleri',
    text: 'Aşağıdaki ilk eser - yazar eşleştirmelerinden hangisi YANLIŞTIR?',
    correct: 'İlk köy romanı - Nabizade Nazım - Zehra',
    distractors: [
      'İlk psikolojik roman - Mehmet Rauf - Eylül',
      'İlk tarihi roman - Namık Kemal - Cezmi',
      'İlk realist roman - Recaizade Mahmut Ekrem - Araba Sevdası',
      'İlk yerli tiyatro - Şinasi - Şair Evlenmesi',
    ],
    explanation: 'Nabizade Nazım\'ın "Karabibik" adlı eseri ilk köy romanıdır; "Zehra" ise ilk tezli/psikolojik roman denemesidir.',
    difficulty: 'Orta',
  },
  {
    topic: 'Tiyatro',
    text: 'Geleneksel Türk tiyatrosunda "Kavuklu" ve "Pişekâr" adlı iki ana tipin etrafında gelişen, doğaçlama oynanan oyun türü hangisidir?',
    correct: 'Orta oyunu',
    distractors: ['Karagöz', 'Meddah', 'Köy seyirlik oyunu', 'Kukla'],
    explanation: 'Orta oyunu, palanga adı verilen meydanda Kavuklu ve Pişekâr ekseninde doğaçlama icra edilir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Milli Edebiyat',
    text: '1911\'de Selanik\'te çıkarılan Genç Kalemler dergisinde yayımlanan ve sade Türkçe hareketini başlatan makalenin adı nedir?',
    correct: 'Yeni Lisan',
    distractors: ['Şiir ve İnşa', 'Tahrib-i Harabat', 'Lisan-ı Osmanî', 'Şiir Hakkında Bazı Mülahazalar'],
    explanation: 'Ömer Seyfettin\'in imzasız yayımladığı "Yeni Lisan" makalesi Milli Edebiyat dil hareketinin manifestosudur.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Cumhuriyet Öyküsü',
    text: 'Klasik olay öykücülüğünün (Maupassant tarzı) aksine günlük yaşamın sıradan kesitlerini şairane bir dille aktaran "durum öykücülüğü"nün Türk edebiyatındaki öncü isimlerinden biri kimdir?',
    correct: 'Sait Faik Abasıyanık',
    distractors: ['Ömer Seyfettin', 'Refik Halit Karay', 'Yakup Kadri Karaosmanoğlu', 'Reşat Nuri Güntekin'],
    explanation: 'Sait Faik Abasıyanık ve Memduh Şevket Esendal durum (Çehov tarzı) öykücülüğünün öncülerindendir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Metin Türleri',
    text: 'Yazarın bir konu üzerinde kişisel görüşlerini kanıtlama gereği duymadan, samimi bir sohbet havası içinde, kesin yargılara varmadan anlattığı gazete çevresi öğretici metin türü hangisidir?',
    correct: 'Deneme',
    distractors: ['Makale', 'Fıkra', 'Eleştiri', 'Biyografi'],
    explanation: 'Denemede "ben" dili egemendir; yazar kendi düşüncelerini özgürce aktarır, ispat kaygısı taşımaz.',
    difficulty: 'Kolay',
  },
];

// --- AYT TARİH (45 distinct items) ---
const TARIH_ITEMS: RawConceptItem[] = [
  {
    topic: 'Tarih ve Zaman',
    text: 'Tarihi olayların araştırılmasında geçmişe ait belgelerin dili, üslubu ve güvenilirliğinin değerlendirildiği araştırma basamağı aşağıdakilerden hangisidir?',
    correct: 'Tenkit (Eleştiri)',
    distractors: ['Tarama', 'Tasnif', 'Tahlil', 'Terkip'],
    explanation: 'Tenkit aşamasında belgelerin iç ve dış eleştirisi yapılarak doğruluk ve güvenilirlik derecesi belirlenir.',
    difficulty: 'Orta',
  },
  {
    topic: 'İlk Çağ Uygarlıkları',
    text: 'Anadolu\'da yazıyı ilk kez kullanan ve Kayseri Kültepe (Kaniş) kazılarında kil tabletleri bulunan Mezopotamya uygarlığı hangisidir?',
    correct: 'Asurlular',
    distractors: ['Hititler', 'Frigler', 'Urartular', 'Lidyalılar'],
    explanation: 'Asurlu tüccarlar Anadolu\'da kurdukları karum adı verilen ticaret kolonileri aracılığıyla yazıyı getirmiştir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'İlk Çağ Uygarlıkları',
    text: 'Hitit krallarının tanrılara hesap vermek amacıyla yazdıkları yıllık (anal) adı verilen metinler aşağıdakilerden hangisinin gelişmesini sağlamıştır?',
    correct: 'Objektif tarih yazıcılığının',
    distractors: ['Merkezi feodalitenin', 'Panteist inançların', 'Demokratik seçimlerin', 'Deniz ticaret hukukunun'],
    explanation: 'Anallarda zaferler kadar yenilgiler de yazıldığı için tarafsız (objektif) tarih yazıcılığının ilk örnekleri kabul edilir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'İlk Türk Devletleri',
    text: 'Türk tarihinde ilk kez onlu askeri teşkilatı kurarak sonraki tüm Türk ordularına model olan Asya Hun Devleti hükümdarı kimdir?',
    correct: 'Mete Han',
    distractors: ['Teoman', 'Atilla', 'Bumin Kağan', 'Bilge Kağan'],
    explanation: 'Mete Han\'ın MÖ 209\'da oluşturduğu onlu sistem, disiplinli düzenli ordu geleneğini başlatmıştır.',
    difficulty: 'Kolay',
  },
  {
    topic: 'İlk Türk Devletleri',
    text: 'Uygurların Maniheizmi benimsemesi sonucunda aşağıdakilerden hangisinde doğrudan bir değişim yaşanmıştır?',
    correct: 'Yerleşik yaşama geçilerek mimari ve matbaa gelişmiştir',
    distractors: [
      'Göçebe savaşçılık kesin olarak güçlenmiştir',
      'Kervansaray sistemi ortadan kalkmıştır',
      'Arap alfabesi resmi yazı olarak kabul edilmiştir',
      'İlk kez kurultay meclisi kurulmuştur',
    ],
    explanation: 'Maniheizm et yemeyi ve savaşmayı yasakladığından Uygurlar tarım ve yerleşik kent kültürüne yönelmiştir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'İslam Tarihi',
    text: 'Müslümanlarla Mekkeli müşrikler arasında yapılan ve Mekke\'nin Müslümanları hukuken tanıdığı 628 tarihli antlaşma hangisidir?',
    correct: 'Hudeybiye Antlaşması',
    distractors: ['Akabe Biatları', 'Medine Sözleşmesi', 'Bedir Savaşı', 'Veda Hutbesi'],
    explanation: 'Hudeybiye Barışı, Mekkeli müşriklerin İslam Devleti\'ni resmen muhatap kabul edip tanıdığı antlaşmadır.',
    difficulty: 'Orta',
  },
  {
    topic: 'Türk-İslam Devletleri',
    text: '1040 yılında Büyük Selçuklu Devleti ile Gazneliler arasında gerçekleşen ve Horasan hakimiyetini Selçuklulara kazandıran savaş hangisidir?',
    correct: 'Dandanakan Savaşı',
    distractors: ['Pasinler Savaşı', 'Malazgirt Savaşı', 'Katvan Savaşı', 'Miryokefalon Savaşı'],
    explanation: 'Dandanakan Savaşı ile Büyük Selçuklu Devleti resmen kurulmuş, Gazneliler ise zayıflama sürecine girmiştir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Türk-İslam Devletleri',
    text: '1176 yılında Bizans İmparatoru Manuel Komnenos\'u yenerek Anadolu\'nun kesin olarak Türk yurdu olduğunu kanıtlayan savaş hangisidir?',
    correct: 'Miryokefalon Savaşı',
    distractors: ['Malazgirt Savaşı', 'Kösedağ Savaşı', 'Yassıçemen Savaşı', 'Otlukbeli Savaşı'],
    explanation: 'Anadolu Selçuklu Sultanı II. Kılıçarslan döneminde kazanılan Miryokefalon Savaşı Bizans\'ın Türkleri Anadolu\'dan atma umudunu bitirmiştir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Osmanlı Kuruluş',
    text: 'Osmanlı Devleti\'nin Balkanlar\'daki ilk toprak parçası olan ve üs olarak kullandığı kale hangisidir?',
    correct: 'Çimpe Kalesi',
    distractors: ['Rumeli Hisarı', 'Belgrad Kalesi', 'İznik Kalesi', 'Kilitbahir Kalesi'],
    explanation: 'Orhan Bey\'in Bizans iç savaşındaki desteği karşılığı 1353\'te alınan Çimpe Kalesi, Rumeli\'ye geçiş üssü olmuştur.',
    difficulty: 'Orta',
  },
  {
    topic: 'Osmanlı Yükselme',
    text: 'Osmanlı tarihinde Karadeniz\'in bir Türk gölü haline gelmesini sağlayan 1475 fetih hareketi hangisidir?',
    correct: 'Kırım\'ın fethi',
    distractors: ['Trabzon\'un fethi', 'Amasra\'nın fethi', 'Mora\'nın fethi', 'Rodos\'un fethi'],
    explanation: 'Gedik Ahmet Paşa komutasındaki donanma ile Kırım\'ın alınması İpek Yolu\'nun denetimini ve Karadeniz hakimiyetini pekiştirmiştir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Osmanlı Kültür ve Medeniyet',
    text: 'Osmanlı Devleti\'nde vakıf gelirlerinin denetlenmesi, nikah, miras ve adli davaların yürütülmesinden sorumlu olan Divan-ı Hümayun üyesi hangisidir?',
    correct: 'Kazasker',
    distractors: ['Defterdar', 'Nişancı', 'Reisülküttab', 'Kaptan-ı Derya'],
    explanation: 'Kazasker, ilmiye sınıfının önde gelen temsilcisi olarak kadı ve müderris atamaları ile üst düzey adli işlere bakardı.',
    difficulty: 'Orta',
  },
  {
    topic: 'Osmanlı Kültür ve Medeniyet',
    text: 'Osmanlı toprak sisteminde geliri üst düzey devlet görevlilerine ayrılan ve yıllık geliri 100.000 akçeden fazla olan dirlik türüne ne ad verilir?',
    correct: 'Has',
    distractors: ['Zeamet', 'Tımar', 'Malikane', 'Yurtluk'],
    explanation: 'Dirlik toprakları gelire göre Has (>100.000 akçe), Zeamet (20.000-100.000) ve Tımar (3.000-20.000) olarak ayrılır.',
    difficulty: 'Orta',
  },
  {
    topic: 'Osmanlı Duraklama / Gerileme',
    text: '1699 Karlofça Antlaşması ile Osmanlı Devleti\'nin ilk kez büyük çapta toprak kaybetmesi sonucunda dış politikada hangi değişim yaşanmıştır?',
    correct: 'Saldırı politikasından savunma politikasına geçilmiştir',
    distractors: [
      'Avrupa\'dan elçilikler tamamen çekilmiştir',
      'Donanma ilk kez inşa edilmiştir',
      'İskan politikası yeniden başlatılmıştır',
      'Denizlerde İngiltere ile ittifak bitmiştir',
    ],
    explanation: 'Karlofça ile Osmanlı genişleme dönemini kapatarak mevcut topraklarını koruma (denge ve savunma) anlayışına yönelmiştir.',
    difficulty: 'Orta',
  },
  {
    topic: 'Osmanlı Gerileme',
    text: '1774 Küçük Kaynarca Antlaşması\'nın aşağıdaki maddelerinden hangisi Osmanlı\'nın egemenlik haklarını iç işlerine müdahale riskiyle en fazla zedelemiştir?',
    correct: 'Rusya\'ya İstanbul\'da sürekli elçi ve Ortodoksları koruma hakkı verilmesi',
    distractors: [
      'Kırım\'ın bağımsız bir hanlık haline getirilmesi',
      'Rus ticaret gemilerinin Boğazlardan geçebilmesi',
      'Osmanlı\'nın savaş tazminatı ödemesi',
      'Azak Kalesi\'nin Rusya\'ya bırakılması',
    ],
    explanation: 'Ortodoks tebaayı koruma hakkı, Rusya\'ya Osmanlı iç işlerine sürekli müdahale etme fırsatı sağlamıştır.',
    difficulty: 'Zor',
  },
  {
    topic: 'Osmanlı Islahatları',
    text: 'Osmanlı Devleti\'nde padişahın mutlak yetkilerini ilk kez bir belge ile sınırlandıran 1808 tarihli gelişme aşağıdakilerden hangisidir?',
    correct: 'Sened-i İttifak',
    distractors: ['Tanzimat Fermanı', 'Islahat Fermanı', 'Kanun-i Esasi', 'Halepa Fermanı'],
    explanation: 'II. Mahmud ile ayanlar arasında imzalanan Sened-i İttifak, padişah otoritesinin ilk kez belgelendirilerek sınırlandırılmasıdır.',
    difficulty: 'Orta',
  },
  {
    topic: 'Osmanlı Dağılma',
    text: 'I. Meşrutiyet\'in ilanı ile yürürlüğe giren ve Türk tarihinin ilk anayasası olma özelliğini taşıyan belge hangisidir?',
    correct: 'Kanun-i Esasi (1876)',
    distractors: ['Teşkilat-ı Esasiye (1921)', 'Tanzimat Fermanı (1839)', 'Islahat Fermanı (1856)', 'Sened-i İttifak (1808)'],
    explanation: 'Mithat Paşa başkanlığındaki komisyonun hazırladığı 1876 Kanun-i Esasi ilk Türk anayasasıdır.',
    difficulty: 'Kolay',
  },
  {
    topic: 'I. Dünya Savaşı',
    text: 'I. Dünya Savaşı sırasında İtilaf Devletleri\'nin Osmanlı\'yı gizli antlaşmalarla paylaşmasını dünya kamuoyuna duyuran ülke hangisidir?',
    correct: 'Sovyet Rusya',
    distractors: ['ABD', 'İtalya', 'Japonya', 'Bulgaristan'],
    explanation: 'Bolşevik İhtilali sonrası savaştan çekilen Sovyet Rusya, gizli antlaşmaları (Sarı Kitap) dünyaya ifşa etmiştir.',
    difficulty: 'Orta',
  },
  {
    topic: 'Milli Mücadele',
    text: 'Milli Mücadele döneminde "Manda ve himaye kabul edilemez" kararının ilk kez alındığı kongre hangisidir?',
    correct: 'Erzurum Kongresi',
    distractors: ['Sivas Kongresi', 'Balıkesir Kongresi', 'Alaşehir Kongresi', 'Pozantı Kongresi'],
    explanation: 'Manda ve himaye ilk kez Erzurum Kongresi\'nde reddedilmiş, Sivas Kongresi\'nde kesin olarak gündemden kaldırılmıştır.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Milli Mücadele',
    text: 'TBMM Hükümeti\'ni uluslararası alanda hukuken tanıyan ilk devlet aşağıdakilerden hangisidir?',
    correct: 'Ermenistan (Gümrü Antlaşması)',
    distractors: ['Sovyet Rusya', 'Fransa', 'İtalya', 'İngiltere'],
    explanation: '3 Aralık 1920 tarihli Gümrü Antlaşması ile TBMM ilk askeri ve siyasi zaferini kazanarak Ermenistan tarafından tanınmıştır.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Milli Mücadele',
    text: 'Kurtuluş Savaşı\'nda Batı Cephesi\'nde kazanılan ve İtilaf Devletleri\'ni Londra Konferansı\'nı toplamaya zorlayan muharebe hangisidir?',
    correct: 'I. İnönü Muharebesi',
    distractors: ['II. İnönü Muharebesi', 'Sakarya Meydan Muharebesi', 'Büyük Taarruz', 'Kütahya-Eskişehir Muharebeleri'],
    explanation: 'I. İnönü zaferinin ardından İtilaf Devletleri Sevr\'i yumuşatarak kabul ettirmek için Londra Konferansı\'nı toplamıştır.',
    difficulty: 'Orta',
  },
  {
    topic: 'Atatürk İlkeleri ve İnkılapları',
    text: '1924 yılında çıkarılan ve eğitim-öğretim birliğini sağlayarak yabancı okullar ile medreselerin Milli Eğitim Bakanlığına bağlanmasını getiren yasa hangisidir?',
    correct: 'Tevhid-i Tedrisat Kanunu',
    distractors: ['Takrir-i Sükun Kanunu', 'Kabine Sistemi', 'Tekke ve Zaviyelerin Kapatılması', 'Soyadı Kanunu'],
    explanation: '3 Mart 1924\'te kabul edilen Tevhid-i Tedrisat Kanunu ile ülkedeki tüm eğitim kurumları tek çatı altında toplanmıştır.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Atatürk Dönemi Dış Politika',
    text: '1936 yılında imzalanarak Boğazlar Komisyonu\'nun kaldırıldığı ve Boğazların tam egemenliğinin Türkiye\'ye geçtiği sözleşme hangisidir?',
    correct: 'Montrö Boğazlar Sözleşmesi',
    distractors: ['Balkan Antantı', 'Sadabat Paktı', 'Lozan Antlaşması', 'Briand-Kellogg Paktı'],
    explanation: 'Montrö Sözleşmesi ile Boğazların savunması ve denetimi bütünüyle Türkiye Cumhuriyeti\'ne devredilmiştir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Atatürk İlkeleri',
    text: 'Devletin ekonomik yatırımlara öncülük etmesini ancak özel girişimi de tamamen reddetmemesini esas alan Atatürk ilkesi hangisidir?',
    correct: 'Devletçilik',
    distractors: ['Laiklik', 'Milliyetçilik', 'Halkçılık', 'Cumhuriyetçilik'],
    explanation: '1929 Dünya Ekonomik Bunalımı sonrası Türkiye\'de uygulanan karma ekonomi modeli Devletçilik ilkesinin somut halidir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Çağdaş Türk ve Dünya Tarihi',
    text: 'II. Dünya Savaşı sonrasında ABD\'nin Avrupa ekonomisini yeniden inşa etmek amacıyla başlattığı yardım programına ne ad verilir?',
    correct: 'Marshall Planı',
    distractors: ['Truman Doktrini', 'Molotof Planı', 'Balfour Deklarasyonu', 'Eisenhower Doktrini'],
    explanation: 'Marshall Planı, 1948-1951 arasında Avrupa ülkelerine ve Türkiye\'ye ekonomik kalkınma desteği sağlamıştır.',
    difficulty: 'Orta',
  },
  {
    topic: 'Çağdaş Türk ve Dünya Tarihi',
    text: 'Soğuk Savaş döneminde Doğu Bloku ülkelerinin NATO\'ya karşı 1955\'te kurduğu askeri ittifak hangisidir?',
    correct: 'Varşova Paktı',
    distractors: ['COMECON', 'Cominform', 'SEATO', 'Bağdat Paktı'],
    explanation: 'Batı Almanya\'nın NATO\'ya girmesine tepki olarak SSCB liderliğinde Varşova Paktı oluşturulmuştur.',
    difficulty: 'Orta',
  },
];

// --- AYT COĞRAFYA (30 distinct items) ---
const COGRAFYA_ITEMS: RawConceptItem[] = [
  {
    topic: 'Biyoçeşitlilik ve Ekosistem',
    text: 'Dünya üzerinde biyoçeşitliliğin en fazla olduğu kara biyomu aşağıdakilerden hangisidir?',
    correct: 'Tropikal yağmur ormanları biyomu',
    distractors: ['Tundra biyomu', 'Tayga (İğne yapraklı orman) biyomu', 'Çöl biyomu', 'Savan biyomu'],
    explanation: 'Yıl boyu yüksek sıcaklık ve bol yağış nedeniyle Tropikal yağmur ormanları yeryüzünün en zengin canlı çeşitliliğine sahiptir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Madde Döngüleri',
    text: 'Atmosferdeki azotun bitkilerin kullanabileceği nitrat tuzlarına dönüşmesinde en önemli rolü oynayan canlı/doğa olayı hangisidir?',
    correct: 'Baklagil köklerindeki azot bağlayıcı bakteriler ve şimşek',
    distractors: ['Fotoplanktonların oksijen üretimi', 'Deniz buharlaşması', 'Volkanik kül yağışı', 'Karasal erozyon'],
    explanation: 'Azot döngüsünde atmosferik azot (N2) şimşek/yıldırım ve Rhizobium bakterileri aracılığıyla nitrata dönüştürülür.',
    difficulty: 'Orta',
  },
  {
    topic: 'Nüfus Politikaları',
    text: 'Nüfus artış hızının çok düşük olduğu ve yaşlı nüfus oranının yükseldiği bir Avrupa ülkesinin öncelikle hangi nüfus politikasını izlemesi beklenir?',
    correct: 'Nüfus artış hızını yükseltmeye yönelik politikalar',
    distractors: [
      'Doğum oranlarını kısıtlayıcı politikalar',
      'Kırdan kente göçü yasaklayan politikalar',
      'Nüfusu sabitleyip tarım alanlarını küçülten politikalar',
      'Yalnızca yurt dışına işçi göçünü destekleyen politikalar',
    ],
    explanation: 'Yaşlanan nüfus iş gücü açığı ve emeklilik sistemi baskısı yarattığından doğumları teşvik edici politikalar uygulanır.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Şehirlerin Fonksiyonları',
    text: 'Aşağıdaki dünya şehirlerinden hangisi küresel ölçekte finans ve borsa merkezi olma özelliğiyle öne çıkar?',
    correct: 'Londra',
    distractors: ['Mekke', 'Vatikan', 'Oxford', 'Venedik'],
    explanation: 'Londra, New York ve Tokyo küresel finans piyasalarının yönlendirildiği başlıca finans merkezleridir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Türkiye Ekonomisi',
    text: 'Türkiye\'nin elektrik üretiminde son yıllarda kurulu gücü hızla artan ve dışa bağımlılığı azaltan yenilenebilir enerji kaynakları hangi ikilidedir?',
    correct: 'Güneş ve rüzgar enerjisi',
    distractors: ['Taş kömürü ve linyit', 'Doğal gaz ve fuel-oil', 'Petrol ve bitümlü şist', 'Asfaltit ve turba'],
    explanation: 'Güneş ve rüzgar enerjisi yerli ve yenilenebilir kaynaklar olup Türkiye\'de temiz enerji dönüşümünde öncüdür.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Türkiye\'de Tarım',
    text: 'Doğal yetişme koşulları bakımından Türkiye\'de üretim alanı en dar olan ve kış ılıklığı ile bol yağış isteyen tarım ürünü hangisidir?',
    correct: 'Çay',
    distractors: ['Buğday', 'Şeker pancarı', 'Arpa', 'Mercimek'],
    explanation: 'Çay yalnızca Doğu Karadeniz\'in yağışlı ve ılıman kıyı kuşağında ekonomik olarak yetiştirilebilir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Küresel Ticaret & Boğazlar',
    text: 'Dünya petrol ticaretinin en kritik darboğazlarından biri olan ve Basra Körfezi\'ni Umman Denizi\'ne bağlayan su yolu hangisidir?',
    correct: 'Hürmüz Boğazı',
    distractors: ['Malakka Boğazı', 'Babülmendep Boğazı', 'Cebelitarık Boğazı', 'Bering Boğazı'],
    explanation: 'Hürmüz Boğazı, Orta Doğu petrol ihracatının büyük bölümünün geçtiği stratejik su yoludur.',
    difficulty: 'Orta',
  },
  {
    topic: 'Doğal Afetler & Ekstrem Doğa',
    text: 'Aşağıdakilerden hangisi kökeni bakımından klimatolojik/meteorolojik ekstrem doğa olaylarından biri DEĞİLDİR?',
    correct: 'Tsunami',
    distractors: ['Şiddetli kuraklık', 'Tropikal siklon (Kasırga)', 'Aşırı sıcak dalgası', 'Buz fırtınası'],
    explanation: 'Tsunami, deniz tabanı depremi veya volkanik patlama kaynaklı jeolojik/jeomorfolojik kökenli bir olaydır.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Uluslararası Örgütler',
    text: '1960 yılında petrol üreten ülkeler tarafından fiyat istikrarını ve üretim koordinasyonunu sağlamak amacıyla kurulan örgüt hangisidir?',
    correct: 'OPEC',
    distractors: ['OECD', 'IMF', 'NATO', 'BM'],
    explanation: 'OPEC (Petrol İhraç Eden Ülkeler Örgütü), küresel petrol arz ve fiyat politikalarında belirleyici rol oynar.',
    difficulty: 'Orta',
  },
  {
    topic: 'Bölgesel Kalkınma Projeleri',
    text: 'Türkiye\'de Doğu Karadeniz Bölgesi\'nde yayla turizmini geliştirmek ve dağınık yerleşim sorunlarına altyapı çözümleri üretmek amacıyla başlatılan bölgesel kalkınma projesi hangisidir?',
    correct: 'DOKAP',
    distractors: ['GAP', 'KOP', 'ZBK', 'DAP'],
    explanation: 'DOKAP (Doğu Karadeniz Projesi) ulaşım, yeşil yol ve doğa turizmi yatırımlarına odaklanır.',
    difficulty: 'Orta',
  },
  {
    topic: 'Türkiye\'de Ulaşım',
    text: 'Türkiye\'de demir yolu ağının Karadeniz kıyılarında iç kesimlere göre daha sınırlı kalmasının temel doğal nedeni aşağıdakilerden hangisidir?',
    correct: 'Dağların kıyıya paralel ve yüksek uzanması',
    distractors: [
      'Bitki örtüsünün yoğun olması',
      'Kıyıda falez sayısının az olması',
      'Bölgede deprem riskinin bulunmaması',
      'Yıllık sıcaklık farkının az olması',
    ],
    explanation: 'Kuzey Anadolu Dağları\'nın kıyıya paralel yüksek duvar oluşturması demir yolu yapım maliyetini artırır.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Çevre Sorunları',
    text: 'Fosil yakıt tüketimine bağlı olarak sera gazlarının atmosferde birikmesi aşağıdakilerden hangisine doğrudan yol açmaktadır?',
    correct: 'Küresel ortalama sıcaklıkların yükselmesine ve deniz seviyesinin artmasına',
    distractors: [
      'Ozon tabakasının tamamen kalınlaşmasına',
      'Deprem sıklığının yükselmesine',
      'Dünya\'nın eksen eğikliğinin azalmasına',
      'Karstik aşındırmanın tamamen durmasına',
    ],
    explanation: 'CO2 ve metan gibi sera gazları kızılötesi ışınları tutarak küresel iklim değişikliğine neden olur.',
    difficulty: 'Kolay',
  },
];

// --- AYT FELSEFE GRUBU (Psikoloji, Sosyoloji, Mantık) ---
const FELSEFE_GRUBU_ITEMS: RawConceptItem[] = [
  {
    topic: 'Psikoloji - Öğrenme',
    text: 'Pavlov\'un köpek deneyinde başlangıçta nötr olan zil sesinin et ile eşleştirilmesi sonucunda köpeğin zil sesine salya tepkisi vermesi hangi öğrenme türüdür?',
    correct: 'Klasik (Tepkisel) Koşullanma',
    distractors: ['Edimsel Koşullanma', 'Gözlem Yoluyla Öğrenme', 'Bilişsel Kavrama', 'Örtük Öğrenme'],
    explanation: 'Klasik koşullanmada nötr uyarıcı (zil), koşulsuz uyarıcı (et) ile eşleşerek koşullu uyarıcıya dönüşür.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Psikoloji - Savunma Mekanizmaları',
    text: 'Sınavdan düşük not alan bir öğrencinin kendi eksiklerini görmek yerine "Öğretmen zaten beni hiç sevmiyordu" demesi hangi savunma mekanizmasına örnektir?',
    correct: 'Bahane bulma (Rasyonalizasyon)',
    distractors: ['Yüceltme', 'Özdeşim kurma', 'Bastırma', 'Gerileme'],
    explanation: 'Rasyonalizasyon (mantığa bürüme), benliği korumak için başarısızlığa makul görünen ama gerçek dışı nedenler üretmektir.',
    difficulty: 'Orta',
  },
  {
    topic: 'Psikoloji - Gelişim',
    text: 'Piaget\'nin bilişsel gelişim kuramına göre soyut kavramları anlayabilen ve hipotetik-dedüktif düşünme becerisi geliştiren çocuk hangi dönemdedir?',
    correct: 'Soyut İşlemler Dönemi',
    distractors: ['Duyusal-Motor Dönem', 'İşlem Öncesi Dönem', 'Somut İşlemler Dönemi', 'Özerklik Dönemi'],
    explanation: 'Yaklaşık 11-12 yaş sonrası başlayan Soyut İşlemler Dönemi\'nde varsayımsal ve mantıksal çıkarım yapılabilir.',
    difficulty: 'Orta',
  },
  {
    topic: 'Sosyoloji - Toplumsal Normlar',
    text: 'Toplumsal düzeni sağlayan ancak yazılı olmayıp yaptırımı kınama, ayıplama veya dışlama olan kurallar aşağıdakilerden hangisidir?',
    correct: 'Örf, adet ve görgü kuralları',
    distractors: ['Anayasa hükümleri', 'Ceza kanunları', 'Yönetmelikler', 'Tüzükler'],
    explanation: 'Yazısız normlar (örf, adet, gelenek, görenek) resmi olmayan toplumsal yaptırımlarla desteklenir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Sosyoloji - Statü ve Rol',
    text: 'Bir bireyin doğuştan sahip olmayıp kendi çabası, eğitimi veya mesleği sonucunda kazandığı statüye ne ad verilir?',
    correct: 'Kazanılmış statü',
    distractors: ['Verilmiş statü', 'Anahtar statü', 'Kalıtsal rol', 'Pasif konum'],
    explanation: 'Kazanılmış statü (doktorluk, mühendislik, öğretmenlik) bireyin emeğiyle elde edilir; yaş ve cinsiyet ise verilmiş statüdür.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Mantık - Önermeler',
    text: '"Bazı öğrenciler çalışkandır" önermesinin çelişiği (değili) aşağıdakilerden hangisidir?',
    correct: 'Hiçbir öğrenci çalışkan değildir',
    distractors: [
      'Bütün öğrenciler çalışkandır',
      'Bazı öğrenciler çalışkan değildir',
      'Çalışkan olan her şey öğrencidir',
      'Hiçbir çalışkan öğrenci değildir',
    ],
    explanation: 'Kılasik mantıkta tikel olumlu (I) önermenin çelişiği tümel olumsuz (E) önermedir.',
    difficulty: 'Orta',
  },
  {
    topic: 'Mantık - Akıl İlkeleri',
    text: 'Bir şeyin aynı zamanda hem kendisi hem de kendisinden başka bir şey olamayacağını ifade eden mantık ilkesi hangisidir?',
    correct: 'Çelişmezlik ilkesi',
    distractors: ['Özdeşlik ilkesi', 'Üçüncü halin imkansızlığı', 'Yeter-sebep ilkesi', 'Tümdengelim ilkesi'],
    explanation: 'Çelişmezlik ilkesi "~(p ∧ ~p)" şeklinde gösterilir; bir önerme aynı anda hem doğru hem yanlış olamaz.',
    difficulty: 'Orta',
  },
  {
    topic: 'Mantık - Sembolik Mantık',
    text: 'Sembolik mantıkta "p ⇒ q" koşullu önermesinin karşıt tersi aşağıdakilerden hangisidir?',
    correct: '~q ⇒ ~p',
    distractors: ['q ⇒ p', '~p ⇒ ~q', 'p ∧ ~q', '~p ∨ q'],
    explanation: 'Koşullu önermenin karşıt tersi (~q ⇒ ~p) her zaman asıl önermeye mantıkça denktir.',
    difficulty: 'Zor',
  },
  {
    topic: 'Psikoloji - Yöntem',
    text: 'Deneysel araştırmada araştırmacının doğrudan kontrol edip değiştirdiği ve sonucunu gözlemlediği değişkene ne ad verilir?',
    correct: 'Bağımsız değişken',
    distractors: ['Bağımlı değişken', 'Sabit değişken', 'Korelasyon', 'Örneklem'],
    explanation: 'Bağımsız değişken neden rolündedir; bu değişimden etkilenen sonuç ise bağımlı değişkendir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Sosyoloji - Toplumsal Kurum',
    text: 'Emile Durkheim\'ın sosyolojik çalışmalarında bireyin toplumla bütünleşme derecesini ve normların çözülmesini açıkladığı kavram hangisidir?',
    correct: 'Anomi (Kuralsızlık)',
    distractors: ['Yabancılaşma', 'Rasyonalizasyon', 'Kültürlenme', 'Statü transferi'],
    explanation: 'Anomi, toplumsal değer ve normların zayıflayarak bireyin kılavuzsuz kalması durumudur.',
    difficulty: 'Zor',
  },
];

// --- AYT BİYOLOJİ CONCEPT POOL ---
const AYT_BIYO_ITEMS: RawConceptItem[] = [
  {
    topic: 'Sinir Sistemi',
    text: 'İnsan kalbinin çalışmasını düzenleyen otonom sinir sisteminde, parasempatik bir sinir olan vagus siniri hangi nörotransmitteri salgılayarak kalp atışını yavaşlatır?',
    correct: 'Asetilkolin',
    distractors: ['Adrenalin', 'Nöradrenalin', 'Dopamin', 'Tiroksin'],
    explanation: 'Vagus sinirinden salgılanan asetilkolin SA düğümünü baskılayarak kalp atım hızını düşürür.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Endokrin Sistem',
    text: 'Kan kalsiyum düzeyi yükseldiğinde tiroit bezinden salgılanarak kandaki fazla kalsiyumun kemiklere geçmesini sağlayan hormon hangisidir?',
    correct: 'Kalsitonin',
    distractors: ['Parathormon', 'Aldosteron', 'Kortizol', 'İnsülin'],
    explanation: 'Kalsitonin kan kalsiyumunu düşürürken, paratiroit bezinden salgılanan parathormon yükseltir (antagonist etki).',
    difficulty: 'Kolay',
  },
  {
    topic: 'Dolaşım Sistemi',
    text: 'Aşağıdaki damarlardan hangisi insan vücudunda hem temiz (oksijence zengin) kan taşıyan hem de kalpten çıkan en büyük atardamardır?',
    correct: 'Aort atardamarı',
    distractors: ['Akciğer atardamarı', 'Akciğer toplardamarı', 'Alt ana toplardamar', 'Kapı toplardamarı'],
    explanation: 'Sol karıncıktan çıkan aort, oksijence zengin kanı tüm vücut organlarına dağıtır.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Solunum Sistemi',
    text: 'Yüksek metabolizma gösteren doku kılcallarında CO2 artışı ve pH düşüşü sonucunda hemoglobinin oksijene ilgisinin azalarak O2 bırakmasına ne ad verilir?',
    correct: 'Bohr etkisi',
    distractors: ['Osmotik basınç dengesi', 'Haldane tutulması', 'Starling hipotezi', 'Fick yasası'],
    explanation: 'Artan H+ iyonları (düşük pH) oksihemoglobin bağını gevşeterek oksijenin dokulara teslimini kolaylaştırır (Bohr etkisi).',
    difficulty: 'Orta',
  },
  {
    topic: 'Boşaltım Sistemi',
    text: 'Sağlıklı bir insanın nefronlarında geri emilim sırasında aşağıdakilerden hangisi tamamıyla aktif taşımayla geri emilir?',
    correct: 'Glikoz ve amino asitler (%100\'ü proksimal tüpte)',
    distractors: ['Ürenin tamamı', 'Suyun tamamı', 'Kreatininin tamamı', 'Bilirubin pigmenti'],
    explanation: 'Sağlıklı bireylerde glikoz ve amino asitlerin tamamı proksimal tüpte geri emilir; idrarda bulunmaz.',
    difficulty: 'Orta',
  },
  {
    topic: 'Protein Sentezi',
    text: 'Protein sentezinde mRNA üzerindeki üçlü nükleotit dizisine kodon denir. Buna göre aşağıdakilerden hangisi amino asit şifrelemeyip sentezi sonlandıran durdurma kodonlarından biridir?',
    correct: 'UAG',
    distractors: ['AUG', 'GGU', 'AAA', 'CCC'],
    explanation: 'UAA, UAG ve UGA durdurma kodonlarıdır; AUG ise başlangıç (metiyonin) kodonudur.',
    difficulty: 'Orta',
  },
  {
    topic: 'Fotosentez',
    text: 'Fotosentezin ışıktan bağımsız (Calvin döngüsü) reaksiyonları kloroplastın hangi kısmında gerçekleşir?',
    correct: 'Stroma',
    distractors: ['Tilakoit boşluk', 'Granum zarı', 'Mitokondri matriksi', 'Sitoplazma zarı'],
    explanation: 'Işığa bağımlı evre tilakoit zarlarda, Calvin döngüsü ise kloroplast sıvısı olan stromada gerçekleşir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Hücresel Solunum',
    text: 'Oksijenli solunumda en fazla ATP üretimi aşağıdaki evrelerin hangisinde gerçekleşir?',
    correct: 'Elektron Taşıma Sistemi (ETS) - Oksidatif fosforilasyon',
    distractors: ['Glikoliz', 'Pirüvat oksidasyonu', 'Krebs döngüsü', 'Laktik asit fermantasyonu'],
    explanation: 'NADH ve FADH2 moleküllerinin taşıdığı elektronlarla ETS\'de yaklaşık 26-28 ATP sentezlenir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Bitki Biyolojisi',
    text: 'Bitkilerde su ve mineral taşınmasını sağlayan ksilem (odun boruları) ile ilgili hangisi doğrudur?',
    correct: 'Ölü hücrelerden oluşur ve taşıma kökten yaprağa tek yönlüdür',
    distractors: [
      'Canlı kalburlu borulardan oluşur ve taşıma çift yönlüdür',
      'Taşıma sadece aktif taşımayla ATP harcanarak yapılır',
      'Kök ucundan aşağıya organik besin indirir',
      'Stomaları doğrudan açıp kapatır',
    ],
    explanation: 'Ksilem ölü borulardır; kohezyon-gerilim, kök basıncı ve kılcallık ile su/mineral taşır.',
    difficulty: 'Orta',
  },
  {
    topic: 'Bitki Hormonları',
    text: 'Meyvelerin olgunlaşmasını teşvik eden, yaprak dökümünü hızlandıran ve gaz halinde salgılanan bitkisel hormon hangisidir?',
    correct: 'Etilen',
    distractors: ['Oksin', 'Giberellin', 'Sitokinin', 'Absisik asit'],
    explanation: 'Etilen gaz formunda yayılarak meyve olgunlaşmasını (ör. muzun sararması) sağlar.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Komünite Ekolojisi',
    text: 'Bir komünitede sayıca en baskın olmasa bile ortadan kaldırıldığında ekosistemin dengesini tamamen bozan türe ne ad verilir?',
    correct: 'Kilit taşı tür',
    distractors: ['İstilacı tür', 'Endemik tür', 'Gösterge (indikatör) tür', 'Baskın tür'],
    explanation: 'Kilit taşı türler (ör. deniz samurları) ekosistemin biyolojik çeşitliliğini koruyan kritik türlerdir.',
    difficulty: 'Orta',
  },
  {
    topic: 'Biyoteknoloji',
    text: 'Replikasyon sırasında DNA\'nın iki zincirini hidrojen bağlarını kırarak birbirinden ayıran enzim hangisidir?',
    correct: 'DNA Helikaz',
    distractors: ['DNA Ligaz', 'DNA Polimeraz', 'RNA Polimeraz', 'Restriksiyon enzimi'],
    explanation: 'Helikaz fermuarı açar gibi hidrojen bağlarını koparır; ligaz parçaları birleştirir, polimeraz yeni zinciri kurar.',
    difficulty: 'Kolay',
  },
];

// --- AYT KİMYA CONCEPT POOL ---
const AYT_KIMYA_ITEMS: RawConceptItem[] = [
  {
    topic: 'Modern Atom Teorisi',
    text: 'Temel hal elektron dağılımı 1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ 3d⁵ olan nötr Cr (atom no: 24) atomu ile ilgili hangisi doğrudur?',
    correct: 'Küresel simetri özelliği gösterir ve 6 yarı dolu orbitali vardır',
    distractors: [
      '4s orbitalinde 2 elektron bulunur',
      'Toplam 4 yarı dolu orbitali vardır',
      'p alt kabuğunda toplam 10 elektron vardır',
      'Baş kuantum sayısı en fazla 3\'tür',
    ],
    explanation: 'Cr(24) istisnai olarak küresel simetriye ulaşmak için 4s¹ 3d⁵ dağılımına geçer; 1+5 = 6 yarı dolu orbital içerir.',
    difficulty: 'Orta',
  },
  {
    topic: 'Kimyasal Bağlar / VSEPR',
    text: 'Merkez atomu sp³ hibritleşmesi yapmış ancak üzerinde 1 ortaklanmamış elektron çifti bulunduran NH₃ molekülünün VSEPR gösterimi ve geometrisi nedir?',
    correct: 'AX₃E — Üçgen piramit',
    distractors: [
      'AX₄ — Düzgün dörtyüzlü',
      'AX₂E₂ — Kırık doğru',
      'AX₃ — Düzlem üçgen',
      'AX₂ — Doğrusal',
    ],
    explanation: 'NH₃\'te 3 bağlayıcı çift (X₃) ve 1 ortaklanmamış çift (E) olduğu için geometri üçgen piramittir.',
    difficulty: 'Orta',
  },
  {
    topic: 'Elektrokimya',
    text: 'Galvanik bir hücrede (pil) anot ve katot yarı hücreleri için aşağıdakilerden hangisi HER ZAMAN doğrudur?',
    correct: 'Anotta yükseltgenme, katotta indirgenme gerçekleşir',
    distractors: [
      'Tuz köprüsündeki katyonlar anoda göçer',
      'Dış devrede elektron akışı katottan anoda doğrudur',
      'Anodun kütlesi zamanla daima artar',
      'Pil potansiyeli sıcaklık arttıkça daima yükselir',
    ],
    explanation: '"Kimya" kuralı: Katotta İndirgenme, Anotta Yükseltgenme olur. Elektronlar dış devrede anottan katoda akar.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Organik Kimya',
    text: 'Aynı karbon sayısına sahip alkoller ile eterler arasında aşağıdaki izomerlik türlerinden hangisi görülür?',
    correct: 'Fonksiyonel grup izomerliği',
    distractors: ['Zincir-halka izomerliği', 'Cis-trans geometrik izomerliği', 'Konum izomerliği', 'Optik enantiyomeri'],
    explanation: 'Örneğin etanol (CH₃CH₂OH) ve dimetil eter (CH₃OCH₃) aynı kapalı formüle (C₂H₆O) sahiptir ve fonksiyonel grup izomeridir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Organik Kimya',
    text: 'Alkenlerin asimetrik bir reaktifle (ör. HBr) verdiği katılma tepkimesinde hidrojenin hidrojeni çok olan karbona bağlanmasını açıklayan kural hangisidir?',
    correct: 'Markovnikov Kuralı',
    distractors: ['Le Chatelier İlkesi', 'Hund Kuralı', 'Aufbau İlkesi', 'Hess Yasası'],
    explanation: 'Markovnikov kuralına göre HX katılmasında H+ iyonu pi bağındaki daha fazla hidrojen taşıyan karbona bağlanır.',
    difficulty: 'Orta',
  },
  {
    topic: 'Denge',
    text: 'Dengedeki bir tepkimede katalizör kullanılması aşağıdaki niceliklerden hangisini DEĞİŞTİRMEZ?',
    correct: 'Denge sabiti (Kc) ve tepkime entalpisi (ΔH)',
    distractors: [
      'İleri tepkime hız sabiti (ki)',
      'Geri tepkime hız sabiti (kg)',
      'Aktifleşme enerjisi (Ea)',
      'Sistemin dengeye ulaşma süresi',
    ],
    explanation: 'Katalizör ileri ve geri hız sabitlerini aynı oranda artırıp aktifleşme enerjisini düşürür; Kc ve ΔH değerlerini değiştirmez.',
    difficulty: 'Orta',
  },
  {
    topic: 'Asit-Baz Dengesi',
    text: '25 °C\'ta pH değeri 11 olan kuvvetli bir baz çözeltisindeki [OH⁻] derişimi kaç mol/L\'dir?',
    correct: '1 × 10⁻³ mol/L',
    distractors: ['1 × 10⁻¹¹ mol/L', '1 × 10⁻⁷ mol/L', '1 × 10⁻⁴ mol/L', '1 × 10⁻¹⁴ mol/L'],
    explanation: '25 °C\'ta pH + pOH = 14 olduğundan pOH = 3 olur; dolayısıyla [OH⁻] = 10⁻³ mol/L\'dir.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Tepkime Isısı',
    text: 'Standart koşullarda elementlerin en kararlı hallerinin molar oluşum entalpisi kaç kJ/mol kabul edilir?',
    correct: '0 kJ/mol',
    distractors: ['-100 kJ/mol', '+1 kJ/mol', '-273 kJ/mol', '+25 kJ/mol'],
    explanation: 'O₂(g), H₂(g), Fe(k) gibi kararlı standart hal elementlerinin oluşum entalpisi sıfırdır.',
    difficulty: 'Kolay',
  },
];

// --- AYT FİZİK CONCEPT POOL ---
const AYT_FIZIK_ITEMS: RawConceptItem[] = [
  {
    topic: 'Modern Fizik - Fotoelektrik',
    text: 'Fotoelektrik olayda metal yüzeyinden sökülen fotoelektronların maksimum kinetik enerjisini artırmak için aşağıdakilerden hangisi tek başına yapılmalıdır?',
    correct: 'Gelen ışığın frekansını artırmak (dalgaboyunu küçültmek)',
    distractors: [
      'Gelen ışığın şiddetini (foton sayısını) artırmak',
      'Metal yüzeyinin alanını büyütmek',
      'Aynı frekanslı ışığı daha uzun süre düşürmek',
      'Katot-anot arası uzaklığı azaltmak',
    ],
    explanation: 'Einstein fotoelektrik denklemi E_k = h·f − E₀ olduğundan kinetik enerji yalnızca fotonun frekansına ve metalin bağlanma enerjisine bağlıdır.',
    difficulty: 'Orta',
  },
  {
    topic: 'Elektromanyetizma',
    text: 'Düzgün bir B manyetik alanı içine dik olarak v hızıyla fırlatılan q yüklü ve m kütleli parçacık çembersel yörünge çizer. Yörünge yarıçapı (r) aşağıdakilerden hangisine bağlıdır?',
    correct: 'r = (m·v) / (q·B)',
    distractors: ['r = (q·B) / (m·v)', 'r = m·q·v·B', 'r = (v·B) / (m·q)', 'r = (m·v²) / q'],
    explanation: 'Manyetik kuvvet merkezcil kuvvete eşitlenir: q·v·B = m·v²/r ⇒ r = (m·v)/(q·B).',
    difficulty: 'Kolay',
  },
  {
    topic: 'Kepler Yasaları',
    text: 'Güneş etrafında eliptik yörüngede dolanan bir gezegen Güneş\'e yaklaştıkça (günberi noktasında) aşağıdakilerden hangisi artar?',
    correct: 'Çizgisel hızı ve kinetik enerjisi',
    distractors: [
      'Açısal momentumu',
      'Kütle çekim potansiyel enerjisi',
      'Toplam mekanik enerjisi',
      'Yörünge periyodu',
    ],
    explanation: 'Dış tork sıfır olduğundan açısal momentum (m·v·r) korunur; r azaldıkça çizgisel hız v ve kinetik enerji artar.',
    difficulty: 'Orta',
  },
  {
    topic: 'Dalga Mekaniği',
    text: 'Young çift yarıkta girişim deneyinde kullanılan ışığın dalga boyu büyütülürse perde üzerindeki saçak aralığı (Δx) nasıl değişir?',
    correct: 'Artar',
    distractors: ['Azalır', 'Değişmez', 'Önce azalır sonra sıfır olur', 'Karesiyle ters orantılı değişir'],
    explanation: 'Δx = (L·λ) / (d·n) olduğundan dalga boyu (λ) büyüdükçe saçak aralığı da artar.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Alternatif Akım',
    text: 'İdeal bir transformatörde primer sarım sayısı N₁, sekonder sarım sayısı N₂\'dir. Transformatörün yükseltici olması için aşağıdakilerden hangisi sağlanmalıdır?',
    correct: 'N₂ > N₁ (V₂ > V₁)',
    distractors: ['N₁ > N₂', 'I₂ > I₁', 'Doğru akım kaynağına bağlanması', 'Frekansın sıfırlanması'],
    explanation: 'V₁ / V₂ = N₁ / N₂ oranına göre çıkış voltajının artması için çıkış sarım sayısı (N₂) daha büyük olmalıdır.',
    difficulty: 'Kolay',
  },
  {
    topic: 'Basit Harmonik Hareket',
    text: 'Ucuna m kütleli cisim asılı yaylı sarkaçta periyot (T) ifadesi aşağıdakilerden hangisine eşittir?',
    correct: 'T = 2π·√(m / k)',
    distractors: ['T = 2π·√(k / m)', 'T = 2π·√(L / g)', 'T = π·(m / k)', 'T = 2π·m·k'],
    explanation: 'Yaylı sarkacın periyodu kütleyle doğru, yay sabitiyle ters köklü orantılıdır: T = 2π√(m/k) ("Tamek").',
    difficulty: 'Kolay',
  },
  {
    topic: 'Atom Fiziği',
    text: 'Bohr atom modeline göre uyarılan bir hidrojen atomundaki elektron n = 4 enerji düzeyinden temel hale (n = 1) dönerse hangi seri ışımalardan birini yapabilir?',
    correct: 'Lyman serisi (Morötesi)',
    distractors: ['Balmer serisi (Görünür)', 'Paschen serisi (Kızılötesi)', 'Brackett serisi', 'Pfund serisi'],
    explanation: 'n = 1 düzeyine yapılan tüm geçişler morötesi (UV) bölgedeki Lyman serisini oluşturur.',
    difficulty: 'Orta',
  },
];

// Parametric generators for mathematically VERIFIED distinct AYT questions
function makeAytMathQuestion(idx: number, qNum: number): Question {
  const mode = idx % 8;
  const seed = qNum * 13 + idx * 7;
  const diff: Difficulty = idx % 3 === 0 ? 'Zor' : idx % 2 === 0 ? 'Orta' : 'Kolay';

  if (mode === 0) {
    // Limit sin(ax)/sin(bx) with guaranteed a !== b
    const a = (idx % 9) + 2;
    let b = ((idx + 3) % 7) + 2;
    if (a === b) b = b + 1;
    const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
    const g = gcd(a, b);
    const ans = `${a / g}/${b / g}`;
    const { options, correctAnswer } = buildShuffledOptions(
      ans,
      [`${b / g}/${a / g}`, `${a + b}/${b}`, `${a * b}`, `${a + 1}/${b}`],
      seed
    );
    return {
      id: `ayt300-mat-${qNum}`,
      examType: 'AYT',
      subject: 'AYT Matematik',
      topic: 'Limit ve Süreklilik',
      questionNumber: qNum,
      text: `lim(x → 0) [sin(${a}x) / sin(${b}x)] limitinin değeri kaçtır?`,
      options,
      correctAnswer,
      explanation: `Trigonometrik limit kuralına göre lim(x→0) sin(${a}x)/sin(${b}x) = ${a}/${b} = ${ans} bulunur.`,
      difficulty: diff,
    };
  }
  if (mode === 1) {
    // Derivative at a point f(x) = x^3 - px^2 + qx
    const p = (idx % 5) + 2;
    const x0 = (idx % 4) + 1;
    const q = (idx % 6) + 1;
    const val = 3 * x0 * x0 - 2 * p * x0 + q;
    const { options, correctAnswer } = buildShuffledOptions(
      `${val}`,
      [`${val + 2}`, `${val - 3}`, `${val * 2}`, `${-val}`],
      seed
    );
    return {
      id: `ayt300-mat-${qNum}`,
      examType: 'AYT',
      subject: 'AYT Matematik',
      topic: 'Türev',
      questionNumber: qNum,
      text: `f(x) = x³ − ${p}x² + ${q}x fonksiyonu için f'(${x0}) değeri kaçtır?`,
      options,
      correctAnswer,
      explanation: `f'(x) = 3x² − ${2 * p}x + ${q}. x = ${x0} yazılırsa f'(${x0}) = 3·${x0 * x0} − ${2 * p * x0} + ${q} = ${val} elde edilir.`,
      difficulty: diff,
    };
  }
  if (mode === 2) {
    // Definite integral ∫_0^a (2x + k) dx = a^2 + k*a
    const a = (idx % 5) + 2;
    const k = (idx % 6) + 1;
    const val = a * a + k * a;
    const { options, correctAnswer } = buildShuffledOptions(
      `${val}`,
      [`${val + a}`, `${val - k}`, `${2 * a + k}`, `${a * a}`],
      seed
    );
    return {
      id: `ayt300-mat-${qNum}`,
      examType: 'AYT',
      subject: 'AYT Matematik',
      topic: 'İntegral',
      questionNumber: qNum,
      text: `∫₀^${a} (2x + ${k}) dx belirli integralinin sonucu kaçtır?`,
      options,
      correctAnswer,
      explanation: `İlkel fonksiyon x² + ${k}x olur. [x² + ${k}x]₀^${a} = ${a}² + ${k}·${a} = ${val} bulunur.`,
      difficulty: diff,
    };
  }
  if (mode === 3) {
    // Logarithm log_b(b^n) + log_2(2^m)
    const n = (idx % 5) + 2;
    const m = (idx % 4) + 3;
    const b = (idx % 3) + 3;
    const val = n + m;
    const { options, correctAnswer } = buildShuffledOptions(
      `${val}`,
      [`${n * m}`, `${Math.abs(n - m)}`, `${val + 2}`, `${val - 1}`],
      seed
    );
    return {
      id: `ayt300-mat-${qNum}`,
      examType: 'AYT',
      subject: 'AYT Matematik',
      topic: 'Logaritma',
      questionNumber: qNum,
      text: `log_${b}(${Math.pow(b, n)}) + log₂(${Math.pow(2, m)}) toplamının değeri kaçtır?`,
      options,
      correctAnswer,
      explanation: `log_${b}(${b}^${n}) = ${n} ve log₂(2^${m}) = ${m} olduğundan toplam ${n} + ${m} = ${val} olur.`,
      difficulty: 'Kolay',
    };
  }
  if (mode === 4) {
    // Arithmetic sequence a_n
    const a1 = (idx % 7) + 2;
    const d = (idx % 4) + 2;
    const n = (idx % 6) + 7;
    const an = a1 + (n - 1) * d;
    const { options, correctAnswer } = buildShuffledOptions(
      `${an}`,
      [`${an + d}`, `${an - d}`, `${a1 + n * d}`, `${an + 2}`],
      seed
    );
    return {
      id: `ayt300-mat-${qNum}`,
      examType: 'AYT',
      subject: 'AYT Matematik',
      topic: 'Diziler',
      questionNumber: qNum,
      text: `İlk terimi a₁ = ${a1} ve ortak farkı d = ${d} olan bir (aₙ) aritmetik dizisinin ${n}. terimi (a_${n}) kaçtır?`,
      options,
      correctAnswer,
      explanation: `Aritmetik dizide aₙ = a₁ + (n−1)·d olduğundan a_${n} = ${a1} + ${n - 1}·${d} = ${an} bulunur.`,
      difficulty: 'Kolay',
    };
  }
  if (mode === 5) {
    // Parabola vertex sum/max
    const r1 = (idx % 5) + 1;
    const r2 = r1 + ((idx % 3) + 1) * 2;
    const h = (r1 + r2) / 2;
    const { options, correctAnswer } = buildShuffledOptions(
      `${h}`,
      [`${r1 + r2}`, `${h + 2}`, `${h + 1}`, `${-h}`],
      seed
    );
    return {
      id: `ayt300-mat-${qNum}`,
      examType: 'AYT',
      subject: 'AYT Matematik',
      topic: 'Parabol',
      questionNumber: qNum,
      text: `x eksenini x = ${r1} ve x = ${r2} noktalarında kesen f(x) = a·(x − ${r1})(x − ${r2}) parabolünün simetri ekseni aşağıdakilerden hangisidir?`,
      options,
      correctAnswer,
      explanation: `Parabolün simetri ekseni köklerin aritmetik ortalamasıdır: x = (${r1} + ${r2}) / 2 = ${h}.`,
      difficulty: 'Orta',
    };
  }
  if (mode === 6) {
    // Polynomial remainder theorem P(x) divided by (x - c)
    const c = (idx % 4) + 1;
    const a = (idx % 3) + 2;
    const b = (idx % 5) + 1;
    const rem = a * c * c - b * c + 5;
    const { options, correctAnswer } = buildShuffledOptions(
      `${rem}`,
      [`${rem + 4}`, `${rem - 2}`, `${a * c + b}`, `${rem + c}`],
      seed
    );
    return {
      id: `ayt300-mat-${qNum}`,
      examType: 'AYT',
      subject: 'AYT Matematik',
      topic: 'Polinomlar',
      questionNumber: qNum,
      text: `P(x) = ${a}x² − ${b}x + 5 polinomunun (x − ${c}) ile bölümünden kalan kaçtır?`,
      options,
      correctAnswer,
      explanation: `Kalan teoremine göre x = ${c} yerine yazılır: P(${c}) = ${a}·${c * c} − ${b}·${c} + 5 = ${rem}.`,
      difficulty: 'Orta',
    };
  }
  // mode === 7: Trigonometry sin(2x) using Pythagorean triple
  const triples: Array<[number, number, number]> = [
    [3, 4, 5],
    [5, 12, 13],
    [8, 15, 17],
    [7, 24, 25],
    [20, 21, 29],
  ];
  const tripleIndex = Math.floor(idx / 8) % triples.length;
  const [a, b, c] = triples[tripleIndex];
  const ans = `${2 * a * b}/${c * c}`;
  const { options, correctAnswer } = buildShuffledOptions(
    ans,
    [`${a * b}/${c * c}`, `${(b * b - a * a)}/${c * c}`, `${a + b}/${c}`, `1`],
    seed
  );
  return {
    id: `ayt300-mat-${qNum}`,
    examType: 'AYT',
    subject: 'AYT Matematik',
    topic: 'Trigonometri',
    questionNumber: qNum,
    text: `0 < x < π/2 olmak üzere sin(x) = ${a}/${c} ise sin(2x) değeri kaçtır?`,
    options,
    correctAnswer,
    explanation: `cos(x) = ${b}/${c} bulunur. Yarım açı formülünden sin(2x) = 2·sin(x)·cos(x) = 2·(${a}/${c})·(${b}/${c}) = ${ans}.`,
    difficulty: 'Zor',
  };
}

function makeAytPhysicsNumeric(idx: number, qNum: number): Question {
  const seed = qNum * 17 + idx;
  const sub = idx % 3;
  if (sub === 0) {
    const B = (idx % 4) + 2;
    const v = (idx % 5) + 3;
    const L = (idx % 3) + 2;
    const eps = B * v * L;
    const { options, correctAnswer } = buildShuffledOptions(
      `${eps} V`,
      [`${eps * 2} V`, `${eps + B} V`, `${B * v} V`, `${v * L} V`],
      seed
    );
    return {
      id: `ayt300-fiz-${qNum}`,
      examType: 'AYT',
      subject: 'AYT Fizik',
      topic: 'Elektromanyetik İndüksiyon',
      questionNumber: qNum,
      text: `Büyüklüğü B = ${B} T olan düzgün manyetik alana dik olarak yerleştirilmiş L = ${L} m uzunluğundaki iletken çubuk v = ${v} m/s hızla hareket ettiriliyor. Çubuğun uçlarında oluşan indüksiyon emk'sı kaç Volt olur?`,
      options,
      correctAnswer,
      explanation: `ε = B·v·L = ${B} · ${v} · ${L} = ${eps} V olarak hesaplanır.`,
      difficulty: 'Orta',
    };
  }
  if (sub === 1) {
    const m = (idx % 4) + 2;
    const v = ((idx % 4) + 2) * 2;
    const r = 2;
    const F = (m * v * v) / r;
    const { options, correctAnswer } = buildShuffledOptions(
      `${F} N`,
      [`${F / 2} N`, `${F * 2} N`, `${m * v} N`, `${F + 4} N`],
      seed
    );
    return {
      id: `ayt300-fiz-${qNum}`,
      examType: 'AYT',
      subject: 'AYT Fizik',
      topic: 'Çembersel Hareket',
      questionNumber: qNum,
      text: `Sürtünmesiz yatay düzlemde kütlesi ${m} kg olan bir cisim r = ${r} m yarıçaplı yörüngede v = ${v} m/s çizgisel hızla düzgün çembersel hareket yapıyor. Cisme etki eden merkezcil kuvvet kaç N\'dır?`,
      options,
      correctAnswer,
      explanation: `F_m = m·v²/r = (${m} · ${v}²) / ${r} = ${F} N bulunur.`,
      difficulty: 'Kolay',
    };
  }
  const v0 = ((idx % 4) + 2) * 10;
  const g = 10;
  const hMax = (v0 * v0) / (2 * g);
  const { options, correctAnswer } = buildShuffledOptions(
    `${hMax} m`,
    [`${hMax * 2} m`, `${Math.max(5, hMax / 2)} m`, `${hMax + 25} m`, `${hMax + 15} m`],
    seed
  );
  return {
    id: `ayt300-fiz-${qNum}`,
    examType: 'AYT',
    subject: 'AYT Fizik',
    topic: 'Atışlar',
    questionNumber: qNum,
    text: `Hava sürtünmesinin önemsiz olduğu ortamda yerden düşey yukarı ${v0} m/s hızla atılan bir cisim en fazla kaç metre yüksekliğe çıkar? (g = 10 m/s²)`,
    options,
    correctAnswer,
    explanation: `h_max = v₀² / (2g) = (${v0}²) / 20 = ${hMax} m bulunur.`,
    difficulty: 'Orta',
  };
}

function makeAytChemistryNumeric(idx: number, qNum: number): Question {
  const seed = qNum * 19 + idx;
  if (idx % 2 === 0) {
    const pOH = (idx % 5) + 1;
    const pH = 14 - pOH;
    const { options, correctAnswer } = buildShuffledOptions(
      `pH = ${pH}`,
      [`pH = ${pOH}`, `pH = ${pH - 2}`, `pH = ${7}`, `pH = ${pH - 1}`],
      seed
    );
    return {
      id: `ayt300-kim-${qNum}`,
      examType: 'AYT',
      subject: 'AYT Kimya',
      topic: 'Asitler ve Bazlar',
      questionNumber: qNum,
      text: `25 °C\'ta [OH⁻] derişimi 10⁻${pOH} mol/L olan sulu çözeltinin pH değeri kaçtır?`,
      options,
      correctAnswer,
      explanation: `[OH⁻] = 10⁻${pOH} ise pOH = ${pOH}\'dir. 25 °C\'ta pH + pOH = 14 olduğundan pH = 14 − ${pOH} = ${pH} bulunur.`,
      difficulty: 'Kolay',
    };
  }
  const prod = (idx % 4) + 2;
  const react = (idx % 3) + 1;
  const Kc = Number(((prod * prod) / react).toFixed(2));
  const { options, correctAnswer } = buildShuffledOptions(
    `${Kc}`,
    [`${prod / react}`, `${Kc * 2}`, `${react / (prod * prod)}`, `${prod + react}`],
    seed
  );
  return {
    id: `ayt300-kim-${qNum}`,
    examType: 'AYT',
    subject: 'AYT Kimya',
    topic: 'Kimyasal Denge',
    questionNumber: qNum,
    text: `1 litrelik kapta dengede bulunan A(g) ⇌ 2B(g) tepkimesinde [A] = ${react} M ve [B] = ${prod} M olarak ölçülüyor. Bu sıcaklıkta derişimler türünden denge sabiti (Kc) kaçtır?`,
    options,
    correctAnswer,
    explanation: `Kc = [B]² / [A] = (${prod}²) / ${react} = ${Kc} bulunur.`,
    difficulty: 'Orta',
  };
}

function buildFromConcept(
  item: RawConceptItem,
  examType: 'TYT' | 'AYT',
  subject: string,
  id: string,
  qNum: number
): Question {
  const { options, correctAnswer } = buildShuffledOptions(
    item.correct,
    item.distractors,
    qNum * 31 + subject.length * 17
  );
  return {
    id,
    examType,
    subject,
    topic: item.topic,
    questionNumber: qNum,
    text: item.text,
    options,
    correctAnswer,
    explanation: item.explanation,
    difficulty: item.difficulty,
  };
}

/** Parametrik üretecin birebir yinelediği soruları elle yazılmış sorularla değiştirir. */
function replaceRepeats(questions: Question[]): Question[] {
  const spares: Record<string, RawConceptItem[]> = {
    'AYT Matematik': [...AYT_EXTRA_MATEMATIK],
    'AYT Fizik': [...AYT_EXTRA_FIZIK],
    'AYT Kimya': [...AYT_EXTRA_KIMYA],
  };
  const seen = new Set<string>();
  return questions.map((q) => {
    // "A) " gibi harf önekleri karıştırmaya göre değiştiği için karşılaştırmaya katılmaz.
    const key = `${q.text}|${q.options.map((o) => o.slice(3)).sort().join('|')}`;
    const spare = seen.has(key) ? spares[q.subject]?.shift() : undefined;
    seen.add(key);
    return spare ? buildFromConcept(spare, q.examType, q.subject, q.id, q.questionNumber) : q;
  });
}

// 300 distinct AYT questions: Edebiyat (60) + Tarih (45) + Coğrafya (30) + Felsefe Grubu (25) + Matematik (65) + Fizik (25) + Kimya (25) + Biyoloji (25) = 300
export function generateAyt300Bank(): Question[] {
  const questions: Question[] = [];
  let qNum = 1;

  // 1) AYT Türk Dili ve Edebiyatı (60)
  for (let i = 0; i < 60; i++) {
    if (i < EDEBIYAT_AUTHORS.length) {
      const [author, work, period, clue, diff] = EDEBIYAT_AUTHORS[i];
      const otherAuthors = EDEBIYAT_AUTHORS.filter((_, idx) => idx !== i)
        .slice((i * 3) % 25, ((i * 3) % 25) + 4)
        .map((a) => `${a[0]} — ${a[1]}`);
      const isAskWork = i % 2 === 0;
      const text = isAskWork
        ? `${period} dönemine ait olup "${clue}" özelliğiyle öne çıkan "${work}" adlı eserin yazarı aşağıdakilerden hangisidir?`
        : `${author} tarafından kaleme alınan, "${clue}" niteliğindeki eser aşağıdakilerden hangisidir?`;
      const correct = isAskWork ? author : work;
      const distractors = isAskWork
        ? EDEBIYAT_AUTHORS.filter((_, idx) => idx !== i)
            .slice((i * 5) % 30, ((i * 5) % 30) + 4)
            .map((a) => a[0])
        : EDEBIYAT_AUTHORS.filter((_, idx) => idx !== i)
            .slice((i * 5) % 30, ((i * 5) % 30) + 4)
            .map((a) => a[1]);
      const { options, correctAnswer } = buildShuffledOptions(
        correct,
        distractors.length === 4 ? distractors : otherAuthors,
        qNum * 11
      );
      questions.push({
        id: `ayt300-edb-${qNum}`,
        examType: 'AYT',
        subject: 'AYT Edebiyat',
        topic: period,
        questionNumber: qNum++,
        text,
        options,
        correctAnswer,
        explanation: `"${work}", ${period} sanatçısı ${author}\'a aittir. ${clue}`,
        difficulty: diff,
      });
    } else {
      const item = EDEBIYAT_CONCEPTS[(i - EDEBIYAT_AUTHORS.length) % EDEBIYAT_CONCEPTS.length];
      questions.push(
        buildFromConcept(item, 'AYT', 'AYT Edebiyat', `ayt300-edb-${qNum}`, qNum++)
      );
    }
  }

  // 2) AYT Tarih (45)
  for (let i = 0; i < 45; i++) {
    if (i < TARIH_ITEMS.length) {
      questions.push(
        buildFromConcept(TARIH_ITEMS[i], 'AYT', 'AYT Tarih', `ayt300-tar-${qNum}`, qNum++)
      );
    } else {
      // Cross-check period / chronology analytical items
      const pairs: Array<[string, string, string, string]> = [
        ['1453 İstanbul\'un Fethi', 'Orta Çağ kapanıp Yeni Çağ başladı', 'Fatih Sultan Mehmet', 'Zor'],
        ['1517 Ridaniye Savaşı', 'Halifelik Osmanlı\'ya geçti', 'Yavuz Sultan Selim', 'Kolay'],
        ['1538 Preveze Deniz Savaşı', 'Akdeniz Türk gölü haline geldi', 'Barbaros Hayrettin Paşa', 'Kolay'],
        ['1606 Zitvatorok Antlaşması', 'Avusturya Arşidükü protokolde Osmanlı padişahına denk sayıldı', 'I. Ahmed', 'Orta'],
        ['1639 Kasr-ı Şirin Antlaşması', 'Bugünkü Türkiye-İran sınırının temeli atıldı', 'IV. Murad', 'Kolay'],
        ['1839 Tanzimat Fermanı', 'Hukuk üstünlüğü ilkesi Osmanlı\'da ilk kez benimsendi', 'Abdülmecid', 'Kolay'],
        ['1856 Islahat Fermanı', 'Gayrimüslimlere yönelik hak genişletmeleri Paris Konferansı öncesi ilan edildi', 'Abdülmecid', 'Orta'],
        ['1912 Uşi Antlaşması', 'Trablusgarp ve Bingazi İtalya\'ya bırakıldı', 'Osmanlı-İtalya', 'Orta'],
        ['1919 Amasya Genelgesi', 'Milli Mücadele\'nin gerekçesi, amacı ve yöntemi ilk kez belirlendi', 'Mustafa Kemal Paşa', 'Kolay'],
        ['1921 Moskova Antlaşması', 'Sovyet Rusya Misak-ı Milli\'yi tanıyan ilk büyük Avrupa devleti oldu', 'TBMM-SSCB', 'Orta'],
        ['1921 Sakarya Meydan Muharebesi', 'Türk ordusu 1683 II. Viyana\'dan beri süren geri çekilmeyi durdurdu', 'Batı Cephesi', 'Kolay'],
        ['1922 Mudanya Ateşkes Antlaşması', 'Doğu Trakya ve İstanbul savaş yapılmadan kurtarıldı', 'İsmet Paşa', 'Kolay'],
        ['1923 Lozan Barış Antlaşması', 'Kapitülasyonlar kesin olarak kaldırıldı', 'Türkiye Cumhuriyeti', 'Kolay'],
        ['1926 Medeni Kanun', 'Kadına miras ve boşanma alanında eşit hukuki haklar tanındı', 'İsviçre örnek alındı', 'Kolay'],
        ['1930-1934 Kadın Siyasi Hakları', 'Belediye (1930), Muhtarlık (1933) ve Vekillik (1934) hakları verildi', 'Cumhuriyet', 'Kolay'],
        ['1934 Balkan Antantı', 'Türkiye\'nin batı sınırını güvenceye alan bölgesel ittifaktır', 'Yugoslavya, Yunanistan, Romanya', 'Orta'],
        ['1937 Sadabat Paktı', 'Türkiye\'nin doğu sınırını güvenceye alan dostluk paktıdır', 'İran, Irak, Afganistan', 'Orta'],
        ['1939 Hatay\'ın Anavatana Katılması', 'Hatay Meclisi kararıyla Türkiye\'ye katıldı', 'Milletler Cemiyeti süreci', 'Kolay'],
        ['1945 Birleşmiş Milletler', 'Dünya barışını korumak için San Francisco Konferansı\'nda kuruldu', 'Türkiye kurucu üyedir', 'Orta'],
        ['1952 NATO Üyeliği', 'Kore Savaşı sonrası Türkiye\'nin katıldığı kolektif güvenlik ittifakıdır', 'Soğuk Savaş', 'Kolay'],
      ];
      const idx = (i - TARIH_ITEMS.length) % pairs.length;
      const [event, result, actor, diff] = pairs[idx];
      const distractors = pairs
        .filter((_, j) => j !== idx)
        .slice((idx * 3) % 14, ((idx * 3) % 14) + 4)
        .map((p) => p[1]);
      const { options, correctAnswer } = buildShuffledOptions(result, distractors, qNum * 23);
      questions.push({
        id: `ayt300-tar-${qNum}`,
        examType: 'AYT',
        subject: 'AYT Tarih',
        topic: 'Kronoloji ve Sonuç Analizi',
        questionNumber: qNum++,
        text: `Türk ve Dünya tarihinde önemli bir dönüm noktası olan "${event}" (${actor}) gelişmesinin temel sonucu aşağıdakilerden hangisidir?`,
        options,
        correctAnswer,
        explanation: `${event} gelişmesinin doğrudan sonucu: "${result}".`,
        difficulty: diff as Difficulty,
      });
    }
  }

  // 3) AYT Coğrafya (30)
  for (let i = 0; i < 30; i++) {
    if (i < COGRAFYA_ITEMS.length) {
      questions.push(
        buildFromConcept(COGRAFYA_ITEMS[i], 'AYT', 'AYT Coğrafya', `ayt300-cog-${qNum}`, qNum++)
      );
    } else {
      const regions: Array<[string, string, string, Difficulty]> = [
        ['Çukurova', 'Alüvyal delta ovası olup pamuk, mısır ve narenciye üretiminde liderdir', 'Akdeniz', 'Kolay'],
        ['Doğu Karadeniz', 'Yıl boyu yağışlı iklimi sayesinde çay ve fındık tarımına elverişlidir', 'Karadeniz', 'Kolay'],
        ['Konya Ovası', 'Yarı kurak iklim nedeniyle tahıl üretimi ve obruk oluşumuyla bilinir', 'İç Anadolu', 'Kolay'],
        ['Erzurum-Kars Platosu', 'Yaz yağışlarıyla oluşan alpin çayırlar büyükbaş mera hayvancılığını destekler', 'Doğu Anadolu', 'Orta'],
        ['Zonguldak-Bartın Havzası', 'Taş kömürü yatakları nedeniyle demir-çelik sanayisinin kurulduğu bölgedir', 'Batı Karadeniz', 'Kolay'],
        ['İzmir-Manisa Grabenleri', 'Kırıklı yapı (horst-graben) jeotermal enerji potansiyelini artırır', 'Ege', 'Orta'],
        ['Bursa-Kocaeli-Sakarya Aksı', 'Otomotiv, makine ve kimya sanayisi ile nüfus yoğunluğunun en yüksek olduğu koridordur', 'Marmara', 'Kolay'],
        ['Antalya-Muğla Kıyı Kuşağı', 'Akdeniz iklimi ve doğal/tarihi zenginlikler kıyı turizmini zirveye taşır', 'Akdeniz/Ege', 'Kolay'],
        ['Batman-Siirt Yöresi', 'Türkiye\'de petrol çıkarım ve rafineri faaliyetlerinin yoğunlaştığı alandır', 'Güneydoğu Anadolu', 'Orta'],
        ['Divriği-Hekimhan', 'Türkiye\'nin en önemli demir cevheri yataklarına sahip yöresidir', 'Doğu Anadolu', 'Orta'],
        ['Seydişehir', 'Alüminyumun hammaddesi olan boksit çıkarılan ve işlenen merkezdir', 'Akdeniz/İç Anadolu', 'Zor'],
        ['Susurluk-Bigadiç', 'Dünya rezervlerinde Türkiye\'nin lider olduğu bor minerallerinin çıkarıldığı alandır', 'Marmara/Ege', 'Orta'],
        ['Murat Dağı ve Kula', 'Kula çevresi genç volkanik şekilleriyle Türkiye\'nin ilk UNESCO Jeoparkıdır', 'Ege', 'Zor'],
        ['Meke Gölü', 'Volkanik maar oluşumu olan bu göl "Dünyanın nazar boncuğu" olarak anılır', 'İç Anadolu', 'Orta'],
        ['Rize-Artvin', 'Fön rüzgarları etkisiyle mikroklima özelliği gösteren turunçgil ve kivi yetişen kıyıdır', 'Karadeniz', 'Zor'],
        ['Tuz Gölü Havzası', 'Kapalı havza niteliğinde olup Türkiye\'nin tuz ihtiyacının büyük kısmını karşılar', 'İç Anadolu', 'Kolay'],
        ['Bafra ve Çarşamba Ovaları', 'Kızılırmak ve Yeşilırmak\'ın oluşturduğu verimli delta ovalarıdır', 'Karadeniz', 'Kolay'],
        ['Teke ve Taşeli Platoları', 'Karstik arazi yapısı nedeniyle yüzey suları kıt ve nüfus seyrektir', 'Akdeniz', 'Orta'],
      ];
      const idx = (i - COGRAFYA_ITEMS.length) % regions.length;
      const [place, feature, regionName, diff] = regions[idx];
      const distractors = regions
        .filter((_, j) => j !== idx)
        .slice((idx * 2) % 12, ((idx * 2) % 12) + 4)
        .map((r) => r[0]);
      const { options, correctAnswer } = buildShuffledOptions(place, distractors, qNum * 29);
      questions.push({
        id: `ayt300-cog-${qNum}`,
        examType: 'AYT',
        subject: 'AYT Coğrafya',
        topic: `Türkiye Coğrafyası (${regionName})`,
        questionNumber: qNum++,
        text: `Türkiye coğrafyasında "${feature}" özelliği ile tanımlanan yöre/alan aşağıdakilerden hangisidir?`,
        options,
        correctAnswer,
        explanation: `Verilen özellik ${regionName} bölgesindeki ${place} için ayırt edicidir.`,
        difficulty: diff,
      });
    }
  }

  // 4) AYT Felsefe Grubu (25: Psikoloji, Sosyoloji, Mantık)
  for (let i = 0; i < 25; i++) {
    if (i < FELSEFE_GRUBU_ITEMS.length) {
      questions.push(
        buildFromConcept(
          FELSEFE_GRUBU_ITEMS[i],
          'AYT',
          'AYT Felsefe Grubu',
          `ayt300-fg-${qNum}`,
          qNum++
        )
      );
    } else {
      const concepts: Array<[string, string, string, string, Difficulty]> = [
        ['Psikoloji', 'Edimsel Koşullanma', 'B. F. Skinner', 'Ödül ve ceza ile pekiştirilen davranışın sıklığının değişmesidir.', 'Kolay'],
        ['Psikoloji', 'Gestalt Algı İlkeleri', 'Max Wertheimer', 'Bütünün kendisini oluşturan parçaların toplamından farklı ve anlamlı algılanmasıdır.', 'Orta'],
        ['Psikoloji', 'İhtiyaçlar Hiyerarşisi', 'Abraham Maslow', 'Fizyolojik ihtiyaçlardan başlayıp kendini gerçekleştirmeye uzanan güdülenme piramididir.', 'Kolay'],
        ['Psikoloji', 'Klasik Psikanaliz', 'Sigmund Freud', 'Kişiliği İd, Ego ve Süperego yapıları ile bilinçdışı dürtüler üzerinden açıklar.', 'Kolay'],
        ['Psikoloji', 'Sosyal Öğrenme Kuramı', 'Albert Bandura', 'Bireylerin başkalarını gözlemleyerek ve model alarak yeni davranışlar edinmesidir.', 'Orta'],
        ['Sosyoloji', 'Pozitivizm ve Sosyoloji', 'Auguste Comte', 'Toplumun doğa bilimleri gibi gözlem ve deneyle incelenebileceğini savunan kurucudur.', 'Kolay'],
        ['Sosyoloji', 'Yabancılaşma ve Çatışma', 'Karl Marx', 'Toplumsal değişimi üretim ilişkileri ve sınıflar arası çatışmayla açıklar.', 'Orta'],
        ['Sosyoloji', 'İdeal Tip ve Bürokratik Rasyonellik', 'Max Weber', 'Toplumsal eylemi bireylerin yüklediği öznel anlamlar üzerinden inceler.', 'Zor'],
        ['Sosyoloji', 'Mekanik ve Organik Dayanışma', 'Émile Durkheim', 'Geleneksel toplumdan modern topluma geçişte iş bölümüyle değişen bağları analiz eder.', 'Orta'],
        ['Sosyoloji', 'Umran İlmi (Ümran ve Asabiyet Kuramı)', 'İbn Haldun', 'Mukaddime eserinde umran ve asabiyet kavramlarıyla devletlerin yükseliş-çöküşünü inceler.', 'Orta'],
        ['Mantık', 'Tümdengelim (Dedüksiyon)', 'Aristoteles', 'Genel ilkelerden hareket ederek tikel ve zorunlu sonuçlara ulaşan akıl yürütme biçimidir.', 'Kolay'],
        ['Mantık', 'Tümevarım (İndüksiyon)', 'Francis Bacon', 'Tekil gözlemlerden hareketle genel yasalara ve ilkelere ulaşma yöntemidir.', 'Kolay'],
        ['Mantık', 'Analoji (Benzeşim)', 'Klasik Mantık', 'İki nesne arasındaki ortak özellikten yola çıkarak diğer bir özelliğin de ortak olduğunu varsaymaktır.', 'Orta'],
        ['Mantık', 'Klasik Kıyas Kuralları', 'Aristoteles', 'İki öncül ve bir sonuç önermesinden oluşan geçerli üç terimli çıkarım biçimidir.', 'Orta'],
        ['Mantık', 'Bulanık (Fuzzy) Mantık', 'Lütfü Askerzade', 'Kesin doğru-yanlış yerine [0,1] aralığında dereceli doğruluk kullanan modern mantıktır.', 'Zor'],
      ];
      const idx = (i - FELSEFE_GRUBU_ITEMS.length) % concepts.length;
      const [sub, term, thinker, def, diff] = concepts[idx];
      const distractors = concepts
        .filter((_, j) => j !== idx)
        .slice((idx * 3) % 10, ((idx * 3) % 10) + 4)
        .map((c) => `${c[1]} (${c[2]})`);
      const { options, correctAnswer } = buildShuffledOptions(
        `${term} (${thinker})`,
        distractors,
        qNum * 37
      );
      questions.push({
        id: `ayt300-fg-${qNum}`,
        examType: 'AYT',
        subject: 'AYT Felsefe Grubu',
        topic: sub,
        questionNumber: qNum++,
        text: `${sub} alanında "${def}" şeklinde tanımlanan kavram ve öncü düşünürü aşağıdakilerden hangisidir?`,
        options,
        correctAnswer,
        explanation: `Bu tanım ${sub} alanındaki ${term} kavramına (${thinker}) aittir.`,
        difficulty: diff,
      });
    }
  }

  // 5) AYT Matematik (65 distinct parametric questions)
  for (let i = 0; i < 65; i++) {
    questions.push(makeAytMathQuestion(i, qNum++));
  }

  // 6) AYT Fizik (25: concepts + numeric problems)
  for (let i = 0; i < 25; i++) {
    if (i < AYT_FIZIK_ITEMS.length) {
      questions.push(
        buildFromConcept(AYT_FIZIK_ITEMS[i], 'AYT', 'AYT Fizik', `ayt300-fiz-${qNum}`, qNum++)
      );
    } else {
      questions.push(makeAytPhysicsNumeric(i - AYT_FIZIK_ITEMS.length, qNum++));
    }
  }

  // 7) AYT Kimya (25: concepts + numeric problems)
  for (let i = 0; i < 25; i++) {
    if (i < AYT_KIMYA_ITEMS.length) {
      questions.push(
        buildFromConcept(AYT_KIMYA_ITEMS[i], 'AYT', 'AYT Kimya', `ayt300-kim-${qNum}`, qNum++)
      );
    } else {
      questions.push(makeAytChemistryNumeric(i - AYT_KIMYA_ITEMS.length, qNum++));
    }
  }

  // 8) AYT Biyoloji (25: unique curated + cross-topic mechanism items)
  for (let i = 0; i < 25; i++) {
    if (i < AYT_BIYO_ITEMS.length) {
      questions.push(
        buildFromConcept(AYT_BIYO_ITEMS[i], 'AYT', 'AYT Biyoloji', `ayt300-bio-${qNum}`, qNum++)
      );
    } else {
      const bioExtras: RawConceptItem[] = [
        {
          topic: 'Bağışıklık Sistemi',
          text: 'Özgül (kazanılmış) bağışıklıkta antikor üreterek humoral bağışıklığı sağlayan lenfosit çeşidi hangisidir?',
          correct: 'B lenfositleri (Plazma hücrelerine dönüşür)',
          distractors: ['T lenfositleri', 'Nötrofiller', 'Trombositler', 'Eritrositler'],
          explanation: 'B lenfositleri antijenle uyarıldığında antikor salgılayan plazma hücrelerine ve bellek hücrelerine farklılaşır.',
          difficulty: 'Kolay',
        },
        {
          topic: 'Sindirim Sistemi',
          text: 'Yağların mekanik sindirimini sağlayan safra sıvısı aşağıdaki organlardan hangisinde üretilir?',
          correct: 'Karaciğer',
          distractors: ['Safra kesesi', 'Pankreas', 'Mide', 'Onikiparmak bağırsağı'],
          explanation: 'Safra karaciğerde üretilir ve safra kesesinde depolanarak koledok kanalıyla ince bağırsağa dökülür.',
          difficulty: 'Kolay',
        },
        {
          topic: 'Kas ve İskelet Sistemi',
          text: 'Çizgili kasların kasılması sırasında ATP harcanmasına ek olarak doğrudan yüksek enerjili fosfat bağını ADP\'ye aktararak hızlı ATP yenileyen madde hangisidir?',
          correct: 'Kreatin fosfat',
          distractors: ['Laktik asit', 'Myoglobin', 'Glikojen', 'Kalsiyum iyonu'],
          explanation: 'Acil kas aktivitesinde ilk saniyelerde Kreatin fosfat + ADP → Kreatin + ATP tepkimesi kullanılır.',
          difficulty: 'Orta',
        },
        {
          topic: 'Üreme Sistemi',
          text: 'Menstrüasyon döngüsünde olgunlaşan folikülün çatlayarak yumurtanın (ovulasyon) serbest kalmasını sağlayan hormon piki hangisidir?',
          correct: 'LH (Lüteinleştirici Hormon)',
          distractors: ['FSH', 'Progesteron', 'Oksitosin', 'Prolaktin'],
          explanation: 'Döngünün yaklaşık 14. gününde hipofizden salgılanan LH artışı ovulasyonu tetikler.',
          difficulty: 'Kolay',
        },
        {
          topic: 'Popülasyon Ekolojisi',
          text: 'Bir popülasyonun doğal ortamında kaynakların sınırlı olması nedeniyle ulaşabileceği maksimum birey sayısına ne ad verilir?',
          correct: 'Taşıma kapasitesi',
          distractors: ['Çevre direnci', 'Biyokütle', 'Ekolojik niş', 'Süksesyon'],
          explanation: 'S-tipi büyüme eğrisinde popülasyon taşıma kapasitesine yaklaştıkça büyüme hızı yavaşlar ve dengelenir.',
          difficulty: 'Kolay',
        },
        {
          topic: 'Genden Proteine',
          text: 'Ökaryotik hücrelerde bir genin DNA üzerindeki anlamlı zincirinden mRNA sentezlenmesi olayına ne ad verilir ve nerede gerçekleşir?',
          correct: 'Transkripsiyon — Çekirdekte gerçekleşir',
          distractors: [
            'Translasyon — Ribozomda gerçekleşir',
            'Replikasyon — Sitoplazmada gerçekleşir',
            'Hidroliz — Lizozomda gerçekleşir',
            'Fermentasyon — Mitokondride gerçekleşir',
          ],
          explanation: 'Ökaryotlarda transkripsiyon (yazılım) çekirdekte, translasyon (okunma) ise sitoplazmadaki ribozomlarda gerçekleşir.',
          difficulty: 'Orta',
        },
        {
          topic: 'Bitki Biyolojisi',
          text: 'Bitkilerde primer (boyca) büyümeyi sağlayan uç meristem (apikal) doku hangi bölgelerde bulunur?',
          correct: 'Kök ve gövde uçlarında',
          distractors: ['Yalnızca yaprak ayasında', 'İletim demetlerinin ortasında', 'Gövde kabuğunun en dış tabakasında', 'Tohum kabuğunda'],
          explanation: 'Apikal meristem kök ve gövde uçlarında bulunarak boyuna büyümeyi sağlar.',
          difficulty: 'Kolay',
        },
        {
          topic: 'Duyu Organları',
          text: 'İnsan gözünde renkli görmeden ve keskin görüntüden sorumlu olan koni reseptörlerinin en yoğun bulunduğu bölge hangisidir?',
          correct: 'Sarı benek (Fovea)',
          distractors: ['Kör nokta', 'Kornea', 'İris', 'Sert tabaka'],
          explanation: 'Sarı benek merkezinde koni hücreleri yoğunlaşmıştır; kör noktada ise hiç fotoreseptör yoktur.',
          difficulty: 'Kolay',
        },
        {
          topic: 'Kan Grupları ve Dolaşım',
          text: 'İnsanda doku sıvısının aşırı birikmesiyle oluşan ödemin nedenlerinden biri aşağıdakilerden hangisi DEĞİLDİR?',
          correct: 'Kan protein ozmotik basıncının normalden yükselmesi',
          distractors: [
            'Lenf damarlarının tıkanması',
            'Kılcal damar kan basıncının artması',
            'Kılcal damar geçirgenliğinin artması',
            'Kan protein miktarının azalması',
          ],
          explanation: 'Kan ozmotik basıncının artması sıvıyı damar içine çeker ve ödemi azaltır; diğer tüm durumlar ödemi artırır.',
          difficulty: 'Zor',
        },
        {
          topic: 'Fermantasyon',
          text: 'Etil alkol fermantasyonu ile laktik asit fermantasyonu karşılaştırıldığında aşağıdakilerden hangisi yalnızca etil alkol fermantasyonunda oluşur?',
          correct: 'Karbondioksit (CO₂) gazı çıkışı',
          distractors: ['Net 2 ATP kazancı', 'NAD+ molekülünün yenilenmesi', 'Glikoliz evresi', 'Pirüvat oluşumu'],
          explanation: 'Etil alkol fermantasyonunda asetaldehit oluşurken CO₂ açığa çıkar; laktik asit fermantasyonunda gaz çıkışı olmaz.',
          difficulty: 'Orta',
        },
        {
          topic: 'Sindirim Sistemi',
          text: 'Proteinlerin kimyasal sindirimine başlayan ilk organ ve burada görev alan enzim ikilisi hangisidir?',
          correct: 'Mide — Pepsin',
          distractors: ['Ağız — Amilaz', 'İnce bağırsak — Tripsinojen', 'Pankreas — Lipaz', 'Karaciğer — Safra'],
          explanation: 'Protein sindirimi midede asidik ortamda aktifleşen pepsin enzimi ile başlar.',
          difficulty: 'Kolay',
        },
        {
          topic: 'Nöron ve İmpuls',
          text: 'Miyelin kılıflı bir aksonda impuls iletim hızının miyelinsiz aksona göre çok daha hızlı olmasını sağlayan temel yapı hangisidir?',
          correct: 'Ranvier boğumlarında atlamalı iletim',
          distractors: ['Sinaptik boşluğun daralması', 'Daha fazla sodyum kaybı', 'Eşik değerin sonsuz olması', 'Hücre gövdesinin küçülmesi'],
          explanation: 'Miyelin kılıf yalıtkan olduğundan iyon alışverişi yalnızca Ranvier boğumlarında gerçekleşir (atlamalı iletim).',
          difficulty: 'Kolay',
        },
        {
          topic: 'Ekoloji - Simbiyoz',
          text: 'İki farklı tür canlının bir arada yaşarken birinin yarar sağladığı diğerinin ise ne yarar ne zarar gördüğü simbiyotik ilişkiye ne ad verilir?',
          correct: 'Kommensalizm',
          distractors: ['Mutualizm', 'Parazitizm', 'Amensalizm', 'Av-avcı ilişkisi'],
          explanation: 'Kommensalizm (+, 0) ilişkisidir; örneğin köpekbalığı ile ona tutunup artıklarıyla beslenen remora balığı.',
          difficulty: 'Kolay',
        },
      ];
      questions.push(
        buildFromConcept(
          bioExtras[(i - AYT_BIYO_ITEMS.length) % bioExtras.length],
          'AYT',
          'AYT Biyoloji',
          `ayt300-bio-${qNum}`,
          qNum++
        )
      );
    }
  }

  return replaceRepeats(questions);
}

// 1 Standard Full AYT Exam (80 questions: Matematik 40, Fizik 14, Kimya 13, Biyoloji 13)
export function generateAytStandard80(): Question[] {
  const bank = generateAyt300Bank();
  const pick = (subject: string, count: number) =>
    bank.filter((q) => q.subject === subject).slice(0, count);

  const combined = [
    ...pick('AYT Matematik', 40).map((q, i) => ({ ...q, subject: 'Matematik', questionNumber: i + 1, id: `ayt1-mat-${i + 1}` })),
    ...pick('AYT Fizik', 14).map((q, i) => ({ ...q, subject: 'Fizik', questionNumber: 41 + i, id: `ayt1-fiz-${41 + i}` })),
    ...pick('AYT Kimya', 13).map((q, i) => ({ ...q, subject: 'Kimya', questionNumber: 55 + i, id: `ayt1-kim-${55 + i}` })),
    ...pick('AYT Biyoloji', 13).map((q, i) => ({ ...q, subject: 'Biyoloji', questionNumber: 68 + i, id: `ayt1-bio-${68 + i}` })),
  ];
  return combined;
}
