/**
 * AYT 300 bankasında parametrik üretecin yinelediği soruların yerine geçen sorular.
 * Satır biçimi: konu | soru | doğru | yanlış1 | yanlış2 | yanlış3 | yanlış4 | açıklama
 */
import type { RawConcept } from './tytVerbalPools';
import { parsePool } from './parsePool';

export const AYT_EXTRA_MATEMATIK: RawConcept[] = parsePool(`
Türev|f(x) = x³ − 3x fonksiyonunun yerel minimum değeri kaçtır?|−2|2|0|−1|1|f'(x) = 3x² − 3 = 0 ise x = ±1; minimum x = 1 noktasındadır ve f(1) = −2.
İntegral|0'dan 2'ye 3x² dx integralinin değeri kaçtır?|8|4|6|12|24|x³ ifadesinin 2 ve 0 değerleri farkı 8'dir.
Logaritma|log₂(x) + log₂(x − 2) = 3 denkleminin çözümü kaçtır?|4|−2|2|6|8|x(x − 2) = 8 ise x = 4 veya −2; tanım kümesi gereği x = 4.
`);

export const AYT_EXTRA_FIZIK: RawConcept[] = parsePool(`
Elektrik|10 Ω ve 15 Ω dirençler paralel bağlanırsa eşdeğer direnç kaç Ω olur?|6|25|12,5|5|150|R = (10·15)/(10+15) = 6 Ω.
Hareket|Durgun hâlden 4 m/s² ivmeyle hızlanan araç 5 saniyede kaç metre yol alır?|50|20|40|100|80|x = ½·4·5² = 50 m.
Enerji|Kütlesi 2 kg olan cismin hızı 6 m/s iken kinetik enerjisi kaç joule'dür?|36|12|18|72|24|E = ½·2·6² = 36 J.
Dalgalar|Frekansı 50 Hz, dalga boyu 4 m olan dalganın hızı kaç m/s'dir?|200|12,5|54|46|100|v = f·λ = 200 m/s.
`);

export const AYT_EXTRA_KIMYA: RawConcept[] = parsePool(`
Mol Kavramı|36 gram su kaç moldür? (H: 1, O: 16)|2|1|18|0,5|36|Suyun mol kütlesi 18 g/mol; 36/18 = 2 mol.
Asit Baz|25 °C'de 0,001 M HCl çözeltisinin pH değeri kaçtır?|3|1|11|4|7|[H⁺] = 10⁻³ M olduğundan pH = 3.
Gazlar|Sabit sıcaklıkta bir gazın hacmi yarıya indirilirse basıncı nasıl değişir?|İki katına çıkar|Yarıya iner|Değişmez|Dört katına çıkar|Dörtte birine iner|Boyle yasasına göre P·V sabittir.
Periyodik Sistem|Atom numarası 17 olan element periyodik cetvelde hangi gruptadır?|7A|1A|2A|6A|8A|Dizilişi 2-8-7 olduğundan 7A grubundadır.
Kimyasal Bağlar|NaCl bileşiğinde baskın bağ türü hangisidir?|İyonik bağ|Apolar kovalent bağ|Polar kovalent bağ|Metalik bağ|Hidrojen bağı|Metal ile ametal arasında elektron aktarımı olur.
Derişim|2 litre çözeltide 1 mol NaOH çözünmüşse molarite kaçtır?|0,5 M|2 M|1 M|0,25 M|4 M|M = n/V = 1/2.
`);
