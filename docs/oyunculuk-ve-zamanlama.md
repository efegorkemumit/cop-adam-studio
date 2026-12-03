# Oyunculuk ve komedi zamanlaması

## Kararı görünür kıl

Sahne taslağına karakterin o anki amacını, fikrini değiştiren görünür olayı ve ardından yaptığı seçimi birer kısa cümleyle yaz. Seyircinin neyi karakterden önce, neyi onunla aynı anda keşfedeceğine karar ver. Kesme yerini ve kadrajı buna göre seç.

Bir şeyi fark eden karakterde gözün hedefe varışını, başın dönüşünü ve gövdenin cevabını ayrı anlara bağla. Bedensel cevabı karakterin işine uydur. Dolu bir kova taşıyan kişi engeli görünce adımını kısaltabilir ve kovayı kalçasına yaklaştırabilir. Daha hafif bir yük taşıyan kişi yalnızca dirseğini toplayıp yön değiştirebilir. Hedefin yeri değişince bakışı yeniden hesapla. Yük bırakıldığında omuzdaki ve gövdedeki gerilim çözülürken el teması bırakma anına kadar sürsün.

## Esprinin nedenini sahnele

Örneğin kütüphaneci gıcırdayan kapıyı eliyle tutup sessizce kapatır. Okurların başları kitaplarına döner. Kütüphaneci omuzlarını indirip bir adım geri atar. Ayakkabısı, kapıdan daha yüksek sesle gıcırdar. Önce kapının kapanışı ve rahatlama aynı planda okunabilsin. Sonra ayakkabının yük alışını ve okurların yeniden başlarını kaldırmasını göster. Sesli gagda sessiz ön izleme olayın sırasını sınar. Sesli kontrolde gıcırtının basışla çakışmasını ayrıca dinle.

Duraklamayı karakterin bilgi edindiği veya bir karar verdiği pozda dene. Kısa ve uzun iki süreyi normal oynatma hızında karşılaştır. Birincisinde bakışı kaçırıyorsan pozu uzat. İkincisinde seyirci sonucu bekleyip hareketi önceden tamamlıyorsa kısalt. Ani refleks, sakarlık ve bilinçli tereddüt farklı ritimler gerektirir.

## Bunu sahneye bağla

Proje kökündeki `scripts/yumurta/acting-track.mjs` bir sahnenin olay karelerinden sayısal poz değerleri üretir. Bölümün sahne modülünde kullan. Aşağıdaki örnek kapının mandalı oturduktan sonra başın doğrulmasını, omuzların biraz daha geç gevşemesini ve karakterin bir süre o pozda kalmasını sağlar.

```js
import {createActingTrack} from '/scripts/yumurta/acting-track.mjs';

const cue = {mandal: 50, geriAdim: 72};
const poseAt = createActingTrack(cue, {
  tilt: [['mandal', 0, -7], ['mandal', 6, 0]],
  bob: [['mandal', 2, -8], ['mandal', 12, 3], ['geriAdim', 0, 3],
        ['geriAdim', 5, 0]],
});

function drawLibrarian(frame, actor, basePose) {
  actor.draw({...basePose, ...poseAt(frame)});
}
```

Kareler sahnenin yerel zamanındadır. Her anahtar olay adı, kare farkı ve hedef değer içerir. İlk ve son değer kendi aralığının dışında da korunur. Bir pozu tutmak için iki anahtara aynı değeri ver. Her kanalın kareleri ilerlemelidir. `geriAdim` değiştiğinde ona bağlı gövde hareketi, adım, ses ve tepki planını aynı olay karesinden sür. Buradaki sayılar örneğin temposuna aittir. Tutuş veya basış sürüyorsa gövde pozundan sonra bilek ve ayak hedeflerini temas noktasına göre çöz.

## Başka hikâyede sınama

Skill geliştirme denemesinde, gözlenen hatadan tekrar kullanılabilecek en küçük kuralı çıkar. Sonraki provada karakteri, eşyayı veya mekânı değiştir. Örneğin kapalı alanda ağır bir kovanın dengelenmesiyle açık alanda rüzgâra kapılan bir haritanın yakalanması farklı el ve gövde hareketleri gerektirir. İki durumda da gözün hedefi bulduğu ve karakterin buna göre davranışını değiştirdiği anı ara. Geometri testi mesafeyi ölçer. Kararın ve esprinin okunurluğunu normal hızda, telefon boyunda izleyerek değerlendir. Sadece sayısal zamanlamayı sınadığında sonucu o kapsamda kaydet.

## Geniş planda takip ve hareket içinde yakın plan

Önce koşucuyu ve hedefi birlikte göster. Telefon boyunda göz bebeği birkaç piksele düştüğünde hedefin yönünü başın üç çeyrek dönüşü, çenenin yükselip alçalması ve öndeki omuzla da okut. Ayaklar koşu yönünde kalırken baş farklı yükseklikteki hedefe dönebilsin. Hedefi göz hizasının üstünde ve altında gösteren iki ayrı anı son filmden karşılaştır. Koşuyu kontrol ederken, arka arkaya birkaç adımı da örnekle. Eşit aralıklı karelerin hepsi aynı basış evresine denk gelebilir. Destek ayağı, toplanmış diz ve karşı ayağın öne geçtiği an ayrı ayrı seçilebilmeli.

Küçük bir nesnenin hareketi olayı başlatıyorsa ilk kıpırdanışı ve gören kişinin tepkisini yerleştir. Yörüngenin okunacağı kısa bir nesne yakın planını hareket sürerken kesmeye al. Kadrajda ilerleme yönüne boşluk bırak ve arka plandan bir mekân ipucunu koru. Genişe döndüğünde nesne aynı ekran yönünde ilerlesin ve koşucu ile arasındaki mesafe anlaşılabilsin. Nesnenin büyümesi ile kameranın yaklaşmasını birbirine karıştırma. Yakın plana girerken, planın içinde ve genişe dönerken alınan gerçek film karelerini yan yana incele. İki bitişik karede nesnenin ekran içindeki yatay konumuna da bak. Kesmede sağa giden nesne birden sol kenara sıçrıyorsa veya dönen nesne yakın plan boyunca yerinde sayıyorsa kamera merkezini ayarla.

Yumurta çizicisinde koşucunun takip pozu için `trackingLook` değerini 0 ile 1 arasında yükseltebilirsin. Yarım kapaklı ifadede beyaz göz ve göz bebeği birlikte görünür, yüz hedefe dönünce başın içindeki yerleşimi değişir. Başın eğimini, koşu yönünü ve şapka gibi başa bağlı eşyaların temasını sahnede eşleştir. `scripts/yumurta/tracking-shot.mjs` içindeki `insetCamera` aynı nesnenin şimdiki ve daha önceki konumunu kullanır. Planın giriş zamanını `start` ile ver. Kamera gecikmesini ve öndeki boşluğu hıza göre seç. Nesne yakın plan boyunca ekranda çakılı kalıyorsa `follow` değerini azalt. Bu kez plan sonunda nesnenin kadrajda kaldığını da kontrol et.

## Bakışın kime ait olduğu ve karşı plana kesme

İki kişinin aynı olayı farklı zamanlarda fark etmesi gerekiyorsa her biri için önceki ve yeni bakış hedefini seç. Nesne hareket ettiğinde habersiz kalan kişi konuştuğu kişiye bakmayı sürdürsün. Olayı ilk gören karakterin gözleri hedefi bulurken yüzünü ve hedefin ilk hareketini aynı kadrajda tut. Hedef kadraj dışına çıkacaksa önce gidiş yönünü okut. Karşı plana geçmeden önce, mevcut planda gözün yön değiştirdiği ve başın onu izlediği son kareleri kontrol et. Seyircinin bir sürprizi karakterden önce görmesi amaçlandığında bu sırayı bilinçli olarak değiştir.

Yakın planda başlık, saç veya eldeki eşya göz bebeğini ya da göz kapağını örtebilir. Oyuncuyu kostümü ve aksesuarlarıyla birlikte son kadrajda küçültüp incele. Açık, yuvarlak gözlerde telefon boyunda yön belirsiz kalıyorsa sahnede ilgili poza `readableGaze: true` ver. Bu seçenek göz bebeğinin hareketini o gözün içindeki boşlukla sınırlar. Yana ve yukarı bakılan iki kareyi karşılaştır. Şaşkınlık pozunu uzun süre tutmak gerekiyorsa, bakışın yeni bir hedef bulması veya kısa bir yoklama gibi ikinci bir eylemle duygunun nasıl değiştiğini göster.

El bir yüzü veya başlığı yoklarken dirseğin hangi tarafta kaldığına ve önkolun yüz siluetine nerede girdiğine bak. El yüzün önündeyse öndeki önkol parçasını aynı dirsek ve bilek noktalarından çiz. Parmakların kaşı veya göz bebeğini kapattığı anda bile hareketin okunup okunmadığını kontrol et. Nesne yakalanırken hem parmakları hem karakterin nesneye baktığı gözü görebileceğin bir temas pozu seç.

## Koşuda taban ve pati

Önce hareketi taşıyan uzvu tanımla. İnsanın koşusunda gövde destek bacağının üzerinden geçer. Salınan bacak topuğunu toplar, dizini öne taşır, sonra ayağı yere açar. Karşı kol öne gelir. Hız ve adım boyu kısa bir uçuş evresi gerektiriyorsa iki taban da yerden ayrılır. Fren sırasında son basılan ayak zeminde kalırken gövde arkaya yığılır. Her karede bir ayağın zemine değmesini şart koşmak koşuyu yürüyüşe çevirebilir.

Dört ayaklı bir karakterde omuz, dirsek ve ön pati ile kalça, diz, arka bilek ve arka patiyi ayrı çiz. Yakın ve uzak taraftaki dört bacağın hangisinin vücut arkasında kalacağını belirle. Kısa bir tırıs için çapraz çiftlerden başlayabilirsin. Pati yere basarken dünya koordinatını tut, göğsü ve kalçayı onun üzerinden ilerlet. Tabureye çıkışta arka ayakların itişini, havada ayakların toplanmasını ve ön patilerin arka patilerden önce yüzeye yük almasını ayrı pozlarda göster. Portre için oturan kedinin ön desteğini göğüs altına al, arka bacağı kalçanın altında katla.

Yerel araçta `scripts/yumurta/ground-stride.mjs` içindeki `groundStride(distance, length, cycles, offset, stance, clearance)` sonlu bir yol boyunca basılacak izleri üretir. Her uzuv için kendi evre farkını ve destek süresini seç, dönen `position` değerini zemine, `lift` değerini yüzeyin yüksekliğine göre yerleştir. Art arda iki destek karesinde çizilmiş pati ucunun dünya konumunu karşılaştır. Yalnızca zeminden yüksekliğini ölçmek yatay kaymayı kaçırır.

Son MP4’ten aynı adımın ardışık karelerini ve kamera hareketi sırasında sabit kalan bir zemin ayrıntısını birlikte incele. Pençeden gövdeye uzanan çizgiyi küçük kadrajda takip et. Ön bacağın arkaya kıvrılmış bir kol gibi kalması, dört bacağın üst üste binmesi veya tripod gibi bir dekorun iki tabanı birden kapatması durumunda hareketi ya da kadrajı düzelt.

Yerden bir koltuğa veya tabureye sıçrayışta kalkış karesini de genişlik hesabına kat. Kalkışta arka patiyle bastığı zemin, inişte ön patiyle hedefin üst kenarı görünsün. Ayak ucunun eşyanın yakın kenarını geçtiği ilk kareyi bul. O anda taban yüzeyi aşmış olmalı. Aksi halde yükselirken minderin içinden geçmiş gibi görünür. Kalkış noktasını, yayın yüksekliğini veya pati zamanlamasını değiştir. Son filmde kalkış, kenarı geçiş ve ilk yük alma anlarını yan yana karşılaştır.

İki kişi bir yükü önden görünerek yana taşıyorsa ilk tam adım sırasında her oyuncunun iki ayağını ayrı izle. Yan adımda öndeki ayak boşluk açar, arkadaki ayak yaklaşır. Kareler arasında ayakkabılar yer değiştiriyorsa veya iki ince bacak tek çizgide kayboluyorsa adım sırasını ve açıklığını düzelt. Eşyanın ağırlığı yere geçtiğinde oyuncuların dizlerindeki ve ellerindeki değişimi de aynı planda göster.

## Temas sürerken karşı taraf hareket ederse

Teması ilk değme, karşı tarafın en fazla geri çekildiği an ve ayrılma karelerinde izle. Bilek veya pati hedefte kalırken dirsek açısı ve destek noktasındaki ağırlık da değişmeli. Omuzdan uca olan düz mesafe dirsek açıldıkça artabilir. Üst kol ile önkolun ayrı ayrı boyları pozu kurduğun ölçeği korumalı. Hedef erişimin dışına çıkınca gövdenin destek üzerinden öne eğilmesi, karşı tarafın o noktada durması veya temasın kesilmesi arasından eyleme uygun olanı seç.

Yerel çizicide `scripts/yumurta/limb-ik.mjs` içindeki `solveTwoBone(root, target, upper, lower, bend)` bu pozu ortak sahne koordinatlarında çözer. Dirseği `elbow`, temas ucunu `tip` noktasına çiz. `bend` için 1 veya -1 kullanıp dirseğin aynı tarafa katlanmasını sağla. Hedef uzağa gittiğinde uç, erişilebilen noktada kalır. Temas denetiminde çizilmiş ucu yüzün veya eşyanın kendi hareketinden gelen temas noktasıyla karşılaştır. İki ölçümü aynı hedef değişkeninden almak görüntüdeki uzamayı gizler. Temaslı yakın planı son kadrajda küçültüp iki karakterin uzuvlarını gözle takip et. Boşta kalan bir kol diğer karakterin boyun çizgisine karışıyorsa dirseği veya eli kendi siluetine geri al. Bunu basılı fotoğrafta da kontrol et.

## Bir eşyayı elden ele verme

Koşarken bir kol eşya taşıyorsa boş kolun en ileri salınımına da bak. Yalnız tutuş hedefine olan uzaklığı ölçmek, boş elin sapın önünden geçip ikinci bir tutuş gibi görünmesini kaçırır. Karşı kolun adımla ilişkisini koruyarak dirseğin düzlemini veya salınımın öne eriştiği noktayı değiştir. Eşyaya uzanan ikinci kişi gelmeden önce bir tam adımı ve parmakların kapandığı ilk iki kişilik planı son filmde karşılaştır. Kalın bir sapta başparmak ve kıvrılan parmaklar karşı kenarlara otursun; sapın açıkta kalan kısmı iki kişinin nereden kavradığını göstersin. Kapanışın orta karesinde parmaklar çift görünüyorsa açık ve kapalı el çizimlerini saydamlaştırarak üst üste bindirmek yerine aynı elin dış çizgisini bilekten sabit tutarak bük.

Orta planda eşyayı ilk kimin taşıdığını ve diğer kişinin onu fark ettiği anı göster. Yakına girerken ekran yönlerini koru. Alıcı açık elle yaklaşsın; bileği yetiştiğinde parmaklar görünen kenara kapansın. Bir mendil gibi esnek bir eşyada her kişinin tuttuğu köşeyi ayrı izle. Kumaşın boş köşesi ancak verenin parmakları açıldığında düşsün. Oyuncular aynı anda aynı noktaya uzandığında dış hatları birleştiren tek el görünüyorsa bileklerin geliş açısını veya kadrajı değiştir.

Final MP4’te üç anı sırayla çıkar: açık el ile eşya arasındaki son boşluk, iki tutuşun birlikte göründüğü kare, alan kişi uzaklaşırken verenin artık boş olan eli. Kesme sonuncusundan önce gelirse devir yarım okunur. İki eli gören kadrajı ayrılana kadar sürdür veya iki kişinin görüldüğü bir karşı plana hareket içinde geç. Sonra yüz tepkisine kes. Temas ölçümünde bilek hedeflerine ek olarak eşyanın çizimde kullanılan kenarlarını ve açık/kapalı parmak pozunu kontrol et.

Kumaşı alan kişi yüzüne götürdüğünde bir kare daha incele. Serbest iki köşe avuçla aynı çizgiye düşerse mendil ince bir şerit gibi görünür. Tutan köşeyi parmakta sabit bırakıp serbest köşelere ayrı düşüş yönleri ver. Aynı kumaşın rengi, deseni ve kıvrımı yeni planda da tanınsın.

## Sonucu gösteren yakın plan

Sonuç küçük bir parçadan doğuyorsa kamerayı o parçanın o andaki sahne konumuna bağla. Örneğin kıvrılmış bir şemsiye kenarında su birikiyorsa, kubbe döndüğünde o kenarın ve suyun yakın planda hâlâ görünür olduğunu filmden kontrol et. Genişe dönerken ilk damlanın çıktığı yer ile ıslanan kişi arasındaki yolu takip edebilmelisin.

Baskı, ekran, ayna veya tekrar görüntüsü espriyi tamamlıyorsa seyircinin hem hangi anı hem hangi nesneyi gördüğünü izle. Örneğin fotoğraftaki yüz ve pati pozunu deklanşör karesinden üret. Çıkış yuvasındaki kâğıda yaklaşırken kâğıdın eğimini ve çevresindeki bir sabit kenarı koru. Kâğıt başka bir yüzeyde gösterilecekse oraya nasıl geçtiğini sahnele. Son MP4'te tetikleyiciden hemen önceki görünür pozu sonuç görüntüsüyle, yakın plana geçişin iki yanındaki kareleri de birbirleriyle karşılaştır.

Son MP4'te aynı olayın öncesini, göz dönüşünü, baş dönüşünü, teması ve sonraki pozu yan yana çıkarmak için bölüm JSON'una `acting_review` ekleyebilirsin. Her satır bir `label` ve sıralı `frames` listesi içerir. Kareleri o bölümün temposundan seç. Proje kökünden aşağıdaki komutu çalıştır. Çıktı filmin yanındaki `bakis-kontrolu.jpg` dosyasıdır. Şerit kare sırasını ve örtüşmeyi gösterir. Normal hızda izlenmediyse akıcılık değerlendirmesinin kapsamını buna göre belirt.

```powershell
python tools/review.py episodes/yagmur-bayragi/project.json
```

Koşu veya el temasındaki geçişi normal hızda incelemek için aynı komuta `--motion` ekle. Araç her satırdaki ilk ve son kare arasını, iki uçta altışar kare payla, kodlanmış filmden alır. Örtüşen aralıkları birleştirir. Filmin yanındaki `hareket-kontrolu.mp4` sessizdir ve aralık içindeki her kareyi özgün sırada, 30 kare/sn hızında gösterir. Adımın hangi evresinde aksadığını bulmak için kare şeridiyle birlikte kullan.
