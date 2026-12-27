/**
 * TYT 500 bankasındaki tekrarların yerine yazılan sorular.
 * Satır biçimi: konu | soru | doğru | yanlış1 | yanlış2 | yanlış3 | yanlış4 | açıklama
 */
import type { RawConcept } from './tytVerbalPools';

function parse(block: string): RawConcept[] {
  return block
    .trim()
    .split('\n')
    .map((line) => {
      const [topic, text, correct, d1, d2, d3, d4, explanation] = line.split('|').map((s) => s.trim());
      return { topic, text, correct, distractors: [d1, d2, d3, d4], explanation, difficulty: 'Orta' as const };
    });
}

export const EXTRA2_TURKCE = parse(`
Yazım Kuralları|Aşağıdaki özel adların hangisine gelen ek kesme işaretiyle doğru ayrılmıştır?|Ankara'ya|Türkçe'nin|Ahmetler'e|Türk'lük|İzmirli'ler|Özel ada gelen çekim eki kesmeyle ayrılır; yapım eki ve sonrasındaki ekler ayrılmaz.
Yazım Kuralları|Aşağıdaki sözcüklerden hangisinin yazımı doğrudur?|Herkes|Herkez|Yanlız|Yalnış|Kirbit|"Herkes" sözcüğü s ile yazılır.
Yazım Kuralları|Aşağıdaki sözlerden hangisi bitişik yazılır?|Birkaç|Her şey|Hiçbir şey|Ya da|Pek çok|"Birkaç" bitişik yazılır; diğerlerinde ayrı yazılan sözcük vardır.
Noktalama|Tamamlanmamış cümlelerin sonunda hangi noktalama işareti kullanılır?|Üç nokta|İki nokta|Noktalı virgül|Kısa çizgi|Eğik çizgi|Bitirilmemiş cümlelerin sonuna üç nokta konur.
Noktalama|"Pazardan şunları aldım( ) elma, armut, ayva." cümlesinde ayraçla belirtilen yere hangisi gelmelidir?|İki nokta (:)|Virgül (,)|Noktalı virgül (;)|Nokta (.)|Üç nokta (...)|Örnek sıralanacak cümleden sonra iki nokta konur.
Sözcük Türü|"Hızlı koşan çocuk yoruldu." cümlesinde "koşan" sözcüğünün türü nedir?|Sıfat-fiil|Zarf-fiil|İsim-fiil|Çekimli fiil|Belirtme sıfatı|"-an" eki fiilden sıfat-fiil yapar; sözcük "çocuk" adını niteler.
Fiilimsi|Aşağıdaki cümlelerin hangisinde zarf-fiil vardır?|Gülerek yanımıza geldi.|Okumak insanı geliştirir.|Gelen misafiri karşıladık.|Yürüyüş bana iyi geliyor.|Kırık camı değiştirdiler.|"-erek" eki zarf-fiil ekidir.
Fiil Çatısı|"İki arkadaş yıllar sonra kucaklaştı." cümlesinde yüklemin öznesine göre çatısı nedir?|İşteş|Edilgen|Dönüşlü|Ettirgen|Oldurgan|"-ş" eki eylemin karşılıklı yapıldığını gösterir.
Cümle Türü|"Yağmur yağdı ve sokaklar göle döndü." cümlesi yapısına göre nasıldır?|Bağlı cümle|Basit cümle|Girişik birleşik cümle|İç içe birleşik cümle|Şartlı birleşik cümle|İki yargı "ve" bağlacıyla bağlanmıştır.
Cümle Öğeleri|"Akşamüstü kıyıda uzun uzun yürüdük." cümlesinde aşağıdaki öğelerden hangisi yoktur?|Belirtili nesne|Yüklem|Zarf tümleci|Dolaylı tümleç|Gizli özne|"Neyi, kimi" sorularının yanıtı yoktur.
Anlatım Bozukluğu|Aşağıdaki cümlelerin hangisinde gereksiz sözcük kullanımından kaynaklanan anlatım bozukluğu vardır?|Geri iade ettiği kitabı rafa koydum.|Toplantı saat üçte başlayacak.|Bu konuyu yarın konuşalım.|Kardeşim sabah erkenden çıktı.|Sınavdan yüksek puan aldı.|"İade" zaten geri vermek demektir.
Sözcükte Anlam|"Bu teklife sıcak bakıyorum." cümlesindeki "sıcak" sözcüğünün anlamı nedir?|Olumlu, yakınlık duyan|Isısı yüksek|Heyecanlı|Yeni ve taze|Aceleci|Sözcük mecaz anlamıyla "olumlu karşılama" bildirir.
Sözcükte Anlam|Aşağıdakilerden hangisinde "göz" sözcüğü gerçek anlamında kullanılmıştır?|Doktor sol gözünü muayene etti.|İğnenin gözünden ipliği geçirdi.|Masanın üst gözüne bak.|Göze girmek için çok çalışıyor.|Köprünün üçüncü gözü onarılıyor.|Görme organı temel anlamdır.
Deyim|"Etekleri zil çalmak" deyimi ne anlatır?|Çok sevinmek|Çok korkmak|Acele etmek|Utanmak|Öfkelenmek|Deyim büyük sevinci anlatır.
Deyim|"Pireyi deve yapmak" deyimi ne anlama gelir?|Önemsiz bir şeyi abartmak|Zor bir işi başarmak|Sabırlı davranmak|Yalan söylememek|Sözünden dönmek|Küçük bir sorunu büyütmeyi anlatır.
Ses Bilgisi|"Kitapçı" sözcüğünde hangi ses olayı görülür?|Ünsüz benzeşmesi|Ünlü düşmesi|Ünlü daralması|Ünsüz türemesi|Ünsüz düşmesi|"-cı" eki sert ünsüzden sonra "-çı" olur.
Ses Bilgisi|"Sabrım" sözcüğünde hangi ses olayı görülür?|Ünlü düşmesi|Ünsüz yumuşaması|Ünsüz türemesi|Ünlü daralması|Ünsüz benzeşmesi|"Sabır + ım" birleşiminde ı ünlüsü düşer.
Ses Bilgisi|"Affetmek" sözcüğünde hangi ses olayı vardır?|Ünsüz türemesi|Ünlü düşmesi|Ünsüz yumuşaması|Ünlü daralması|Ünsüz düşmesi|"Af + etmek" birleşirken f türer.
Yapı Bilgisi|Aşağıdaki sözcüklerden hangisi birleşik sözcüktür?|Hanımeli|Kitaplık|Yolcu|Susuz|Sevinç|"Hanım" ve "el" sözcüklerinden oluşmuştur.
Ek Bilgisi|"Evdeki hesap" sözünde "-ki" nasıl kullanılmıştır?|Sıfat yapan ek|Bağlaç|İlgi zamiri|Soru eki|Fiil çekim eki|"Evdeki" sözcüğü "hesap" adını niteler.
Paragraf|"Bir dili öğrenmek yalnızca sözcük ezberlemek değildir; o dili konuşanların dünyaya bakışını da tanımaktır." Bu cümlede asıl vurgulanan nedir?|Dil öğrenmenin kültürel bir yönü de olduğu|Sözcük ezberinin gereksizliği|Her dilin aynı yapıda olduğu|Dil öğrenmenin kısa sürdüğü|Çevirinin imkânsızlığı|"Yalnızca... değil" yapısı kültürel boyutu öne çıkarır.
Paragraf|"Ağaç dikmek, gölgesinde hiç oturmayacağını bile bile geleceğe emek vermektir." Bu sözde övülen tutum nedir?|Karşılık beklemeden gelecek kuşakları düşünmek|Kısa sürede kazanç sağlamak|Doğadan uzak durmak|Geçmişi unutmak|Yalnızca bugünü yaşamak|Emeğin yararını başkaları görecektir.
Paragraf|"İyi bir öğretmen her soruyu yanıtlayan değil, öğrenciye soru sormayı öğretendir." Bu cümleye göre öğretmenin temel görevi nedir?|Merakı ve sorgulamayı geliştirmek|Ezberi artırmak|Sınav sonucu açıklamak|Disiplini sağlamak|Bütün bilgileri aktarmak|Soru sorabilmek sorgulama becerisidir.
Anlatım Biçimi|"Sabah erkenden kalktı, çantasını aldı ve otobüse yetişmek için koştu." Bu parçada ağır basan anlatım biçimi nedir?|Öyküleme|Betimleme|Açıklama|Tartışma|Tanımlama|Olaylar zaman akışı içinde verilmiştir.
Düşünceyi Geliştirme|"Roman, yaşanmış ya da yaşanabilir olayları ayrıntılarıyla anlatan uzun bir türdür." cümlesinde hangi yol kullanılmıştır?|Tanımlama|Benzetme|Tanık gösterme|Karşılaştırma|Sayısal veri kullanma|"Roman nedir?" sorusu yanıtlanmaktadır.
`);

export const EXTRA2_TARIH = parse(`
İnkılaplar|Cumhuriyet hangi tarihte ilan edilmiştir?|29 Ekim 1923|23 Nisan 1920|30 Ağustos 1922|3 Mart 1924|1 Kasım 1922|Cumhuriyet 29 Ekim 1923'te ilan edildi.
İlk Çağ|Tarihte bilinen ilk yazılı antlaşma hangisidir?|Kadeş Antlaşması|Westphalia Antlaşması|Karlofça Antlaşması|Lozan Antlaşması|Küçük Kaynarca Antlaşması|Kadeş, Hititler ile Mısırlılar arasında imzalanmıştır.
İlk Çağ|Çivi yazısını geliştiren uygarlık hangisidir?|Sümerler|Fenikeliler|Urartular|Frigler|Lidyalılar|Çivi yazısı Sümerlerce geliştirilmiştir.
İlk Çağ|Parayı ilk kez kullanan uygarlık olarak kabul edilen hangisidir?|Lidyalılar|Hititler|Asurlular|İyonlar|Persler|İlk sikkeler Lidya'da basılmıştır.
İlk Türk Devletleri|Orhun Yazıtları hangi devlete aittir?|II. Köktürk (Kutluk) Devleti|Asya Hun Devleti|Uygur Kağanlığı|Hazar Devleti|Avar Kağanlığı|Yazıtlar II. Köktürk döneminde dikilmiştir.
İlk Türk Devletleri|Yerleşik hayata geçen ilk büyük Türk topluluğu hangisidir?|Uygurlar|Köktürkler|Asya Hunları|Kırgızlar|Peçenekler|Uygurlar tarım ve şehirleşmeyle öne çıkar.
İslam Tarihi|Hicret hangi iki şehir arasında gerçekleşmiştir?|Mekke'den Medine'ye|Medine'den Mekke'ye|Mekke'den Taif'e|Şam'dan Mekke'ye|Medine'den Kudüs'e|622'de Mekke'den Medine'ye göç edilmiştir.
Türk İslam Tarihi|1071 Malazgirt Savaşı'nda Selçuklu hükümdarı kimdir?|Alp Arslan|Tuğrul Bey|Melikşah|Sultan Sencer|Çağrı Bey|Alp Arslan, Romen Diyojen'i yenmiştir.
Türk İslam Tarihi|Nizamiye Medreseleri hangi devlet döneminde kurulmuştur?|Büyük Selçuklu Devleti|Karahanlılar|Gazneliler|Anadolu Selçuklu Devleti|Memlükler|Vezir Nizamülmülk'ün girişimiyle açılmıştır.
Osmanlı Kuruluş|Osmanlıların Rumeli'ye geçişinde ilk üs olan kale hangisidir?|Çimpe Kalesi|Koyunhisar|Karacahisar|Belgrad|Niğbolu|Çimpe, Orhan Bey döneminde alınmıştır.
Osmanlı Yükselme|İstanbul hangi yılda fethedilmiştir?|1453|1402|1444|1481|1517|Fetih 29 Mayıs 1453'te gerçekleşmiştir.
Osmanlı Yükselme|Halifeliğin Osmanlılara geçmesiyle sonuçlanan sefer hangisidir?|Mısır Seferi|İran Seferi|Irakeyn Seferi|Zigetvar Seferi|Otranto Seferi|Yavuz Sultan Selim'in Mısır Seferi ile gerçekleşmiştir.
Osmanlı Dağılma|1839'da ilan edilen belge hangisidir?|Tanzimat Fermanı|Islahat Fermanı|Kanun-ı Esasi|Sened-i İttifak|Misak-ı Milli|Gülhane Hatt-ı Hümayunu 1839'da okunmuştur.
Osmanlı Dağılma|Osmanlı Devleti'nin ilk anayasası hangisidir?|Kanun-ı Esasi|Teşkilat-ı Esasiye|Mecelle|Tanzimat Fermanı|Sened-i İttifak|1876 tarihli Kanun-ı Esasi ilk anayasadır.
Millî Mücadele|Mustafa Kemal Samsun'a hangi tarihte çıkmıştır?|19 Mayıs 1919|23 Nisan 1920|30 Ağustos 1922|29 Ekim 1923|22 Haziran 1919|19 Mayıs 1919 Millî Mücadele'nin başlangıcı sayılır.
Millî Mücadele|"Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır." ifadesi hangi belgede yer alır?|Amasya Genelgesi|Mondros Ateşkesi|Mudanya Ateşkesi|Lozan Antlaşması|Havza Genelgesi|Amasya Genelgesi'nin temel ifadesidir.
Millî Mücadele|Sivas Kongresi'nde alınan kararlardan biri hangisidir?|Yararlı cemiyetlerin tek çatı altında birleştirilmesi|Saltanatın kaldırılması|Cumhuriyetin ilanı|Halifeliğin kaldırılması|Soyadı Kanunu'nun çıkarılması|Cemiyetler Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti adıyla birleşti.
Millî Mücadele|TBMM hangi tarihte açılmıştır?|23 Nisan 1920|19 Mayıs 1919|20 Ocak 1921|1 Kasım 1922|24 Temmuz 1923|Meclis Ankara'da 23 Nisan 1920'de açıldı.
Millî Mücadele|Doğu Cephesi'ndeki başarıyla imzalanan antlaşma hangisidir?|Gümrü Antlaşması|Ankara Antlaşması|Londra Antlaşması|Mudanya Ateşkesi|Sevr Antlaşması|Gümrü, Ermenistan ile 1920'de imzalandı.
Millî Mücadele|Fransa ile Güney Cephesi'ni sona erdiren antlaşma hangisidir?|1921 Ankara Antlaşması|Kars Antlaşması|Moskova Antlaşması|Gümrü Antlaşması|Uşi Antlaşması|20 Ekim 1921'de imzalanmıştır.
Millî Mücadele|Kurtuluş Savaşı'nın askerî safhasını sona erdiren ateşkes hangisidir?|Mudanya|Mondros|Rethondes|Erzincan|Salonika|Mudanya Ateşkesi Ekim 1922'de imzalandı.
İnkılaplar|Saltanat hangi yılda kaldırılmıştır?|1922|1920|1923|1924|1925|1 Kasım 1922'de kaldırıldı.
İnkılaplar|Halifeliğin kaldırıldığı yıl hangisidir?|1924|1922|1923|1928|1934|3 Mart 1924'te kaldırıldı.
İnkılaplar|Latin esaslı yeni Türk harfleri hangi yılda kabul edilmiştir?|1928|1924|1926|1931|1934|Harf İnkılabı 1 Kasım 1928'de yasalaştı.
İnkılaplar|Türk Medeni Kanunu hangi ülkenin medeni kanunu örnek alınarak hazırlanmıştır?|İsviçre|Fransa|Almanya|İtalya|İngiltere|1926'da İsviçre örneği esas alınmıştır.
İnkılaplar|Türk kadınlarına milletvekili seçme ve seçilme hakkı hangi yılda tanınmıştır?|1934|1930|1933|1938|1946|Bu hak 5 Aralık 1934'te tanındı.
Yeni Çağ|Matbaayı hareketli metal harflerle Avrupa'da geliştiren kimdir?|Gutenberg|Kolomb|Galileo|Luther|Kopernik|Gutenberg 15. yüzyılda bu yöntemi geliştirdi.
Yakın Çağ|"Özgürlük, eşitlik, kardeşlik" düşünceleriyle anılan olay hangisidir?|Fransız İhtilali|Sanayi İnkılabı|Reform|Rönesans|Coğrafi Keşifler|1789 İhtilali bu ilkelerle anılır.
`);

export const EXTRA2_COGRAFYA = parse(`
Koordinat|Ekvator'un enlem derecesi kaçtır?|0°|23° 27′|66° 33′|90°|180°|Ekvator başlangıç paralelidir.
Dünya'nın Hareketleri|Dünya'nın günlük hareketinin sonucu aşağıdakilerden hangisidir?|Gece ve gündüzün birbirini izlemesi|Mevsimlerin oluşması|Gündüz süresinin yıl içinde değişmesi|Dönencelerin oluşması|Güneş ışınlarının düşme açısının yıl boyunca değişmesi|Kendi ekseni etrafında dönüş gece-gündüzü sıralar.
Dünya'nın Hareketleri|21 Haziran'da Kuzey Yarım Küre'de hangi durum yaşanır?|En uzun gündüz|En uzun gece|Gece-gündüz eşitliği|Kışın başlaması|Güneş ışınlarının Oğlak Dönencesi'ne dik gelmesi|Bu tarihte ışınlar Yengeç Dönencesi'ne dik gelir.
Harita Bilgisi|Yükseltileri aynı olan noktaları birleştiren eğriye ne denir?|İzohips|İzoterm|İzobar|Meridyen|İzohiyet|İzohips eş yükselti eğrisidir.
Harita Bilgisi|Eş sıcaklık eğrisine ne ad verilir?|İzoterm|İzohips|İzobar|İzohiyet|Paralel|İzoterm aynı sıcaklıktaki noktaları birleştirir.
Atmosfer|Hava olaylarının büyük bölümünün görüldüğü atmosfer katmanı hangisidir?|Troposfer|Stratosfer|Mezosfer|Termosfer|Ekzosfer|Su buharının çoğu troposferdedir.
Atmosfer|Ozon gazının yoğunlaştığı katman hangisidir?|Stratosfer|Troposfer|Mezosfer|Termosfer|Ekzosfer|Ozon tabakası stratosferdedir.
İklim|Yıl boyunca sıcak ve her mevsim yağışlı iklim hangisidir?|Ekvatoral iklim|Muson iklimi|Akdeniz iklimi|Tundra iklimi|Karasal iklim|Ekvator çevresinde yağış yıla yayılır.
İklim|Basınç farkından doğan yatay hava hareketine ne denir?|Rüzgâr|Nem|Yağış|Buharlaşma|Yoğunlaşma|Rüzgâr yüksek basınçtan alçak basınca eser.
Yer Şekilleri|Akarsuların derin ve dik yamaçlı vadiler oluşturmasında en etkili süreç hangisidir?|Derine aşındırma|Delta biriktirmesi|Buzul erimesi|Kıyı oku oluşumu|Rüzgâr biriktirmesi|Yatak eğimi yüksekken derine aşınım güçlenir.
Yer Şekilleri|Rüzgâr biriktirmesiyle oluşan yer şekli hangisidir?|Barkan|Menderes|Moren|Falez|Polye|Barkan hilal biçimli kumuldur.
Yer Şekilleri|Buzulların taşıyıp biriktirdiği malzemeye ne denir?|Moren|Lös|Alüvyon|Traverten|Tüf|Buzultaşı birikintisi morendir.
Yer Şekilleri|Pamukkale'deki beyaz basamaklar hangi kayaçtan oluşur?|Traverten|Bazalt|Granit|Mermer|Kumtaşı|Kalsiyum karbonatlı sular traverten biriktirir.
İç Kuvvetler|Depremin yer içindeki çıkış noktasına ne denir?|Odak (hiposantr)|Dış merkez (episantr)|Krater|Fay aynası|Horst|Episantr odağın yeryüzündeki izdüşümüdür.
İç Kuvvetler|Fay hatları boyunca yükselen kütleye ne ad verilir?|Horst|Graben|Antiklinal|Senklinal|Kaldera|Yükselen blok horst, çöken blok grabendir.
Kayaçlar|Mermer hangi tür kayaçtır?|Başkalaşım|Püskürük|Derinlik volkanik|Kimyasal tortul|Organik tortul|Mermer kireç taşının başkalaşmasıyla oluşur.
Türkiye Fiziki|Türkiye'nin en yüksek dağı hangisidir?|Ağrı Dağı|Erciyes Dağı|Süphan Dağı|Kaçkar Dağı|Hasan Dağı|Ağrı Dağı yaklaşık 5137 metredir.
Türkiye Fiziki|Türkiye'nin yüzölçümü en büyük gölü hangisidir?|Van Gölü|Tuz Gölü|Beyşehir Gölü|Eğirdir Gölü|İznik Gölü|Van Gölü en geniş doğal göldür.
Türkiye Fiziki|Tamamı Türkiye sınırları içinde doğup denize dökülen en uzun akarsu hangisidir?|Kızılırmak|Fırat|Dicle|Aras|Meriç|Kızılırmak Karadeniz'e dökülür.
Türkiye İklimi|Türkiye'de yıllık yağışın en fazla olduğu il olarak bilinen hangisidir?|Rize|Konya|Iğdır|Şanlıurfa|Ankara|Doğu Karadeniz'de orografik yağış çok fazladır.
Nüfus|Bir alandaki toplam nüfusun yüzölçümüne bölünmesiyle ne bulunur?|Aritmetik nüfus yoğunluğu|Tarımsal nüfus yoğunluğu|Fizyolojik nüfus yoğunluğu|Doğal nüfus artışı|Net göç|Toplam nüfus / yüzölçümü aritmetik yoğunluktur.
Nüfus|Doğum sayısı ile ölüm sayısı arasındaki farka ne denir?|Doğal nüfus artışı|Net göç|Nüfus yoğunluğu|Bağımlılık oranı|Ortanca yaş|Göçler hesaba katılmaz.
Ekonomi|Aşağıdakilerden hangisi birincil ekonomik faaliyettir?|Balıkçılık|Otomotiv üretimi|Bankacılık|Turizm rehberliği|Yazılım geliştirme|Doğadan doğrudan ürün elde etme birincildir.
Ekonomi|GAP'ın en çok etkilediği bölge hangisidir?|Güneydoğu Anadolu|Karadeniz|Ege|Marmara|İç Anadolu|Proje Fırat-Dicle havzasında uygulanır.
Enerji|Aşağıdakilerden hangisi yenilenemez enerji kaynağıdır?|Linyit|Güneş|Rüzgâr|Jeotermal|Hidrolik|Linyit fosil yakıttır.
Bölge|Ortak özellikleri bakımından çevresinden ayrılan alanlara ne denir?|Bölge|Kıta|Ada|Enlem|Boylam|Bölge, benzer özellikli alandır.
Çevre|Toprağın verimli üst katmanının sel ve rüzgârla taşınmasına ne denir?|Erozyon|Heyelan|Çığ|Tsunami|Karstlaşma|Bitki örtüsünün azalması erozyonu artırır.
Koordinat|Başlangıç meridyeni nereden geçer?|Greenwich (Londra)|Paris|Ankara|Kahire|İzmit|0° meridyeni Greenwich'ten geçer.
`);

export const EXTRA2_FELSEFE = parse(`
Bilgi Felsefesi|Bilginin kaynağının akıl olduğunu savunan yaklaşım hangisidir?|Rasyonalizm|Empirizm|Sezgicilik|Pragmatizm|Septisizm|Rasyonalizm aklı temel kaynak sayar.
Felsefenin Doğası|"Felsefe" sözcüğünün köken anlamı nedir?|Bilgelik sevgisi|Doğa bilgisi|Güzel konuşma|Kesin bilim|İnanç öğretisi|Yunanca philia ve sophia sözcüklerinden gelir.
Ahlak Felsefesi|Hazzı en yüksek iyi sayan görüş hangisidir?|Hedonizm|Stoacılık|Nihilizm|Determinizm|Kritisizm|Hedonizm hazcılıktır.
Siyaset Felsefesi|"Leviathan" adlı yapıtın yazarı kimdir?|Thomas Hobbes|John Locke|J. J. Rousseau|Platon|Montesquieu|Hobbes güçlü egemeni savunur.
Siyaset Felsefesi|Güçler ayrılığı ilkesiyle en çok anılan düşünür kimdir?|Montesquieu|Hobbes|Machiavelli|Aristoteles|Bentham|Kanunların Ruhu'nda işlenmiştir.
Bilgi Felsefesi|Zihni doğuştan boş bir levhaya benzeten düşünür kimdir?|John Locke|Descartes|Platon|Leibniz|Hegel|Tabula rasa görüşü Locke ile anılır.
Varlık Felsefesi|Varlığın temelini maddede gören yaklaşım hangisidir?|Materyalizm|İdealizm|Düalizm|Nihilizm|Fenomenoloji|Materyalizm maddeyi temel sayar.
Varlık Felsefesi|Ruh ve maddeyi iki ayrı töz sayan görüş hangisidir?|Düalizm|Monizm|Materyalizm|İdealizm|Agnostisizm|Descartes düalizmin temsilcisidir.
Mantık|"Bütün insanlar ölümlüdür; Sokrates insandır; o hâlde Sokrates ölümlüdür." hangi akıl yürütmedir?|Tümdengelim|Tümevarım|Analoji|Sezgi|Diyalektik|Genel öncülden özel sonuca gidilir.
Din Felsefesi|Tanrı'nın varlığını kabul etmeyen görüş hangisidir?|Ateizm|Teizm|Deizm|Panteizm|Fideizm|Ateizm Tanrı'nın varlığını reddeder.
Din Felsefesi|Tanrı ile evreni bir ve aynı sayan görüş hangisidir?|Panteizm|Deizm|Ateizm|Agnostisizm|Düalizm|Panteizmde Tanrı ve evren özdeştir.
Felsefe Tarihi|"Düşünüyorum, öyleyse varım." sözü kime aittir?|Descartes|Kant|Hume|Sokrates|Nietzsche|Descartes'ın temel önermesidir.
Bilim Felsefesi|Nedensellik bağının alışkanlıktan doğduğunu savunan düşünür kimdir?|David Hume|Aristoteles|Spinoza|Hegel|Comte|Hume zorunlu bağın gözlemlenemediğini söyler.
`);

export const EXTRA2_DIN = parse(`
İbadet|Namazdan önce belirli organları yıkayarak yapılan temizliğe ne denir?|Abdest|Teyemmüm|Zekât|Sadaka|İtikâf|Abdest namazın hazırlık şartlarındandır.
İbadet|Su bulunmadığında temiz toprakla yapılan temizlik hangisidir?|Teyemmüm|Gusül|Abdest|Tavaf|Sa'y|Teyemmüm özür durumunda uygulanır.
İbadet|Ramazan ayında tutulan orucun başlangıç vakti hangisidir?|İmsak|İftar|Kuşluk|İkindi|Yatsı|Oruç imsakla başlar, iftarla açılır.
Kur'an Bilgisi|Kur'an-ı Kerim'in ilk suresi (mushaf sırasında) hangisidir?|Fâtiha|Bakara|Alak|İhlâs|Nâs|Mushaf Fâtiha ile başlar.
Kur'an Bilgisi|İlk inen ayetlerin bulunduğu kabul edilen sure hangisidir?|Alak|Fâtiha|Bakara|Kevser|Yâsîn|İlk vahiy "Oku" emriyle Alak suresindedir.
İnanç|Meleklere, kitaplara ve peygamberlere inanmak neyin kapsamındadır?|İman esasları|İslam'ın şartları|Ahlak kuralları|Fıkıh mezhepleri|Sosyal yardımlar|Bunlar imanın temel esaslarındandır.
Ahlak|Bir kimsenin hoşlanmayacağı bir özelliğini arkasından söylemeye ne denir?|Gıybet|İsraf|Cimrilik|Kibir|Haset|Arkadan çekiştirmek gıybettir.
Ahlak|Başkasının sahip olduğu nimetin elinden gitmesini istemeye ne denir?|Haset|Gıpta|Tevazu|Kanaat|Vefa|Gıptada nimetin yok olması istenmez; hasette istenir.
Kavram|Kişinin elinden geleni yaptıktan sonra sonucu Allah'a bırakmasına ne denir?|Tevekkül|Taklit|Tecessüs|Tefekkür|Riya|Tevekkül çabayı dışlamaz.
İslam ve Toplum|Gelirinden sürekli yararlanılsın diye bir malı hayra ayırmaya ne denir?|Vakıf|Ganimet|Miras|Ticaret|Karz|Vakıf kalıcı toplumsal hizmet sağlar.
`);

export const EXTRA2_MATEMATIK = parse(`
Sayılar|12 ile 18 sayılarının en küçük ortak katı kaçtır?|36|6|54|72|216|12 = 2²·3 ve 18 = 2·3² olduğundan EKOK = 36.
Sayılar|48 ile 72 sayılarının en büyük ortak böleni kaçtır?|24|12|36|48|144|48 = 2⁴·3, 72 = 2³·3²; EBOB = 24.
Üslü Sayılar|2⁵ · 2³ / 2⁴ işleminin sonucu kaçtır?|16|8|32|64|12|2^(5+3-4) = 2⁴ = 16.
Köklü Sayılar|√50 + √8 toplamı neye eşittir?|7√2|√58|10√2|5√2|29√2|5√2 + 2√2 = 7√2.
Problemler|Bir malın fiyatı önce %20 artırılıp sonra %20 indiriliyor. Son fiyat ilkine göre nasıl değişir?|%4 azalır|Değişmez|%4 artar|%2 azalır|%40 azalır|1,2 · 0,8 = 0,96.
Olasılık|Hilesiz bir zar atıldığında asal sayı gelme olasılığı kaçtır?|1/2|1/3|2/3|1/6|5/6|Asallar 2, 3, 5 olmak üzere 3/6 = 1/2.
`);
