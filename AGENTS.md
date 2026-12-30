# Bir Gazoz İçin

## Hikâye ve oynanış

Seyir Tepesi’ndeki dev metal horoz yıllardır Denizli’yi izler. Heykel olduğu için yerinden ayrılamaz. Yedi eski arkadaşıyla düzenlediği turnuva yarım kalmıştır. Herkes kendi hayatına dönmüş, rekabet sürmüştür.

Horoz, Seyir Tepesi’ne gelen pembe saçlı genç kadından turnuvada kendisini temsil etmesini ister. Yedi dostça düellonun ödülü soğuk bir Zafer Gazozu’dur. Kullanıcının onayladığı replikleri aynen koru. Eksik replikleri tahmin etme.

Tüm replikleri story.ts içinde benzersiz, kalıcı kimlik, konuşmacı, metin ve isteğe bağlı audio alanıyla tut. Metin değişince kimliği değiştirme. ElevenLabs için yalnızca approvedLines listesindeki replikleri kullan. API anahtarı ve dokuz ses kimliği sadece yerel .env dosyasında tutulur. Kullanıcının izni olmadan ses üretme. İlk oynayış için toplam 15–20 dakika hedefle. Keşif, konuşma, düello ve yeniden denemeleri birlikte değerlendir. Süreyi doldurmak için zorunlu bekleme veya mini oyun ekleme.

Her karşılaşma kısa bir davetle başlar. Rakibin niye kapışmak istediği kendi sözlerinden anlaşılsın. Kaybeden ölmez, yenilgiyi kabul eder. Düşüşü maçın sona ermesi olarak ele al. Son replikte rakip sonucu kabul etsin ve kendi gündelik derdine dönsün. Mizahı bu insanların horozun isteğini son derece normal karşılamasından çıkar.

## Rota ve düello gerekçeleri

1. **Pamukkale · Kireç Kralı** — Horozun gönderdiği misafirle kaygan zeminde bir el kapışır.
2. **Hierapolis · Emekli Gladyatör** — Antrenman için kendine eş arar.
3. **Çınar Meydanı · Meydanın Kabadayısı** — Horozun kızın hızını övmesi üzerine meraklanır.
4. **Bayramyeri · Pazarlık Ustası** — Çarşı sakinken dükkânın önünde bir el kapışmayı teklif eder. Bütün dükkânlar Denizli’nin tekstil kültürünü yansıtır.
5. **Bağbaşı Yaylası · Yayla Münzevisi** — Uzun zamandır yaylada antrenman arkadaşı bulamamıştır.
6. **Laodikya · İmparatorun Hayaleti** — Yüzyıllardır aynı muhafızla idman yapmaktan sıkılmıştır.
7. **Pamukkale Üniversitesi · Bitmeyen Tez Öğrencisi** — Tezine kısa bir mola vermek ister.

**Final · Denizli Horozu Heykeli** — Yedi farklı rakip yenilince final açılır. Pembe saçlı gezgin ve dev horoz yan yana oturup Zafer Gazozu içer.

## Geliştirme sınırları

- Bölümleri talimat geldikçe tek tek geliştir. Mevcut sahneleri, modelleri, karakterleri, animasyonları ve sistemleri koru.
- Her rakipte aynı ortak dövüş, hareket, zıplama, kaçınma ve kamera sistemlerini kullan. Rakipleri davranışları ve replikleriyle ayır. Parkur, alışveriş, pazarlık, bulmaca veya ayrı mini oyun mekanikleri ekleme.
- Sıradaki durak önceki düello kazanıldığında açılır. Ziyaret veya aynı rakibi tekrar yenmek zafer sayısını artırmaz. Rotayı, tekrar oynama hakkını, localStorage kayıtlarını ve mevcut zaferleri koru.
- Three.js, TypeScript ve Vite altyapısını, seçilen sahnenin ayrı yüklenmesini ve kaynak temizliğini koru. Web dağıtımına uygun varlıklar kullan.

## Diyalog ve ekran metinleri

Bu kurallar mevcut ve yeni bütün karakterler, mekânlar ve bölümler için geçerlidir. Diyalogları, konuşma baloncuklarını, altyazıları ve bölüm giriş ve bitişlerini yazarken uygula.

- Gündelik Türkçe kullan. Repliği sesli oku. İnsanların o anda gerçekten söyleyeceği kadarını bırak. Kısa, devrik veya eksik cümleler doğal geliyorsa kullan.
- Her karaktere ayrı bir ses ver. Yaşı, işi, derdi ve o anda yaptığı şey kelime seçimine ve ritmine yansısın. Kireç Kralı travertenlere göz kulak olur. Emekli Gladyatör az konuşur, rakibinin tekniğini fark eder ve fırsat buldukça dinlenir.
- Oyun klişelerinden, yapay zekâya özgü kalıp ifadelerden, uzun monologlardan ve gereksiz ünlemlerden kaçın. Karaktere oyuncunun zaten gördüğü şeyi anlattırma.
- Her satıra espri yazma. Mizahı durumun tuhaflığından, karakterin ciddiyetinden, beklenmedik tepkilerden ve gündelik ayrıntılardan çıkar. Kelime oyunu zorlama.
- Denizli kültürünü bağlama uyduğu yerde kullan. Yerel ağzı karikatürleştirme. Sırf yerel renk katmak için yer adı veya şive ekleme.
- Tepkiyi oyuncunun gerçekten yaptığı harekete bağla. Her saldırıda veya aynı duruma her girişte konuşma başlatma. Aynı repliği peş peşe tekrarlama. Susmak daha doğalsa metin ekleme.
- Konuşmayı, kontrol ipuçlarını ve dövüş uyarılarını ayır. Mekanik bilgi kısa ve doğrudan olsun. Bir repliği hem sahnede hem sonuç ekranında gösterme.
- Baloncuk veya altyazıyı olay anında göster, okunacak kadar süre bırakıp kaldır. Aynı anda tek replik göster. Kısa, sade, yüksek kontrastlı ve görüşü kapatmayan bir düzen kullan. Uzun metni küçük bir kutuya sıkıştırma veya sığdırmak için yazıyı küçültme.
- Yazı değişikliklerinde saldırı, yapay zekâ ve animasyon sürelerini koru. Bölüme yeniden girişte, dar ekranlarda ve yoğun dövüş anlarında tekrar, taşma ve uyarıların görünürlüğünü kontrol et.
