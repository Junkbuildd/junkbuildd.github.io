# Bilgi Arenası

Film, dizi, kitap, oyun, müzik, spor ve genel kültür üzerine zamana karşı bilgi yarışması. 908 paket, 9.125 soru. Derleme gerektirmeyen düz bir sitedir.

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
