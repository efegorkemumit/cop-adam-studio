# Çöp Adam Studio

Giyimli çöp adamlarla yerel kısa film üretimi için Codex ve Claude Code skill paketi. **[Stüdyoyu aç](index.html)** · [English](README.en.md)

ZIP'i bir klasöre çıkar ve `index.html` dosyasına çift tıkla. GitHub'ın dosya görünümünde HTML kaynak kodu görünür. Sayfa yerel dosya olarak veya herhangi bir statik web sunucusunda çalışır.

- [Ses kütüphanesini aç](voices.html) · [İspanyolca örnekleri dinle](voices.html#es) · [Ses seçimi ve yeni replik üretimi](docs/ses-kutuphanesi.md) · [Kullanım koşulları](examples/voice-library/CREDITS.md)
- [Yağmur Bayrağı](examples/yagmur-bayragi.mp4) — Türkçe, 45 saniye, 1080 × 1920, 30 kare/sn. [Düzenlenebilir bölüm](episodes/yagmur-bayragi) ve [Türkçe SRT](episodes/yagmur-bayragi/Yagmur_Bayragi.tr.srt) pakete dahildir.
- [Ses provası](index.html#ses) — Aynı kısa sahnenin iki yeni Türkçe okuması. Sesi ve görüntüyü ayrı değerlendir. Seçim bu tarayıcıda saklanır.
- [Codex kurulumu](codex/kurulum.html) · [Claude Code kurulumu](claude/kurulum.html) · [Hareket](docs/hareket.md) · [Ses oyunculuğu](docs/ses.md)

## İlk render

Python 3.10+, FFmpeg ve ffprobe gerekir. Chromium ilk kurulumda Playwright ile edinilebilir. Mevcut bir Chromium yürütülebilir dosyası kullanıyorsan `CHROMIUM_PATH` ile yolunu ver. FFmpeg ve ffprobe için `FFMPEG` ve `FFPROBE` değişkenleri de kullanılabilir. İşlenmiş örnekleri oynatırken kurulum gerekmez.

```powershell
python tools/install.py codex
# Claude Code için: python tools/install.py claude
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m playwright install chromium
.venv\Scripts\python tools/render.py --preview
.venv\Scripts\python tools/render.py
.venv\Scripts\python tools/review.py episodes/yagmur-bayragi/project.json --motion
```

macOS/Linux üzerinde `.venv\Scripts\python` yerine `.venv/bin/python` kullan. Render çıktıları `build/yagmur-bayragi/` altında oluşur. Paket, örnek filmi hazır ses ve çizim kaynaklarıyla yeniden üretir. Yeni ses sentezi için ayrı yerel model gerekir. İki prova arasında tercihi kullanıcı yapar.

## Yeni bölüm

`episodes/yagmur-bayragi/` dizinini yeni bir adla kopyala. `project.json` içindeki bölüm, ses, ağız izi ve çıktı yollarını düzenle. Süre değişirse 30 kare/sn zaman çizelgesini ve her konuşmacının ağız izini güncelle. Yerel sahne sayfası ve çizim modülleri kamera, karakter, nesne ve dekoru tanımlar. `python tools/render.py --project episodes/YENI/project.json` ile kendi bölümünü üret.

[Kaynaklar ve atıflar](NOTICES.md)
