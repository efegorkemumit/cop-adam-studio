# Ses kütüphanesi

[Dinleme odasını aç](../voices.html). Dili seçip bir sese tıkla. Dinleme örnekleri paketin içindedir ve çevrimdışı açılır. Her satırda gördüğün kimliği kopyalayıp karakterin bölüm notlarına yaz. Aynı Chatterbox karakterinin Türkçe ve Almanca kayıtları aynı `identity` alanını taşır. Piper seslerinde özgün konuşmacı numarası korunur. [Kaynaklar, ticari kullanım ve atıf](../examples/voice-library/CREDITS.md)

Bu sürümde 142 farklı ses ve 169 dinleme örneği bulunur. Türkçe 28, İngilizce 109, Almanca 29 ve İspanyolca 3 örnek vardır. Türkçe ile Almancada ortak 27 sentetik kimlik iki dilde denenebilir. Her son MP3 açılıp ses sinyali denetlendi. Yerel Whisper small, kayıtlardaki sözcükleri yazılı örnekle eşleştirdi. Bu kontrol oyunculuk, doğallık ve bölüme uygunluk için dinleyici tercihi vermez.

## Seçtiğin sesle yeni replik

Komutları paketin kökünde çalıştır. Python 3.10 veya üzeri kullan. Demo dosyalarını dinlemek için motor kurulumu gerekmez.

**Piper** İngilizce, İspanyolca ve iki Almanca sesi yerelde üretir. Modeli ilk kullanımda bir kez indir. Yalnızca seçtiğin model ve ayar dosyası indirilir. Araç SHA-256 değerlerini denetler. Sonraki sentez çevrimdışı çalışır. Aşağıdaki örnekte VCTK konuşmacısı p225 seçilir.

```powershell
python -m venv .voices-venv
.\.voices-venv\Scripts\python -m pip install piper-tts==1.8.0
python tools/get_voice_model.py en_GB-vctk-medium --models build/models
.\.voices-venv\Scripts\python tools/speak.py --models build/models --voice en-vctk-p225 --text "Wait for me at the gate!" --out build/cast-line.wav
```

Linux veya macOS üzerinde sanal ortamın Python yolu `.voices-venv/bin/python` olur. Galeride seçilen sesin üstünde model adı yer alır. Sabit model sürümleri ve dosya özetleri [model listesinde](../examples/voice-library/piper-models.json) tutulur.

**Chatterbox Multilingual V3** ile sentetik karakterleri Türkçe veya Almanca konuşturabilirsin. Yerel V3 model dosyalarının bulunduğu klasörü ve Chatterbox ortamının Python yorumlayıcısını kullan. Seçilen sesin referans WAV'ı pakettedir. Daha önce kurulmamış bir makinede gereken sürümler [ses provası kılavuzunda](../examples/voices/README.md) yer alır. [Sabit model sürümü](https://huggingface.co/ResembleAI/chatterbox/tree/5bb1f6ee58e50c3b8d408bc82a6d3740c2db6e18)

```powershell
python tools/speak.py --voice tr-ses-k02 --seed 734 --models "D:/modeller/chatterbox" --text "Bugün biraz erken geldim." --out build/duru.wav
```

Her iki komut da düzenlenebilir WAV üretir. Chatterbox bazen son sözcükten sonra konuşmayı sürdürür. Yerel faster-whisper ortamında kısa prova için aşağıdaki komut beklenen sözcükleri karşılaştırır ve eşleşen repliği ayrı WAV dosyasına keser. Eşleşme yoksa tanınan metni gösterir. Yeni bir okuma almak için seslendirme komutuna örneğin `--seed 841` ekleyebilirsin.

~~~powershell
python tools/check_line.py --input build/duru.wav --out build/duru-final.wav --lang tr --text "Bugün biraz erken geldim." --models "D:/modeller/whisper-cache"
~~~

Bölümde zamanlamayı bu son kayıt üzerinden çıkar. Aynı sesi ikinci bir karaktere verdiğini fark edersen oyuncu listesinde `identity` değerlerini karşılaştır. [Makinece okunur ses listesi](../examples/voice-library/voices.json)

Kataloğa yeni kimlik veya örnek eklerken `voices.json` girdisini ve son MP3 dosyasının SHA-256 özetini güncelle. `python tools/sync_voice_gallery.py` komutu dosyaları doğrular ve çevrimdışı galeri verisini yeniler.

## English

Open the [offline gallery](../voices.html?lang=en), choose a language and click a voice to hear its audition. Copy its ID into your episode cast. The Piper commands above install the engine, fetch one checksum-verified model and render a new line locally. For Chatterbox, run the second command with your v3 environment and local model folder. The two language versions of a synthetic character share an identity. [Credits and reuse](../examples/voice-library/CREDITS.md)