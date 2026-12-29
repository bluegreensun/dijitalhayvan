# Dijital Hayvan 🐾

*[English](README.md)*

Ekranının alt kısmında yaşayan minik bir pixel evcil hayvan. Besle, tutup fırlat, koştur, uçur, yüzdür. Asla ölmez; unutursan sadece üzülür ve yavaşlar.

**[▶ Tarayıcıda dene](https://bluegreensun.github.io/dijitalhayvan/)**, kurulum gerekmez.

![Çimde yürüyen köpek](docs/grass.png)
![Sudan zıplayan yunus](docs/water.png)

## Hayvanlar

Doğal ve detaylı piksel tarzında, birbirine orantılı on üç hayvan var, ekranda aynı anda bir tane olur. **Menüden** seçersin; diğerleri dinlenir (4 kat daha yavaş acıkırlar).

![Tüm sprite'lar](docs/sprites.png)

| Hayvan | Yürür | Uçar | Yüzer | Zemin |
|---|:-:|:-:|:-:|---|
| Kedi, Köpek, Tilki, At, Tavuk, Koyun | ✓ | | | çim |
| Tavşan (zıplayarak) | ✓ | | | çim |
| Kurbağa (zıplayarak) | ✓ | | ✓ | sen seçersin |
| Ördek | ✓ | ✓ | ✓ | sen seçersin |
| Papağan | ✓ | ✓ | | sen seçersin |
| Arı | | ✓ | | sen seçersin |
| Balık, Yunus (zıplar!) | | | ✓ | su |

## Nasıl oynanır

- Hayvana **tıkla**: kalp çıkar, biraz mutlu olur. Uyuyorsa uyanır.
- Hayvana **çift tıkla**: yanına favori yemeği düşer.
- **Yemek** (menü): *favori yemeği* doyurur ve çok sevindirir, *mama* sadece doyurur, *ikram* pek doyurmaz ama çok mutlu eder. Arka arkaya çok ikram verirsen başını sallayıp geri çevirir.
- **Top** (menü): hayvanın topu kovalayıp iter (suda yüzer). Topu farenle tutup sen de fırlatabilirsin.
- **Ruh hâli**: çok mutlu bir hayvan kendiliğinden kalp çıkarır; mutsuz olan topu umursamaz, tıklayınca sırtını döner, tutunca kıpırdanır. Uyurken yere yatar, esneyerek uyanır.
- **Bağ** (menüde ♥): her hayvanın bağı ekranda birlikte geçen zamanla (mutsuz değilken) ve ilgiyle (yemek, okşama, oyun; günlük bir sınıra kadar) güçlenir. Beş seviye var, normal oyunla yaklaşık bir haftada dolar. Hiç azalmaz.
- **Gece ve mevsimler**: bilgisayarının saatine ve tarihine göre değişir. Akşam şerit kararır, ateşböcekleri çıkar, hayvanlar daha uzun uyur. Kışın kar, ilkbaharda çiçek, sonbaharda yaprak.
- **Sesler** (menü, varsayılan kapalı): kodla üretilen minik 8-bit sesler, ses dosyası yok. Her hayvanın tıklayınca kendine özgü bir sesi var (mutsuzken daha kalın), ayrıca çiğneme, top tekmesi, suya düşme ve fırlatma sesleri.
- Hayvanı **sürükle** ve bırak: fırlatırsın. Kuşlar ve arı havada toparlanır.
- **Zemine tıkla**: hayvan oraya gider.
- Farenle hayvanın **üstüne gel**: **tokluk** (turuncu) ve **mutluluk** (pembe) barları görünür.
- **İmleci kovala** (menü): imlecin altında bir yün yumağı çıkar, fare ekranın neresinde olursa olsun hayvan onu kovalar. Kapatana kadar açık kalır.
- **Klavyeyle kontrol**: `⌘⌥P` (Windows/Linux'ta `Ctrl+Alt+P`). `←` `→` yürü, `↑` / `Boşluk` zıpla ya da yüksel, `↓` in ya da dal, `Esc` çık. Ok tuşları sadece bu mod açıkken yakalanır.
- **Menü**: 🐾 tray ikonuna tıkla ya da **hayvana sağ tıkla**. Hayvan seç, Favori yemeği, Mama, İkram, Top at, İmleci kovala, Koş, Uç, Yüz, Klavyeyle kontrol, Zemin (çim/su), Dil (Türkçe, English, Deutsch, Español, Français, 日本語, العربية), Sesler, Bilgisayar açılınca başlat, Tutorial'ı göster. Tray ikonuna sağ tıklayınca hızlı menü açılır.

İlk açılışta kısa bir tutorial çıkar (geçmek için ×). Hayvan ve ince zemin şeridi dışındaki her yer tıklamaları alttaki pencerelere geçirir.

## Birlikte çalış

Hayvanın sen çalışırken yanında durur. Menü → **Birlikte çalış**:

- 25 ya da 50 dakika **odaklan**; görev seçmek isteğe bağlı. Hayvan sakinleşir, süre ilerledikçe gökyüzünden bir bulut geçer, Menü düğmesinde ince bir ilerleme çizgisi görünür. İstediğin an duraklat, devam et ya da erken bitir. Sonunda istersen 5 ya da 10 dakika mola ver; yeni oturumu hep sen başlatırsın.
- **Ödüller**: tamamlanan her 25 dakika **25 Mil ve 1 yıldız** getirir. En az bir blok ayırdığın görevi bitirince günde bir kez 10 Mil gelir. Hiçbir şey geri alınmaz; mola, boş bekleme ve besleme kazandırmaz.
- **Ne sayılır**: yalnızca uygulama açıkken geçen süre. Uygulamayı kapatırsan ya da bilgisayar uyursa oturum duraklatılmış olarak bekler. Uygulama klavyene, pencerelerine ya da ekranına bakmaz; görevlerin kendi kayıt dosyanda kalır.
- **Mağaza**: şapka, gözlükler, yasemin kolye, papyon, ikinci bir kefiye ve iki küçük ev. Mil satın alınamaz, gerçek para karşılığı yoktur. Bütün hayvanlar ve eskiden ücretsiz olan her şey ücretsiz kalır.
- **Albüm**: ayların, yıldızların ve dört takımyıldızı (5, 10, 20 ve 40 yıldız). Gece masaüstünde hangisinin parlayacağını sen seçersin.
- **Umut Bahçesi** toplam odak sürenle büyür (1, 3, 5, 10 ve 20 saat): fidan zeytin ağacına döner, gelincikler ve yaseminler açar, bir uçurtma havalanır. Gazze temasında görünür, hiç solmaz.

Tarayıcı demosunda kayıt o tarayıcıda durur, bu yüzden tek sekmede kullan. Bilgisayarın uyuduğu orada zamandaki boşluktan (90 saniyeden uzun) anlaşılır.

## Tema: Gazze — Umut Bahçesi

Filistin'in doğasını, kültürünü ve umudu kutlayan isteğe bağlı bir tema (menü → **Tema**): zeytin ağaçları, gelincikler ve yasemin, karpuz, küçük bir Filistin bayrağı, taşlar, deniz kabukları ve toprak testiler, bazen hayvanının yanına konan beyaz güvercinler ve kelebekler. Gerçek saati izler: taze sabah ışığı, canlı öğleden sonralar, altın gün batımı, ateşböcekli ve güvercinlerin zeytin ağacında uyuduğu ay ışıklı geceler. Su hayvanları için uzakta balıkçı tekneleri olan bir kıyı. Yerleşim her gün değişir ve ekran genişliğine uyar.

![Gündüz Gazze teması](docs/gaza/day.png)

- **Seçenekler** (menü): bayrağı göster/gizle, canlı animasyonlar ve bahçe süsleri açık/kapalı. Sistemin "hareketi azalt" ayarı açıksa animasyonlar durur.
- **Aksesuarlar** (menü, hayvan başına): Filistin poşusu, karpuz bandana, tatreez tasma, gelincik ve ♥5 bağda açılan zeytin tacı. Varsayılan olarak kapalı.
- Tema değiştirmek hayvanına, ihtiyaçlarına, bağına ya da diğer ayarlara dokunmaz.

## Kurulum

[Releases](../../releases/latest) sayfasından son sürümü indir. Sürümler imzalı değil, bu yüzden sistemin bir kere güvenip güvenmediğini sorar.

**macOS** (Intel ve Apple Silicon): `Dijital.Hayvan-…-universal.dmg` dosyasını indir, aç ve **Dijital Hayvan**'ı **Uygulamalar** klasörüne sürükle.
- İlk açılış: uygulamaya sağ tıkla → **Aç** → **Aç**. macOS 15 (Sequoia) ve sonrasında bu düğme yok: uygulamayı bir kere açmayı dene, sonra **Sistem Ayarları → Gizlilik ve Güvenlik** sayfasında aşağı in ve **Yine de Aç**'a tıkla.
- Uygulamanın Dock'ta simgesi yok: menü çubuğundaki 🐾'yi ara.

**Windows**: `Dijital.Hayvan.Setup.….exe` uygulamayı kurar; `Dijital.Hayvan.….exe` (taşınabilir) kurmadan çalışır.
- SmartScreen "Windows bilgisayarınızı korudu" derse **Ek bilgi → Yine de çalıştır**'a tıkla.
- 🐾 görev çubuğunun bildirim alanında durur (**^** okunun altında gizli olabilir).

**Linux**: `Dijital.Hayvan-….AppImage` dosyasını indir, çalıştırılabilir yap ve çalıştır:
```bash
chmod +x Dijital.Hayvan-*.AppImage
./Dijital.Hayvan-*.AppImage
```
- Wayland oturumunda uygulama kendini X11 (XWayland) altında başlatır, çünkü Wayland bir uygulamanın kendi penceresini ekranın altına yerleştirmesine izin vermez.
- 🐾 için masaüstünde sistem tepsisi olmalı (GNOME'da: AppIndicator eklentisi).

**Güncellemeler**: yeni sürüm çıkınca menünün üstünde **🎁 Yeni sürüm** düğmesi belirir ve indirme sayfasını açar.

Oyun macOS'ta geliştiriliyor ve oynanıyor. Windows ve Linux sürümleri yalnızca otomatik olarak sınanıyor (GitHub makinelerinde birim testleri ve uygulamanın açılması); orada bir gariplik görürsen lütfen [issue aç](../../issues).

## Kaynaktan çalıştırma

```bash
git clone <bu repo>
cd dijitalhayvan
npm install
npm start
```

| Komut | Ne yapar |
|---|---|
| `npm start` | Uygulamayı çalıştırır |
| `npm test` | Oyun mantığının birim testleri |
| `npm run preview -- cikti.png` | Tüm sprite'ları tek bir PNG'ye çizer |
| `npm run icon` | `build/icon.png`'yi kedi sprite'ından yeniden üretir |
| `npm run dist` | Uygulamayı işletim sistemin için `dist/` klasörüne paketler |
| `npm run web` | Tarayıcı demosunu `site/` klasörüne derler ve http://localhost:5173 adresinde açar |

## Hayvan ekleme / değiştirme

1. Çiz. Her satır bir metin; `.` şeffaf, diğer harfler paletteki renkler. İki yolu var:
   - **Basit**, `src/game/sprites/animals.js` içinde: bir `base` resmi, yürüme/yüzme için `step`, uçanlar için `flap` karesi (satır değişiklikleri olarak). `legRows` ver ve sadece düz renk çiz: ışık, dış hat, uyuma, göz kırpma ve mutlu gözler `src/game/sprite.js` içinde kendiliğinden üretilir. Küçük bir örnek: `test/simple-sprite.js`.
   - **Detaylı**, şu anki on üç hayvan gibi, `src/game/sprites/detailed/` içinde kendi dosyasında: ışığı elle çizilmiş, `anims` içinde kare süresi ve istenen sayıda tam kare (`walk`, `run`, `idle`, `eat`, `fly`, `flyEat`, `swim`, `swimEat`, `leap`: yalnızca hayvanın yapabildikleri).
2. Diğerlerinin yanında doğru boyda dursun diye bir `scale` ver (çizim pikseli başına ekran pikseli).
3. `src/game/animals.js` içinde neler yapabildiğini yaz ve `ANIMAL_ORDER`'a ekle.
4. Adını `src/game/i18n.js`'e, atkı ve tacın yerini `src/game/garden.js` içindeki `ANCHORS`'a ekle.
5. Görmek için `npm run preview -- /tmp/sheet.png`, kontrol için `npm test`.

**Kalite kontrolü (isteğe bağlı).** Repoda Claude Code kullanıcıları için MIT lisanslı [Pixel Art Studio](https://github.com/AnastasiyaW/codex-claude-code-config) skill'i (`.claude/skills/pixel-art-studio`) ve bir reviewer agent'ı (`.claude/agents`) var. Sprite'ları kendin puanlamak için (Pillow ve numpy kurulu Python gerekir):

```bash
node scripts/export-sprites.js /tmp/frames
python3 .claude/skills/pixel-art-studio/scripts/quality_check.py /tmp/frames/cat-base.png --verbose
```

"Pillow shading" uyarısı dış hatlı sprite'ların çoğunda çıkar; ona göre değişiklik yapmadan önce gözünle kontrol et.

Çeviriler de memnuniyetle kabul edilir: `src/game/i18n.js` içindeki `en` bloğunu kopyala ve dili `LANGS` listesine ekle (sağdan sola yazılan diller için `dir: 'rtl'`); `npm test` eksik metin olup olmadığını kontrol eder. Almanca, İspanyolca, Fransızca, Japonca ve Arapça metinleri yapay zekâ yazdı: ana dili bu olanların düzeltmeleri çok değerli.

## Lisans

[MIT](LICENSE), hem kod hem pixel art için: ticari amaç dahil kullanabilir, değiştirebilir, paylaşabilirsin.

Çizimlerin çoğu özgün. Köpeğin gövdesi ile tilki, at ve tavşanın yürüme, koşma, bekleme ve otlama kareleri ScratchIO'nun CC0 (kamu malı) çizimlerinden uyarlandı ([at](https://opengameart.org/content/animated-horse), [vahşi hayvanlar](https://opengameart.org/content/animated-wild-animals)); teşekkürler!
