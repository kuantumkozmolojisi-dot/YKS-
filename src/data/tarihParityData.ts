// Soner Ardıç Tarih parity content:
// 1. Mini reinforcement activities per unit (Doğru/Yanlış)
// 2. "Seyyah" historical route journey game stops
// 3. Open-ended written exam prep scenarios ("Yazılı Provaları")

export interface UnitMiniCheck {
  unitId: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export const UNIT_MINI_CHECKS: Record<string, UnitMiniCheck[]> = {
  'ilk-cag': [
    {
      unitId: 'ilk-cag',
      statement: 'Yazının bulunmasıyla birlikte Tarih Öncesi Devirler sona erip Tarihi Devirler başlamıştır.',
      isTrue: true,
      explanation: 'Doğru. MÖ 3200’lerde Sümerlerin çivi yazısını bulması Tarihi Çağların başlangıcı kabul edilir.',
    },
    {
      unitId: 'ilk-cag',
      statement: 'Hititlerdeki Pankuş Meclisi, kralın yetkilerini sınırlayan ilk meclislerden biri sayılır.',
      isTrue: true,
      explanation: 'Doğru. Soylulardan oluşan Pankuş Meclisi, Hititlerde kralın kararlarını denetleyici rol üstlenmiştir.',
    },
  ],
  'ilk-turk': [
    {
      unitId: 'ilk-turk',
      statement: 'Orhun Yazıtları, Türk tarihinin ve edebiyatının bilinen ilk yazılı belgeleridir.',
      isTrue: true,
      explanation: 'Doğru. II. Göktürk (Kutluk) Devleti dönemine ait Orhun Abideleri Türk adının geçtiği ilk Türkçe metinlerdir.',
    },
    {
      unitId: 'ilk-turk',
      statement: 'Uygurlarda görülen Mani Dini Türklerin savaşçı ve göçebe yaşam tarzını daha da güçlendirmiştir.',
      isTrue: false,
      explanation: 'Yanlış. Maniheizmin et yemeyi ve savaşmayı yasaklaması Uygurları yerleşik hayata ve sanat-tarım faaliyetlerine yönlendirmiştir.',
    },
  ],
  'turk-islam': [
    {
      unitId: 'turk-islam',
      statement: 'Karahanlılar, İslamiyet’i resmi din olarak kabul etmelerine rağmen Türkçeyi devlet dili olarak korumuşlardır.',
      isTrue: true,
      explanation: 'Doğru. Karahanlılar millî benliklerini koruyarak Türkçeyi resmi dil ve edebiyat dili olarak sürdürmüşlerdir.',
    },
    {
      unitId: 'turk-islam',
      statement: 'Büyük Selçuklu Devleti’nde uygulanan ikta sistemi hazineden nakit para çıkmadan düzenli ordu beslemeyi sağlamıştır.',
      isTrue: true,
      explanation: 'Doğru. İkta gelirleriyle hem taşrada güvenlik sağlanmış hem de devlete mali yük bindirmeden sipahi ordusu oluşturulmuştur.',
    },
  ],
  'turkiye-selcuklu': [
    {
      unitId: 'turkiye-selcuklu',
      statement: '1176 Miryokefalon Savaşı ile Bizans’ın Türkleri Anadolu’dan atma ümidi kesin olarak sona ermiştir.',
      isTrue: true,
      explanation: 'Doğru. Miryokefalon, Anadolu’nun kesin Türk yurdu olduğunu belgeleyen “Yurt Tutan” savaşıdır.',
    },
    {
      unitId: 'turkiye-selcuklu',
      statement: '1243 Kösedağ Savaşı sonrasında Anadolu Türk siyasi birliği ilk kez kurulmuştur.',
      isTrue: false,
      explanation: 'Yanlış. Kösedağ yenilgisi Anadolu Selçuklu otoritesini zayıflatmış ve II. Beylikler Dönemi’ni başlatmıştır.',
    },
  ],
  'osmanli-kurulus-yukselme': [
    {
      unitId: 'osmanli-kurulus-yukselme',
      statement: 'Osmanlı’nın Balkanlarda uyguladığı istimalet politikası, fethedilen halklara hoşgörü ve adaletle yaklaşmayı ifade eder.',
      isTrue: true,
      explanation: 'Doğru. İstimalet sayesinde Balkanlarda kalıcı egemenlik ve toplumsal huzur sağlanmıştır.',
    },
    {
      unitId: 'osmanli-kurulus-yukselme',
      statement: 'İstanbul’un Fethi ile İpek Yolu’nun önemli kolları Osmanlı denetimine geçmiş ve Avrupa’da coğrafi keşiflerin zemini hazırlanmıştır.',
      isTrue: true,
      explanation: 'Doğru. Ticaret yollarının kontrolünün değişmesi Avrupalıları yeni deniz yolları aramaya itmiştir.',
    },
  ],
  'osmanli-degisim-dagilma': [
    {
      unitId: 'osmanli-degisim-dagilma',
      statement: '1699 Karlofça Antlaşması, Osmanlı’nın Batı’da ilk kez büyük çapta toprak kaybettiği antlaşmadır.',
      isTrue: true,
      explanation: 'Doğru. Karlofça ile Osmanlı’da gerileme/savunma dönemi başlamıştır.',
    },
    {
      unitId: 'osmanli-degisim-dagilma',
      statement: 'Lale Devri ıslahatlarında ağırlıklı olarak yeni Avrupa tarzı ordular kurulmuştur.',
      isTrue: false,
      explanation: 'Yanlış. Lale Devri’nde askeri ıslahat yapılmamış; matbaa, kütüphane, çiçek aşısı gibi kültürel ve sivil yenilikler öne çıkmıştır.',
    },
  ],
  'milli-mucadele': [
    {
      unitId: 'milli-mucadele',
      statement: 'Erzurum Kongresi’nde “Manda ve himaye kabul edilemez” kararı ilk kez dile getirilmiştir.',
      isTrue: true,
      explanation: 'Doğru. Manda ve himaye ilk kez Erzurum’da reddedilmiş, Sivas Kongresi’nde kesin olarak reddedilmiştir.',
    },
    {
      unitId: 'milli-mucadele',
      statement: 'Amasya Genelgesi, Millî Mücadele’nin gerekçesini, amacını ve yöntemini belirten ilk resmi metindir.',
      isTrue: true,
      explanation: 'Doğru. “Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır” ilkesiyle yöntem ortaya konmuştur.',
    },
  ],
  'inkilap-cagdas': [
    {
      unitId: 'inkilap-cagdas',
      statement: 'Tevhid-i Tedrisat Kanunu ile eğitim-öğretim birleştirilerek çağdaş ve laik eğitime geçilmiştir.',
      isTrue: true,
      explanation: 'Doğru. 3 Mart 1924 tarihli bu kanun tüm okulları Millî Eğitim Bakanlığı çatısı altında toplamıştır.',
    },
    {
      unitId: 'inkilap-cagdas',
      statement: 'Devletçilik ilkesi özel teşebbüsü tamamen yasaklayan katı bir ekonomik modeldir.',
      isTrue: false,
      explanation: 'Yanlış. Atatürk’ün devletçiliği özel sermayeyi destekleyen, ancak yetersiz kaldığı stratejik alanlarda devletin yatırım yapmasını öngören karma modeldir.',
    },
  ],
};

export interface SeyyahStop {
  id: string;
  order: number;
  city: string;
  era: string;
  story: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  rewardAkce: number;
}

export const SEYYAH_STOPS: SeyyahStop[] = [
  {
    id: 'orta-asya',
    order: 1,
    city: 'Ötüken',
    era: 'İlk Türk Devletleri',
    story: 'Bozkırın rüzgarında kurultay çadırları kurulmuş. Kağan, kut anlayışıyla boyları birleştiriyor.',
    question: 'İlk Türk devletlerinde devlet işlerinin görüşülüp karara bağlandığı meclis aşağıdakilerden hangisidir?',
    options: ['Divan-ı Hümayun', 'Kurultay (Toy)', 'Meşveret Meclisi', 'Lonca', 'Enderun'],
    correctIndex: 1,
    explanation: 'İlk Türk devletlerinde siyasi, ekonomik ve askeri kararlar Kurultay (Toy / Kengeş) adı verilen mecliste görüşülürdü.',
    rewardAkce: 15,
  },
  {
    id: 'bagdat',
    order: 2,
    city: 'Bağdat',
    era: 'Büyük Selçuklu',
    story: 'Dicle kıyısındaki Nizamiye Medreselerinde bilim ve hukuk yükseliyor. Sultan Tuğrul Bey yeni bir dönem başlatıyor.',
    question: 'Tuğrul Bey’in Abbasi halifesini Şii Büveyhoğulları baskısından kurtarması üzerine aldığı ünvan hangisidir?',
    options: ['Sultan-ı İklim-i Rum', 'Doğunun ve Batının Sultanı', 'Fatih', 'Hüdavendigar', 'Yavuz'],
    correctIndex: 1,
    explanation: 'Halife, 1055 Bağdat Seferi sonrasında Tuğrul Bey’e “Doğunun ve Batının Sultanı” ünvanını vererek siyasi yetkisini devretmiştir.',
    rewardAkce: 15,
  },
  {
    id: 'malazgirt',
    order: 3,
    city: 'Malazgirt',
    era: 'Anadolu’nun Kapısı',
    story: '1071 yazı. Sultan Alparslan’ın ordusu Doğu Anadolu ovasında Bizans ordusunun karşısında saf tutmuş.',
    question: 'Malazgirt Savaşı’nın Türk tarihindeki en temel sonucu nedir?',
    options: [
      'İstanbul fethedildi',
      'Anadolu’nun kapıları Türklere açıldı',
      'Viyana kuşatıldı',
      'Mısır Osmanlı’ya katıldı',
      'Halifelik Osmanlı’ya geçti',
    ],
    correctIndex: 1,
    explanation: '1071 Malazgirt Zaferi ile Anadolu’nun kapıları Türklere açılmış ve I. Beylikler Dönemi başlamıştır.',
    rewardAkce: 20,
  },
  {
    id: 'konya',
    order: 4,
    city: 'Konya',
    era: 'Anadolu Selçuklu',
    story: 'Kervansaraylar dolup taşıyor. Mevlana’nın şehri Konya, Anadolu Selçuklu’nun ilim ve ticaret başkenti.',
    question: 'Anadolu Selçuklu Devleti’nin ticareti canlandırmak için tüccarlara devlet garantisi sunan uygulaması hangisidir?',
    options: ['Devşirme', 'Devlet sigortacılığı (tazminat)', 'İltizam', 'Müsadere', 'Malikane'],
    correctIndex: 1,
    explanation: 'Anadolu Selçuklu Devleti, kervanların uğradığı zararları hazineden karşılayarak tarihteki ilk devlet sigortacılığını uygulamıştır.',
    rewardAkce: 20,
  },
  {
    id: 'bursa',
    order: 5,
    city: 'Bursa',
    era: 'Osmanlı Kuruluş',
    story: 'Uludağ eteklerinde Orhan Bey dönemi. Düzenli ordu ve ilk medrese kuruluşlarıyla beylik devlete dönüşüyor.',
    question: 'Osmanlı Devleti’nin ilk düzenli ordusu aşağıdakilerden hangisidir?',
    options: ['Yeniçeri Ocağı', 'Yaya ve Müsellem', 'Nizam-ı Cedid', 'Asakir-i Mansure', 'Akıncılar'],
    correctIndex: 1,
    explanation: 'Orhan Bey döneminde kurulan Yaya ve Müsellem birlikleri Osmanlı’nın ilk düzenli askeri teşkilatıdır.',
    rewardAkce: 20,
  },
  {
    id: 'istanbul',
    order: 6,
    city: 'İstanbul',
    era: 'Osmanlı Yükseliş',
    story: '29 Mayıs 1453 sabahı. Haliç’te gemiler karadan yürütülmüş, surlar aşılmış ve bir çağ kapanıp yenisi açılıyor.',
    question: 'İstanbul’un Fethi’nin dünya tarihi açısından en önemli sonuçlarından biri nedir?',
    options: [
      'Orta Çağ’ın kapanıp Yeni Çağ’ın başlaması',
      'Fransız İhtilali’nin çıkması',
      'Sanayi Devrimi’nin başlaması',
      'Haçlı Seferlerinin sona ermesi',
      'Talas Savaşı’nın kazanılması',
    ],
    correctIndex: 0,
    explanation: 'Doğu Roma’nın (Bizans) yıkılmasıyla Orta Çağ kapanmış ve Yeni Çağ başlamıştır.',
    rewardAkce: 25,
  },
  {
    id: 'canakkale',
    order: 7,
    city: 'Çanakkale',
    era: 'I. Dünya Savaşı',
    story: '1915 baharı. Nusret Mayın Gemisi boğaza sızmış; Conkbayırı ve Anafartalar’da destan yazılıyor.',
    question: 'Çanakkale Cephesi’ndeki zaferin uluslararası sonuçlarından biri aşağıdakilerden hangisidir?',
    options: [
      'I. Dünya Savaşı’nın uzaması ve Rusya’ya yardımın engellenmesi',
      'Osmanlı’nın savaşı kazanması',
      'Mısır’ın geri alınması',
      'Sevr’in imzalanması',
      'Balkan Savaşlarının başlaması',
    ],
    correctIndex: 0,
    explanation: 'Boğazların geçilememesi İtilaf Devletlerinin Rusya’ya yardım göndermesini engellemiş ve savaş yaklaşık 2 yıl uzamıştır.',
    rewardAkce: 25,
  },
  {
    id: 'samsun',
    order: 8,
    city: 'Samsun',
    era: 'Millî Mücadele',
    story: '19 Mayıs 1919. Bandırma Vapuru iskeleye yanaşıyor; Anadolu’da bağımsızlık meşalesi yanıyor.',
    question: 'Millî Mücadele’nin gerekçesi, amacı ve yöntemi ilk kez hangi belge ile millete duyurulmuştur?',
    options: ['Misak-ı Millî', 'Amasya Genelgesi', 'Sivas Kongresi', 'Mudanya Ateşkesi', 'Lozan Antlaşması'],
    correctIndex: 1,
    explanation: '22 Haziran 1919 Amasya Genelgesi ile Kurtuluş Savaşı’nın programı ve yöntemi ilan edilmiştir.',
    rewardAkce: 30,
  },
  {
    id: 'ankara',
    order: 9,
    city: 'Ankara',
    era: 'Türkiye Cumhuriyeti',
    story: '29 Ekim 1923. Ulus’ta Meclis önünde Cumhuriyet ilanı yankılanıyor; yolculuğun zirve durağına ulaştın.',
    question: 'Türkiye Cumhuriyeti’nin uluslararası alanda tam bağımsızlığının ve tapu senedinin tescillendiği antlaşma hangisidir?',
    options: ['Mondros Ateşkesi', 'Gümrü Antlaşması', 'Lozan Barış Antlaşması', 'Kars Antlaşması', 'Ankara Antlaşması'],
    correctIndex: 2,
    explanation: '24 Temmuz 1923 Lozan Barış Antlaşması yeni Türk devletinin bağımsızlığını tüm dünyaya kabul ettirmiştir.',
    rewardAkce: 40,
  },
];

export interface WrittenScenario {
  id: string;
  grade: string;
  topic: string;
  prompt: string;
  rubricKeywords: string[];
  modelAnswer: string;
}

export const WRITTEN_SCENARIOS: WrittenScenario[] = [
  {
    id: 'yz-1',
    grade: 'TYT / 9. Sınıf',
    topic: 'İlk Türk Devletleri',
    prompt: 'Kut anlayışının Türk devletlerinin siyasi istikrarına olumlu ve olumsuz etkilerini birer cümleyle açıklayınız.',
    rubricKeywords: ['Meşruiyet / itaat', 'Veraset belirsizliği', 'Taht kavgaları'],
    modelAnswer:
      'Olumlu etkisi: Hükümdara yönetme yetkisinin Tanrı tarafından verildiğine inanılması devlete bağlılığı ve otoriteyi güçlendirmiştir. Olumsuz etkisi: Kanın tüm hanedan üyelerinde bulunduğu düşüncesi kesin bir veraset sistemi oluşturmadığından taht kavgalarına ve devletlerin kısa ömürlü olmasına yol açmıştır.',
  },
  {
    id: 'yz-2',
    grade: 'TYT / 10. Sınıf',
    topic: 'Osmanlı Kültür & Medeniyet',
    prompt: 'Osmanlı Devleti’nde uygulanan tımar sisteminin devlete sağladığı üç temel faydayı yazınız.',
    rubricKeywords: ['Hazineden para çıkmadan ordu', 'Üretimde süreklilik', 'Taşrada güvenlik / otorite'],
    modelAnswer:
      '1) Hazineden nakit para harcanmadan güçlü bir sipahi ordusu yetiştirilmiştir. 2) Toprağın boş kalması önlenerek tarımsal üretimde süreklilik sağlanmıştır. 3) Tımarlı sipahiler bulundukları bölgede güvenliği koruyup devlet otoritesini taşraya taşımıştır.',
  },
  {
    id: 'yz-3',
    grade: 'AYT / 10. Sınıf',
    topic: 'İstanbul’un Fethi',
    prompt: 'İstanbul’un Fethi’nin dünya tarihini değiştiren iki önemli sonucunu gerekçesiyle belirtiniz.',
    rubricKeywords: ['Orta Çağ - Yeni Çağ', 'Ticaret yolları / Coğrafi Keşifler', 'Rönesans / feodalite'],
    modelAnswer:
      '1) Doğu Roma İmparatorluğu’nun yıkılmasıyla Orta Çağ sona ermiş ve Yeni Çağ başlamıştır. 2) Büyük topların surları yıkabileceğinin görülmesi Avrupa’da feodalitenin zayıflamasına hız kazandırmış; ticaret yollarının Osmanlı denetimine girmesi de Coğrafi Keşiflere zemin hazırlamıştır.',
  },
  {
    id: 'yz-4',
    grade: 'AYT / 11. Sınıf',
    topic: 'Islahatlar & Tanzimat',
    prompt: 'Tanzimat Fermanı (1839) ile Islahat Fermanı (1856) arasındaki temel kapsam farkını açıklayınız.',
    rubricKeywords: ['Tüm tebaa', 'Gayrimüslim ayrıcalıkları', 'Hukuk devleti'],
    modelAnswer:
      'Tanzimat Fermanı Müslüman ve gayrimüslim ayrımı yapmadan tüm Osmanlı vatandaşlarına can, mal, namus güvenliği ve kanun önünde eşitlik getirmiştir. Islahat Fermanı ise özellikle gayrimüslim vatandaşlara yeni haklar ve ayrıcalıklar tanıyarak Avrupalı devletlerin iç işlere karışmasını önlemeyi amaçlamıştır.',
  },
  {
    id: 'yz-5',
    grade: 'TYT / 12. Sınıf İnkılap',
    topic: 'Amasya Genelgesi',
    prompt: '“Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır.” maddesi hangi iki büyük dönüşümün işaretidir?',
    rubricKeywords: ['Millî egemenlik', 'Yöntem', 'Topyekûn mücadele'],
    modelAnswer:
      'Bu madde bir yandan Millî Mücadele’nin yönteminin milletin kendi gücüne dayandığını ortaya koyarken, diğer yandan ileride saltanattan millî egemenliğe (Cumhuriyet’e) geçileceğinin ilk açık işaretini verir.',
  },
  {
    id: 'yz-6',
    grade: 'TYT / 12. Sınıf İnkılap',
    topic: 'Kongreler Dönemi',
    prompt: 'Erzurum Kongresi’nin toplanış bakımından bölgesel, aldığı kararlar bakımından ulusal olmasını örnekle açıklayınız.',
    rubricKeywords: ['Doğu illeri delegeleri', 'Millî sınırlar', 'Temsil Heyeti / manda'],
    modelAnswer:
      'Kongreye yalnızca Doğu Anadolu ve Trabzon illerinin delegeleri katıldığı için toplanış bakımından bölgeseldir. Ancak “Millî sınırlar içinde vatan bir bütündür, parçalanamaz” ve “Manda ve himaye kabul edilemez” gibi tüm yurdu ilgilendiren kararlar alındığı için kararlar bakımından ulusaldır.',
  },
  {
    id: 'yz-7',
    grade: 'AYT / 12. Sınıf İnkılap',
    topic: 'Lozan Antlaşması',
    prompt: 'Lozan Barış Antlaşması’nda tam olarak çözülemeyip sonraki yıllara bırakılan önemli sorunu ve nasıl sonuçlandığını yazınız.',
    rubricKeywords: ['Musul / Irak sınırı', '1926 Ankara Antlaşması', 'Milletler Cemiyeti'],
    modelAnswer:
      'Irak sınırı ve Musul sorunu Lozan’da çözülemeyerek iki ülke arasındaki görüşmelere bırakılmıştır. Milletler Cemiyeti süreci sonunda 1926 Ankara Antlaşması imzalanmış ve Musul, Irak’a (İngiliz mandası) bırakılmıştır.',
  },
  {
    id: 'yz-8',
    grade: 'TYT / AYT İlkeler',
    topic: 'Atatürk İlkeleri',
    prompt: 'Tevhid-i Tedrisat Kanunu’nun laiklik ve halkçılık ilkeleriyle bağlantısını açıklayınız.',
    rubricKeywords: ['Eğitimde birlik', 'Akıl / bilim', 'Fırsat eşitliği'],
    modelAnswer:
      'Eğitim kurumlarının tümü MEB çatısında toplanıp dini/geleneksel ikilik giderildiğinden laiklik ilkesiyle; tüm çocuklara ücretsiz, eşit ve karma eğitim imkânı sağlandığından halkçılık ilkesiyle doğrudan ilişkilidir.',
  },
];
