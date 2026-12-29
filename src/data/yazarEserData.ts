/**
 * YKS AYT Edebiyat — yazar/eser çalışma havuzu.
 * Dönem ve tür sınıflandırmaları MEB TDE öğretim programı ile OGM Materyal'in
 * 10–12. sınıf ünite/tema çerçevesi temel alınarak, YKS çekirdek edebiyat
 * bilgisini kapsayacak biçimde derlenmiştir. Her kayıt bir ders özeti niteliğindedir;
 * resmî "sorulacaklar listesi" veya gelecekteki sınav için garanti değildir.
 */
export type LiteraturePeriod =
  | 'İslamiyet Öncesi'
  | 'Geçiş Dönemi'
  | 'Halk Edebiyatı'
  | 'Divan Edebiyatı'
  | 'Tanzimat'
  | 'Servetifünun'
  | 'Fecr-i Âti'
  | 'Millî Edebiyat'
  | 'Cumhuriyet'
  | 'Dünya Edebiyatı';

export interface WriterEntry {
  id: string;
  name: string;
  period: LiteraturePeriod;
  tradition: string;
  biography: string;
  works: string[];
  examNote: string;
  memoryHook: string;
  tags: string[];
}

export interface ComparisonEntry {
  id: string;
  title: string;
  leftId: string;
  rightId: string;
  difference: string;
  examTrap: string;
}

export const WRITERS: WriterEntry[] = [
  {
    id: 'bilge-kagan', name: 'Bilge Kağan', period: 'İslamiyet Öncesi',
    tradition: 'Göktürk yazıtları · Söylev / tarihî belge',
    biography: 'II. Göktürk Devleti hükümdarıdır. Kardeşi Kül Tigin ve veziri Tonyukuk ile birlikte devletin kuruluş, yükseliş ve yönetim tecrübesini anlatan yazıtların merkezindeki tarihî kişiliktir.',
    works: ['Bilge Kağan Yazıtı', 'Orhun Yazıtları (Kül Tigin ve Bilge Kağan çevresi)'],
    examNote: 'Orhun Yazıtları; Türk adının, devlet-millet ilişkisinin ve yöneticinin halka hesap verme düşüncesinin erken yazılı örneklerindendir.',
    memoryHook: 'Hükümdar konuşur: millete öğüt, devlete tarih.',
    tags: ['Göktürk', 'Yazıt', 'Söylev']
  },
  {
    id: 'tonyukuk', name: 'Tonyukuk', period: 'İslamiyet Öncesi',
    tradition: 'Göktürk yazıtları · Anı / tarih',
    biography: 'Göktürk devlet adamı ve bilge vezirdir. Kendi faaliyetlerini birinci kişi ağzından anlattığı Tonyukuk Yazıtı, anı ve tarih anlatımı bakımından önem taşır.',
    works: ['Tonyukuk Yazıtı'],
    examNote: 'Tonyukuk Yazıtı, anlatıcının kendi yaptıklarını aktarması nedeniyle diğer Orhun yazıtlarından ayrılır.',
    memoryHook: 'Tonyukuk = kendi ağzından anlatılan devlet tecrübesi.',
    tags: ['Göktürk', 'Yazıt', 'Anı']
  },
  {
    id: 'yollug-tigin', name: 'Yolluğ Tigin', period: 'İslamiyet Öncesi',
    tradition: 'Göktürk yazıtları · Yazıcı / kitabe',
    biography: 'Bilge Kağan ve Kül Tigin yazıtlarının yazıya geçirilmesiyle ilişkilendirilen Göktürk dönemi yazıcısıdır.',
    works: ['Kül Tigin Yazıtı (yazıya geçirme)', 'Bilge Kağan Yazıtı (yazıya geçirme)'],
    examNote: 'Kül Tigin ve Bilge Kağan adına dikilen yazıtların metinlerini yazıya geçiren isim olarak hatırlanır; Tonyukuk Yazıtı ile karıştırma.',
    memoryHook: 'Yolluğ Tigin = yazıtları yazıya geçiren.',
    tags: ['Göktürk', 'Yazıt']
  },
  {
    id: 'yusuf-has-hacip', name: 'Yusuf Has Hacip', period: 'Geçiş Dönemi',
    tradition: 'Karahanlı · Öğretici mesnevi / siyasetname',
    biography: '11. yüzyılda yaşamış Karahanlı Türk şairidir. Devlet yönetimi, adalet, akıl, saadet ve ahlak konularını öğütleyici bir anlatımla işler.',
    works: ['Kutadgu Bilig'],
    examNote: 'Kutadgu Bilig, İslamiyet etkisindeki Türk edebiyatının ilk büyük yazılı eserlerinden; mesnevi biçiminde yazılmış bir siyasetname/öğüt kitabıdır.',
    memoryHook: 'Kutadgu Bilig = devlet yönetimi ve mutluluk bilgisi.',
    tags: ['Karahanlı', 'İlkler', 'Mesnevi', 'Siyasetname']
  },
  {
    id: 'kasgarli-mahmud', name: 'Kaşgarlı Mahmut', period: 'Geçiş Dönemi',
    tradition: 'Karahanlı · Sözlük / dil',
    biography: 'Türkçenin söz varlığını ve lehçelerini tanıtmak amacıyla Arapça açıklamalı bir sözlük hazırlayan dil bilginidir.',
    works: ['Divânu Lugâti’t-Türk'],
    examNote: 'Divânu Lugâti’t-Türk, Türkçenin bilinen ilk sözlüğü ve Türk dili, kültürü, coğrafyası için önemli bir kaynaktır; eser Araplara Türkçe öğretme amacı da taşır.',
    memoryHook: 'Kaşgarlı = sözlük, lehçeler, Türk dünyası haritası.',
    tags: ['Karahanlı', 'İlkler', 'Sözlük']
  },
  {
    id: 'edip-ahmet-yukneki', name: 'Edip Ahmet Yükneki', period: 'Geçiş Dönemi',
    tradition: 'Karahanlı · Öğretici / ahlak',
    biography: 'Ahlaki ve dinî öğütleri sade, didaktik bir çizgide ele alan geçiş dönemi şairidir.',
    works: ['Atabetü’l-Hakayık'],
    examNote: 'Atabetü’l-Hakayık, “hakikatlerin eşiği” anlamıyla anılır; bilgi, cömertlik, doğruluk ve ahlak konularını işler.',
    memoryHook: 'Edip Ahmet = öğüt ve ahlak; Atabetü’l-Hakayık.',
    tags: ['Karahanlı', 'İlkler', 'Öğretici']
  },
  {
    id: 'ahmet-yesevi', name: 'Ahmet Yesevi', period: 'Geçiş Dönemi',
    tradition: 'Tasavvuf · Tekke edebiyatı',
    biography: 'Türk tasavvuf edebiyatının öncü isimlerindendir. Hikmet adı verilen şiirleriyle İslamiyet’i ve tasavvufi düşünceyi Türkçe anlatmıştır.',
    works: ['Divân-ı Hikmet'],
    examNote: 'Hikmetler; dinî-tasavvufi içerik, öğreticilik ve sade söyleyişle tanınır. Tekke edebiyatı geleneğinin temel adlarındandır.',
    memoryHook: 'Yesevi = hikmet, tasavvuf, Türkçe dinî şiir.',
    tags: ['Tekke', 'Tasavvuf', 'Hikmet']
  },
  {
    id: 'anonim-dede-korkut', name: 'Dede Korkut (Anonim)', period: 'Geçiş Dönemi',
    tradition: 'Oğuz anlatı geleneği · Destansı hikâye',
    biography: 'Oğuz Türklerinin sözlü anlatı birikimini yansıtan hikâyeler, destansı unsurlar ile İslamiyet sonrası kültürü bir arada taşır. Dede Korkut anlatıcı/bilge kişilik olarak öne çıkar.',
    works: ['Dede Korkut Hikâyeleri (Kitab-ı Dede Korkut)'],
    examNote: 'Nazım-nesir karışık anlatım, olağanüstü olaylar, alp tipi, Oğuz yaşamı ve geçiş dönemi özellikleri birlikte hatırlanmalıdır.',
    memoryHook: 'Dede Korkut = Oğuz boyları, destansı hikâye, bilge ozan.',
    tags: ['Destan', 'Hikâye', 'Oğuz']
  },
  {
    id: 'yunus-emre', name: 'Yunus Emre', period: 'Halk Edebiyatı',
    tradition: 'Tekke / tasavvuf şiiri',
    biography: 'Sevgi, hoşgörü, insan, Allah ve ölüm temalarını yalın Türkçeyle işleyen mutasavvıf halk şairidir.',
    works: ['Divan', 'Risâletü’n-Nushiyye'],
    examNote: 'Hece ve aruzla şiirleri vardır; sade söyleyiş, ilahi türü ve insan sevgisiyle tanınır. Risâletü’n-Nushiyye öğretici mesnevidir.',
    memoryHook: 'Yunus = sade Türkçe, ilahi, sevgi ve tasavvuf.',
    tags: ['Tekke', 'İlahi', 'Tasavvuf']
  },
  {
    id: 'mevlana', name: 'Mevlânâ Celâleddîn-i Rûmî', period: 'Geçiş Dönemi',
    tradition: 'Tasavvuf · Mesnevi',
    biography: '13. yüzyıl tasavvuf düşünürüdür. İnsan sevgisi, hoşgörü ve manevi olgunlaşmayı Farsça ağırlıklı eserlerinde işlemiştir.',
    works: ['Mesnevî', 'Dîvân-ı Kebîr', 'Fîhi Mâ Fîh', 'Mektûbât'],
    examNote: 'Mesnevî, tasavvufi hikâyelerle öğreten altı ciltlik eserdir; “Mesnevi” nazım şekliyle aynı şey olmadığını unutma.',
    memoryHook: 'Mevlânâ = Mesnevî ve tasavvufi hikâyeler.',
    tags: ['Tasavvuf', 'Mesnevi']
  },
  {
    id: 'haci-bektas-veli', name: 'Hacı Bektaş Veli', period: 'Geçiş Dönemi',
    tradition: 'Tasavvuf · Öğretici',
    biography: 'Anadolu tasavvuf geleneğinin kurucu şahsiyetlerindendir. İnsan sevgisi, ahlak ve inanç konularını işler.',
    works: ['Makâlât'],
    examNote: 'Makâlât, tasavvufi ve ahlaki düşünceleri açıklayan mensur eserdir; Bektaşilik geleneğiyle ilişkilidir.',
    memoryHook: 'Hacı Bektaş Veli = Makâlât.',
    tags: ['Tasavvuf', 'Öğretici']
  },
  {
    id: 'suleyman-celebi', name: 'Süleyman Çelebi', period: 'Geçiş Dönemi',
    tradition: 'Dinî edebiyat · Mevlid',
    biography: 'Bursa Ulu Cami imamı olarak tanınan şairdir. Hz. Muhammed’in doğumunu ve hayatını anlatan mevlid geleneğinin en tanınmış eserini yazmıştır.',
    works: ['Vesîletü’n-Necât (Mevlid)'],
    examNote: 'Mevlid türünün Türk edebiyatındaki en tanınmış örneğidir; “Vesîletü’n-Necât” ile eşleştirilir.',
    memoryHook: 'Süleyman Çelebi = Mevlid = Vesîletü’n-Necât.',
    tags: ['Dinî', 'Mesnevi', 'Mevlid']
  },
  {
    id: 'gulsehri', name: 'Gülşehrî', period: 'Geçiş Dönemi',
    tradition: 'Tasavvuf · Mesnevi',
    biography: 'Anadolu sahasında Türkçe eser veren 14. yüzyıl şairidir. Tasavvufi alegoriyi Türkçeye taşımıştır.',
    works: ['Mantıku’t-Tayr', 'Feleknâme'],
    examNote: 'Mantıku’t-Tayr, kuşların yolculuğu üzerinden tasavvufi arayışı sembolik biçimde anlatır.',
    memoryHook: 'Gülşehrî = kuşların dili; Mantıku’t-Tayr.',
    tags: ['Tasavvuf', 'Mesnevi']
  },
  {
    id: 'seyhi', name: 'Şeyhî', period: 'Divan Edebiyatı',
    tradition: 'Divan · Hiciv / mesnevi',
    biography: '15. yüzyıl divan şairidir. Divan şiiri geleneğinde güçlü bir anlatım kurmuş, özellikle mizahi-hicivli mesnevisiyle tanınmıştır.',
    works: ['Harnâme', 'Hüsrev ü Şîrîn', 'Divan'],
    examNote: 'Harnâme, eşek üzerinden toplumsal eleştiri yapan alegorik ve mizahi mesnevidir.',
    memoryHook: 'Şeyhî = Harnâme; eşek üzerinden hiciv.',
    tags: ['Divan', 'Mesnevi', 'Hiciv']
  },
  {
    id: 'fuzuli', name: 'Fuzûlî', period: 'Divan Edebiyatı',
    tradition: 'Divan · Lirik / tasavvufi',
    biography: '16. yüzyılın güçlü divan şairidir. Aşk, ıstırap, ayrılık ve tasavvufi düşünceyi içten ve yoğun bir lirizmle işler.',
    works: ['Leylâ vü Mecnun', 'Şikâyetnâme', 'Beng ü Bâde', 'Hadîkatü’s-Süedâ', 'Türkçe Divan'],
    examNote: 'Leylâ vü Mecnun aşk mesnevisidir; Şikâyetnâme, bürokrasi ve rüşvet eleştirisiyle tanınan mektup biçimli mensur metindir.',
    memoryHook: 'Fuzûlî = aşkın ıstırabı; Leylâ vü Mecnun ve Şikâyetnâme.',
    tags: ['Divan', 'Mesnevi', 'Mektup']
  },
  {
    id: 'baki', name: 'Bâkî', period: 'Divan Edebiyatı',
    tradition: 'Divan · İstanbul Türkçesi / gazel',
    biography: '16. yüzyıl divan şiirinin önde gelen ustalarındandır. Şiirlerinde dünya zevki, tabiat ve yaşama sevinci belirgindir.',
    works: ['Türkçe Divan', 'Kanûnî Mersiyesi'],
    examNote: '“Sultanü’ş-şuara” unvanıyla anılır. Kanûnî Mersiyesi, Kanuni Sultan Süleyman’ın ölümüne yazılmış mersiyedir.',
    memoryHook: 'Bâkî = Sultanü’ş-şuara; Kanûnî Mersiyesi.',
    tags: ['Divan', 'Gazel', 'Mersiye']
  },
  {
    id: 'nefi', name: 'Nef’î', period: 'Divan Edebiyatı',
    tradition: 'Divan · Kaside / hiciv',
    biography: '17. yüzyıl divan şairidir. Övgü kasidelerindeki güçlü söyleyişinin yanında sert ve nükteli hicivleriyle bilinir.',
    works: ['Sihâm-ı Kazâ', 'Türkçe Divan', 'Farsça Divan'],
    examNote: 'Sihâm-ı Kazâ hicivlerini toplar; kaside ustalığı ve ağır eleştirel diliyle tanınır.',
    memoryHook: 'Nef’î = kaside ve hiciv; Sihâm-ı Kazâ.',
    tags: ['Divan', 'Kaside', 'Hiciv']
  },
  {
    id: 'nabi', name: 'Nâbî', period: 'Divan Edebiyatı',
    tradition: 'Divan · Hikemî şiir',
    biography: '17. yüzyıl hikemî şiir anlayışının en önemli temsilcisidir. Şiirlerinde düşünce, öğüt, toplumsal gözlem ve hayat tecrübesi öne çıkar.',
    works: ['Hayriyye', 'Hayrâbâd', 'Türkçe Divan'],
    examNote: 'Hikemî (hakîmâne) şiir; bilgi, ahlak ve hayat dersi veren özlü söyleyişle tanınır. Hayriyye, oğluna öğütler içeren mesnevidir.',
    memoryHook: 'Nâbî = hikemî şiir; Hayriyye.',
    tags: ['Divan', 'Hikemî', 'Mesnevi']
  },
  {
    id: 'nedim', name: 'Nedîm', period: 'Divan Edebiyatı',
    tradition: 'Divan · Mahallîleşme / Lale Devri',
    biography: '18. yüzyıl Lale Devri şairidir. İstanbul yaşamını, eğlenceyi, tabiatı ve günlük söyleyişleri şiire taşır.',
    works: ['Divan', 'Şarkılar'],
    examNote: 'Mahallîleşme akımı, şarkı nazım biçimi ve İstanbul Türkçesiyle anılır; Lale Devri kültürü önemli ipucudur.',
    memoryHook: 'Nedîm = Lale Devri, İstanbul, şarkı.',
    tags: ['Divan', 'Mahallîleşme', 'Şarkı']
  },
  {
    id: 'seyh-galip', name: 'Şeyh Gâlib', period: 'Divan Edebiyatı',
    tradition: 'Divan · Sebk-i Hindî',
    biography: '18. yüzyılın son büyük divan şairlerinden biridir. Hayal zenginliği, soyut söyleyiş ve girift imgelerle Sebk-i Hindî çizgisini temsil eder.',
    works: ['Hüsn ü Aşk', 'Divan'],
    examNote: 'Hüsn ü Aşk, tasavvufi anlamlar taşıyan alegorik mesnevidir; Sebk-i Hindî’nin Türk edebiyatındaki önemli örneklerindendir.',
    memoryHook: 'Şeyh Gâlib = Hüsn ü Aşk; Sebk-i Hindî.',
    tags: ['Divan', 'Mesnevi', 'Sebk-i Hindî']
  },
  {
    id: 'evliya-celebi', name: 'Evliya Çelebi', period: 'Divan Edebiyatı',
    tradition: 'Gezi yazısı · Seyahatname',
    biography: '17. yüzyıl gezgin ve yazarıdır. Osmanlı coğrafyasındaki şehirleri, insanları, gelenekleri ve gündelik hayatı gözlemleyerek anlatır.',
    works: ['Seyahatnâme'],
    examNote: 'Seyahatnâme, Türk edebiyatının en kapsamlı gezi yazısı örneklerindendir; gözlem, canlı tasvir ve yer yer abartı içerir.',
    memoryHook: 'Evliya Çelebi = gezi; Seyahatnâme.',
    tags: ['Öğretici', 'Gezi yazısı']
  },
  {
    id: 'katip-celebi', name: 'Kâtip Çelebi', period: 'Divan Edebiyatı',
    tradition: 'Bilimsel / bibliyografik nesir',
    biography: '17. yüzyıl Osmanlı bilim ve düşünce insanıdır. Coğrafya, tarih, bibliyografya ve eleştirel düşünce alanlarında eser vermiştir.',
    works: ['Keşfü’z-Zunûn', 'Cihannümâ', 'Mîzânü’l-Hak'],
    examNote: 'Keşfü’z-Zunûn bibliyografik eser; Cihannümâ coğrafya; Mîzânü’l-Hak ise düşünce ve toplumsal tartışmalarla ilgilidir.',
    memoryHook: 'Kâtip Çelebi = kaynak/kütüphane, coğrafya, düşünce.',
    tags: ['Öğretici', 'Coğrafya', 'Bibliyografya']
  },
  {
    id: 'koci-bey', name: 'Koçi Bey', period: 'Divan Edebiyatı',
    tradition: 'Siyasetname / ıslahat risalesi',
    biography: '17. yüzyıl Osmanlı devlet adamı ve düşünürüdür. Devlet düzenindeki aksaklıkları ve çözüm önerilerini padişaha sunduğu risalelerde ele alır.',
    works: ['Koçi Bey Risalesi'],
    examNote: 'Islahatname ve siyasetname geleneğiyle ilişkilidir; devlet kurumlarındaki bozulmaları ve çözüm önerilerini anlatır.',
    memoryHook: 'Koçi Bey = devlet düzeni için risale.',
    tags: ['Öğretici', 'Siyasetname']
  },
  {
    id: 'naima', name: 'Naîmâ', period: 'Divan Edebiyatı',
    tradition: 'Tarih yazıcılığı',
    biography: 'Osmanlı Devleti’nin ilk resmî vakanüvisi olarak kabul edilen tarihçidir.',
    works: ['Tarih-i Naîmâ'],
    examNote: 'Vakanüvislik ve kronolojik Osmanlı tarihçiliğiyle eşleştirilir.',
    memoryHook: 'Naîmâ = ilk resmî vakanüvis.',
    tags: ['Öğretici', 'Tarih']
  },
  {
    id: 'karacaoglan', name: 'Karacaoğlan', period: 'Halk Edebiyatı',
    tradition: 'Âşık tarzı halk şiiri · Güzelleme',
    biography: 'Halk şiirinin en tanınmış saz şairlerindendir. Aşkı, doğayı, sevgiliyi ve gurbeti yalın, canlı bir Türkçeyle dile getirir.',
    works: ['Koşmaları ve varsağıları (şiirleri cönklerde)'],
    examNote: 'Güzelleme, aşk ve tabiat temaları; hece ölçüsü, sade dil ve canlı benzetmeler ayırt edicidir.',
    memoryHook: 'Karacaoğlan = sevgili, doğa, güzelleme.',
    tags: ['Âşık', 'Koşma', 'Güzelleme']
  },
  {
    id: 'pir-sultan-abdal', name: 'Pir Sultan Abdal', period: 'Halk Edebiyatı',
    tradition: 'Tekke / Alevi-Bektaşi şiiri',
    biography: 'Alevi-Bektaşi kültüründe önemli yeri olan halk şairidir. İnanç, adalet, direniş, sevgi ve toplumsal eleştiri temalarını işler.',
    works: ['Deyişleri ve nefesleri (şiirleri)'],
    examNote: 'Alevi-Bektaşi geleneği, nefes/deyiş, coşkulu ve yer yer başkaldıran söyleyişle tanınır.',
    memoryHook: 'Pir Sultan = deyiş, nefes, direniş.',
    tags: ['Tekke', 'Nefes', 'Deyiş']
  },
  {
    id: 'dadaloglu', name: 'Dadaloğlu', period: 'Halk Edebiyatı',
    tradition: 'Âşık tarzı · Koçaklama',
    biography: 'Avşar Türkmenlerinin göç ve yerleşik hayata geçirilme süreçlerini şiirlerine taşıyan halk şairidir.',
    works: ['Koçaklamaları ve koşmaları (şiirleri)'],
    examNote: '“Ferman padişahın, dağlar bizimdir” sözüyle anılan özgürlükçü ve yiğitçe söyleyiş; koçaklama türü önemlidir.',
    memoryHook: 'Dadaloğlu = Avşar, göç, koçaklama.',
    tags: ['Âşık', 'Koçaklama']
  },
  {
    id: 'asik-omer', name: 'Âşık Ömer', period: 'Halk Edebiyatı',
    tradition: 'Âşık tarzı halk şiiri',
    biography: '17. yüzyılın üretken saz şairlerindendir. Halk şiiri geleneğinin biçim ve söyleyiş özelliklerini divan şiiri etkileriyle birleştirdiği örnekleri vardır.',
    works: ['Divan'],
    examNote: 'Âşık tarzı şiirin divan şiiriyle etkileşimini gösteren isimlerdendir; koşma ve destanlarıyla anılır.',
    memoryHook: 'Âşık Ömer = saz şairi; Divan.',
    tags: ['Âşık', 'Koşma', 'Divan']
  },
  {
    id: 'erzurumlu-emrah', name: 'Erzurumlu Emrah', period: 'Halk Edebiyatı',
    tradition: 'Âşık tarzı halk şiiri',
    biography: '19. yüzyıl halk şairidir. Aşk, tabiat, ayrılık ve tasavvufi duyarlığı hece ölçüsüyle işleyen şiirleriyle bilinir.',
    works: ['Divan', 'Koşmaları'],
    examNote: 'Halk şiiri geleneğinde hece ölçüsü ve saz şairliğiyle tanınır; aynı adı taşıyan başka şairlerle karıştırılmamalıdır.',
    memoryHook: 'Erzurumlu Emrah = 19. yüzyıl âşık şiiri.',
    tags: ['Âşık', 'Koşma']
  },
  {
    id: 'asik-veysel', name: 'Âşık Veysel', period: 'Halk Edebiyatı',
    tradition: 'Cumhuriyet dönemi âşık şiiri',
    biography: 'Cumhuriyet döneminin en tanınmış halk ozanlarındandır. İnsan, toprak, doğa, birlik ve yaşam üzerine yalın şiirler söylemiştir.',
    works: ['Dostlar Beni Hatırlasın', 'Sazımdan Sesler'],
    examNote: 'Saz eşliğinde söylediği hece ölçülü şiirleri; “Uzun ince bir yoldayım” gibi eserleriyle tanınır.',
    memoryHook: 'Âşık Veysel = saz, toprak, insanlık, dostluk.',
    tags: ['Âşık', 'Cumhuriyet', 'Hece']
  },
  {
    id: 'kayikci-kul-mustafa', name: 'Kayıkçı Kul Mustafa', period: 'Halk Edebiyatı',
    tradition: 'Âşık tarzı · Destan',
    biography: '17. yüzyıl saz şairidir. Savaşları, kahramanlıkları ve tarihî olayları destansı bir söyleyişle şiirleştirmiştir.',
    works: ['Genç Osman Destanı'],
    examNote: 'Genç Osman Destanı, IV. Murat dönemindeki Bağdat seferiyle ilişkilendirilen tarihî destan örneğidir.',
    memoryHook: 'Kayıkçı Kul Mustafa = Genç Osman Destanı.',
    tags: ['Âşık', 'Destan']
  },
  {
    id: 'sinasi', name: 'Şinasi', period: 'Tanzimat',
    tradition: 'Tanzimat I. dönem · Akılcı / yenilikçi',
    biography: 'Tanzimat edebiyatının öncü isimlerindendir. Batılı anlamda yeni türlerin ve gazete çevresinde gelişen edebiyatın yerleşmesine katkı sağlamıştır.',
    works: ['Şair Evlenmesi', 'Tercümân-ı Ahvâl Mukaddimesi', 'Durûb-ı Emsâl-i Osmâniyye'],
    examNote: 'Şair Evlenmesi, Batılı anlamda ilk Türk tiyatro eseri olarak öğretilir; Tercümân-ı Ahvâl Mukaddimesi ilk özel gazete çevresindeki öncü metindir.',
    memoryHook: 'Şinasi = ilk yerli tiyatro; Şair Evlenmesi.',
    tags: ['Tiyatro', 'Gazete', 'İlkler']
  },
  {
    id: 'namik-kemal', name: 'Namık Kemal', period: 'Tanzimat',
    tradition: 'Tanzimat I. dönem · Romantizm / vatan',
    biography: 'Vatan, hürriyet, millet ve adalet düşüncelerini edebiyata taşıyan gazeteci, şair ve yazardır.',
    works: ['İntibah', 'Cezmi', 'Vatan Yahut Silistre', 'Hürriyet Kasidesi', 'Tahrib-i Harâbât'],
    examNote: 'İntibah ilk edebî roman örnekleri arasında; Cezmi ilk tarihî roman kabul edilir. Vatan Yahut Silistre tiyatrosu ile özdeşleşir.',
    memoryHook: 'Namık Kemal = vatan-hürriyet; İntibah / Cezmi / Vatan Yahut Silistre.',
    tags: ['Romantizm', 'Roman', 'Tiyatro', 'İlkler']
  },
  {
    id: 'ziya-pasa', name: 'Ziya Paşa', period: 'Tanzimat',
    tradition: 'Tanzimat I. dönem · Eleştiri / şiir',
    biography: 'Tanzimat’ın fikir ve edebiyat tartışmalarında etkili şair ve devlet adamıdır. Eski-yeni edebiyat gerilimini eserlerine yansıtmıştır.',
    works: ['Terkîb-i Bent', 'Terci-i Bent', 'Zafernâme', 'Harâbât', 'Şiir ve İnşâ'],
    examNote: 'Şiir ve İnşâ’da halk edebiyatını överken Harâbât’ta divan şiirini derlemesi, fikir değişikliği tartışmalarında sık kullanılır.',
    memoryHook: 'Ziya Paşa = Şiir ve İnşâ ↔ Harâbât karşıtlığı.',
    tags: ['Tanzimat', 'Eleştiri', 'Şiir']
  },
  {
    id: 'ahmet-mithat', name: 'Ahmet Mithat Efendi', period: 'Tanzimat',
    tradition: 'Tanzimat · Halk için roman / öğreticilik',
    biography: 'Çok sayıda roman, hikâye ve öğretici metin yazan üretken Tanzimat sanatçısıdır. Okuru bilgilendirmek ve eğitmek amacıyla anlatıcı olarak sık sık metne girer.',
    works: ['Felâtun Bey ile Râkım Efendi', 'Hasan Mellah', 'Hüseyin Fellah', 'Letaif-i Rivayat', 'Paris’te Bir Türk'],
    examNote: 'Felâtun Bey ile Râkım Efendi, yanlış Batılılaşma temasını işler; “hâce-i evvel” ve meddah anlatıcı tavrı ipucudur.',
    memoryHook: 'Ahmet Mithat = öğretici anlatıcı, çok eser, yanlış Batılılaşma.',
    tags: ['Roman', 'Hikâye', 'Yanlış Batılılaşma']
  },
  {
    id: 'semseddin-sami', name: 'Şemsettin Sami', period: 'Tanzimat',
    tradition: 'Tanzimat · Dil / sözlük / tiyatro',
    biography: 'Dil, sözlük, ansiklopedi ve edebiyat alanlarında eser vermiş çok yönlü yazardır.',
    works: ['Taaşşuk-ı Talat ve Fitnat', 'Besa Yahut Ahde Vefa', 'Kâmûs-ı Türkî', 'Kâmûs-ı Fransevî'],
    examNote: 'Taaşşuk-ı Talat ve Fitnat, ilk yerli roman olarak öğretilir; Kâmûs-ı Türkî Türkçe sözlükçülüğünün önemli eseridir.',
    memoryHook: 'Şemsettin Sami = ilk yerli roman + Kâmûs-ı Türkî.',
    tags: ['Roman', 'Sözlük', 'İlkler']
  },
  {
    id: 'recaizade-mahmut-ekrem', name: 'Recaizade Mahmut Ekrem', period: 'Tanzimat',
    tradition: 'Tanzimat II. dönem · Realizme yöneliş',
    biography: 'Edebiyat kuramı, şiir ve roman alanlarında eser veren; “sanat için sanat” anlayışına yaklaşan Tanzimat sanatçısıdır.',
    works: ['Araba Sevdası', 'Zemzeme', 'Talim-i Edebiyat', 'Çok Bilen Çok Yanılır'],
    examNote: 'Araba Sevdası, Bihruz Bey üzerinden yanlış Batılılaşmayı işler ve realist romanın önemli örneklerindendir.',
    memoryHook: 'Recaizade = Araba Sevdası; Bihruz Bey.',
    tags: ['Roman', 'Realizm', 'Yanlış Batılılaşma']
  },
  {
    id: 'abdulhak-hamit-tarhan', name: 'Abdülhak Hâmid Tarhan', period: 'Tanzimat',
    tradition: 'Tanzimat II. dönem · Şiir / tiyatro',
    biography: 'Şiirde biçim ve tema bakımından yenilikler yapan, romantik ve metafizik duyarlığı öne çıkan şair ve tiyatro yazarıdır.',
    works: ['Makber', 'Sahra', 'Eşber', 'Nesteren', 'Duhter-i Hindû'],
    examNote: 'Makber, eşi Fatma Hanım’ın ölümünden doğan metafizik sorgulamalarıyla tanınır; “Şair-i Âzam” unvanıyla anılır.',
    memoryHook: 'Abdülhak Hâmid = Makber ve metafizik ölüm sorgusu.',
    tags: ['Şiir', 'Tiyatro', 'Romantizm']
  },
  {
    id: 'samipasazade-sezai', name: 'Samipaşazade Sezai', period: 'Tanzimat',
    tradition: 'Tanzimat II. dönem · Realist hikâye',
    biography: 'Hikâye ve romanlarında gözleme dayalı anlatımı geliştiren Tanzimat yazarıdır.',
    works: ['Sergüzeşt', 'Küçük Şeyler', 'Rumûzü’l-Edeb'],
    examNote: 'Sergüzeşt, esaret ve özgürlük temasını işler; Küçük Şeyler, modern Türk hikâyeciliğinin öncü kitaplarındandır.',
    memoryHook: 'Samipaşazade Sezai = Sergüzeşt ve Küçük Şeyler.',
    tags: ['Roman', 'Hikâye', 'Realizm']
  },
  {
    id: 'nabizade-nazim', name: 'Nabizade Nâzım', period: 'Tanzimat',
    tradition: 'Tanzimat sonu · Realizm / natüralizm',
    biography: 'Gözleme dayalı anlatımı ve çevre-insan ilişkisini öne çıkaran yazardır.',
    works: ['Karabibik', 'Zehra'],
    examNote: 'Karabibik, köy yaşamını ele alan ilk uzun hikâye/novella örneği olarak; Zehra ise natüralist roman örneği olarak öğretilir.',
    memoryHook: 'Nabizade Nâzım = köy (Karabibik) + kıskançlık (Zehra).',
    tags: ['Realizm', 'Natüralizm', 'Köy']
  },
  {
    id: 'muallim-naci', name: 'Muallim Naci', period: 'Tanzimat',
    tradition: 'Tanzimat · Gelenekçi şiir',
    biography: 'Divan şiiri geleneğini savunan ve klasik söyleyişe bağlı kalan Tanzimat şairidir.',
    works: ['Ateşpâre', 'Demdeme', 'Ömer’in Çocukluğu'],
    examNote: 'Recaizade çevresindeki yenilikçi anlayışla tartışmaları ve eski şiiri savunması önemlidir.',
    memoryHook: 'Muallim Naci = eski şiiri savunur; Demdeme.',
    tags: ['Şiir', 'Eleştiri']
  },
  {
    id: 'tevfik-fikret', name: 'Tevfik Fikret', period: 'Servetifünun',
    tradition: 'Servetifünun · Parnasizm / toplumcu şiir',
    biography: 'Servetifünun şiirinin önde gelen ismidir. İlk döneminde bireysel ve biçimci, sonraki döneminde toplumsal ve özgürlükçü konulara yönelir.',
    works: ['Rübâb-ı Şikeste', 'Halûk’un Defteri', 'Şermin', 'Sis'],
    examNote: 'Parnasizm etkisi, biçim titizliği ve “Sis” şiirindeki İstanbul eleştirisi ayırt edicidir. Şermin çocuklar için heceyle yazılmış şiirler içerir.',
    memoryHook: 'Tevfik Fikret = Rübâb-ı Şikeste; Halûk’un Defteri; Sis.',
    tags: ['Şiir', 'Parnasizm', 'Servetifünun']
  },
  {
    id: 'cenap-sahabettin', name: 'Cenap Şahabettin', period: 'Servetifünun',
    tradition: 'Servetifünun · Sembolizm / sanatlı dil',
    biography: 'Şiirde müzikalite, imge ve sanatlı söyleyişe önem veren Servetifünun şairidir; gezi ve düzyazı türlerinde de eser verir.',
    works: ['Elhân-ı Şitâ', 'Tiryaki Sözleri', 'Hac Yolunda', 'Evrâk-ı Eyyâm'],
    examNote: 'Elhân-ı Şitâ, sembolist ve empresyonist çağrışımlarla anılan kış şiiridir; “sâât-i semen-fâm” gibi tamlamalar sanatlı dilini gösterir.',
    memoryHook: 'Cenap = Elhân-ı Şitâ; sembolist imge ve musiki.',
    tags: ['Şiir', 'Sembolizm', 'Gezi']
  },
  {
    id: 'halit-ziya-usakligil', name: 'Halit Ziya Uşaklıgil', period: 'Servetifünun',
    tradition: 'Servetifünun · Realist roman',
    biography: 'Türk romanını teknik ve kurgu bakımından geliştiren, psikolojik çözümlemelere ve ayrıntılı tasvire önem veren romancıdır.',
    works: ['Mai ve Siyah', 'Aşk-ı Memnu', 'Kırık Hayatlar', 'Bir Ölünün Defteri', 'Kırk Yıl'],
    examNote: 'Mai ve Siyah, Ahmet Cemil’in hayalleri ve hayal kırıklığı; Aşk-ı Memnu, yasak aşk ve aile çevresiyle eşleştirilir.',
    memoryHook: 'Halit Ziya = Mai ve Siyah / Aşk-ı Memnu.',
    tags: ['Roman', 'Realizm', 'Servetifünun']
  },
  {
    id: 'mehmet-rauf', name: 'Mehmet Rauf', period: 'Servetifünun',
    tradition: 'Servetifünun · Psikolojik roman',
    biography: 'İç dünya, aşk ve psikolojik çatışmaları öne çıkaran Servetifünun romancısıdır.',
    works: ['Eylül', 'Ferda-yı Garâm', 'Genç Kız Kalbi'],
    examNote: 'Eylül, Türk edebiyatında ilk psikolojik roman olarak öğretilir; Suat, Süreyya ve Necip arasındaki ruhsal çatışma merkezîdir.',
    memoryHook: 'Mehmet Rauf = Eylül = psikolojik roman.',
    tags: ['Roman', 'Psikolojik roman']
  },
  {
    id: 'huseyin-cahit-yalcin', name: 'Hüseyin Cahit Yalçın', period: 'Servetifünun',
    tradition: 'Servetifünun · Roman / eleştiri',
    biography: 'Servetifünun topluluğunun yazar ve eleştirmenlerindendir. Gazetecilik ve edebiyat tartışmalarında etkili olmuştur.',
    works: ['Nadide', 'Hayal İçinde', 'Edebî Hatıralar'],
    examNote: 'Servetifünun topluluğu ve 1901’de derginin kapatılması sürecindeki rolü edebiyat tarihi bağlamında önemlidir.',
    memoryHook: 'Hüseyin Cahit = Servetifünun yazarı ve eleştirmen.',
    tags: ['Roman', 'Eleştiri']
  },
  {
    id: 'ahmet-hasim', name: 'Ahmet Hâşim', period: 'Fecr-i Âti',
    tradition: 'Fecr-i Âti · Sembolizm / empresyonizm',
    biography: 'Şiirde anlamı doğrudan vermekten çok musiki, renk, izlenim ve çağrışımlarla sezdiren şairdir.',
    works: ['Göl Saatleri', 'Piyâle', 'Bize Göre', 'Gurabahâne-i Laklakan'],
    examNote: '“Şiir Hakkında Bazı Mülahazalar” yazısı ve “Akşam yine akşam yine akşam” dizesiyle anılan sembolist/empresyonist şiir anlayışı önemlidir.',
    memoryHook: 'Ahmet Hâşim = Piyâle, Göl Saatleri, akşam ve sembol.',
    tags: ['Şiir', 'Sembolizm', 'Fecr-i Âti']
  },
  {
    id: 'omer-seyfettin', name: 'Ömer Seyfettin', period: 'Millî Edebiyat',
    tradition: 'Millî Edebiyat · Olay hikâyesi',
    biography: 'Yeni Lisan hareketinin öncülerinden ve modern Türk hikâyeciliğinin temel isimlerindendir. Sade Türkçe ve millî tarih konularını işler.',
    works: ['Kaşağı', 'Falaka', 'Yüksek Ökçeler', 'Efruz Bey', 'Bomba', 'Beyaz Lale', 'Yeni Lisan (makale)'],
    examNote: 'Maupassant tarzı olay hikâyesiyle tanınır. Yeni Lisan makalesi, Genç Kalemler dergisi ve sade dil hareketiyle ilişkilidir.',
    memoryHook: 'Ömer Seyfettin = olay hikâyesi + Yeni Lisan.',
    tags: ['Hikâye', 'Olay hikâyesi', 'Yeni Lisan']
  },
  {
    id: 'ziya-gokalp', name: 'Ziya Gökalp', period: 'Millî Edebiyat',
    tradition: 'Millî Edebiyat · Türkçülük / fikir yazısı',
    biography: 'Türkçülük düşüncesinin sistemleşmesinde etkili sosyolog ve yazardır. Şiir ve öğretici eserlerle millî kültür fikrini yaygınlaştırır.',
    works: ['Kızıl Elma', 'Yeni Hayat', 'Altın Işık', 'Türkçülüğün Esasları'],
    examNote: 'Türkçülük düşüncesi, halk kültüründen yararlanma ve millî kimlik; “Türkçülüğün Esasları” ile eşleştirilir.',
    memoryHook: 'Ziya Gökalp = Türkçülüğün Esasları.',
    tags: ['Fikir', 'Türkçülük', 'Şiir']
  },
  {
    id: 'mehmet-emin-yurdakul', name: 'Mehmet Emin Yurdakul', period: 'Millî Edebiyat',
    tradition: 'Millî Edebiyat · Millî romantik şiir',
    biography: 'Millî duyguları, halkı ve Anadolu insanını hece ölçüsüyle işleyen şairdir.',
    works: ['Türkçe Şiirler', 'Türk Sazı', 'Cenge Giderken'],
    examNote: '“Ben bir Türküm, dinim, cinsim uludur” dizesiyle hatırlanır; millî romantik şiir ve hece ölçüsü belirgindir.',
    memoryHook: 'Mehmet Emin = millî şiir, hece, Türkçe Şiirler.',
    tags: ['Şiir', 'Hece', 'Millî romantizm']
  },
  {
    id: 'mehmet-akif-ersoy', name: 'Mehmet Âkif Ersoy', period: 'Millî Edebiyat',
    tradition: 'Millî / İslamî duyarlıklı şiir',
    biography: 'Toplumsal sorunları, ahlakı, inancı ve vatan sevgisini gerçekçi gözlemlerle anlatan şairdir; İstiklâl Marşı’nın yazarıdır.',
    works: ['Safahat', 'İstiklâl Marşı', 'Çanakkale Şehitlerine', 'Bülbül'],
    examNote: 'Safahat yedi kitaptan oluşan şiir külliyatıdır; İstiklâl Marşı Safahat’a alınmamıştır. Manzum hikâye ve aruz kullanımı önemlidir.',
    memoryHook: 'Mehmet Âkif = Safahat; İstiklâl Marşı ayrı tutulur.',
    tags: ['Şiir', 'Manzum hikâye', 'Millî']
  },
  {
    id: 'halide-edip-adivar', name: 'Halide Edip Adıvar', period: 'Millî Edebiyat',
    tradition: 'Millî Edebiyat · Roman / Millî Mücadele',
    biography: 'Millî Mücadele, kadınların toplumdaki yeri ve Doğu-Batı çatışmasını ele alan romancı ve düşünce insanıdır.',
    works: ['Ateşten Gömlek', 'Vurun Kahpeye', 'Sinekli Bakkal', 'Handan', 'Mor Salkımlı Ev'],
    examNote: 'Ateşten Gömlek ve Vurun Kahpeye Millî Mücadele; Sinekli Bakkal din, gelenek ve Batılılaşma tartışmalarıyla hatırlanır.',
    memoryHook: 'Halide Edip = Millî Mücadele romanları ve Sinekli Bakkal.',
    tags: ['Roman', 'Millî Mücadele', 'Kadın yazar']
  },
  {
    id: 'yakup-kadri-karaosmanoglu', name: 'Yakup Kadri Karaosmanoğlu', period: 'Millî Edebiyat',
    tradition: 'Millî Edebiyat / Cumhuriyet · Toplumcu gerçekçilik',
    biography: 'Türk toplumunun değişimini, kuşak çatışmasını, yanlış Batılılaşmayı ve Cumhuriyet’in kuruluş sürecini romanlarında işler.',
    works: ['Kiralık Konak', 'Nur Baba', 'Sodom ve Gomore', 'Yaban', 'Ankara', 'Panorama'],
    examNote: 'Kiralık Konak kuşak çatışması; Yaban aydın-halk kopukluğu; Ankara Cumhuriyet’in üç dönemi üzerinden dönüşümle ilişkilendirilir.',
    memoryHook: 'Yakup Kadri = Kiralık Konak / Yaban / Ankara.',
    tags: ['Roman', 'Toplum', 'Millî Mücadele']
  },
  {
    id: 'refik-halit-karay', name: 'Refik Halit Karay', period: 'Millî Edebiyat',
    tradition: 'Millî Edebiyat · Gözlemci hikâye',
    biography: 'Anadolu insanını, taşra yaşamını ve sürgün deneyimini güçlü gözlem ve canlı Türkçeyle anlatan hikâye ve roman yazarıdır.',
    works: ['Memleket Hikâyeleri', 'Gurbet Hikâyeleri', 'İstanbul’un İçyüzü', 'Sürgün'],
    examNote: 'Memleket Hikâyeleri Anadolu ve taşra; Gurbet Hikâyeleri sürgün ve gurbet izlenimleriyle eşleştirilir.',
    memoryHook: 'Refik Halit = Memleket Hikâyeleri / Gurbet Hikâyeleri.',
    tags: ['Hikâye', 'Gözlem', 'Taşra']
  },
  {
    id: 'resat-nuri-guntekin', name: 'Reşat Nuri Güntekin', period: 'Millî Edebiyat',
    tradition: 'Millî Edebiyat / Cumhuriyet · Toplumcu roman',
    biography: 'Anadolu’yu, eğitim sorunlarını, aile yapısını ve toplumsal değişimi yalın bir anlatımla ele alan romancı ve oyun yazarıdır.',
    works: ['Çalıkuşu', 'Yaprak Dökümü', 'Yeşil Gece', 'Acımak', 'Anadolu Notları'],
    examNote: 'Çalıkuşu öğretmen Feride; Yeşil Gece eğitim ve taassup; Yaprak Dökümü aile çözülmesiyle anılır.',
    memoryHook: 'Reşat Nuri = Çalıkuşu / Yaprak Dökümü / Yeşil Gece.',
    tags: ['Roman', 'Anadolu', 'Tiyatro']
  },
  {
    id: 'yahya-kemal-beyatli', name: 'Yahya Kemal Beyatlı', period: 'Cumhuriyet',
    tradition: 'Saf şiir · Neo-klasik / tarih bilinci',
    biography: 'Klasik şiir biçimlerinden ve İstanbul-Türk tarihi duyarlığından yararlanan, ahenk ve biçim kusursuzluğunu önemseyen şairdir.',
    works: ['Kendi Gök Kubbemiz', 'Eski Şiirin Rüzgârıyla', 'Aziz İstanbul', 'Eğil Dağlar'],
    examNote: 'Aruz ölçüsü, İstanbul, tarih ve medeniyet temaları; şiirlerinin sağlığında kitaplaşmaması da hatırlanabilir.',
    memoryHook: 'Yahya Kemal = tarih ve İstanbul; Kendi Gök Kubbemiz.',
    tags: ['Şiir', 'Saf şiir', 'Aruz']
  },
  {
    id: 'nazim-hikmet-ran', name: 'Nâzım Hikmet Ran', period: 'Cumhuriyet',
    tradition: 'Toplumcu gerçekçi şiir · Serbest nazım',
    biography: 'Serbest nazmın ve toplumcu gerçekçi şiirin öncü isimlerindendir. İşçi, emek, özgürlük, memleket ve insanlık konularını işler.',
    works: ['835 Satır', 'Kuvâyi Milliye Destanı', 'Memleketimden İnsan Manzaraları', 'Şeyh Bedrettin Destanı'],
    examNote: 'Serbest ölçü, konuşma diline yaklaşan ritim, montaj ve çok sesli anlatım ayırt edicidir.',
    memoryHook: 'Nâzım Hikmet = serbest nazım ve toplumcu şiir.',
    tags: ['Şiir', 'Toplumcu', 'Serbest nazım']
  },
  {
    id: 'necip-fazil-kisakurek', name: 'Necip Fazıl Kısakürek', period: 'Cumhuriyet',
    tradition: 'Saf şiir / metafizik duyarlık',
    biography: 'Bireyin iç dünyası, yalnızlık, ölüm, korku ve metafizik sorgulamaları güçlü bir lirizmle işleyen şair ve tiyatro yazarıdır.',
    works: ['Kaldırımlar', 'Çile', 'Bir Adam Yaratmak', 'Reis Bey', 'Tohum'],
    examNote: '“Kaldırımlar şairi” olarak anılır; şiirde metafizik ve bireysel bunalım, tiyatroda psikolojik çatışma öne çıkar.',
    memoryHook: 'Necip Fazıl = Kaldırımlar / Çile / Bir Adam Yaratmak.',
    tags: ['Şiir', 'Tiyatro', 'Metafizik']
  },
  {
    id: 'ahmet-hamdi-tanpinar', name: 'Ahmet Hamdi Tanpınar', period: 'Cumhuriyet',
    tradition: 'Modernist roman · Zaman / bilinç',
    biography: 'Zaman, rüya, bilinç, musiki, Doğu-Batı ve kültürel süreklilik temalarını şiir, roman ve denemelerinde işler.',
    works: ['Huzur', 'Saatleri Ayarlama Enstitüsü', 'Mahur Beste', 'Beş Şehir', 'Abdullah Efendi’nin Rüyaları'],
    examNote: 'Saatleri Ayarlama Enstitüsü modernleşme ve bürokrasi hicvi; Huzur İstanbul, aşk ve medeniyet meselesiyle ilişkilidir.',
    memoryHook: 'Tanpınar = zaman; Saatleri Ayarlama Enstitüsü / Huzur.',
    tags: ['Roman', 'Modernizm', 'Deneme']
  },
  {
    id: 'cahit-sitki-taranci', name: 'Cahit Sıtkı Tarancı', period: 'Cumhuriyet',
    tradition: 'Saf şiir · Bireysel duyarlık',
    biography: 'Yaşama sevinci, ölüm korkusu, zaman ve yalnızlık temalarını berrak ve ahenkli bir dille işleyen şairdir.',
    works: ['Otuz Beş Yaş', 'Ömrümde Sükût', 'Düşten Güzel'],
    examNote: 'Otuz Beş Yaş şiiri yaşlanma ve ölüm temasının simgesidir; hece ölçüsü ve yalın söyleyiş önemlidir.',
    memoryHook: 'Cahit Sıtkı = Otuz Beş Yaş; zaman ve ölüm.',
    tags: ['Şiir', 'Saf şiir', 'Hece']
  },
  {
    id: 'orhan-veli-kanik', name: 'Orhan Veli Kanık', period: 'Cumhuriyet',
    tradition: 'Garip / Birinci Yeni',
    biography: 'Gündelik konuşma dilini, sıradan insanı ve şaşırtıcı mizahı şiire taşıyarak geleneksel şiir anlayışına karşı çıkmıştır.',
    works: ['Garip', 'Vazgeçemediğim', 'Yenisi', 'Karşı'],
    examNote: 'Garip ön sözünde ölçü, uyak ve şairane söyleyişe karşı çıkış; sıradan hayat ve konuşma dili temel ipuçlarıdır.',
    memoryHook: 'Orhan Veli = Garip; şiirde sıradan insan ve konuşma dili.',
    tags: ['Şiir', 'Garip', 'Birinci Yeni']
  },
  {
    id: 'melih-cevdet-anday', name: 'Melih Cevdet Anday', period: 'Cumhuriyet',
    tradition: 'Garip / Birinci Yeni · Sonrasında düşünsel şiir',
    biography: 'Garip hareketinin kurucularındandır. Sonraki şiirlerinde mitoloji, felsefe ve düşünsel derinliğe yönelmiştir; tiyatro da yazmıştır.',
    works: ['Rahatı Kaçan Ağaç', 'Telgrafhane', 'Mikado’nun Çöpleri', 'İçerdekiler'],
    examNote: 'Garip’in üç isminden biridir; Mikado’nun Çöpleri ve İçerdekiler tiyatro eserleridir.',
    memoryHook: 'Melih Cevdet = Garip + Mikado’nun Çöpleri.',
    tags: ['Şiir', 'Garip', 'Tiyatro']
  },
  {
    id: 'oktay-rifat', name: 'Oktay Rifat', period: 'Cumhuriyet',
    tradition: 'Garip / Birinci Yeni · İkinci Yeni etkisi',
    biography: 'Garip hareketini başlatan üç şairden biridir. İlerleyen döneminde şiir dilini deneysel biçimde yenilemiştir.',
    works: ['Garip', 'Perçemli Sokak', 'Yağmur Sıkıntısı', 'Aşağı Yukarı'],
    examNote: 'Orhan Veli ve Melih Cevdet ile Garip’in kurucusudur; Perçemli Sokak, sonraki deneysel şiir çizgisine örnektir.',
    memoryHook: 'Oktay Rifat = Garip üçlüsü; Perçemli Sokak.',
    tags: ['Şiir', 'Garip', 'İkinci Yeni']
  },
  {
    id: 'ahmet-muhip-diranas', name: 'Ahmet Muhip Dıranas', period: 'Cumhuriyet',
    tradition: 'Saf şiir · Ahenk ve imge',
    biography: 'Şiirde ses, ritim ve imgeye önem veren; tabiat, aşk ve zaman temalarını işleyen şair ve oyun yazarıdır.',
    works: ['Fahriye Abla', 'Olvido', 'Şiirler', 'Gölgeler'],
    examNote: 'Fahriye Abla ve Olvido şiirleri; Gölgeler ise tiyatro eseri olarak ayırt edilir.',
    memoryHook: 'Dıranas = Fahriye Abla / Olvido.',
    tags: ['Şiir', 'Saf şiir', 'Tiyatro']
  },
  {
    id: 'fazil-husnu-daglarca', name: 'Fazıl Hüsnü Dağlarca', period: 'Cumhuriyet',
    tradition: 'Modern şiir · Epik / çocuk şiiri',
    biography: 'Çok geniş bir şiir evreni kuran şairdir. Çocuk, doğa, tarih, savaş ve insanlık temalarını özgün imgelerle işler.',
    works: ['Çocuk ve Allah', 'Üç Şehitler Destanı', 'Çukurova’da Dolaşırken', 'Türkçem benim ses bayrağım'],
    examNote: 'Çocuk şiiri ve epik şiir alanında güçlüdür; tarihî destan anlatımı ve özgün imge kullanımı öne çıkar.',
    memoryHook: 'Dağlarca = Çocuk ve Allah + destansı şiir.',
    tags: ['Şiir', 'Epik', 'Çocuk']
  },
  {
    id: 'behcet-necatigil', name: 'Behçet Necatigil', period: 'Cumhuriyet',
    tradition: 'Modern şiir · Ev / aile / gündelik hayat',
    biography: 'Ev, aile, kent, yalnızlık ve gündelik hayatın sıkışmışlığını ince ve yoğun imgelerle anlatan şairdir.',
    works: ['Kapalı Çarşı', 'Çevre', 'Evler', 'Eski Toprak', 'Üç Turunçlar'],
    examNote: 'Şiirlerinde ev ve aile çevresi merkezîdir; radyo oyunu ve çeviri alanındaki çalışmaları da önemlidir.',
    memoryHook: 'Necatigil = ev, aile, gündelik hayat.',
    tags: ['Şiir', 'Modern şiir', 'Radyo oyunu']
  },
  {
    id: 'attila-ilhan', name: 'Attilâ İlhan', period: 'Cumhuriyet',
    tradition: 'Toplumcu şiir · Mavi hareketi',
    biography: 'Bireysel aşk, kent, tarih ve toplumsal meseleleri sinematografik imgeler ve güçlü ritimle işler.',
    works: ['Sisler Bulvarı', 'Ben Sana Mecburum', 'Ayrılık Sevdaya Dâhil', 'Kurtlar Sofrası'],
    examNote: 'Mavi dergisi çevresiyle ve “Maviciler”le ilişkilidir; şiirinde toplumcu duyarlık ile bireysel lirizm iç içedir.',
    memoryHook: 'Attilâ İlhan = Mavi; Sisler Bulvarı.',
    tags: ['Şiir', 'Maviciler', 'Toplumcu']
  },
  {
    id: 'cemal-sureya', name: 'Cemal Süreya', period: 'Cumhuriyet',
    tradition: 'İkinci Yeni',
    biography: 'İkinci Yeni şiirinin önde gelen isimlerindendir. Aşk, beden, kent ve dil oyunlarını şaşırtıcı imgelerle işler.',
    works: ['Üvercinka', 'Göçebe', 'Beni Öp Sonra Doğur Beni', 'Sevda Sözleri'],
    examNote: 'İkinci Yeni’nin imgeci, çağrışımcı ve dilde sapmalar kullanan şiir anlayışıyla tanınır.',
    memoryHook: 'Cemal Süreya = Üvercinka; İkinci Yeni.',
    tags: ['Şiir', 'İkinci Yeni']
  },
  {
    id: 'turgut-uyar', name: 'Turgut Uyar', period: 'Cumhuriyet',
    tradition: 'İkinci Yeni',
    biography: 'İkinci Yeni’nin önemli şairlerindendir. Kentli insanın yalnızlığı, sıkışmışlığı ve varoluşsal arayışlarını özgün imgelerle anlatır.',
    works: ['Dünyanın En Güzel Arabistanı', 'Tütünler Islak', 'Divan'],
    examNote: 'İkinci Yeni’nin imge ve çağrışım ağırlıklı şiir anlayışını temsil eder; “Göğe Bakma Durağı” şiiriyle de tanınır.',
    memoryHook: 'Turgut Uyar = Dünyanın En Güzel Arabistanı.',
    tags: ['Şiir', 'İkinci Yeni']
  },
  {
    id: 'edip-cansever', name: 'Edip Cansever', period: 'Cumhuriyet',
    tradition: 'İkinci Yeni · Dramatik şiir',
    biography: 'Şiirlerinde kent, eşya, yalnızlık ve kimlik meselelerini çok sesli ve dramatik bir yapı içinde işler.',
    works: ['Yerçekimli Karanfil', 'Ben Ruhi Bey Nasılım', 'Tragedyalar', 'Nerde Antigone'],
    examNote: 'İkinci Yeni içinde uzun şiir, konuşan karakterler ve dramatik monolog yapısıyla ayrılır.',
    memoryHook: 'Edip Cansever = Yerçekimli Karanfil / Ben Ruhi Bey Nasılım.',
    tags: ['Şiir', 'İkinci Yeni', 'Dramatik']
  },
  {
    id: 'ece-ayhan', name: 'Ece Ayhan', period: 'Cumhuriyet',
    tradition: 'İkinci Yeni · Sivil şiir',
    biography: 'Tarih, iktidar, toplum dışına itilmiş kişiler ve dilin alışılmadık kullanımıyla özgün bir şiir dünyası kurmuştur.',
    works: ['Bakışsız Bir Kedi Kara', 'Devlet ve Tabiat', 'Yort Savul'],
    examNote: 'Kapalı ve yoğun imge, alışılmamış söz dizimi ve tarihsel göndermeler belirleyicidir.',
    memoryHook: 'Ece Ayhan = Devlet ve Tabiat; sivil şiir.',
    tags: ['Şiir', 'İkinci Yeni']
  },
  {
    id: 'sezai-karakoc', name: 'Sezai Karakoç', period: 'Cumhuriyet',
    tradition: 'Diriliş · Metafizik / gelenek',
    biography: 'Gelenek, metafizik, medeniyet ve diriliş düşüncesini modern şiirle birleştiren şair ve düşünce insanıdır.',
    works: ['Mona Roza', 'Hızırla Kırk Saat', 'Körfez', 'Diriliş Neslinin Âmentüsü'],
    examNote: 'Mona Roza bireysel lirizm; Hızırla Kırk Saat tasavvufi ve medeniyet merkezli şiir; Diriliş düşüncesiyle birlikte anılır.',
    memoryHook: 'Sezai Karakoç = Mona Roza / Hızırla Kırk Saat / Diriliş.',
    tags: ['Şiir', 'Metafizik', 'Diriliş']
  },
  {
    id: 'ismet-ozel', name: 'İsmet Özel', period: 'Cumhuriyet',
    tradition: 'Modern şiir · Toplum ve metafizik',
    biography: 'Şiirinde bireysel varoluşu, toplumsal eleştiriyi ve metafizik sorgulamayı yoğun bir dille birleştirir.',
    works: ['Erbain', 'Evet, İsyan', 'Bir Yusuf Masalı'],
    examNote: 'İlk dönem toplumcu şiiri ile sonraki metafizik ve inanç merkezli yönelimi arasındaki dönüşüm karşılaştırılabilir.',
    memoryHook: 'İsmet Özel = Erbain; şiirinde dönemsel dönüşüm.',
    tags: ['Şiir', 'Modern']
  },
  {
    id: 'sabahattin-ali', name: 'Sabahattin Ali', period: 'Cumhuriyet',
    tradition: 'Toplumcu gerçekçilik · Roman / hikâye',
    biography: 'Anadolu insanını, yoksulluğu, adaletsizliği ve bireyin iç dünyasını gerçekçi bir dille anlatan yazardır.',
    works: ['Kuyucaklı Yusuf', 'İçimizdeki Şeytan', 'Kürk Mantolu Madonna', 'Kağnı', 'Değirmen'],
    examNote: 'Kürk Mantolu Madonna psikolojik ve bireysel aşk; Kuyucaklı Yusuf taşra ve toplumsal adaletsizlik; Kağnı hikâyeleriyle ilişkilidir.',
    memoryHook: 'Sabahattin Ali = Kürk Mantolu Madonna / Kuyucaklı Yusuf.',
    tags: ['Roman', 'Hikâye', 'Toplumcu']
  },
  {
    id: 'sait-faik-abasiyanik', name: 'Sait Faik Abasıyanık', period: 'Cumhuriyet',
    tradition: 'Durum hikâyesi · Çehov tarzı',
    biography: 'Sıradan insanları, küçük hayatları, denizi ve İstanbul’u şiirsel, gözlemci bir dille anlatan modern hikâyecidir.',
    works: ['Semaver', 'Lüzumsuz Adam', 'Mahalle Kahvesi', 'Alemdağ’da Var Bir Yılan'],
    examNote: 'Olaydan çok bir anı, kişiyi ve atmosferi öne çıkaran durum hikâyesinin en önemli temsilcilerindendir.',
    memoryHook: 'Sait Faik = durum hikâyesi; Semaver.',
    tags: ['Hikâye', 'Durum hikâyesi']
  },
  {
    id: 'memduh-sevket-esendal', name: 'Memduh Şevket Esendal', period: 'Cumhuriyet',
    tradition: 'Durum hikâyesi · Sade anlatım',
    biography: 'Gündelik hayatın küçük olaylarını, sıradan insanları ve memur çevrelerini yalın bir gözlemle anlatan hikâyecidir.',
    works: ['Mendil Altında', 'Otlakçı', 'Ayaşlı ile Kiracıları'],
    examNote: 'Çehov tarzı durum hikâyesiyle ilişkilendirilir; Sait Faik ile ortak türü, farklı gözlem çevreleri karşılaştırılabilir.',
    memoryHook: 'Memduh Şevket = Otlakçı / Ayaşlı ile Kiracıları; durum hikâyesi.',
    tags: ['Hikâye', 'Durum hikâyesi']
  },
  {
    id: 'orhan-kemal', name: 'Orhan Kemal', period: 'Cumhuriyet',
    tradition: 'Toplumcu gerçekçilik · İşçi ve emekçi yaşamı',
    biography: 'Çukurova ve kent çevresinde işçileri, yoksulları, gündelik geçim mücadelesini yalın ve canlı bir anlatımla işler.',
    works: ['Bereketli Topraklar Üzerinde', 'Murtaza', '72. Koğuş', 'Cemile', 'Hanımın Çiftliği'],
    examNote: 'İşçi, emekçi ve yoksul kesim; fabrika, tarım ve kent yaşamı ile ilişkilendirilir.',
    memoryHook: 'Orhan Kemal = işçi ve emekçi; Bereketli Topraklar Üzerinde.',
    tags: ['Roman', 'Toplumcu', 'Hikâye']
  },
  {
    id: 'yasar-kemal', name: 'Yaşar Kemal', period: 'Cumhuriyet',
    tradition: 'Toplumcu gerçekçilik · Destansı anlatım',
    biography: 'Çukurova coğrafyasını, doğayı, köylü yaşamını, ağalık düzenini ve başkaldırıyı destansı bir dille anlatan romancıdır.',
    works: ['İnce Memed', 'Yer Demir Gök Bakır', 'Teneke', 'Ağrı Dağı Efsanesi'],
    examNote: 'Çukurova, eşkıyalık, köylü-ağa çatışması ve destansı anlatım; İnce Memed’in temel ipuçlarıdır.',
    memoryHook: 'Yaşar Kemal = İnce Memed; Çukurova ve destansı dil.',
    tags: ['Roman', 'Toplumcu', 'Destansı']
  },
  {
    id: 'kemal-tahir', name: 'Kemal Tahir', period: 'Cumhuriyet',
    tradition: 'Toplumcu gerçekçilik · Tarihî / toplumsal roman',
    biography: 'Osmanlı’dan Cumhuriyet’e toplumsal yapıyı, devlet ve tarih ilişkisini romanlarında sorgulayan yazardır.',
    works: ['Devlet Ana', 'Yorgun Savaşçı', 'Esir Şehrin İnsanları', 'Kurt Kanunu'],
    examNote: 'Devlet Ana kuruluş dönemi Osmanlı; Esir Şehrin İnsanları işgal İstanbul’u; Yorgun Savaşçı Millî Mücadele süreciyle anılır.',
    memoryHook: 'Kemal Tahir = Devlet Ana; tarih ve toplum.',
    tags: ['Roman', 'Tarihî roman', 'Toplumcu']
  },
  {
    id: 'tarik-bugra', name: 'Tarık Buğra', period: 'Cumhuriyet',
    tradition: 'Millî tarih / birey ve toplum romanı',
    biography: 'Millî Mücadele, tarih, birey ve toplum arasındaki çatışmaları psikolojik derinlikle ele alan romancı ve oyun yazarıdır.',
    works: ['Küçük Ağa', 'Osmancık', 'İbiş’in Rüyası', 'Gençliğim Eyvah'],
    examNote: 'Küçük Ağa Millî Mücadele’de halkın ve din adamlarının tutumunu; Osmancık Osmanlı kuruluşunu konu alır.',
    memoryHook: 'Tarık Buğra = Küçük Ağa / Osmancık.',
    tags: ['Roman', 'Tarihî roman', 'Tiyatro']
  },
  {
    id: 'fakir-baykurt', name: 'Fakir Baykurt', period: 'Cumhuriyet',
    tradition: 'Köy romanı · Toplumcu gerçekçilik',
    biography: 'Köy yaşamını, toprak ilişkilerini, eğitim ve adaletsizlik sorunlarını köylülerin bakış açısından anlatır.',
    works: ['Yılanların Öcü', 'Irazca’nın Dirliği', 'Tırpan'],
    examNote: 'Köy romanı, toprak ağalığı, köylü-köy yöneticisi çatışması ve toplumsal eşitsizlik temel ipuçlarıdır.',
    memoryHook: 'Fakir Baykurt = Yılanların Öcü / Irazca.',
    tags: ['Roman', 'Köy romanı', 'Toplumcu']
  },
  {
    id: 'rifat-ilgaz', name: 'Rıfat Ilgaz', period: 'Cumhuriyet',
    tradition: 'Toplumcu gerçekçilik · Mizah',
    biography: 'Öğretmenlik deneyimi, eğitim sistemi, yoksulluk ve toplumsal eşitsizlikleri mizahi ve eleştirel biçimde anlatır.',
    works: ['Hababam Sınıfı', 'Karartma Geceleri', 'Sarı Yazma'],
    examNote: 'Hababam Sınıfı eğitim sistemini mizahla eleştirir; Karartma Geceleri baskı dönemini işler.',
    memoryHook: 'Rıfat Ilgaz = Hababam Sınıfı.',
    tags: ['Roman', 'Mizah', 'Toplumcu']
  },
  {
    id: 'aziz-nesin', name: 'Aziz Nesin', period: 'Cumhuriyet',
    tradition: 'Mizah / taşlama',
    biography: 'Toplumsal aksaklıkları, bürokrasiyi ve insan davranışlarını mizah, ironi ve taşlama yoluyla eleştiren yazardır.',
    works: ['Zübük', 'Yaşar Ne Yaşar Ne Yaşamaz', 'Şimdiki Çocuklar Harika', 'Gol Kralı'],
    examNote: 'Mizahî roman ve öykü; bürokrasi, çıkarcılık ve toplumsal ikiyüzlülük eleştirisiyle eşleştirilir.',
    memoryHook: 'Aziz Nesin = Zübük; toplumsal taşlama.',
    tags: ['Roman', 'Mizah', 'Taşlama']
  },
  {
    id: 'haldun-taner', name: 'Haldun Taner', period: 'Cumhuriyet',
    tradition: 'Hikâye / epik tiyatro',
    biography: 'Mizahi ve ironik hikâyeleriyle, ayrıca epik tiyatronun Türk edebiyatındaki öncü uygulamalarıyla tanınır.',
    works: ['Keşanlı Ali Destanı', 'Şişhane’ye Yağmur Yağıyordu', 'On İkiye Bir Var', 'Fazilet Eczanesi'],
    examNote: 'Keşanlı Ali Destanı, epik tiyatro ve gecekondu çevresiyle ilişkilidir; Şişhane’ye Yağmur Yağıyordu hikâye kitabıdır.',
    memoryHook: 'Haldun Taner = Keşanlı Ali Destanı; epik tiyatro.',
    tags: ['Tiyatro', 'Hikâye', 'Epik tiyatro']
  },
  {
    id: 'ahmet-kutsi-tecer', name: 'Ahmet Kutsi Tecer', period: 'Cumhuriyet',
    tradition: 'Halk kültürü / tiyatro / şiir',
    biography: 'Halk kültürüne yönelen, hece ölçüsünü kullanan şair ve tiyatro yazarıdır; halk ozanlarının tanıtılmasında etkili olmuştur.',
    works: ['Koçyiğit Köroğlu', 'Köşebaşı', 'Şiirler'],
    examNote: 'Köşebaşı, mahalle yaşamını sahneye taşır; halk kültürü ve âşık geleneğiyle ilgisi önemlidir.',
    memoryHook: 'Ahmet Kutsi Tecer = Köşebaşı / Koçyiğit Köroğlu.',
    tags: ['Tiyatro', 'Şiir', 'Halk kültürü']
  },
  {
    id: 'cevat-fehmi-baskut', name: 'Cevat Fehmi Başkut', period: 'Cumhuriyet',
    tradition: 'Tiyatro · Toplumsal taşlama',
    biography: 'Toplumsal ve siyasal sorunları mizah ve eleştiri yoluyla sahneye taşıyan oyun yazarıdır.',
    works: ['Buzlar Çözülmeden', 'Paydos', 'Küçük Şehir'],
    examNote: 'Buzlar Çözülmeden, kasabaya gelen kaymakamın düzeni değiştirmesi çevresinde gelişen toplumsal taşlamadır.',
    memoryHook: 'Cevat Fehmi Başkut = Buzlar Çözülmeden.',
    tags: ['Tiyatro', 'Toplumsal taşlama']
  },
  {
    id: 'musahipzade-celal', name: 'Musahipzade Celal', period: 'Cumhuriyet',
    tradition: 'Tiyatro · Tarihî komedi',
    biography: 'Osmanlı toplum yaşamını, gelenekleri ve kurumları tarihî dekor içinde mizahi biçimde ele alan oyun yazarıdır.',
    works: ['İstanbul Efendisi', 'Fermanlı Deli Hazretleri', 'Aynaroz Kadısı'],
    examNote: 'Osmanlı günlük yaşamı, gelenek ve kurumların mizahi eleştirisiyle tanınır.',
    memoryHook: 'Musahipzade Celal = Osmanlı toplumsal komedisi.',
    tags: ['Tiyatro', 'Komedi']
  },
  {
    id: 'turan-oflazoglu', name: 'Turan Oflazoğlu', period: 'Cumhuriyet',
    tradition: 'Tiyatro · Tarihî dram',
    biography: 'Osmanlı tarihinden aldığı konuları iktidar, insan ve devlet ilişkileri üzerinden dramatize eden oyun yazarıdır.',
    works: ['IV. Murat', 'Deli İbrahim', 'Genç Osman', 'Kösem Sultan'],
    examNote: 'Tarihî tiyatro ve Osmanlı padişahlarının iktidar çatışmalarıyla eşleştirilir.',
    memoryHook: 'Turan Oflazoğlu = Osmanlı tarihî tiyatrosu.',
    tags: ['Tiyatro', 'Tarihî dram']
  },
  {
    id: 'orhan-asena', name: 'Orhan Asena', period: 'Cumhuriyet',
    tradition: 'Tiyatro · Tarihî / psikolojik dram',
    biography: 'Tarihî kişiliklerin iç dünyasını ve iktidar ilişkilerini tiyatro eserlerinde ele alan yazardır.',
    works: ['Hürrem Sultan', 'Tohum ve Toprak', 'Korku'],
    examNote: 'Tarihî olayları kişiler arası psikolojik ve siyasal çatışmalar üzerinden sahneye taşır.',
    memoryHook: 'Orhan Asena = Hürrem Sultan.',
    tags: ['Tiyatro', 'Tarihî dram']
  },
  {
    id: 'gungor-dilmen', name: 'Güngör Dilmen', period: 'Cumhuriyet',
    tradition: 'Tiyatro · Mitolojik / modern',
    biography: 'Mitoloji, tarih ve toplumsal sorunları modern tiyatro teknikleriyle yeniden yorumlayan oyun yazarıdır.',
    works: ['Midas’ın Kulakları', 'Kurban', 'Ben Anadolu'],
    examNote: 'Midas’ın Kulakları, mitolojik malzemenin çağdaş tiyatroda yeniden işlenmesine örnektir.',
    memoryHook: 'Güngör Dilmen = Midas’ın Kulakları.',
    tags: ['Tiyatro', 'Mitoloji']
  },
  {
    id: 'necati-cumali', name: 'Necati Cumalı', period: 'Cumhuriyet',
    tradition: 'Roman / hikâye / tiyatro',
    biography: 'Ege kasabalarını, kırsal yaşamı, insan ilişkilerini ve toplumsal dönüşümü şiir, hikâye, roman ve tiyatroda işler.',
    works: ['Tütün Zamanı', 'Susuz Yaz', 'Nalınlar', 'Viran Dağlar'],
    examNote: 'Susuz Yaz, su ve toprak üzerindeki mülkiyet çatışmasını işler; Nalınlar tiyatro eseridir.',
    memoryHook: 'Necati Cumalı = Susuz Yaz / Nalınlar.',
    tags: ['Roman', 'Hikâye', 'Tiyatro']
  },
  {
    id: 'oguz-atay', name: 'Oğuz Atay', period: 'Cumhuriyet',
    tradition: 'Modernist / postmodern roman',
    biography: 'Bireyin toplumla uyumsuzluğunu, tutunamama duygusunu, ironi ve bilinç akışı teknikleriyle anlatan modern romancıdır.',
    works: ['Tutunamayanlar', 'Tehlikeli Oyunlar', 'Korkuyu Beklerken', 'Bir Bilim Adamının Romanı'],
    examNote: 'Tutunamayanlar, modernist anlatım, parçalı kurgu, ironi ve bilinç akışıyla ilişkilendirilir.',
    memoryHook: 'Oğuz Atay = Tutunamayanlar; modernist anlatım.',
    tags: ['Roman', 'Modernizm', 'Postmodern']
  },
  {
    id: 'yusuf-atilgan', name: 'Yusuf Atılgan', period: 'Cumhuriyet',
    tradition: 'Modernist roman · Yalnız birey',
    biography: 'Yalnızlık, yabancılaşma, iletişimsizlik ve kentli bireyin varoluş sorunlarını dar bir olay çevresi ve iç çözümlemeyle anlatır.',
    works: ['Aylak Adam', 'Anayurt Oteli', 'Bodur Minareden Öte'],
    examNote: 'Aylak Adam’da C.; Anayurt Oteli’nde Zebercet karakteri ve yabancılaşma teması öne çıkar.',
    memoryHook: 'Yusuf Atılgan = Aylak Adam / Anayurt Oteli.',
    tags: ['Roman', 'Modernizm', 'Yabancılaşma']
  },
  {
    id: 'adalet-agaoglu', name: 'Adalet Ağaoğlu', period: 'Cumhuriyet',
    tradition: 'Modernist roman · İç konuşma / zaman',
    biography: 'Birey-toplum ilişkisini, modernleşmeyi ve yakın dönem Türkiye tarihini yenilikçi anlatım teknikleriyle işler.',
    works: ['Ölmeye Yatmak', 'Bir Düğün Gecesi', 'Fikrimin İnce Gülü', 'Üç Beş Kişi'],
    examNote: 'Dar Zamanlar üçlemesi: Ölmeye Yatmak, Bir Düğün Gecesi ve Hayır. Zaman kırılması ve bilinç akışı önemlidir.',
    memoryHook: 'Adalet Ağaoğlu = Dar Zamanlar üçlemesi.',
    tags: ['Roman', 'Modernizm', 'Bilinç akışı']
  },
  {
    id: 'furuzan', name: 'Füruzan', period: 'Cumhuriyet',
    tradition: 'Hikâye / toplumcu duyarlık',
    biography: 'Kadınları, çocukları, göçmenleri ve yoksulları merkeze alan güçlü gözlem ve duyarlık sahibi hikâyecidir.',
    works: ['Parasız Yatılı', '47’liler', 'Kuşatma'],
    examNote: 'Parasız Yatılı, aynı adlı öykü kitabı ve ödüllü öyküsüyle; yoksulluk ve kadın/çocuk deneyimiyle anılır.',
    memoryHook: 'Füruzan = Parasız Yatılı.',
    tags: ['Hikâye', 'Roman', 'Toplumsal duyarlık']
  },
  {
    id: 'orhan-pamuk', name: 'Orhan Pamuk', period: 'Cumhuriyet',
    tradition: 'Postmodern roman · Tarih / kimlik',
    biography: 'Kimlik, Doğu-Batı, tarih, bellek ve anlatı üzerine kurulu çok katmanlı romanlarıyla tanınır.',
    works: ['Cevdet Bey ve Oğulları', 'Sessiz Ev', 'Kara Kitap', 'Benim Adım Kırmızı', 'Kar'],
    examNote: 'Benim Adım Kırmızı Osmanlı nakkaşları ve sanat; Kara Kitap kimlik ve metinlerarasılık; postmodern kurgu önemli ipuçlarıdır.',
    memoryHook: 'Orhan Pamuk = Benim Adım Kırmızı / Kara Kitap.',
    tags: ['Roman', 'Postmodern', 'Nobel']
  },
  {
    id: 'latife-tekin', name: 'Latife Tekin', period: 'Cumhuriyet',
    tradition: 'Modern roman · Büyülü gerçekçilik etkisi',
    biography: 'Göç, gecekondu, yoksulluk ve halk inanışlarını masalsı ve deneysel bir dille romanlaştırır.',
    works: ['Sevgili Arsız Ölüm', 'Berci Kristin Çöp Masalları', 'Gece Dersleri'],
    examNote: 'Sevgili Arsız Ölüm’de köyden kente göç, aile ve masalsı anlatım; Berci Kristin’de gecekondu kültürü öne çıkar.',
    memoryHook: 'Latife Tekin = Sevgili Arsız Ölüm.',
    tags: ['Roman', 'Modernizm', 'Göç']
  },
  {
    id: 'bilge-karasu', name: 'Bilge Karasu', period: 'Cumhuriyet',
    tradition: 'Modernist / deneysel anlatı',
    biography: 'Dil, bellek, kimlik ve insanın varoluş sorunlarını deneysel, alegorik ve çok katmanlı metinlerle işler.',
    works: ['Gece', 'Göçmüş Kediler Bahçesi', 'Uzun Sürmüş Bir Günün Akşamı'],
    examNote: 'Alegori, parçalı anlatı ve dilsel deney; Gece romanı ile Göçmüş Kediler Bahçesi öyküleri ayırt edicidir.',
    memoryHook: 'Bilge Karasu = Gece; deneysel anlatı.',
    tags: ['Roman', 'Hikâye', 'Modernizm']
  },
  {
    id: 'tomris-uyar', name: 'Tomris Uyar', period: 'Cumhuriyet',
    tradition: 'Modern hikâye · Birey ve gündelik hayat',
    biography: 'İnce gözlem, psikolojik derinlik ve modern şehir yaşamını öykülerinde işler; çevirileriyle de tanınır.',
    works: ['Dizboyu Papatyalar', 'Yürekte Bukağı', 'Yaza Yolculuk'],
    examNote: 'Çağdaş Türk öyküsünde bireyin iç dünyası ve gündelik hayatın ayrıntılarıyla ilişkilendirilir.',
    memoryHook: 'Tomris Uyar = modern öykü; Dizboyu Papatyalar.',
    tags: ['Hikâye', 'Modern']
  },
  {
    id: 'gulten-akin', name: 'Gülten Akın', period: 'Cumhuriyet',
    tradition: 'Modern şiir · Toplumsal ve kadın duyarlığı',
    biography: 'Kadın deneyimi, Anadolu, toplumsal adaletsizlik ve insan ilişkilerini yalın ama yoğun bir şiir diliyle anlatır.',
    works: ['Kestim Kara Saçlarımı', 'Maraş’ın ve Ökkeş’in Destanı', 'Seyran Destanı'],
    examNote: 'Bireysel kadın duyarlığı ile toplumsal şiiri bir arada taşır; halk şiiri biçim ve sesinden yararlanır.',
    memoryHook: 'Gülten Akın = Kestim Kara Saçlarımı.',
    tags: ['Şiir', 'Kadın duyarlığı']
  },
  {
    id: 'faruk-nafiz-camlibel', name: 'Faruk Nafiz Çamlıbel', period: 'Millî Edebiyat',
    tradition: 'Beş Hececiler · Memleket şiiri',
    biography: 'Hece ölçüsünü ve Anadolu gerçekliğini şiire taşıyan Beş Hececiler topluluğunun önde gelen şair ve oyun yazarlarındandır.',
    works: ['Han Duvarları', 'Çoban Çeşmesi', 'Akın', 'Canavar'],
    examNote: 'Han Duvarları memleket edebiyatı ve Anadolu gözlemi; Akın ve Canavar tiyatro eserleridir.',
    memoryHook: 'Faruk Nafiz = Han Duvarları; Beş Hececiler.',
    tags: ['Şiir', 'Hece', 'Tiyatro']
  },
  {
    id: 'ahmet-hikmet-muftuoglu', name: 'Ahmet Hikmet Müftüoğlu', period: 'Millî Edebiyat',
    tradition: 'Millî Edebiyat · Hikâye / millî dil',
    biography: 'Servetifünun çevresinden Millî Edebiyat anlayışına yönelen; millî tarih, kültür ve dil konularını işleyen yazardır.',
    works: ['Haristan ve Gülistan', 'Çağlayanlar', 'Gönül Hanım'],
    examNote: 'Haristan ve Gülistan erken dönem hikâyeleri; Çağlayanlar millî konular; Gönül Hanım Türk tarihi ve kimliğiyle ilişkilidir.',
    memoryHook: 'Ahmet Hikmet = Çağlayanlar / Gönül Hanım.',
    tags: ['Hikâye', 'Roman', 'Millî']
  },
  {
    id: 'ali-canip-yontem', name: 'Ali Canip Yöntem', period: 'Millî Edebiyat',
    tradition: 'Genç Kalemler · Millî edebiyat savunucusu',
    biography: 'Genç Kalemler çevresinde yer alan şair ve eleştirmendir. Millî Edebiyat ve sade dil düşüncesinin yayılmasına katkı sağlamıştır.',
    works: ['Geçtiğim Yol', 'Millî Edebiyat Meselesi ve Cenap Beyle Münakaşalar'],
    examNote: 'Genç Kalemler, Yeni Lisan ve Millî Edebiyat tartışmalarıyla birlikte hatırlanır.',
    memoryHook: 'Ali Canip = Genç Kalemler ve Millî Edebiyat savunusu.',
    tags: ['Eleştiri', 'Yeni Lisan']
  },
  {
    id: 'rusen-esref-unaydin', name: 'Ruşen Eşref Ünaydın', period: 'Millî Edebiyat',
    tradition: 'Mülakat / röportaj / anı',
    biography: 'Edebiyatçı ve diplomattır. Döneminin sanatçılarıyla yaptığı konuşmaları ve Millî Mücadele anılarını yazıya aktarmıştır.',
    works: ['Diyorlar ki', 'Anafartalar Kumandanı Mustafa Kemal ile Mülakat'],
    examNote: 'Diyorlar ki, edebiyatçılarla yapılan mülakatlardan oluşur; mülakat türünün tanınmış örneğidir.',
    memoryHook: 'Ruşen Eşref = Diyorlar ki; mülakat.',
    tags: ['Öğretici', 'Mülakat', 'Anı']
  },
  {
    id: 'homeros', name: 'Homeros', period: 'Dünya Edebiyatı',
    tradition: 'Antik Yunan · Destan',
    biography: 'Antik Yunan sözlü destan geleneğinin en önemli adı olarak kabul edilir.',
    works: ['İlyada', 'Odysseia'],
    examNote: 'İlyada Troya Savaşı çevresi; Odysseia Odysseus’un dönüş yolculuğu. İkisi de epik destandır.',
    memoryHook: 'Homeros = İlyada ve Odysseia.',
    tags: ['Destan', 'Antik Yunan']
  },
  {
    id: 'sophokles', name: 'Sophokles', period: 'Dünya Edebiyatı',
    tradition: 'Antik Yunan · Trajedi',
    biography: 'Antik Yunan tragedyasının büyük temsilcilerindendir. Kader, ahlak ve insan iradesi arasındaki çatışmaları sahneye taşır.',
    works: ['Kral Oidipus', 'Antigone', 'Elektra'],
    examNote: 'Kral Oidipus, trajedi ve kader çatışmasının klasik örneklerinden biridir.',
    memoryHook: 'Sophokles = Kral Oidipus / Antigone.',
    tags: ['Tiyatro', 'Trajedi', 'Antik Yunan']
  },
  {
    id: 'dante', name: 'Dante Alighieri', period: 'Dünya Edebiyatı',
    tradition: 'İtalyan edebiyatı · Alegorik epik şiir',
    biography: 'Orta Çağ sonu İtalyan edebiyatının büyük şairidir. İnsanın ahiret yolculuğunu alegorik biçimde anlatır.',
    works: ['İlahi Komedya'],
    examNote: 'İlahi Komedya; Cehennem, Araf ve Cennet bölümlerinden oluşan alegorik anlatıdır.',
    memoryHook: 'Dante = İlahi Komedya.',
    tags: ['Destan', 'Alegori', 'İtalyan']
  },
  {
    id: 'cervantes', name: 'Miguel de Cervantes', period: 'Dünya Edebiyatı',
    tradition: 'İspanyol edebiyatı · Modern romanın öncüleri',
    biography: 'Şövalye romanlarını ve ideal-gerçek çatışmasını hicivle ele alan İspanyol yazarıdır.',
    works: ['Don Kişot'],
    examNote: 'Don Kişot, şövalye romanlarının parodisi ve modern romanın öncü eserlerinden biri kabul edilir.',
    memoryHook: 'Cervantes = Don Kişot.',
    tags: ['Roman', 'Hiciv', 'İspanyol']
  },
  {
    id: 'shakespeare', name: 'William Shakespeare', period: 'Dünya Edebiyatı',
    tradition: 'İngiliz edebiyatı · Tiyatro',
    biography: 'Dünya tiyatrosunun en etkili oyun yazarlarındandır. Trajedi, komedi ve tarihî oyunlar yazmıştır.',
    works: ['Hamlet', 'Macbeth', 'Othello', 'Romeo ve Juliet', 'Kral Lear'],
    examNote: 'Hamlet ve Macbeth trajedi; Romeo ve Juliet aşk trajedisi; Shakespeare İngiliz Rönesans tiyatrosunun temel adıdır.',
    memoryHook: 'Shakespeare = Hamlet / Macbeth / Romeo ve Juliet.',
    tags: ['Tiyatro', 'Trajedi', 'İngiliz']
  },
  {
    id: 'moliere', name: 'Molière', period: 'Dünya Edebiyatı',
    tradition: 'Fransız edebiyatı · Klasik komedi',
    biography: 'İnsan kusurlarını, ikiyüzlülüğü ve toplumsal rolleri güldürü yoluyla eleştiren Fransız komedi yazarıdır.',
    works: ['Cimri', 'Tartuffe', 'Kibarlık Budalası', 'Hastalık Hastası'],
    examNote: 'Cimri’de Harpagon; Tartuffe’te sahte dindarlık; Kibarlık Budalası’nda özentilik eleştirilir.',
    memoryHook: 'Molière = Cimri / Tartuffe / Hastalık Hastası.',
    tags: ['Tiyatro', 'Komedi', 'Fransız']
  },
  {
    id: 'balzac', name: 'Honoré de Balzac', period: 'Dünya Edebiyatı',
    tradition: 'Fransız edebiyatı · Realizm',
    biography: 'Toplumsal sınıfları ve insan ilişkilerini ayrıntılı gözlemle anlatan gerçekçi romancıdır.',
    works: ['Goriot Baba', 'Eugénie Grandet', 'Vadideki Zambak'],
    examNote: 'İnsanlık Komedyası başlıklı roman bütününün yazarıdır; realizm ve toplumsal çözümleme ile eşleştirilir.',
    memoryHook: 'Balzac = Goriot Baba; realizm.',
    tags: ['Roman', 'Realizm', 'Fransız']
  },
  {
    id: 'victor-hugo', name: 'Victor Hugo', period: 'Dünya Edebiyatı',
    tradition: 'Fransız edebiyatı · Romantizm',
    biography: 'Romantizmin Fransa’daki önde gelen şair ve romancılarındandır. Toplumsal adaletsizlik ve insanlık meselelerini işler.',
    works: ['Sefiller', 'Notre-Dame’ın Kamburu', 'Hernani'],
    examNote: 'Sefiller’de Jean Valjean; Notre-Dame’ın Kamburu’nda Quasimodo; romantik roman ve dramla ilişkilidir.',
    memoryHook: 'Victor Hugo = Sefiller / Notre-Dame’ın Kamburu.',
    tags: ['Roman', 'Romantizm', 'Fransız']
  },
  {
    id: 'goethe', name: 'Johann Wolfgang von Goethe', period: 'Dünya Edebiyatı',
    tradition: 'Alman edebiyatı · Klasik / romantik dönem',
    biography: 'Alman edebiyatının en etkili yazar ve düşünürlerindendir. İnsan, doğa, tutku ve bilgi arayışını işler.',
    works: ['Faust', 'Genç Werther’in Acıları'],
    examNote: 'Genç Werther’in Acıları mektup-roman; Faust bilgi ve insanın sınırlarını sorgulayan dramatik eserdir.',
    memoryHook: 'Goethe = Faust / Werther.',
    tags: ['Roman', 'Tiyatro', 'Alman']
  },
  {
    id: 'tolstoy', name: 'Lev Tolstoy', period: 'Dünya Edebiyatı',
    tradition: 'Rus edebiyatı · Realizm',
    biography: 'Birey, aile, tarih, ahlak ve toplum ilişkilerini geniş roman yapıları içinde inceleyen Rus romancıdır.',
    works: ['Savaş ve Barış', 'Anna Karenina', 'Diriliş'],
    examNote: 'Savaş ve Barış tarih ve toplum panoraması; Anna Karenina aile, aşk ve ahlaki çatışmalarla anılır.',
    memoryHook: 'Tolstoy = Savaş ve Barış / Anna Karenina.',
    tags: ['Roman', 'Realizm', 'Rus']
  },
  {
    id: 'dostoyevski', name: 'Fyodor Dostoyevski', period: 'Dünya Edebiyatı',
    tradition: 'Rus edebiyatı · Psikolojik roman',
    biography: 'Suç, vicdan, inanç, özgürlük ve insan psikolojisini çok sesli roman tekniğiyle derinleştiren yazardır.',
    works: ['Suç ve Ceza', 'Karamazov Kardeşler', 'Budala', 'Yeraltından Notlar'],
    examNote: 'Suç ve Ceza’da Raskolnikov; Karamazov Kardeşler’de inanç ve ahlak sorgulamaları öne çıkar.',
    memoryHook: 'Dostoyevski = Suç ve Ceza; vicdan ve psikoloji.',
    tags: ['Roman', 'Psikoloji', 'Rus']
  },
  {
    id: 'kafka', name: 'Franz Kafka', period: 'Dünya Edebiyatı',
    tradition: 'Modernizm · Varoluş / yabancılaşma',
    biography: 'Bireyin bürokrasi, otorite ve anlamsızlık karşısındaki çaresizliğini tekinsiz ve alegorik anlatımla işler.',
    works: ['Dönüşüm', 'Dava', 'Şato'],
    examNote: 'Dönüşüm’de Gregor Samsa; yabancılaşma ve absürt durum. Dava’da bürokratik otorite ve suçluluk duygusu önemlidir.',
    memoryHook: 'Kafka = Dönüşüm / Dava; yabancılaşma.',
    tags: ['Roman', 'Modernizm', 'Alegori']
  },
  {
    id: 'camus', name: 'Albert Camus', period: 'Dünya Edebiyatı',
    tradition: 'Fransız edebiyatı · Absürd / varoluş',
    biography: 'İnsanın anlamsızlık, ölüm ve başkaldırı karşısındaki tutumunu felsefi roman ve denemelerle ele alan yazardır.',
    works: ['Yabancı', 'Veba', 'Sisifos Söyleni'],
    examNote: 'Yabancı’da Meursault ve absürd; Veba’da dayanışma ve insanın kötülük karşısındaki sorumluluğu öne çıkar.',
    memoryHook: 'Camus = Yabancı / Veba; absürd.',
    tags: ['Roman', 'Felsefe', 'Absürd']
  }
];

export const COMPARISONS: ComparisonEntry[] = [
  {
    id: 'yusuf-kasgarli', title: 'Karahanlı döneminin iki temel eseri',
    leftId: 'yusuf-has-hacip', rightId: 'kasgarli-mahmud',
    difference: 'Kutadgu Bilig devlet yönetimi ve mutluluk üzerine öğretici bir mesnevidir; Divânu Lugâti’t-Türk Türkçenin sözlüğü ve lehçelerini tanıtan dil çalışmasıdır.',
    examTrap: 'İkisi de Karahanlı dönemindedir; türlerini karıştırma: siyasetname/mesnevi ↔ sözlük.'
  },
  {
    id: 'fuzuli-baki', title: 'Fuzûlî ve Bâkî',
    leftId: 'fuzuli', rightId: 'baki',
    difference: 'Fuzûlî’de aşkın acısı, ayrılık ve içten lirizm; Bâkî’de dünya zevki, yaşama sevinci ve söyleyiş ustalığı belirgindir.',
    examTrap: 'Leylâ vü Mecnun ve Şikâyetnâme Fuzûlî’ye; Kanûnî Mersiyesi Bâkî’ye aittir.'
  },
  {
    id: 'nefi-nabi', title: 'Nef’î ve Nâbî',
    leftId: 'nefi', rightId: 'nabi',
    difference: 'Nef’î kaside ve sert hicivleriyle; Nâbî ise hikemî, öğüt verici ve düşünce ağırlıklı şiiriyle öne çıkar.',
    examTrap: 'Sihâm-ı Kazâ = Nef’î; Hayriyye = Nâbî.'
  },
  {
    id: 'nedim-seyh-galip', title: 'Nedîm ve Şeyh Gâlib',
    leftId: 'nedim', rightId: 'seyh-galip',
    difference: 'Nedîm Lale Devri, İstanbul ve mahallîleşme; Şeyh Gâlib Sebk-i Hindî, soyut imge ve tasavvufi alegoriyle tanınır.',
    examTrap: 'Şarkılar ve Lale Devri = Nedîm; Hüsn ü Aşk = Şeyh Gâlib.'
  },
  {
    id: 'sinasi-namik', title: 'Şinasi ve Namık Kemal',
    leftId: 'sinasi', rightId: 'namik-kemal',
    difference: 'Şinasi yeni türlerin öncüsü ve akılcı dil anlayışının temsilcisidir; Namık Kemal romantik, coşkulu ve vatan-hürriyet temalı eserleriyle tanınır.',
    examTrap: 'Şair Evlenmesi = Şinasi; Vatan Yahut Silistre / İntibah / Cezmi = Namık Kemal.'
  },
  {
    id: 'ziya-recaizade', title: 'Ziya Paşa ve Recaizade Mahmut Ekrem',
    leftId: 'ziya-pasa', rightId: 'recaizade-mahmut-ekrem',
    difference: 'Ziya Paşa eski-yeni tartışmalarında çelişkili tutumuyla; Recaizade ise edebiyat kuramı ve realist romana yönelişiyle öne çıkar.',
    examTrap: 'Şiir ve İnşâ / Harâbât = Ziya Paşa; Araba Sevdası = Recaizade.'
  },
  {
    id: 'halit-mehmet', title: 'Halit Ziya ve Mehmet Rauf',
    leftId: 'halit-ziya-usakligil', rightId: 'mehmet-rauf',
    difference: 'İkisi de Servetifünun romancısıdır. Halit Ziya roman tekniği ve realist kurgu; Mehmet Rauf psikolojik romanıyla öne çıkar.',
    examTrap: 'Mai ve Siyah / Aşk-ı Memnu = Halit Ziya; Eylül = Mehmet Rauf.'
  },
  {
    id: 'tevfik-cenap', title: 'Tevfik Fikret ve Cenap Şahabettin',
    leftId: 'tevfik-fikret', rightId: 'cenap-sahabettin',
    difference: 'Tevfik Fikret’te Parnasizm, biçim ve toplumsal eleştiri; Cenap’ta sembolist imge, musiki ve sanatlı dil daha belirgindir.',
    examTrap: 'Sis / Haluk’un Defteri = Tevfik Fikret; Elhân-ı Şitâ = Cenap.'
  },
  {
    id: 'omer-refik', title: 'Ömer Seyfettin ve Refik Halit',
    leftId: 'omer-seyfettin', rightId: 'refik-halit-karay',
    difference: 'Ömer Seyfettin olay merkezli ve millî tarih konulu hikâyeleriyle; Refik Halit Anadolu ve taşra gözlemlerini canlı tasvirlerle anlatmasıyla tanınır.',
    examTrap: 'Kaşağı / Falaka = Ömer Seyfettin; Memleket Hikâyeleri / Gurbet Hikâyeleri = Refik Halit.'
  },
  {
    id: 'sait-memduh', title: 'Sait Faik ve Memduh Şevket Esendal',
    leftId: 'sait-faik-abasiyanik', rightId: 'memduh-sevket-esendal',
    difference: 'İkisi de durum hikâyesinin önemli temsilcileridir. Sait Faik deniz, ada ve küçük insanları; Memduh Şevket memur ve gündelik yaşam çevresini yalın dille işler.',
    examTrap: 'Semaver / Lüzumsuz Adam = Sait Faik; Otlakçı / Mendil Altında = Memduh Şevket.'
  },
  {
    id: 'garip-three', title: 'Garip hareketinin üç şairi',
    leftId: 'orhan-veli-kanik', rightId: 'melih-cevdet-anday',
    difference: 'Orhan Veli, Melih Cevdet Anday ve Oktay Rifat; ölçü-uyak zorunluluğuna, süslü şiir diline ve seçkin konu anlayışına karşı çıkmıştır.',
    examTrap: 'Garip’in kurucu üçlüsünü birlikte öğren; Oktay Rifat’ın Perçemli Sokak’ı sonraki deneysel yönelişini gösterir.'
  },
  {
    id: 'ikinci-yeni', title: 'İkinci Yeni: Cemal Süreya ve Turgut Uyar',
    leftId: 'cemal-sureya', rightId: 'turgut-uyar',
    difference: 'İkinci Yeni’de alışılmadık bağdaştırmalar, yoğun imge, çağrışım ve dilde sapmalar görülür. Cemal Süreya’da aşk ve beden; Turgut Uyar’da kent ve varoluş temaları öne çıkar.',
    examTrap: 'Üvercinka = Cemal Süreya; Dünyanın En Güzel Arabistanı = Turgut Uyar.'
  },
  {
    id: 'nazim-necip', title: 'Nâzım Hikmet ve Necip Fazıl',
    leftId: 'nazim-hikmet-ran', rightId: 'necip-fazil-kisakurek',
    difference: 'Nâzım Hikmet serbest nazım ve toplumcu gerçekçi çizgide; Necip Fazıl bireyin iç dünyası, metafizik ve varoluş sorgusunda öne çıkar.',
    examTrap: '835 Satır / Kuvâyi Milliye = Nâzım Hikmet; Çile / Kaldırımlar = Necip Fazıl.'
  },
  {
    id: 'yasar-kemal-kemal-tahir', title: 'Yaşar Kemal ve Kemal Tahir',
    leftId: 'yasar-kemal', rightId: 'kemal-tahir',
    difference: 'Yaşar Kemal Çukurova, doğa ve köylü-ağa çatışmasını destansı dille; Kemal Tahir tarih, devlet ve toplumsal yapı ilişkisini romanlaştırır.',
    examTrap: 'İnce Memed = Yaşar Kemal; Devlet Ana / Yorgun Savaşçı = Kemal Tahir.'
  },
  {
    id: 'oguz-yusuf', title: 'Oğuz Atay ve Yusuf Atılgan',
    leftId: 'oguz-atay', rightId: 'yusuf-atilgan',
    difference: 'İkisi de modernist romancıdır. Oğuz Atay’da ironi, metinlerarasılık ve parçalı kurgu; Yusuf Atılgan’da yalnızlık, yabancılaşma ve iç çözümleme belirgindir.',
    examTrap: 'Tutunamayanlar = Oğuz Atay; Aylak Adam / Anayurt Oteli = Yusuf Atılgan.'
  }
];
