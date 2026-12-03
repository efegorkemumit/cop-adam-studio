---
name: cop-adam-studio
description: Yerel araçlarla giyimli çöp adam kısa filmleri üret, Türkçe ses oyunculuğunu A/B provalarıyla karşılaştır, el temaslarını ve ağız zamanlamasını son videodan denetle.
---

# Çöp Adam Studio

Bu paket Claude Code içinde açık olan stüdyo deposuyla çalışır. Kökü `tools/render.py` ve `episodes/yagmur-bayragi/project.json` dosyalarından tanı. Tüm komutları o kökten çalıştır. Başlangıç sayfası `index.html`, platform rehberleri `codex/kurulum.html` ve `claude/kurulum.html` içindedir.

Öyküyü ve dilini istemden çıkar. Süre, kadraj ve mekan için kullanıcı bir seçimi sana bıraktığında karar ver. Yeni bölümü ayrı dizinde hazırla. `episodes/yagmur-bayragi` eksiksiz çalışan örnektir. Trajedi, komedi veya kovalamacada kararları ve sonuçlarını göz, beden ve kamera hareketiyle okunur kıl. Yerel dosya ve modelleri kullan.

Türkçe diyalog veya ses düzeltmesinde kökten `docs/ses.md` kılavuzunu oku. Aynı repliği aynı sahnede iki yeni okumayla dene. Her yorumdan kendi sürelerini ve ağız izini çıkar. İsimli ses kimliklerini, gerçek ses seçimini ve dinleme durumunu kaydet. Kullanıcı bir yorum seçmeden tonu onaylanmış sayma.

Hareket ve Yumurta karakter çizimi için kökten `docs/hareket.md` dosyasını oku. Sahne konumlarını ortak birimle tanımla. Koşu, nesne alışverişi ve oturuşta destekleri kontrol et. Yakın planın kaynağı ile geniş planda sonucu ilişkilendir.

Render öncesi `python tools/render.py --project episodes/yagmur-bayragi/project.json --preview` örneğini kendi bölüm yoluna uyarla. Tam film için aynı komutu `--preview` olmadan çalıştır. Ses master'ı, ağız izleri ve süreler kullandığın yoruma ait olmalı. Proje sayfası belirtilen geometri kontrollerini yapar. Final MP4'ü ses, kadraj ve temas için ayrıca incele. `python tools/review.py episodes/yagmur-bayragi/project.json --motion` hareket kesitlerini çıkarır. MP4, senaryo ve ayrık altyazı yolunu teslim et. Gerçekten yapılan dinleme ve görüntü kontrollerini belirt.

Yeni hikâyede oyuncuya ses seçerken depo kökündeki `voices.html` kütüphanesini kullan. Dile göre örnekleri karşılaştır. Karakterin ses kimliğini bölüm boyunca sakla. `docs/ses-kutuphanesi.md` içindeki `tools/speak.py` komutuyla yeni repliği seslendir. Ağız izini son WAV üzerinden çıkar. Katalogdaki hazır kaydı kullanırken o sesin atıf bilgisini bölüm kredilerine taşı.

Kısa ses provalarında kelime düşmesi veya replik sonuna ek ses geldiğinde katalog aracının yanındaki `tools/check_line.py` ile yazdığın sözleri yerel Whisper çıktısına karşı denetle. Eşleşmeyen replikte başka bir tohumla yeni okuma üret. Eşleşen son kaydı dinleyip telaffuzu ve duyguyu sahneyle karşılaştır.
