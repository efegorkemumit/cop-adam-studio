# Hareket ve temas

Yağmur Bayrağı örneğinde hareketler metre cinsinden kuruluyor. `episodes/yagmur-bayragi/motion.js` koşu yolunu, kolları ve kamera konumunu; `scene.js` görünür karakteri; `umbrella.js` nesneyi çiziyor. Karakter yüzeyini depodaki Yumurta uyarlaması üretiyor.

- Koşu sırasında yere basan tabanı pistteki iziyle eşleştir. Kamera takibinde ayak ve en yakın pist işareti birlikte yer değiştirmeli. Destek, toplama ve uçuş evrelerini aynı adımın ardışık karelerinden oku. `scripts/yumurta/ground-stride.mjs` sonlu adım izleri verir.
- Dirsek ve dizlerin uzunluklarını ayakta duruştan belirle. Temas sırasında eklem yönünü koru. Kolu yetmeyen karakter yaklaşsın veya nesneyi bıraksın. `scripts/yumurta/limb-ik.mjs` sabit uzunluklu iki eklem çözer.
- Önce göz hedefe ulaşsın, baş onu izlesin. Küçük kadrajda göz bebeği yetmiyorsa başın dönüşünü ve çeneyi kullan. Karşı planda hedef ve hareket yönü sürekliliğini koru.
- Elden ele verirken açık yaklaşmayı, kapalı parmakları ve iki elin ayrıldığı anı izle. Boşta sallanan elin nesneyi örttüğü kareleri kontrol et. Parmaklar kapanırken aynı dış çizgiyi bük. Devirden sonra verenin boş eli de kadrajda görülsün.
- Otururken kalçanın minderle temasından başla. Uyluğu öne uzat, dizin bükülmesini ve tabanın zemine basmasını birlikte göster. Dört ayaklı koşuda pati sırası ile sıçrayışta ön ve arka ayakların yüzeye gelişini ayrı sahnele.
- Sonuca yol açan ayrıntıya yaklaş. Örnek filmde suyu toplayan kıvrım şemsiyenin sol kenarında. Yakın plan bu noktayı izler, geniş planda dökülen su ile ıslanan koşucular birlikte görünür.

Bölüm JSON’undaki `geometry_checks` çizilen eklemleri ve yüzeyi ölçer. `acting_review` içindeki kareler son MP4’ten alınır. Rehberdeki komutları kökten çalıştır. Sayısal mesafe doğru olsa bile örtüşme, parmak sırası ve esprinin zamanlaması için hareketi normal hızda kontrol et.

[Oyunculuk ve zamanlama kılavuzu](oyunculuk-ve-zamanlama.md) sahne olaylarından bakış, tepki ve kamera kesmeleri için kare seçimini örnekler.
