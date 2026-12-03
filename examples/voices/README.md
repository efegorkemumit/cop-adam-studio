# Yağmur Bayrağı · Finiş provası

[HTML karşılaştırma](../../index.html#ses) · [A video](a.mp4) · [A yalnız ses](a.wav) · [B video](b.mp4) · [B yalnız ses](b.wav)

**Eda / Duru** “Bak, yağmur bitti!”  
**Can / Eren** “Bunu söylemeyecektin.”

İki yorum da filmin son dokuz saniyesini kullanır. A, finişin hemen ardından canlı bir okuma; B, son sözü geciktiren daha sakin bir okuma için yönetildi. Noktalama ve vurgu yönergeleri farklı. Videolar ayrı ayrı yeniden çizildi; her biri 270 kare ve 540 × 960. Sesler kuru diyalogdur. Video ve WAV aynı okumayı taşır.

## Tekrar çizim

Depo kökünden, [ana kurulumdaki](../../README.md) Python ortamı ve FFmpeg ile:

```sh
python examples/voices/render_example.py
python scripts/yumurta/compose_dialogue.py examples/voices/manifest.json --take a --characters eda can --output build/dialogue-a
```

İlk komut `build/voices/` altına A/B video ve ses dosyalarını yazar. Mevcut Chromium veya FFmpeg dosyaları için `--chromium` ve `--ffmpeg` verilebilir. İkinci komut A yorumunu temiz WAV, AAC, Türkçe SRT ve iki karakter için ağız izi olarak üretir. Yeni bir projenin konuşmacı sırası ile `--characters` aynı olmalıdır. Ek dalga biçimi kontrolü için SciPy kurulu ortamda `python examples/voices/verify.py --out build/voices` çalıştırılabilir.

`data/` dört seçilmiş repliği içerir. [Manifest](manifest.json) her kayıt için gerçek başlangıç, süre, üretim tohumu, ses kaynağı özeti ve tanınan sözcükleri tutar. Kelime aralıkları yerel Whisper small ile ölçüldü. Sözcük içindeki ağız zamanı ünlü enerjisinden ve harflerden yaklaşık çıkarıldı. Dinleyici tercihi açık.

## Yeni bir ses okuması

Bu adım hazır örnekleri oynatmak veya yeniden çizmek için gerekmez. Yerel CUDA TTS ortamında kullanılan sürümler Chatterbox Multilingual V3 (`chatterbox-tts 0.1.7`), PyTorch 2.6.0+cu124 ve SoundFile idi. `runtime.example.json` içindeki model dizinini kendi yerel dizininle değiştirerek `runtime.local.json` adıyla kaydet. Kaynak üretici yerelden yüklemeyi ve `t3_model="v3"` seçimini destekleyen Chatterbox kurulumunu bekler. ASR için kendi faster-whisper kurulumunu ve yerel Whisper small modelini kullan.

```sh
python examples/voices/synthesize.py --runtime examples/voices/runtime.local.json --voices examples/voices/references --role eda --seed-offset 23
python examples/voices/synthesize.py --runtime examples/voices/runtime.local.json --voices examples/voices/references --role can
python examples/voices/align.py --runtime examples/voices/runtime.local.json
```

Üretim girdileri [takes.json](takes.json) içindedir. Yeni kayıtlar `work/` içinde kalır. Yeni bir kayıt seçersen öncesini/sonrasını dinle, son WAV üzerinde hizalamayı yenile, yeni manifestte dosya özeti ve başlangıcı güncelle. [Kaynak ve atıf](CREDITS.md)

## English

Two newly synthesized Turkish readings of the same nine-second finish scene, with the same voices. Use the HTML voice lab to compare video and isolated dialogue. The renderer accepts the bundled stems and alignment and produces both clips without model downloads. Fresh synthesis uses the optional local CUDA toolchain above. The original production credits and synthetic voice metadata are included with each reference.
