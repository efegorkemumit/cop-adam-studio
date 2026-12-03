# Ses örnekleri ve kullanım koşulları / Voice sample credits

Bu klasördeki MP3 dinleme örnekleri stüdyoda yeni metinden sentezlendi ve ses düzeyleri karşılaştırma için ayarlandı. Paketli dinleme örnekleri ve sentetik referans dosyaları, Efe Görkem Ümit'in verebildiği haklar kapsamında **CC BY 4.0** ile paylaşılır. Ticari videoda kullanabilir, kesebilir ve miksleyebilirsin. Hazır bir dosyayı kullanırken stüdyo adını, kullanılan sesi, lisans bağlantısını ve yaptığın değişikliği belirt. Model ağırlıkları ayrıca indirilir. Motor, eğitim verisi ve örnek kayıtların lisansları aşağıda ayrı gösterilir. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

The bundled audition MP3s and synthetic references may be reused commercially under CC BY 4.0 to the extent of the rights the licensor can grant. Credit Efe Görkem Ümit, identify the voice, link the license and indicate changes. Retain the relevant upstream credit below. Each audition is newly synthesized. The model cards document the respective training sources.

## TR

Türkçe konuşma Chatterbox Multilingual V3 (Resemble AI, MIT) ile sentezlendi. Referans tınıları Kokoro-82M (hexgrad, Apache 2.0) sentetik sesleridir. Sekiz isimli sesin kaynak kayıtları Efe Görkem Ümit Animation Studio ses kütüphanesinden, CC BY 4.0 koşullarıyla alındı. Diğer referansları stüdyo yerel Kokoro modeliyle üretti. Her sesin kaynak profili ve referans yolu `voices.json` içinde bulunur. [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) · [Chatterbox](https://huggingface.co/ResembleAI/chatterbox) · [Kaynak medya lisansı](https://github.com/efegorkemumit/efe-gorkem-umit-animation-skill/blob/main/LICENSE-MEDIA.md)

## EN

Piper VCTK · CSTR VCTK Corpus 0.92, Junichi Yamagishi, Christophe Veaux ve Kirsten MacDonald, University of Edinburgh, 2019. Piper model kartında eğitim verisi CC BY 4.0 olarak belirtilir. Temel model Hi-Fi TTS, okuyucu 92, Cori Samuel; veri kümesi E. Bakhturina, V. Lavrukhin, B. Ginsburg ve Y. Zhang, CC BY 4.0. Dinleme örnekleri orijinal stüdyo cümlesini okur. [Model kartı](https://huggingface.co/rhasspy/piper-voices/blob/670c4b326e8dfbdbbe6c14a9c5f56d4bb93dcd05/en/en_GB/vctk/medium/MODEL_CARD) · [VCTK](https://doi.org/10.7488/ds/2645) · [Hi-Fi TTS](https://www.openslr.org/109/)

## DE

Chatterbox ile üretilen Almanca okumalarda TR bölümündeki sentetik ses ailesi kullanılır. Aynı tınının iki dildeki örnekleri aynı kimlik ailesini taşır. İki Almanca Piper sesi de bulunur. Thorsten-Voice ve temel kayıt rdh için model kartında CC0 belirtilir. Kerstin'in veri kaynağı CC0, Hi-Fi TTS temel modelinin veri kaynağı CC BY 4.0'dır. Hi-Fi TTS yazarları EN bölümündedir. [Thorsten](https://huggingface.co/rhasspy/piper-voices/blob/6b9cfaacb4fb2e02a9621227e3c1a48bec9710c3/de/de_DE/thorsten/medium/MODEL_CARD) · [Kerstin](https://huggingface.co/rhasspy/piper-voices/blob/6b9cfaacb4fb2e02a9621227e3c1a48bec9710c3/de/de_DE/kerstin/medium/MODEL_CARD)

## ES

Aldo (Piper, Meksika İspanyolcası) için Ald Mexican Spanish Speech Dataset, rmcpantoja, Unlicense; temel ses rdh, CC0. CarlFM (Piper) modelinin veri kaynağı carlfm01 tarafından kamu malı olarak sunulur. [Aldo veri kaynağı](https://huggingface.co/datasets/rmcpantoja/Ald_Mexican_Spanish_speech_dataset) · [Aldo model kartı](https://huggingface.co/rhasspy/piper-voices/blob/670c4b326e8dfbdbbe6c14a9c5f56d4bb93dcd05/es/es_MX/ald/medium/MODEL_CARD) · [CarlFM veri kaynağı](https://github.com/carlfm01/my-speech-datasets) · [CarlFM model kartı](https://huggingface.co/rhasspy/piper-voices/blob/670c4b326e8dfbdbbe6c14a9c5f56d4bb93dcd05/es/es_ES/carlfm/x_low/MODEL_CARD)

Dora ve Alex, hexgrad Kokoro-82M'in İspanyolca profilleriyle yerelde üretilmiştir (Apache 2.0). Chatterbox'ın İspanyolca okumaları TR bölümünde açıklanan sentetik karakter referanslarını kullanır. Aynı karakter farklı dillerde ortak bir kimlik taşır. [Kokoro ses listesi](https://huggingface.co/hexgrad/Kokoro-82M/blob/f3ff3571791e39611d31c381e3a41a3af07b4987/VOICES.md) · [Kokoro model kartı](https://huggingface.co/hexgrad/Kokoro-82M)

Piper DaveFX ve temel model rdh için eğitim verisi CC0 olarak belirtilir. Sharvard için Vincent Aubanel, Maria Luisa García Lecumberri ve Martin Cooke, 2014, CC BY 3.0. Sharvard'ın Hi-Fi TTS temel verisi CC BY 4.0'dır, yazarlar EN bölümündedir. [DaveFX](https://huggingface.co/rhasspy/piper-voices/blob/6b9cfaacb4fb2e02a9621227e3c1a48bec9710c3/es/es_ES/davefx/medium/MODEL_CARD) · [Sharvard](https://huggingface.co/rhasspy/piper-voices/blob/6b9cfaacb4fb2e02a9621227e3c1a48bec9710c3/es/es_ES/sharvard/medium/MODEL_CARD) · [Sharvard veri kaynağı](https://doi.org/10.7488/ds/75) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

Piper ses deposu MIT lisans etiketi taşır. Üretimde kullanılan Piper yazılımı GPL-3.0 lisanslıdır. Model ve yazılım pakete gömülmez. [Ses deposu](https://huggingface.co/rhasspy/piper-voices) · [Piper motoru](https://github.com/OHF-Voice/piper1-gpl)

### Atıf örneği

“Ses örneği: Çöp Adam Studio / Efe Görkem Ümit, [ses kimliği], CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). [Buraya kullandığın sese ait yukarıdaki kaynak atfını ekle.] Bu bölüm için kısaltıldı ve miksajı değiştirildi.” Son cümleyi yaptığın değişikliğe göre düzenle.