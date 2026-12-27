# Hatırlatgaç

Film, dizi, kitap, oyun, müzik, spor ve genel kültür üzerine zamana karşı yarışma. İlk adı Bilgi Arenası idi; `/bilgi-arenasi` buraya yönlenir. 908 paket, 9.125 soru. Derleme gerektirmeyen düz bir sitedir.

| Dosya | İçinde ne var |
| --- | --- |
| `index.html`, `stil.css`, `oyun.js` | Site |
| `veri/liste.json` | Kategoriler, alt raflar ve paket listesi |
| `veri/0.json` … `38.json` | Sorular: `[soru, [dört seçenek], doğru seçeneğin sırası (0'dan)]` |
| `kapak/0.json` … `38.json` | Paket kapakları (SVG) |
| `kapak/kat/` | Kategori kapakları |
| `yazi/` | Archivo ve Inter yazı tipleri (OFL) |

Bir soruyu düzeltmek için `veri/` içinde metnini ara ve değiştir. Paket kimliklerini değiştirme; oyuncuların kayıtlı puanları onlara bağlı.

Yerelde denemek için: `python3 -m http.server`

## Takma ad, sıralama ve bildirimler

Supabase projesi: `BilgiArenasi`. Oyuncu yalnızca takma ad yazar; adın gizli anahtarını tarayıcı üretip saklar.

- `oyuncu`, `sonuc`, `bildirim` tabloları tarayıcıdan doğrudan okunamaz.
- `arena` işlevi takma adı kaydeder, puanı `veri/` içindeki cevaplardan yeniden hesaplar ve takma adı siler. Soru seçimi `oyun.js` içindeki `tohum()` ve `sec()` ile aynı kalmalı.
- Sıralamada her yarışmanın yalnızca ilk sonucu sayılır. Karışık yarışma sayılmaz.
- Hatalı soru bildirimleri `bildirim` tablosuna düşer.

Bir dosya değişince `index.html` içindeki `?v=` değerlerini ve `surum.txt` dosyasını da aynı yeni değerle değiştir; yoksa tarayıcılar eski kodu kullanabilir.
