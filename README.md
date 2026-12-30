# Bir Gazoz İçin

**Denizli’de geçen, Türkçe seslendirmeli bir 3D macera oyunu** · Tarayıcı · Tek oyunculu · Klavye ve fare

![Gün batımında Seyir Tepesi’nden Denizli’ye bakan pembe saçlı gezgin ve dev horoz heykeli](public/seyir.jpg)

> **Gezgin** — Tanımadığım yedi kişiyle dövüşmemi mi istiyorsun?  
> **Horoz** — Öyle söyleyince biraz kötü oldu.  
> **Gezgin** — Karşılığında ne alacağım?  
> **Horoz** — Gazoz ısmarlarım.

Seyir Tepesi’ndeki dev metal horozun eski bir turnuvada yarım kalmış bir hesabı var. Arkadaşları Denizli’nin dört bir yanına dağılmış. Kendisi de malum, heykel.

Onun yerine turnuvaya katılmayı kabul ediyorsun. İlk durağın Pamukkale. Yedi dostça düelloyu da kazanırsan Seyir Tepesi’nde seni soğuk bir Zafer Gazozu bekliyor.

## Nasıl oynanır?

**Yeni oyun** ile Seyir Tepesi’nden başla. Her durakta çevreyi dilediğin gibi gezebilirsin. Rakibine yaklaşınca sohbet başlar. Düelloyu kazanırsan bir sonraki durak açılır. İstersen hemen yola çıkabilir, istersen bulunduğun yerde kalıp gezmeye devam edebilirsin.

İlk düello için küçük bir ipucu var. Kireç Kralı iki elini kaldırdığında ayaklarına dikkat et. Yere vurunca yayılan dalganın üzerinden zıplayabilir, o toparlanırken karşılık verebilirsin.

<details>
<summary><strong>Yedi durağı ve rakiplerini gör</strong></summary>

| Durak | Mekân | Rakip |
| --- | --- | --- |
| 1 | Pamukkale Travertenleri | Kireç Kralı |
| 2 | Hierapolis Antik Kenti | Emekli Gladyatör |
| 3 | Çınar Meydanı | Meydanın Kabadayısı |
| 4 | Bayramyeri | Pazarlık Ustası Yasin |
| 5 | Bağbaşı Yaylası | Yayla Münzevisi Cemal |
| 6 | Laodikya Antik Kenti | İmparatorun Hayaleti |
| 7 | Pamukkale Üniversitesi | Bitmeyen Tez Öğrencisi |

</details>

## Kontroller

| Tuş | İşlev |
| --- | --- |
| `W A S D` · `Shift` · `Space` | Yürü, koş, zıpla |
| Fareyi sürükle | Kamerayı çevir |
| Sol tık · Sağ tık | Normal saldırı ve kombo · Ağır saldırı |
| `Q` + `W A S D` | Seçtiğin yöne kaçın |
| `F` | Rakibe kilitlen veya kilidi bırak |
| `E` · `Enter` | Sonraki repliğe geç · Konuşmayı atla |
| `R` | Yenilgiden sonra tekrar dene veya tamamladığın düelloyu yeniden oyna |
| `H` | Kontrol rehberini göster veya gizle |
| `M` · `−` / `+` | Sesi açıp kapat veya ses düzeyini değiştir |
| `Esc` | Açılışı atla veya bölümden haritaya dön |

**İlerlemen bu tarayıcıda saklanır.** Aynı cihaz ve tarayıcıda **Devam et** ile rotana dönebilirsin. Site verilerini temizlersen kayıtların da silinir.

## Bilgisayarında çalıştır

Oyun Three.js, TypeScript ve Vite ile geliştirildi. [Node.js](https://nodejs.org/) 24 kullanarak proje klasöründe şu komutları çalıştır.

```sh
npm ci
npm run dev
```

Terminalde görünen yerel adresi tarayıcında aç. Seslendirmeler projeye dahil. Oyunu çalıştırmak için API anahtarı gerekmez.

Yayın sürümünü hazırlamak için `npm run build` komutunu çalıştır. Oluşan `dist/` klasörü statik bir web sunucusunda yayımlanabilir.

## Künye

- **Seslendirme** · [elevenlabs.io](https://elevenlabs.io/)
- **Müzik ve ses tasarımı** · Sound ve Web Audio
- **Harita verileri** · © [OpenStreetMap katkıda bulunanlar](https://www.openstreetmap.org/copyright)

[Görsel kaynaklar ve lisanslar](ASSET_LICENSES.md) · [Üçüncü taraf bildirimleri](public/THIRD_PARTY_NOTICES.txt)
