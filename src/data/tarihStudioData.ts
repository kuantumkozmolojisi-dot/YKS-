export type HistoryEra =
  | 'İlk Çağ'
  | 'Türk-İslam'
  | 'Osmanlı'
  | 'Millî Mücadele & İnkılap'
  | 'Çağdaş Dünya';

export type GlossaryCategory =
  | 'Devlet & Yönetim'
  | 'Hukuk & Toprak'
  | 'Kültür & Bilim'
  | 'Savaş & Diplomasi'
  | 'Atatürk & İnkılap'
  | 'İlk Çağ';

export interface HistoryUnit {
  id: string;
  order: string;
  title: string;
  scope: 'TYT / AYT' | 'AYT Ağırlıklı';
  period: string;
  summary: string;
  keyPoints: {
    heading: string;
    detail: string;
  }[];
  osymNote: string;
  examTip: string;
}

export interface HighYieldTable {
  id: string;
  title: string;
  subtitle: string;
  columns: string[];
  rows: string[][];
}

export interface GlossaryItem {
  id: string;
  term: string;
  category: GlossaryCategory;
  definition: string;
  example?: string;
}

export interface TimelineEvent {
  id: string;
  year: number;
  displayDate: string;
  title: string;
  era: HistoryEra;
  significance: string;
  summary: string;
}

export interface MapNode {
  id: string;
  title: string;
  date: string;
  x: number; // normalized 0..1000
  y: number; // normalized 0..520
  kind: 'başkent' | 'savaş' | 'kongre' | 'antlaşma' | 'bölge';
  summary: string;
  highlight: string;
}

export interface MapRoute {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export interface MapPeriod {
  id: string;
  label: string;
  span: string;
  description: string;
  nodes: MapNode[];
  routes: MapRoute[];
}

export const HISTORY_UNITS: HistoryUnit[] = [
  {
    id: 'ilk-cag',
    order: '01',
    title: 'Tarih Bilimi ve İlk Çağ Uygarlıkları',
    scope: 'TYT / AYT',
    period: 'MÖ 3200 – MS 375',
    summary:
      'Tarihin kaynakları, takvim sistemleri, yazının icadı ve Mezopotamya, Anadolu, Mısır, Çin ile Yunan uygarlıklarının temel mirası.',
    keyPoints: [
      {
        heading: 'Tarihe Yardımcı Bilimler',
        detail:
          'Kronoloji (zaman), Coğrafya (mekân), Arkeoloji (kazı), Epigrafi (kitabe), Paleografya (eski yazı), Nümizmatik (para) ve Diplomatik (belge bilimi).',
      },
      {
        heading: 'Türklerin Kullandığı Takvimler',
        detail:
          '12 Hayvanlı Türk Takvimi (Güneş yılı), Hicrî Takvim (Ay yılı esaslı tek takvim), Celâlî Takvim (Ömer Hayyam), Rûmî Takvim ve Miladî Takvim (1926).',
      },
      {
        heading: 'Mezopotamya ve Anadolu',
        detail:
          'Sümerler çivi yazısını, Zigguratları ve ilk yazılı kanunları (Urgakina) oluşturdu. Hititler Pankuş meclisi, Kadeş Antlaşması ve Anal yıllıklarına imza attı.',
      },
      {
        heading: 'Ticaret ve Hukuk Katkıları',
        detail:
          'Lidyalılar ilk madeni parayı bastı; Fenikeliler ilk alfabeyi geliştirdi; İyonlar özgür düşünceyle bilim ve felsefeyi büyüttü; Romalılar 12 Levha Kanunlarını yaptı.',
      },
    ],
    osymNote:
      'Tarih olaylarında deney ve gözlem yapılmaz; olaylar gerçekleştiği dönemin koşulları içinde nesnel biçimde değerlendirilir.',
    examTip:
      'Paragrafta "yazılı belgelerden önce" ifadesi varsa Paleografya değil, Arkeoloji ve Antropoloji ön plana çıkar.',
  },
  {
    id: 'ilk-turk',
    order: '02',
    title: 'İlk ve Orta Çağlarda Türk Dünyası',
    scope: 'TYT / AYT',
    period: 'MÖ 220 – MS 1000',
    summary:
      'Asya Hun, Göktürk ve Uygur devletlerinin teşkilat yapısı, kut anlayışı, göçebe kültür, ordu sistemi ve Kavimler Göçü.',
    keyPoints: [
      {
        heading: 'Devlet Anlayışı ve Kut',
        detail:
          'Hükümdara yönetme yetkisinin Tanrı tarafından verildiğine inanılırdı (Kut). Ülke hanedanın ortak malı sayıldığı için ikili teşkilat ve taht kavgaları yaygındı.',
      },
      {
        heading: 'Ordu ve Kurultay',
        detail:
          'Mete Han MÖ 209’da Onlu Sistem’i kurdu. Kurultay (Toy / Kengeş) boy beylerinin katıldığı danışma meclisiydi; son karar kağana aitti.',
      },
      {
        heading: 'Göktürkler ve Uygurlar',
        detail:
          'Göktürkler Türk adını ilk kez devlet adı yaptı ve Orhun Abideleri’ni bıraktı. Uygurlar Maniheizm etkisiyle yerleşik hayata, matbaaya ve şehir mimarisine geçti.',
      },
      {
        heading: 'Kavimler Göçü (375)',
        detail:
          'Balamir önderliğindeki Batı Hun göçü Roma İmparatorluğu’nu ikiye ayırdı, Avrupa’da feodaliteyi güçlendirdi ve İlk Çağ’ı kapatıp Orta Çağ’ı başlattı.',
      },
    ],
    osymNote:
      'Kurultayın varlığı hükümdar yetkisini mutlak biçimde sınırlamaz; "töre"ye uyma zorunluluğu ve töreye bağlılık asıl denge unsurudur.',
    examTip:
      'Uygurlarda tarım ve mimarinin gelişmesi "yerleşik yaşam", diğer bozkır devletlerinde taşınabilir sanat "konargöçer yaşam" göstergesidir.',
  },
  {
    id: 'turk-islam',
    order: '03',
    title: 'İslam Tarihi ve Türk-İslam Devletleri',
    scope: 'TYT / AYT',
    period: '751 – 1250',
    summary:
      'Talas Savaşı ile başlayan yakınlaşma, Karahanlı, Gazneli ve Büyük Selçuklu devlet teşkilatı, ikta sistemi ve bilim-kültür merkezleri.',
    keyPoints: [
      {
        heading: 'Talas Savaşı (751)',
        detail:
          'Abbasiler ve Karluk Türkleri Çinlilere karşı kazandı. Türkler kitleler hâlinde İslamiyet’e geçti; kâğıt, barut ve matbaa İslam dünyasına yayıldı.',
      },
      {
        heading: 'Karahanlılar ve Gazneliler',
        detail:
          'Karahanlılar ilk Türk-İslam eserlerini verdi (Kutadgu Bilig, Divanü Lûgati’t-Türk, Atabetü’l-Hakayık). Gazneli Mahmut tarihte "Sultan" unvanını ilk kez kullandı.',
      },
      {
        heading: 'Büyük Selçuklu Yükselişi',
        detail:
          '1040 Dandanakan Zaferi ile kuruldu, 1071 Malazgirt ile Anadolu’nun kapılarını Türklere açtı. Nizamiye Medreseleri Bâtıniliğe karşı bilgi merkezi oldu.',
      },
      {
        heading: 'İkta Sistemi',
        detail:
          'Devlete ait toprakların vergisi komutan ve memurlara bırakılırdı; karşılığında atlı asker (sipahi) yetiştirilir, üretim ve taşra güvenliği kesintisiz sürdürülürdü.',
      },
    ],
    osymNote:
      'Karahanlıların resmî dilini Türkçe tutmaları millî benliklerini koruduklarının en net kanıtıdır.',
    examTip:
      'İkta toprağı miras bırakılamaz ve satılamaz; bu kural feodal derebeyliklerin oluşmasını engellemiştir.',
  },
  {
    id: 'turkiye-selcuklu',
    order: '04',
    title: 'Türkiye Selçuklu Devleti ve Anadolu',
    scope: 'AYT Ağırlıklı',
    period: '1071 – 1308',
    summary:
      'İlk Anadolu beylikleri, Haçlı Seferleri, Miryokefalon Zaferi, kervansaray ticareti, Ahilik teşkilatı ve İkinci Beylikler dönemi.',
    keyPoints: [
      {
        heading: 'Birinci Beylikler',
        detail:
          'Danişmentliler (Yağıbasan Medresesi), Saltuklular (Mama Hatun), Mengücekliler (Divriği Ulu Camii), Artuklular (Malabadi Köprüsü) ve Çaka Beyliği (ilk Türk donanması).',
      },
      {
        heading: 'Miryokefalon Savaşı (1176)',
        detail:
          'II. Kılıç Arslan’ın Bizans’ı yenmesiyle Anadolu’nun kesin olarak Türk yurdu olduğu kanıtlandı; Bizans savunmaya çekildi.',
      },
      {
        heading: 'Ticaret ve Ahilik',
        detail:
          'Sinop, Antalya ve Alanya fethedilerek uluslararası ticaret güçlendirildi. Kervansaraylar ve ilk devlet sigortası uygulandı. Ahilik esnaf ahlakı ve mesleki eğitimi örgütledi.',
      },
      {
        heading: 'Kösedağ Savaşı (1243)',
        detail:
          'İlhanlı Moğollarına yenilen Anadolu Selçuklu zayıfladı; Anadolu’da siyasi birlik bozuldu ve İkinci Beylikler (Osmanoğulları dahil) ortaya çıktı.',
      },
    ],
    osymNote:
      'Miryokefalon "Anadolu’nun kesin Türk yurdu olması", Malazgirt ise "Anadolu’nun kapılarının açılması" dönüm noktasıdır.',
    examTip:
      'Ahi teşkilatı yalnızca iktisadi değil; ahlaki eğitim, fiyat denetimi (narh) ve toplumsal dayanışma kurumudur.',
  },
  {
    id: 'osmanli-kurulus-yukselme',
    order: '05',
    title: 'Osmanlı Kuruluş ve Yükselme Dönemi',
    scope: 'TYT / AYT',
    period: '1299 – 1579',
    summary:
      'İskân ve istimalet politikaları, İstanbul’un Fethi, Yavuz ve Kanunî dönemleri, denizlerde üstünlük ve klasik devlet teşkilatı.',
    keyPoints: [
      {
        heading: 'Hızlı Büyüme Etkenleri',
        detail:
          'Gaza ve cihat anlayışı, iskân (yerleştirme) ve istimalet (hoşgörü) politikaları, güçlü merkezi otorite ve Bizans ile Balkanlardaki siyasi bölünmüşlük.',
      },
      {
        heading: 'İstanbul’un Fethi (1453)',
        detail:
          'Orta Çağ kapandı Yeni Çağ başladı. İpek Yolu Osmanlı denetimine girdi; büyük topların surları yıkabileceği anlaşılarak Avrupa’da feodalite sarsıldı.',
      },
      {
        heading: 'Mısır Seferi ve Ridaniye (1517)',
        detail:
          'Memlükler yıkıldı, Baharat Yolu ve Kutsal Emanetler ile halifelik Osmanlı yönetimine geçti; hazine doldu.',
      },
      {
        heading: 'Klasik Teşkilat ve Divan',
        detail:
          'Seyfiye (yönetim-asker: Sadrazam, Vezirler, Kaptan-ı Derya), İlmiye (din-hukuk-eğitim: Kazasker, Şeyhülislam), Kalemiye (bürokrasi-maliye: Defterdar, Nişancı).',
      },
    ],
    osymNote:
      'Tımar sisteminde köylü toprağı sebepsiz boş bırakamazdı (Çiftbozan vergisi); amaç üretim sürekliliğini sağlamaktı.',
    examTip:
      'Müderris ve kadı atamaları Şeyhülislam değil, İlmiye sınıfındaki Kazasker tarafından yapılırdı.',
  },
  {
    id: 'osmanli-degisim-dagilma',
    order: '06',
    title: 'Osmanlı Değişim, Islahatlar ve Dağılma',
    scope: 'TYT / AYT',
    period: '1600 – 1918',
    summary:
      'Celâli isyanları, Lale Devri, Nizam-ı Cedid, Tanzimat ve Islahat Fermanları, I. ve II. Meşrutiyet ile Balkan ve I. Dünya Savaşı.',
    keyPoints: [
      {
        heading: 'Ekonomik ve Askerî Dönüşüm',
        detail:
          'Coğrafi Keşifler ticaret yollarını değiştirdi; tımar sistemi bozulup iltizam ve malikâne yaygınlaştı. 1699 Karlofça ile ilk kez büyük toprak kaybedildi.',
      },
      {
        heading: 'Batılılaşma Adımları',
        detail:
          'Lale Devri’nde ilk Türk matbaası açıldı (Müteferrika). III. Selim Nizam-ı Cedid’i kurdu; II. Mahmut Yeniçeri Ocağı’nı kaldırıp (1826) bakanlıkları oluşturdu.',
      },
      {
        heading: 'Anayasal Süreç',
        detail:
          'Sened-i İttifak (1808) padişah yetkisini ilk kez sınırladı. Tanzimat (1839) hukuk üstünlüğünü, Islahat (1856) gayrimüslim eşitliğini, Kanun-ı Esasi (1876) ilk anayasayı getirdi.',
      },
      {
        heading: 'Fikir Akımları',
        detail:
          'Osmanlıcılık (eşit yurttaşlık), İslamcılık (ümmet birliği), Türkçülük (millî bilinç) ve Batıcılık (çağdaşlaşma) devleti dağılmaktan kurtarmayı amaçladı.',
      },
    ],
    osymNote:
      'Islahat Fermanı’nda Müslüman halka değil, ağırlıkla gayrimüslim tebaaya yeni hak ve eşitlikler tanınmıştır.',
    examTip:
      'I. Meşrutiyet (1876) ile Türk tarihinde ilk kez halk sınırlı da olsa yönetime katılmıştır; II. Meşrutiyet’te (1908) hükûmet meclise sorumlu olmuştur.',
  },
  {
    id: 'milli-mucadele',
    order: '07',
    title: 'Millî Mücadele ve Kurtuluş Savaşı',
    scope: 'TYT / AYT',
    period: '1918 – 1923',
    summary:
      'Mondros sonrası işgaller, yararlı ve zararlı cemiyetler, genelgeler ve kongreler, TBMM’nin açılışı, cepheler ve Lozan Barış Antlaşması.',
    keyPoints: [
      {
        heading: 'Genelgeler ve Kongreler',
        detail:
          'Amasya Genelgesi Kurtuluş Savaşı’nın amaç, gerekçe ve yöntemini belirledi. Erzurum Kongresi ilk kez millî sınırlardan ve manda reddinden söz etti; Sivas Kongresi tüm cemiyetleri birleştirdi.',
      },
      {
        heading: 'Doğu, Güney ve Batı Cepheleri',
        detail:
          'Doğu’da Gümrü Antlaşması (TBMM’nin ilk siyasi başarısı), Güney’de Kuva-yı Milliye direnişi ve Ankara Antlaşması (1921), Batı’da düzenli ordu zaferleri yaşandı.',
      },
      {
        heading: 'Kritik Savaşlar',
        detail:
          'I. İnönü (Teşkilat-ı Esasiye, İstiklal Marşı, Londra, Moskova), II. İnönü, Sakarya (Gazi ve Mareşal, Kars ve Ankara Antlaşmaları) ve Büyük Taarruz (Mudanya).',
      },
      {
        heading: 'Lozan Barış Antlaşması (1923)',
        detail:
          'Kapitülasyonlar ve Düyun-ı Umumiye tamamen kaldırıldı; tam bağımsızlık uluslararası alanda tescillendi. Musul ve Hatay sonradan çözülecek başlıklar olarak kaldı.',
      },
    ],
    osymNote:
      'Amasya Genelgesi’ndeki "Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır" maddesi millî egemenliğin ilk açık işaretidir.',
    examTip:
      'Misak-ı Millî’de "ulusal egemenlikten" değil, "tam bağımsızlık ve vatan bütünlüğünden" söz edilir.',
  },
  {
    id: 'inkilap-cagdas',
    order: '08',
    title: 'Atatürk İlkeleri, İnkılaplar ve Çağdaş Dünya',
    scope: 'TYT / AYT',
    period: '1923 – 1991',
    summary:
      'Saltanat ve hilafetin kaldırılması, hukuk-eğitim-ekonomi devrimleri, 6 Atatürk ilkesi, Atatürk dönemi dış politika ve Soğuk Savaş.',
    keyPoints: [
      {
        heading: 'Siyasi ve Hukuki Dönüşüm',
        detail:
          'Saltanat (1922), Cumhuriyet (1923), Hilafet (1924) ve Türk Medeni Kanunu (1926). 1934’te kadınlara milletvekili seçme ve seçilme hakkı tanındı.',
      },
      {
        heading: 'Eğitim ve Ekonomi',
        detail:
          'Tevhid-i Tedrisat (1924) öğretimi birleştirdi; Harf İnkılabı (1928), TTK (1931) ve TDK (1932) kuruldu. İzmir İktisat Kongresi (1923), Aşar vergisinin kaldırılması (1925) ve I. Beş Yıllık Sanayi Planı uygulandı.',
      },
      {
        heading: 'Dış Politika Başarıları',
        detail:
          'Milletler Cemiyeti’ne giriş (1932), Balkan Antantı (1934), Montrö Boğazlar Sözleşmesi (1936), Sadabat Paktı (1937) ve Hatay’ın anavatana katılışı (1939).',
      },
      {
        heading: 'Çağdaş Dünya Tarihi',
        detail:
          '1929 Dünya Ekonomik Krizi, II. Dünya Savaşı, NATO – Varşova Paktı bloklaşması, Bağlantısızlar Hareketi (1955 Bandung) ve SSCB’nin dağılması (1991).',
      },
    ],
    osymNote:
      'Harf İnkılabı ve Türk Tarih Kurumu doğrudan Milliyetçilik; soyadı ve kadın hakları Halkçılık; Tevhid-i Tedrisat ve Medeni Kanun ise Laiklik ile ilişkilidir.',
    examTip:
      'Montrö Boğazlar Sözleşmesi ile Boğazlar Komisyonu kaldırılmış ve Türkiye Boğazlarda tam egemenlik sağlamıştır.',
  },
];

export const HIGH_YIELD_TABLES: HighYieldTable[] = [
  {
    id: 'savaslar',
    title: 'Sınavda En Çok Çıkan Savaşlar',
    subtitle: 'Dönüm noktası niteliğindeki 8 büyük muharebe ve sonuçları',
    columns: ['Savaş', 'Yıl', 'Taraflar', 'Belirleyici Sonuç'],
    rows: [
      ['Talas Savaşı', '751', 'Abbasiler & Karluklar / Çin', 'Türkler İslamiyet’i benimsedi; kâğıt ve matbaa yayıldı.'],
      ['Dandanakan', '1040', 'Büyük Selçuklu / Gazneliler', 'Büyük Selçuklu resmen kuruldu, Gazneliler zayıfladı.'],
      ['Malazgirt', '1071', 'Büyük Selçuklu / Bizans', 'Anadolu’nun kapıları Türklere açıldı, İlk Beylikler kuruldu.'],
      ['Miryokefalon', '1176', 'Türkiye Selçuklu / Bizans', 'Anadolu’nun kesin Türk yurdu olduğu kanıtlandı.'],
      ['Ridaniye', '1517', 'Osmanlı / Memlük', 'Baharat Yolu ve hilafet Osmanlı’ya geçti.'],
      ['Sakarya', '1921', 'TBMM / Yunanistan', 'Türk ordusu taarruza geçti; Gazi ve Mareşal unvanı verildi.'],
      ['Büyük Taarruz', '1922', 'TBMM / Yunanistan', 'Askerî safha sona erdi; Mudanya Ateşkesi imzalandı.'],
    ],
  },
  {
    id: 'antlasmalar',
    title: 'Kritik Antlaşmalar Özeti',
    subtitle: 'Sınır ve bağımsızlık dengesini değiştiren başlıca metinler',
    columns: ['Antlaşma', 'Yıl', 'Kapsam / Önemi'],
    rows: [
      ['Kadeş', 'MÖ 1280', 'Hititler ile Mısır arasında tarihin bilinen ilk yazılı barış antlaşması.'],
      ['Karlofça', '1699', 'Osmanlı’nın Batı’da ilk kez büyük çaplı toprak kaybettiği antlaşma.'],
      ['Küçük Kaynarca', '1774', 'Kırım bağımsız oldu; Osmanlı ilk kez savaş tazminatı ödedi.'],
      ['Sevr (Ölü Doğan)', '1920', 'Mebusan Meclisi onaylamadığı için hukuken geçersiz sayıldı.'],
      ['Gümrü', '1920', 'TBMM’nin uluslararası alanda imzaladığı ilk siyasi antlaşma (Ermenistan).'],
      ['Moskova', '1921', 'SSCB, TBMM’yi ve Misak-ı Millî’yi tanıdı; Batum Gürcistan’a bırakıldı.'],
      ['Lozan', '1923', 'Kapitülasyonlar kalktı; yeni Türk devletinin bağımsızlığı tescillendi.'],
      ['Montrö', '1936', 'Boğazlar Komisyonu kaldırıldı; tam Türk egemenliği sağlandı.'],
    ],
  },
  {
    id: 'ilkler',
    title: 'Tarihte ve Türk Tarihinde İlkler',
    subtitle: 'Tek bakışta hızlı hafıza kartı tablosu',
    columns: ['İlk Gelişme', 'Sahibi / Tarih', 'Not'],
    rows: [
      ['İlk madeni para', 'Lidyalılar (MÖ VII. yy)', 'Takas usulünün yerini aldı.'],
      ['İlk yazılı antlaşma', 'Kadeş (MÖ 1280)', 'Hitit – Mısır arasında imzalandı.'],
      ['İlk Türk adı geçen devlet', 'Göktürkler (552)', 'Türk kelimesi ilk kez siyasi ad oldu.'],
      ['İlk Türk donanması', 'Çaka Beyliği (1081)', 'İzmir ve çevresinde kuruldu.'],
      ['İlk Osmanlı dış borcu', 'İngiltere (1854)', 'Kırım Savaşı sırasında alındı.'],
      ['İlk resmî gazete', 'Takvim-i Vekayi (1831)', 'II. Mahmut döneminde çıkarıldı.'],
      ['İlk anayasa (Türkiye)', 'Teşkilat-ı Esasiye (1921)', 'Savaş yıllarında egemenlik ilkesini koydu.'],
    ],
  },
  {
    id: 'divan',
    title: 'Osmanlı Divan-ı Hümâyun Görevlileri',
    subtitle: 'Seyfiye, İlmiye ve Kalemiye sınıflarına göre görev dağılımı',
    columns: ['Görevli', 'Sınıfı', 'Temel Sorumluluk'],
    rows: [
      ['Sadrazam', 'Seyfiye', 'Padişahın mutlak vekili, büyük davalara bakar ve orduya komuta eder.'],
      ['Kaptan-ı Derya', 'Seyfiye', 'Osmanlı donanmasının başkomutanı; deniz işlerinden sorumlu.'],
      ['Kazasker', 'İlmiye', 'Kadı ve müderris atamalarını yapar, hukuk ve eğitim işlerini yönetir.'],
      ['Şeyhülislam', 'İlmiye', 'Alınan kararların dine uygun olup olmadığı konusunda fetva verir.'],
      ['Defterdar', 'Kalemiye', 'Devletin gelir-gider bütçesini ve hazine kayıtlarını tutar.'],
      ['Nişancı', 'Kalemiye', 'Padişah tuğrasını çeker, toprak kayıtlarını (tahrir defteri) düzenler.'],
      ['Reisülküttab', 'Kalemiye', 'XVII. yy sonrası dış işleri (yazışma ve diplomasi) sorumlusu oldu.'],
    ],
  },
  {
    id: 'ilkeler',
    title: 'Atatürk İlkeleri ve Anahtar Kelimeler',
    subtitle: 'Soru kökünde kavram yakalamanızı sağlayan hızlı eşleştirme',
    columns: ['İlke', 'Anahtar Kavramlar', 'Örnek İnkılap'],
    rows: [
      ['Cumhuriyetçilik', 'Ulusal egemenlik, seçim, oy, meclis', 'Cumhuriyetin ilanı, çok partili hayat'],
      ['Milliyetçilik', 'Bağımsızlık, tarih bilinci, ortak dil', 'Harf İnkılabı, TTK, TDK, Kabotaj Kanunu'],
      ['Halkçılık', 'Eşitlik, ayrıcalıksız toplum, sosyal devlet', 'Soyadı Kanunu, Aşar vergisinin kaldırılması'],
      ['Laiklik', 'Akıl, bilim, din ve devlet işlerinin ayrımı', 'Hilafetin kaldırılması, Tevhid-i Tedrisat'],
      ['Devletçilik', 'Planlı ekonomi, kamu yatırımı, sanayileşme', 'I. Beş Yıllık Sanayi Planı, Sümerbank'],
      ['İnkılapçılık', 'Çağdaşlaşma, süreklilik, dinamizm', 'Miladî takvim, ölçü ve tartıların değişimi'],
    ],
  },
  {
    id: 'padisahlar',
    title: 'Osmanlı Padişahları ve Liderler',
    subtitle: 'Dönemine damga vuran padişahlar ve öne çıkan icraatları',
    columns: ['Padişah / Lider', 'Dönem', 'Öne Çıkan Gelişme'],
    rows: [
      ['Osman Bey', '1299 – 1326', 'Beyliğin kuruluşu, Koyunhisar Zaferi, ilk bakır para.'],
      ['Orhan Bey', '1326 – 1362', 'Bursa’nın fethi, ilk gümüş para, ilk medrese (İznik), Yaya ve Müsellem.'],
      ['I. Murat', '1362 – 1389', 'Edirne’nin fethi, Yeniçeri Ocağı, Rumeli Beylerbeyliği, I. Kosova.'],
      ['II. Mehmet (Fatih)', '1451 – 1481', 'İstanbul’un fethi, Kanunname-i Âl-i Osman, Sahn-ı Seman Medreseleri.'],
      ['I. Selim (Yavuz)', '1512 – 1520', 'Çaldıran, Mercidabık ve Ridaniye zaferleri; halifelik ve Baharat Yolu.'],
      ['I. Süleyman (Kanunî)', '1520 – 1566', 'Mohaç Zaferi, Preveze Deniz Zaferi, en geniş sınırlar ve kanun kodlaması.'],
      ['III. Selim', '1789 – 1807', 'Nizam-ı Cedid ordusu ve ıslahatları, ilk daimi elçilik (Londra).'],
      ['II. Mahmut', '1808 – 1839', 'Sened-i İttifak, Yeniçeri Ocağı’nın kaldırılması (1826), Takvim-i Vekayi.'],
    ],
  },
  {
    id: 'isyanlar-cemiyetler',
    title: 'İsyanlar ve Cemiyetler Özeti',
    subtitle: 'Osmanlı iç isyanları ve Millî Mücadele cemiyetlerinin sınıflaması',
    columns: ['Başlık', 'Tür / Dönem', 'Temel Amaç ve Sonuç'],
    rows: [
      ['Celâli İsyanları', 'Anadolu / XVII. yy', 'Tımar bozulması ve ağır vergilere tepki; kırsal göç (Büyük Kaçgun) yaşandı.'],
      ['Patrona Halil İsyanı', 'İstanbul / 1730', 'Lale Devri sona erdi; III. Ahmet tahttan indirildi.'],
      ['Kabakçı Mustafa İsyanı', 'İstanbul / 1807', 'Nizam-ı Cedid sona erdi; III. Selim tahttan indirildi.'],
      ['31 Mart Vakası', 'İstanbul / 1909', 'Meşrutiyete karşı çıktı; Hareket Ordusu bastırdı.'],
      ['Anadolu ve Rumeli MHC', 'Yararlı / 1919', 'Sivas Kongresi’nde tüm yararlı cemiyetleri tek çatıda birleştirdi.'],
      ['Kilikyalılar Cemiyeti', 'Yararlı / 1919', 'Çukurova bölgesini Fransız ve Ermeni işgaline karşı savundu.'],
      ['Mavri Mira / Pontus Rum', 'Azınlık / Zararlı', 'Megali İdea doğrultusunda Batı Anadolu ve Karadeniz’de ayrılıkçı faaliyet yürüttü.'],
      ['İngiliz Muhipleri / Wilson', 'Millî Varlığa Düşman', 'Tam bağımsızlık yerine manda ve himaye fikrini savundu.'],
    ],
  },
  {
    id: 'ataturk-sozleri',
    title: 'Atatürk’ün Önemli Sözleri ve İlkeleri',
    subtitle: 'Soru köklerinde sıkça alıntılanan veciz sözler ve bağlantılı ilke',
    columns: ['Söz / İfade', 'Doğrudan İlke', 'Tarihsel Bağlam'],
    rows: [
      ['“Hâkimiyet kayıtsız şartsız milletindir.”', 'Cumhuriyetçilik', 'Ulusal egemenliğin tek sahibi olarak milleti işaret eder.'],
      ['“Ne mutlu Türk’üm diyene.”', 'Milliyetçilik', 'Irk temeli değil, ortak vatandaşlık ve kültür bilincidir.'],
      ['“Hayatta en hakiki mürşit ilimdir.”', 'Laiklik', 'Akıl ve bilimi rehber alan dogmalardan uzak dünya görüşüdür.'],
      ['“Köylü milletin efendisidir.”', 'Halkçılık', 'Aşar vergisinin kaldırılması ve toplumsal eşitlik vurgusudur.'],
      ['“Yurtta sulh, cihanda sulh.”', 'Barışçıl Dış Politika', 'Balkan Antantı, Sadabat Paktı ve Milletler Cemiyeti üyeliği.'],
      ['“İstikbal göklerdedir.”', 'İnkılapçılık', 'Havacılık, teknoloji ve çağdaşlaşma hedefini özetler.'],
    ],
  },
];

export const HISTORY_GLOSSARY: GlossaryItem[] = [
  { id: 'g1', term: 'Kut İnancı', category: 'Devlet & Yönetim', definition: 'İlk Türk devletlerinde yönetme yetkisinin Tanrı tarafından kağana ve soyuna verildiğine inanılması.', example: 'Hanedanın ortak malı anlayışını doğurmuştur.' },
  { id: 'g2', term: 'Kurultay (Toy)', category: 'Devlet & Yönetim', definition: 'İlk Türklerde siyasi, askerî ve ekonomik konuların görüşüldüğü danışma meclisi.' },
  { id: 'g3', term: 'İkili Teşkilat', category: 'Devlet & Yönetim', definition: 'Ülkenin yönetim kolaylığı için doğu ve batı olarak iki kanatta yönetilmesi.' },
  { id: 'g4', term: 'Balbal', category: 'Kültür & Bilim', definition: 'İlk Türklerde ölen savaşçının mezarının başına dikilen ve öldürdüğü düşmanları simgeleyen taş heykeller.' },
  { id: 'g5', term: 'Töre', category: 'Hukuk & Toprak', definition: 'İlk Türk toplumlarında uyulması zorunlu yazısız hukuk ve toplumsal düzen kuralları.' },
  { id: 'g6', term: 'Yuğ', category: 'Kültür & Bilim', definition: 'İlk Türklerde ölen kişiler için düzenlenen cenaze ve yas töreni.' },
  { id: 'g7', term: 'Oguş / Urug / Boy', category: 'Devlet & Yönetim', definition: 'Türk toplum yapısında sırasıyla aile, sülale ve kabile/oymak basamakları.' },
  { id: 'g8', term: 'Gulam Sistemi', category: 'Devlet & Yönetim', definition: 'Türk-İslam devletlerinde savaş esirleri ve küçük yaşta alınanların yetiştirilip maaşlı asker ve devlet adamı yapılması.' },
  { id: 'g9', term: 'İkta Sistemi', category: 'Hukuk & Toprak', definition: 'Büyük Selçuklularda devlete ait toprak gelirinin hizmet karşılığı verilerek asker beslenmesi ve tarımın sürdürülmesi.' },
  { id: 'g10', term: 'Atabey', category: 'Devlet & Yönetim', definition: 'Selçuklularda şehzadelerin (meliklerin) eğitimi ve yönetim tecrübesinden sorumlu deneyimli öğretmen.' },
  { id: 'g11', term: 'Ahilik', category: 'Kültür & Bilim', definition: 'Anadolu’da esnaf ve zanaatkârları mesleki eğitim, kalite denetimi ve ahlak ilkeleriyle örgütleyen teşkilat.' },
  { id: 'g12', term: 'Ribât / Kervansaray', category: 'Kültür & Bilim', definition: 'Ticaret yolları üzerinde kervanların güvenle konakladığı ve ücretsiz ağırlanabildiği yapılar.' },
  { id: 'g13', term: 'İstimalet', category: 'Devlet & Yönetim', definition: 'Osmanlı’nın fethettiği bölgelerdeki halka adil, hoşgörülü ve koruyucu yaklaşma politikası.' },
  { id: 'g14', term: 'İskân Politikası', category: 'Devlet & Yönetim', definition: 'Osmanlı’nın Balkanlardaki yeni topraklara Anadolu’dan Türkmen aileleri yerleştirerek kalıcı egemenlik sağlaması.' },
  { id: 'g15', term: 'Devşirme Sistemi', category: 'Devlet & Yönetim', definition: 'Gayrimüslim ailelerin belirli ölçütlerle alınan çocuklarının Enderun ve Acemi Ocağı’nda eğitilerek devlet hizmetine verilmesi.' },
  { id: 'g16', term: 'Tımar Sistemi', category: 'Hukuk & Toprak', definition: 'Osmanlı’da mirî toprak gelirinin sipahilere bırakılması karşılığında yerel güvenlik ve atlı asker (cebelü) sağlanması.' },
  { id: 'g17', term: 'Çiftbozan Vergisi', category: 'Hukuk & Toprak', definition: 'Toprağını geçerli bir neden olmadan art arda üç yıl boş bırakan köylüden alınan ceza vergisi.' },
  { id: 'g18', term: 'İltizam', category: 'Hukuk & Toprak', definition: 'Devlet vergilerini toplama hakkının açık artırmayla mültezimlere peşin bedel karşılığı kiralanması.' },
  { id: 'g19', term: 'Müsaadere', category: 'Hukuk & Toprak', definition: 'Devletin haksız kazanç veya otorite kaygısıyla memurun mallarına el koyması; özel mülkiyetin güçlenmesini sınırlamıştır.' },
  { id: 'g20', term: 'Millet Sistemi', category: 'Devlet & Yönetim', definition: 'Osmanlı toplumunun etnik köken yerine din ve mezhep esasına göre örgütlenip özerk alanlara sahip olması.' },
  { id: 'g21', term: 'Lonca Teşkilatı', category: 'Kültür & Bilim', definition: 'Osmanlı’da esnaf örgütü; ham madde dağıtımı, kalite kontrolü ve fiyat (narh) belirlemeyi yürütürdü.' },
  { id: 'g22', term: 'Narh Sistemi', category: 'Hukuk & Toprak', definition: 'Tüketiciyi ve piyasa dengesini korumak için mal fiyatlarının üst sınırının devlet ve loncalar tarafından belirlenmesi.' },
  { id: 'g23', term: 'Enderun', category: 'Kültür & Bilim', definition: 'Topkapı Sarayı içinde üst düzey devlet adamı ve yönetici yetiştiren saray okulu.' },
  { id: 'g24', term: 'Tahrir Defteri', category: 'Hukuk & Toprak', definition: 'Fethedilen bölgelerde nüfus, toprak ve vergi kaynaklarını kaydeden resmî defter; nişancı sorumluluğundadır.' },
  { id: 'g25', term: 'Kapitülasyon', category: 'Savaş & Diplomasi', definition: 'Bir devletin yabancı devletlere ticari, adli veya mali ayrıcalık tanıması; Lozan’da tamamen kaldırılmıştır.' },
  { id: 'g26', term: 'Ekber ve Erşed', category: 'Devlet & Yönetim', definition: 'I. Ahmet döneminde getirilen, hanedanın en yaşlı ve en olgun üyesinin tahta çıkmasını öngören veraset kuralı.' },
  { id: 'g27', term: 'Düyun-ı Umumiye', category: 'Savaş & Diplomasi', definition: 'Osmanlı’nın dış borçlarını ödeyememesi üzerine 1881’de kurulan ve devlet gelirlerine el koyan uluslararası idare.' },
  { id: 'g28', term: 'Meşrutiyet', category: 'Devlet & Yönetim', definition: 'Hükümdarın yetkilerinin bir anayasa ve halkın seçtiği meclis tarafından sınırlandırıldığı yönetim biçimi.' },
  { id: 'g29', term: 'Manda ve Himaye', category: 'Savaş & Diplomasi', definition: 'Sömürgeciliğin I. Dünya Savaşı sonrası yumuşatılmış biçimi; Erzurum ve Sivas Kongrelerinde kesin olarak reddedildi.' },
  { id: 'g30', term: 'Kuva-yı Milliye', category: 'Savaş & Diplomasi', definition: 'Mondros sonrası işgallere karşı halkın kendi imkânlarıyla oluşturduğu bölgesel gönüllü direniş birlikleri.' },
  { id: 'g31', term: 'Tekâlif-i Milliye', category: 'Savaş & Diplomasi', definition: 'Sakarya Savaşı öncesi ordunun ihtiyaçlarını karşılamak amacıyla Mustafa Kemal tarafından çıkarılan ulusal yükümlülük emirleri.' },
  { id: 'g32', term: 'Misak-ı Millî', category: 'Savaş & Diplomasi', definition: '28 Ocak 1920’de Son Osmanlı Mebusan Meclisi’nde kabul edilen, tam bağımsızlık ve millî sınırları çizen kararlar.' },
  { id: 'g33', term: 'Tevhid-i Tedrisat', category: 'Atatürk & İnkılap', definition: '3 Mart 1924’te çıkarılarak tüm eğitim kurumlarını Millî Eğitim Bakanlığı çatısı altında birleştiren kanun.' },
  { id: 'g34', term: 'Aşar Vergisi', category: 'Atatürk & İnkılap', definition: 'Osmanlı’da çiftçiden alınan ürün vergisi; 1925’te kaldırılması Halkçılık ve tarımsal kalkınma adımıdır.' },
  { id: 'g35', term: 'Kabotaj Kanunu', category: 'Atatürk & İnkılap', definition: '1926’da Türk karasularında yolcu ve yük taşıma hakkının yalnızca Türk vatandaşlarına verilmesini sağlayan yasa.' },
  { id: 'g36', term: 'Takrir-i Sükûn', category: 'Atatürk & İnkılap', definition: 'Şeyh Sait İsyanı sonrası 1925’te iç güvenliği sağlamak amacıyla çıkarılan olağanüstü dönem yasası.' },
  { id: 'g37', term: 'Ziggurat', category: 'İlk Çağ', definition: 'Sümerlerde tapınak, tahıl deposu, okul ve gözlemevi olarak kullanılan çok katlı mimari yapı.' },
  { id: 'g38', term: 'Pankuş Meclisi', category: 'İlk Çağ', definition: 'Hititlerde kralın yetkilerini danışma düzeyinde dengeleyen soylular meclisi.' },
  { id: 'g39', term: 'Polis (Şehir Devleti)', category: 'İlk Çağ', definition: 'Antik Yunan ve İyonya’da bağımsız siyasi yapıya sahip kent devleti.' },
  { id: 'g40', term: 'Satraplık', category: 'İlk Çağ', definition: 'Pers İmparatorluğu’nda merkezî yönetimi kolaylaştırmak için kurulan eyalet sistemi.' },
  { id: 'g41', term: 'Epigrafi', category: 'İlk Çağ', definition: 'Kitabeleri ve taş üzerindeki anıtsal yazıtları inceleyen tarihe yardımcı bilim.' },
  { id: 'g42', term: 'Nümizmatik', category: 'İlk Çağ', definition: 'Eski paraları (sikkeleri) inceleyerek devletlerin ekonomisi ve kronolojisi hakkında bilgi veren bilim.' },
  { id: 'g43', term: 'Soğuk Savaş', category: 'Savaş & Diplomasi', definition: 'II. Dünya Savaşı sonrası ABD ve SSCB blokları arasında doğrudan sıcak çatışmaya varmayan gerilim dönemi.' },
  { id: 'g44', term: 'Bağlantısızlar Hareketi', category: 'Savaş & Diplomasi', definition: '1955 Bandung Konferansı ile temeli atılan, ABD ve SSCB bloklarına katılmayan ülkelerin oluşturduğu diplomatik hat.' },
  { id: 'g45', term: 'Yumuşama (Detant)', category: 'Savaş & Diplomasi', definition: '1960’ların sonundan itibaren Doğu ve Batı blokları arasında nükleer silahlanma ve gerilimi azaltma süreci.' },
  { id: 'g46', term: 'Hegemonya / Merkantilizm', category: 'Savaş & Diplomasi', definition: 'Merkantilizm, devlet zenginliğini altın ve gümüş stokuna dayandıran Yeni Çağ Avrupa ekonomi anlayışıdır.' },
  { id: 'g47', term: 'Ayan', category: 'Devlet & Yönetim', definition: 'Osmanlı taşrasında yerel güç kazanan ve 1808 Sened-i İttifak ile varlıkları resmen tanınan ileri gelenler.' },
  { id: 'g48', term: 'Şer’i / Örfi Hukuk', category: 'Hukuk & Toprak', definition: 'Osmanlı’da dinî esaslara dayanan şer’i hukuk ile padişah fermanı ve geleneklere dayanan örfi hukukun birlikteliği.' },
];

export const TIMELINE_EVENTS: TimelineEvent[] = [
  { id: 't1', year: -1280, displayDate: 'MÖ 1280', title: 'Kadeş Antlaşması', era: 'İlk Çağ', significance: 'İlk yazılı barış antlaşması', summary: 'Hitit Kralı III. Hattuşili ile Mısır Firavunu II. Ramses arasında imzalandı.' },
  { id: 't2', year: -700, displayDate: 'MÖ 7. yy', title: 'Lidyalıların Parayı Bulması', era: 'İlk Çağ', significance: 'Ticarette takas sonu', summary: 'Sardes merkezli Lidyalılar elektron alaşımından ilk madeni parayı bastı.' },
  { id: 't3', year: -209, displayDate: 'MÖ 209', title: 'Onlu Sistem’in Kurulması', era: 'İlk Çağ', significance: 'Türk Kara Kuvvetleri kuruluşu', summary: 'Mete Han orduda onluk, yüzlük ve binlik düzenli teşkilatı oluşturdu.' },
  { id: 't4', year: 375, displayDate: 'MS 375', title: 'Kavimler Göçü', era: 'İlk Çağ', significance: 'Orta Çağ’ın başlangıcı', summary: 'Batı Hun göçü Avrupa’nın etnik haritasını değiştirdi ve Roma ikiye ayrıldı.' },
  { id: 't5', year: 552, displayDate: '552', title: 'I. Göktürk Devleti’nin Kuruluşu', era: 'İlk Çağ', significance: 'İlk Türk adlı devlet', summary: 'Bumin Kağan liderliğinde Ötüken merkezli olarak kuruldu.' },
  { id: 't6', year: 751, displayDate: '751', title: 'Talas Savaşı', era: 'Türk-İslam', significance: 'Türk-İslam etkileşimi', summary: 'Abbasiler ve Karluk Türkleri Çinlileri yendi; kâğıt batıya taşındı.' },
  { id: 't7', year: 1040, displayDate: '1040', title: 'Dandanakan Savaşı', era: 'Türk-İslam', significance: 'Büyük Selçuklu kuruluşu', summary: 'Selçuklular Gaznelileri yenerek Horasan’da bağımsız oldu.' },
  { id: 't8', year: 1071, displayDate: '1071', title: 'Malazgirt Zaferi', era: 'Türk-İslam', significance: 'Anadolu’nun kapıları açıldı', summary: 'Sultan Alparslan, Bizans İmparatoru Romen Diyojen’i yendi.' },
  { id: 't9', year: 1176, displayDate: '1176', title: 'Miryokefalon Savaşı', era: 'Türk-İslam', significance: 'Kesin Türk yurdu', summary: 'II. Kılıç Arslan’ın zaferi Bizans’ın Anadolu umudunu bitirdi.' },
  { id: 't10', year: 1243, displayDate: '1243', title: 'Kösedağ Savaşı', era: 'Türk-İslam', significance: 'İkinci Beylikler dönemi', summary: 'İlhanlılar karşısındaki yenilgi Anadolu Selçuklu’yu dağılma sürecine soktu.' },
  { id: 't11', year: 1299, displayDate: '1299 / 1302', title: 'Osmanlı Beyliği’nin Kuruluşu', era: 'Osmanlı', significance: 'Cihan devleti temeli', summary: 'Osman Bey Söğüt-Domaniç bölgesinde gaza anlayışıyla beyliği büyüttü.' },
  { id: 't12', year: 1402, displayDate: '1402', title: 'Ankara Savaşı', era: 'Osmanlı', significance: 'Fetret Devri', summary: 'Timur ile Yıldırım Bayezid savaştı; İstanbul’un fethi 50 yıl gecikti.' },
  { id: 't13', year: 1453, displayDate: '1453', title: 'İstanbul’un Fethi', era: 'Osmanlı', significance: 'Orta Çağ kapandı', summary: 'II. Mehmet Bizans’a son verdi; Yeni Çağ başladı.' },
  { id: 't14', year: 1517, displayDate: '1517', title: 'Ridaniye Savaşı', era: 'Osmanlı', significance: 'Hilafet Osmanlı’da', summary: 'Yavuz Sultan Selim Memlük Devleti’ni yıkarak Baharat Yolu’nu ele geçirdi.' },
  { id: 't15', year: 1538, displayDate: '1538', title: 'Preveze Deniz Zaferi', era: 'Osmanlı', significance: 'Akdeniz Türk gölü', summary: 'Barbaros Hayreddin Paşa Haçlı donanmasını yendi.' },
  { id: 't16', year: 1699, displayDate: '1699', title: 'Karlofça Antlaşması', era: 'Osmanlı', significance: 'İlk büyük toprak kaybı', summary: 'Gerileme Dönemi başladı; Osmanlı Avrupa’da savunmaya çekildi.' },
  { id: 't17', year: 1774, displayDate: '1774', title: 'Küçük Kaynarca Antlaşması', era: 'Osmanlı', significance: 'Kırım’ın kaybı', summary: 'Osmanlı ilk kez savaş tazminatı ödedi ve Kırım bağımsız oldu.' },
  { id: 't18', year: 1808, displayDate: '1808', title: 'Sened-i İttifak', era: 'Osmanlı', significance: 'İlk yetki sınırlaması', summary: 'II. Mahmut ile ayanlar arasında imzalandı.' },
  { id: 't19', year: 1839, displayDate: '1839', title: 'Tanzimat Fermanı', era: 'Osmanlı', significance: 'Hukuk üstünlüğü', summary: 'Gülhane Hatt-ı Hümâyunu ile can, mal ve namus güvencesi getirildi.' },
  { id: 't20', year: 1876, displayDate: '1876', title: 'I. Meşrutiyet & Kanun-ı Esasi', era: 'Osmanlı', significance: 'İlk Türk anayasası', summary: 'Halk sınırlı temsil hakkıyla ilk kez yönetime katıldı.' },
  { id: 't21', year: 1918, displayDate: '30 Ekim 1918', title: 'Mondros Ateşkes Antlaşması', era: 'Millî Mücadele & İnkılap', significance: 'İşgallerin başlangıcı', summary: '7. ve 24. maddeler Anadolu’yu işgale açık hâle getirdi.' },
  { id: 't22', year: 1919.38, displayDate: '19 Mayıs 1919', title: 'Samsun’a Çıkış', era: 'Millî Mücadele & İnkılap', significance: 'Millî Mücadele başlangıcı', summary: 'Mustafa Kemal Paşa kurtuluş meşalesini Anadolu’da yaktı.' },
  { id: 't23', year: 1919.56, displayDate: '23 Temmuz 1919', title: 'Erzurum Kongresi', era: 'Millî Mücadele & İnkılap', significance: 'Vatan bir bütündür', summary: 'Toplanışı bölgesel, kararları ulusal ilk kongre oldu.' },
  { id: 't24', year: 1919.68, displayDate: '4 Eylül 1919', title: 'Sivas Kongresi', era: 'Millî Mücadele & İnkılap', significance: 'Cemiyetler birleşti', summary: 'Manda kesin reddedildi, Temsil Heyeti tüm yurdu kapsadı.' },
  { id: 't25', year: 1920.31, displayDate: '23 Nisan 1920', title: 'TBMM’nin Açılması', era: 'Millî Mücadele & İnkılap', significance: 'Millî egemenlik', summary: 'Kurucu meclis Ankara’da yasama ve yürütme yetkisini devraldı.' },
  { id: 't26', year: 1921.65, displayDate: '23 Ağustos 1921', title: 'Sakarya Meydan Muharebesi', era: 'Millî Mücadele & İnkılap', significance: 'Dönüm noktası', summary: '22 gün süren muharebe sonunda Yunan taarruzu kırıldı.' },
  { id: 't27', year: 1922.66, displayDate: '26 Ağustos 1922', title: 'Büyük Taarruz', era: 'Millî Mücadele & İnkılap', significance: 'Kesin zafer', summary: 'Anadolu’daki işgal orduları tamamen mağlup edildi.' },
  { id: 't28', year: 1922.83, displayDate: '1 Kasım 1922', title: 'Saltanatın Kaldırılması', era: 'Millî Mücadele & İnkılap', significance: 'İkili başlık bitti', summary: 'Lozan öncesi temsil tekilliği sağlandı.' },
  { id: 't29', year: 1923.56, displayDate: '24 Temmuz 1923', title: 'Lozan Barış Antlaşması', era: 'Millî Mücadele & İnkılap', significance: 'Bağımsızlık tescili', summary: 'Kapitülasyonlar kalktı, uluslararası tanınma tamamlandı.' },
  { id: 't30', year: 1923.82, displayDate: '29 Ekim 1923', title: 'Cumhuriyetin İlanı', era: 'Millî Mücadele & İnkılap', significance: 'Rejim kesinleşti', summary: 'Kabine sistemine geçildi; ilk Cumhurbaşkanı Mustafa Kemal oldu.' },
  { id: 't31', year: 1924.17, displayDate: '3 Mart 1924', title: 'Hilafetin Kaldırılması ve Tevhid-i Tedrisat', era: 'Millî Mücadele & İnkılap', significance: 'Laik ve millî eğitim', summary: 'Eğitim birleştirildi, laik devlet düzenine geçildi.' },
  { id: 't32', year: 1928.84, displayDate: '1 Kasım 1928', title: 'Harf İnkılabı', era: 'Millî Mücadele & İnkılap', significance: 'Okuryazarlık hamlesi', summary: 'Latin esaslı yeni Türk alfabesi kabul edildi.' },
  { id: 't33', year: 1934.93, displayDate: '5 Aralık 1934', title: 'Kadınlara Seçme ve Seçilme Hakkı', era: 'Millî Mücadele & İnkılap', significance: 'Siyasal eşitlik', summary: 'Türk kadını birçok Avrupa ülkesinden önce meclis hakkı kazandı.' },
  { id: 't34', year: 1936.55, displayDate: '20 Temmuz 1936', title: 'Montrö Boğazlar Sözleşmesi', era: 'Çağdaş Dünya', significance: 'Boğazlarda tam egemenlik', summary: 'Boğazlar Komisyonu kaldırıldı.' },
  { id: 't35', year: 1955, displayDate: '1955', title: 'Bandung Konferansı', era: 'Çağdaş Dünya', significance: 'Bağlantısızlar doğdu', summary: 'Asya ve Afrika ülkeleri blok dışı üçüncü hattı başlattı.' },
  { id: 't36', year: 1991, displayDate: '1991', title: 'SSCB’nin Dağılması', era: 'Çağdaş Dünya', significance: 'Soğuk Savaş sonu', summary: 'Türk Cumhuriyetleri bağımsızlığını ilan etti.' },
];

export const MAP_PERIODS: MapPeriod[] = [
  {
    id: 'milli-mucadele-atlas',
    label: 'Millî Mücadele',
    span: '1919 – 1922',
    description:
      'Samsun’dan başlayan kongreler zinciri ve Doğu, Güney, Batı cephelerindeki kritik durakları keşfet.',
    nodes: [
      { id: 'samsun', title: 'Samsun', date: '19 Mayıs 1919', x: 580, y: 120, kind: 'kongre', summary: 'Mustafa Kemal Paşa 9. Ordu Müfettişi olarak Anadolu’ya ayak bastı.', highlight: 'Direnişin fiilî başlangıcı.' },
      { id: 'amasya', title: 'Amasya', date: '22 Haziran 1919', x: 555, y: 170, kind: 'kongre', summary: 'Millî Mücadele’nin amaç, gerekçe ve yöntemini ilan eden genelge yayımlandı.', highlight: 'Millî egemenlik ilk kez vurgulandı.' },
      { id: 'erzurum', title: 'Erzurum', date: '23 Temmuz 1919', x: 770, y: 195, kind: 'kongre', summary: 'Millî sınırlar içinde vatanın bölünmez bütünlüğü kararlaştırıldı.', highlight: 'Toplanışı bölgesel, kararları ulusal.' },
      { id: 'sivas', title: 'Sivas', date: '4 Eylül 1919', x: 615, y: 235, kind: 'kongre', summary: 'Tüm yararlı cemiyetler Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti’nde birleşti.', highlight: 'Manda kesin olarak reddedildi.' },
      { id: 'ankara', title: 'Ankara (TBMM)', date: '23 Nisan 1920', x: 405, y: 210, kind: 'başkent', summary: 'Yeni Türk devletinin kalbi ve Millî Mücadele’nin yönetim merkezi oldu.', highlight: 'Kurucu meclis açıldı.' },
      { id: 'inonu', title: 'İnönü & Sakarya', date: '1921', x: 270, y: 235, kind: 'savaş', summary: 'I. ve II. İnönü savunmaları ile Sakarya Meydan Muharebesi Batı Cephesi’ni çevirdi.', highlight: 'Gazi ve Mareşal unvanı verildi.' },
      { id: 'dumlupinar', title: 'Dumlupınar / İzmir', date: '30 Ağustos – 9 Eylül 1922', x: 160, y: 295, kind: 'savaş', summary: 'Büyük Taarruz ile Yunan ordusu mağlup edilerek İzmir kurtarıldı.', highlight: 'Askerî safha kesin zaferle kapandı.' },
      { id: 'gumru', title: 'Gümrü (Doğu Cephesi)', date: '3 Aralık 1920', x: 865, y: 160, kind: 'antlaşma', summary: 'Kazım Karabekir komutasındaki 15. Kolordu sonrası Ermenistan ile imzalandı.', highlight: 'TBMM’nin ilk siyasi başarısı.' },
      { id: 'maraş', title: 'Antep – Maraş – Urfa', date: '1920 – 1921', x: 630, y: 375, kind: 'savaş', summary: 'Kuva-yı Milliye ruhuyla yürütülen bölgesel savunmalar Fransız işgalini kırdı.', highlight: 'Ankara Antlaşması (1921) ile kapandı.' },
    ],
    routes: [
      { from: 'samsun', to: 'amasya' },
      { from: 'amasya', to: 'erzurum' },
      { from: 'erzurum', to: 'sivas' },
      { from: 'sivas', to: 'ankara' },
      { from: 'ankara', to: 'inonu', dashed: true },
      { from: 'inonu', to: 'dumlupinar' },
    ],
  },
  {
    id: 'osmanli-yukselme-atlas',
    label: 'Osmanlı Fetihleri',
    span: '1299 – 1571',
    description:
      'Söğüt’ten cihan imparatorluğuna uzanan başkent değişimleri ve kıtalararası fetih durakları.',
    nodes: [
      { id: 'bursa', title: 'Bursa', date: '1326', x: 245, y: 195, kind: 'başkent', summary: 'Orhan Bey tarafından fethedilen ilk büyük başkent; ilk gümüş para burada basıldı.', highlight: 'İpek ticaretinin merkezi.' },
      { id: 'edirne', title: 'Edirne', date: '1361', x: 155, y: 130, kind: 'başkent', summary: 'Balkan fetihlerini yönetmek için uzun süre başkentlik yaptı.', highlight: 'Rumeli’ye açılan kapı.' },
      { id: 'istanbul', title: 'İstanbul (Konstantiniyye)', date: '29 Mayıs 1453', x: 240, y: 145, kind: 'başkent', summary: 'II. Mehmet tarafından fethedilerek imparatorluğun ebedi başkenti oldu.', highlight: 'Orta Çağ kapandı, Yeni Çağ başladı.' },
      { id: 'trabzon', title: 'Trabzon', date: '1461', x: 705, y: 140, kind: 'savaş', summary: 'Trabzon Rum İmparatorluğu’na son verilerek Karadeniz’de üstünlük sağlandı.', highlight: 'İpek Yolu güvenliği.' },
      { id: 'caldiran', title: 'Çaldıran', date: '1514', x: 855, y: 245, kind: 'savaş', summary: 'Yavuz Sultan Selim Safevi tehlikesini doğudan uzaklaştırdı.', highlight: 'Doğu Anadolu güvence altına alındı.' },
      { id: 'ridaniye', title: 'Mısır / Ridaniye', date: '1517', x: 465, y: 460, kind: 'antlaşma', summary: 'Memlük Devleti’ne son verildi; Baharat Yolu ve hilafet Osmanlı’ya geçti.', highlight: 'Hazine ve kutsal emanetler.' },
      { id: 'preveze', title: 'Preveze', date: '1538', x: 65, y: 280, kind: 'savaş', summary: 'Barbaros Hayreddin Paşa Haçlı donanmasını yenerek Akdeniz hâkimiyetini kurdu.', highlight: 'Akdeniz bir Türk gölü oldu.' },
      { id: 'kibris', title: 'Kıbrıs', date: '1571', x: 470, y: 390, kind: 'bölge', summary: 'Doğu Akdeniz ticaret güvenliği tamamlandı; ardından İnebahtı yaşandı.', highlight: 'Stratejik ada üssü.' },
    ],
    routes: [
      { from: 'bursa', to: 'edirne' },
      { from: 'edirne', to: 'istanbul' },
      { from: 'istanbul', to: 'trabzon', dashed: true },
      { from: 'istanbul', to: 'caldiran' },
      { from: 'caldiran', to: 'ridaniye' },
      { from: 'istanbul', to: 'preveze', dashed: true },
    ],
  },
  {
    id: 'selcuklu-atlas',
    label: 'Anadolu Selçuklu',
    span: '1071 – 1243',
    description:
      'Malazgirt sonrası Anadolu’nun Türkleşmesi, başkentler, ticaret limanları ve kırılma savaşları.',
    nodes: [
      { id: 'malazgirt', title: 'Malazgirt', date: '26 Ağustos 1071', x: 810, y: 235, kind: 'savaş', summary: 'Büyük Selçuklu zaferi Anadolu’nun kapılarını Türklere açtı.', highlight: 'İlk Anadolu Beylikleri doğdu.' },
      { id: 'iznik', title: 'İznik', date: '1075', x: 265, y: 175, kind: 'başkent', summary: 'Süleyman Şah tarafından kurulan ilk Türkiye Selçuklu başkenti.', highlight: 'I. Haçlı Seferi sonrası taşındı.' },
      { id: 'konya', title: 'Konya', date: '1097', x: 380, y: 300, kind: 'başkent', summary: 'Kültür, mimari ve ilim merkezi hâline gelen kalıcı başkent.', highlight: 'Mevlâna ve medreseler kenti.' },
      { id: 'miryokefalon', title: 'Miryokefalon', date: '1176', x: 260, y: 295, kind: 'savaş', summary: 'II. Kılıç Arslan Bizans ordusunu pusuda mağlup etti.', highlight: 'Anadolu kesin Türk yurdu oldu.' },
      { id: 'sinop', title: 'Sinop', date: '1214', x: 525, y: 105, kind: 'bölge', summary: 'Karadeniz’de fethedilen ilk önemli liman ve tersane üssü.', highlight: 'Uluslararası ticaret kapısı.' },
      { id: 'antalya', title: 'Antalya / Alanya', date: '1207 – 1221', x: 300, y: 390, kind: 'bölge', summary: 'Akdeniz’e açılarak Venedik ve Kıbrıs tüccarlarıyla devlet sigortalı ticaret başladı.', highlight: 'Alaaddin Keykubat dönemi.' },
      { id: 'kosedag', title: 'Kösedağ', date: '1243', x: 675, y: 210, kind: 'savaş', summary: 'İlhanlı Moğollarına karşı alınan yenilgi merkezi otoriteyi yıktı.', highlight: 'İkinci Beylikler dönemi.' },
    ],
    routes: [
      { from: 'malazgirt', to: 'iznik', dashed: true },
      { from: 'iznik', to: 'konya' },
      { from: 'konya', to: 'sinop', dashed: true },
      { from: 'konya', to: 'antalya', dashed: true },
      { from: 'konya', to: 'miryokefalon' },
      { from: 'konya', to: 'kosedag' },
    ],
  },
  {
    id: 'turk-islam-atlas',
    label: 'Türk-İslam Havzası',
    span: '751 – 1157',
    description:
      'Maveraünnehir’den İran ve Anadolu’ya uzanan büyük kültür, ticaret ve savaş koridoru.',
    nodes: [
      { id: 'talas', title: 'Talas', date: '751', x: 865, y: 165, kind: 'savaş', summary: 'Karluk Türkleri ve Abbasilerin Çin’e karşı kazandığı tarihi savaş.', highlight: 'Türk-İslam yakınlaşması başladı.' },
      { id: 'balasagun', title: 'Balasagun (Karahanlı)', date: '840', x: 840, y: 110, kind: 'başkent', summary: 'Yusuf Has Hacib’in Kutadgu Bilig eserini doğuran ilim merkezi.', highlight: 'İlk Türk-İslam devleti.' },
      { id: 'dandanakan', title: 'Dandanakan', date: '1040', x: 685, y: 245, kind: 'savaş', summary: 'Selçuklular Gaznelileri yenerek bağımsızlıklarını ilan etti.', highlight: 'Büyük Selçuklu kuruluşu.' },
      { id: 'isfahan', title: 'Rey & İsfahan', date: '1043 – 1072', x: 560, y: 315, kind: 'başkent', summary: 'Nizamülmülk döneminde bilim, rasathane ve Nizamiye Medreselerinin merkezi.', highlight: 'Altın çağ yönetimi.' },
      { id: 'bagdat', title: 'Bağdat', date: '1055', x: 430, y: 345, kind: 'antlaşma', summary: 'Tuğrul Bey halifeyi Büveyhoğulları baskısından kurtardı; "Doğunun ve Batının Sultanı" oldu.', highlight: 'Siyasi güç Türklerde toplandı.' },
      { id: 'pasinler', title: 'Pasinler', date: '1048', x: 340, y: 195, kind: 'savaş', summary: 'Selçuklular ile Bizans arasında Anadolu için yapılan ilk büyük savaş.', highlight: 'Anadolu keşif seferi.' },
      { id: 'malazgirt2', title: 'Malazgirt', date: '1071', x: 315, y: 240, kind: 'savaş', summary: 'Anadolu’yu Türk yurdu hâline getiren en büyük dönüm noktası.', highlight: 'Türkiye tarihinin başlangıcı.' },
    ],
    routes: [
      { from: 'balasagun', to: 'talas', dashed: true },
      { from: 'talas', to: 'dandanakan' },
      { from: 'dandanakan', to: 'isfahan' },
      { from: 'isfahan', to: 'bagdat' },
      { from: 'isfahan', to: 'pasinler', dashed: true },
      { from: 'pasinler', to: 'malazgirt2' },
    ],
  },
];
