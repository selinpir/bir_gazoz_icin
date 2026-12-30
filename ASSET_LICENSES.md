# Denizli 3D · Varlık kaynakları ve yayın koşulları

## Özgün oyun varlıkları

Aşağıdaki içerikler proje için kodla üretildi. Üçüncü taraf bir model, doku, hareket yakalama paketi, ses kaydı veya müzik kullanmıyorlar. Oyunun kendi web dağıtımında kullanılabilirler. Bu kayıt, proje sahibinin varlıklarını üçüncü kişilere açık lisansla dağıtma kararı değildir.

| Varlık | Kaynak ve yöntem | Kullanım |
| --- | --- | --- |
| public/traveller.glb | tools/actors.mjs ile üretilen özgün karakter, saç, giysi ve çanta. 15 kemik, 7.276 üçgen | Proje içi özgün üretim |
| public/calcite.glb | Aynı üreticideki Kireç Kralı, zırhı ve tacı. 15 kemik, 6.456 üçgen | Proje içi özgün üretim |
| public/veteran.glb | tools/actors.mjs ile üretilen Emekli Gladyatör, gri sakal, zırh, sandalet, kalkan ve kısa kılıç. 15 kemik, 13.148 üçgen | Proje içi özgün üretim |
| public/hermit.glb | tools/actors.mjs ile üretilen Cemal, 15 kemik ve 4.660 üçgen. hermit.ts içinde duruş, kaçınma ve karşı hamleler | Proje içi özgün üretim |
| Bağbaşı Yaylası | bagbasi.ts içindeki arazi, çamlar, bungalovlar, istasyon, teleferik ve temsili Denizli silüeti. Pamukkale bitki ve kaya geometrisi ile ortak yüzey dokusu | Proje içi özgün üretim |
| public/emperor.glb | tools/actors.mjs ile üretilen İmparatorun Hayaleti, 15 kemik ve 8.660 üçgen. Özgün tunik, defne tacı, pelerin, ortak kısa kılıç. rig.ts ve emperor.ts içinde yarı saydam malzeme ve kılıç pozları | Proje içi özgün üretim |
| Laodikya | laodikya.ts ve masonry.ts içindeki yollar, sütunlar, apsisler, koruma çatısı ve temsili mozaik. Hierapolis ile paylaşılan taş dokusu ve bitkiler | Proje içi özgün üretim |
| public/merchant.glb | tools/actors.mjs ile üretilen Pazarlık Ustası, yelek ve giysileri. 15 kemik, 5.516 üçgen. merchant.ts içinde özgün pozlar, ortak rig.ts ve foley.ts | Proje içi özgün üretim |
| Bayramyeri | bayramyeri.ts içinde üretilen dükkânlar, tenteler, tezgâhlar, ürünler, tabela ve döşeme dokuları. Harici model, fotoğraf veya ses dosyası içermez | Proje içi özgün üretim |
| public/boxer.glb | tools/actors.mjs ile üretilen Meydanın Kabadayısı, mont, eşofman ve ayakkabılar. 15 kemik, 7.060 üçgen. boxer.ts içindeki pozlar ve foley.ts sesleri | Proje içi özgün üretim |
| Çınar Meydanı | cinar.ts içinde üretilen cepheler, tabelalar, ağaçlar, araçlar, stilize horoz figürü, meydan ve malzemeler. Sistem yazı tipi ve ortak gürültü dokusu kullanılır. Fotoğraf, hazır şehir modeli veya harita karosu içermez | Proje içi özgün üretim. Yerleşim kaynakları aşağıda |
| public/student.glb | Bayramyeri müşterisi ve çevredeki ziyaretçiler. tools/actors.mjs | Proje içi özgün üretim |
| public/scholar.glb | Paltolu ve gözlüklü Bitmeyen Tez Öğrencisi. tools/actors.mjs | Proje içi özgün üretim |
| public/faces.jpg, public/tournament-old.jpg, public/tournament-now.jpg | Oyun modelleriyle Three.js içinde oluşturulan portreler ve turnuva fotoğrafları | Proje içi özgün üretim |
| public/seyir.jpg | Başlık ekranı için OpenAI görsel üretim aracıyla hazırlanan Denizli çizimi | Projeye özel görsel |
| Pamukkale Üniversitesi | campus.ts ile üretilen Kınıklı Kampüsü, Gölbahçe, fakülte cepheleri ve yazı tabelaları | Proje içi özgün üretim, coğrafi veri aşağıda |
| Açılış ve final | finale.ts ile üretilen panorama, teras, horoz, stilize heykel, şişeler ve hareketler. story.ts ve dialogue.ts konuşmaları yönetir | Proje içi üretim, aşağıdaki hak notuna bakın |
| Bölüm haritası | public/places.svg durak çizimleri ve public/valley.svg Denizli haritası | Duraklar proje içi çizim. Harita verileri © OpenStreetMap katkıda bulunanlar, ODbL 1.0 |
| Hierapolis dövüşü | veteran.ts içinde iskelet pozları ve silah hareketleri, hierapolis.ts içinde sahne taşları, aşınma ve sütun kırıkları. foley.ts içinde sentezlenen metal sesi | Proje içi özgün üretim |
| Pozlar ve animasyonlar | rig.ts, veteran.ts ve combat.ts içinde kemik dönüşleri, adım mesafesi, ayak yerleştirme ve dövüş zamanlamaları. Haricî animasyon klibi yok | Proje içi özgün üretim |
| Malzemeler, gökyüzü, su ve dokular | main.ts, pamukkale.ts, rig.ts ve hierapolis.ts içinde üretilen gürültü, yüzey gölgelendiricileri ve GLB köşe renkleri | Proje içi özgün üretim |
| Şok dalgası ve darbe parçacıkları | combat.ts içindeki halka ve tekrar kullanılan parçacık geometrileri | Proje içi özgün üretim |
| Ayak, iniş, kaçınma, yumruk, taş ve rüzgâr sesleri | foley.ts, Web Audio ile çalışma anında üretilen filtrelenmiş gürültü ve kısa darbeler. Kayıt ve örnek kütüphanesi yok | Proje içi özgün üretim |
| Önceki sahneler ve arayüz | Pamukkale doğal biçimleri, Hierapolis kalıntıları, bitkiler, eski karakter ve public/places.svg çizimleri kodla üretildi. Coğrafi veriler için aşağıdaki ayrı koşullar geçerlidir | Proje içi özgün üretim |

Üretim komutu `node tools/actors.mjs` ile sekiz GLB dosyasını yeniden oluşturur. Kaynak fotoğraflar yalnızca görsel inceleme amacıyla kullanıldı. Fotoğraf veya fotoğraftan kesilmiş doku dağıtılmıyor. Oyun sistem yazı tiplerini kullanıyor.

Üretilmiş içerikler için [OpenAI kullanım koşullarındaki içerik sahipliği maddesi](https://openai.com/policies/terms-of-use/) ve proje sahibinin tabi olduğu sözleşme geçerlidir. Bu envanter üçüncü taraf hakları hakkında münhasırlık garantisi vermez.

## Coğrafi veriler

© [OpenStreetMap katkıda bulunanlar](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)

- Pamukkale'de [Traverten Yolu](https://www.openstreetmap.org/way/140776044), [batı sınırı](https://www.openstreetmap.org/way/419565580) ve [doğu sınırı](https://www.openstreetmap.org/way/1464186220) sadeleştirilip yerel koordinatlara dönüştürüldü.
- Hierapolis'te [tiyatro](https://www.openstreetmap.org/way/52287248), [kapı](https://www.openstreetmap.org/way/847804943) ve [cadde](https://www.openstreetmap.org/way/847804947) yerleşime referans oldu.

- Çınar Meydanı için [meydan](https://www.openstreetmap.org/way/1497718857), [belediye](https://www.openstreetmap.org/way/158597294), [Cam Horoz konumu](https://www.openstreetmap.org/way/624408745), [cami](https://www.openstreetmap.org/way/158597152), çevre binaları ve [yol ağı](https://www.openstreetmap.org/#map=18/37.77332/29.08670) OSM API verisinden yaklaşık metreye yuvarlandı. cinar.ts içindeki OSM kaynaklı koordinatlar ODbL 1.0 kapsamındadır. Cepheler ve bina yükseklikleri yaklaşık yorumdur. Görsel referanslar [belediye meydan fotoğrafları](https://denizli.bel.tr/Default.aspx?id=22790&k=haber-detay) ve [Cam Horoz açılışı](https://denizli.bel.tr/Default.aspx?id=13648&k=haber-detay). Fotoğraflar oyuna dahil edilmedi.

- Bayramyeri için [meydan](https://www.openstreetmap.org/way/136433869), [Sarayköy Caddesi](https://www.openstreetmap.org/way/122947343), [Tuhafiye Caddesi](https://www.openstreetmap.org/way/136330233), [cami](https://www.openstreetmap.org/way/518813021) ve [ticaret adaları](https://www.openstreetmap.org/way/519361377) yerleşim referansıdır. OSM katkıda bulunanlar, ODbL 1.0. Oyun ölçeğinde sadeleştirilmiştir. [Bayramyeri fotoğrafları](https://mindtrip.ai/attraction/denizli/bayramyeri-square/at-1e6xg9Lf) ve [belediyenin Kaleiçi fotoğrafları](https://eng.denizli.bel.tr/Default.aspx?id=15051&k=haber-detay) yalnızca görsel referanstır.

- Bağbaşı için [yayla](https://www.openstreetmap.org/node/2737312631), [bungalovlar](https://www.openstreetmap.org/node/3790578598), [üst istasyon](https://www.openstreetmap.org/way/375709212) ve [hat](https://www.openstreetmap.org/way/375709631) esas alındı. [DESKİ fotoğrafları](https://www.deski.gov.tr/haber/denizli-teleferik-ve-bagbasi-yaylasi-beyaza-burundu-1) görsel referanstır.
- Laodikya için [Suriye Caddesi](https://www.openstreetmap.org/way/164857515), [Tapınak A](https://www.openstreetmap.org/way/356071719) ve [kilise](https://www.openstreetmap.org/way/368492136) yönleri, [İl Kültür ve Turizm Müdürlüğü açıklaması](https://denizli.ktb.gov.tr/TR-211744/laodikeia.html), [cadde](https://www.willflyforfood.net/the-rise-of-laodicea-in-pamukkale-denizli-turkey/) ve [kilise fotoğrafları](https://www.inspiringfaith.us/laodikeia-turkey-the-lukewarm-church) referans alındı. Her iki sahnede mesafeler oyun ölçeğine indirildi. OSM kaynaklı veriler ODbL 1.0 kapsamındadır. Fotoğraflar oyuna eklenmedi.

- Kınıklı Kampüsü ve Gölbahçe için campus.ts içinde belirtilen OSM nesne numaraları 136318499 ve 305490861. Yerleşim oyun ölçeğine uyarlandı.
- public/valley.svg içindeki Denizli haritası OpenStreetMap kaynaklıdır. Menüde görünür atıf, oynanışta kaynak bağlantısı ve dağıtım paketinde lisans bilgisi yer alır.

Web sürümünde sahne içi kaynak bağlantısını koruyun. Türetilmiş coğrafi veri tabanı dağıtılıyorsa ODbL kapsamındaki atıf, aynı lisansla paylaşım ve erişim koşulları geçerlidir. [OSMF atıf yönergesi](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)

## Yayın öncesi hak notu

Sekiz model geçici klasörde yeniden üretildi ve dağıtılan GLB dosyalarıyla bayt düzeyinde eşleşti. Harici fotoğraf, ses kaydı veya gerçek marka logosu dosyası bulunmadı. Bu teknik kontrol üçüncü kişi haklarına ilişkin izin belgesi değildir.

- Şişede “Zafer” metni ve oyunda “Zafer Gazozu” adı kullanılıyor. Marka sahibinden izin veya sponsorluk belgesi projede bulunmuyor. Marka kullanımını yayın bağlamında ayrıca değerlendirin.
- Seyir Tepesi ve Çınar Meydanı heykelleri özgün kodla stilize edildi. Gerçek heykellerin tasarımlarına ilişkin ayrı kullanım izni belgelenmedi. Temsillerin yayın kapsamını kontrol edin.

## Yazılım

[Three.js 0.180.0](https://github.com/mrdoob/three.js/blob/r180/LICENSE) ve kullanılan eklentileri MIT lisanslıdır. Aşağıdaki bildirim node_modules/three/LICENSE dosyasından alındı. Vite'ın MIT bildirimi de dağıtıma dahildir. İki bildirim web derlemesinde THIRD_PARTY_NOTICES.txt olarak tutulur.

The MIT License

Copyright © 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

Vite
MIT License

Copyright (c) 2019-present, VoidZero Inc. and Vite contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
