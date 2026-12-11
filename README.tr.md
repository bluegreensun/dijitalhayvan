# Dijital Hayvan 🐾

*[English](README.md)*

Ekranının alt kısmında yaşayan minik bir pixel evcil hayvan. Besle, tutup fırlat, koştur, uçur, yüzdür. Asla ölmez; unutursan sadece üzülür ve yavaşlar.

**[▶ Tarayıcıda dene](https://bluegreensun.github.io/dijitalhayvan/)**, kurulum gerekmez.

![Çimde yürüyen köpek](docs/grass.png)
![Suda yüzen yunus](docs/water.png)

## Hayvanlar

Sevimli (cozy, chibi) piksel tarzında on dört hayvan var, ekranda aynı anda bir tane olur. **Menüden** seçersin; diğerleri dinlenir (4 kat daha yavaş acıkırlar).

![Tüm sprite'lar](docs/sprites.png)

| Hayvan | Yürür | Uçar | Yüzer | Zemin |
|---|:-:|:-:|:-:|---|
| Kedi, Köpek, Tilki, At, Tavuk, Domuz, Koyun | ✓ | | | çim |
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
- Açılmazsa FUSE 2'yi kur: `sudo apt install libfuse2` (Ubuntu 24.04 ve sonrası: `libfuse2t64`).
- 🐾 için masaüstünde sistem tepsisi olmalı (GNOME'da: AppIndicator eklentisi).

**Güncellemeler**: yeni sürüm çıkınca menünün üstünde **🎁 Yeni sürüm** düğmesi belirir ve indirme sayfasını açar.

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

1. `src/game/sprites/animals.js` içinde çiz. Her satır bir metin; `.` şeffaf, diğer harfler paletteki renkler. Boşluklar yok sayılır (sütunları 4'erli gruplamak için). Yürüme/yüzme için `step`, uçanlar için `flap` karesini satır değişiklikleri olarak ekle. İstersen `eat` (ağız açık) ve `yawn` (ağız kocaman açık) karelerini de ekle; uyuma, göz kırpma ve mutlu gözler kendiliğinden üretilir.
2. `src/game/animals.js` içinde neler yapabildiğini yaz ve `ANIMAL_ORDER`'a ekle.
3. Adını `src/game/i18n.js`'e ekle.
4. Görmek için `npm run preview -- /tmp/sheet.png`, kontrol için `npm test`.

Sadece düz renk çiz: ışık (üst/sol kenarlarda sıcak parlaklık, alt/sağ kenarlarda serin gölge) `src/game/sprite.js` içinde otomatik eklenir.

**Kalite kontrolü (isteğe bağlı).** Repoda Claude Code kullanıcıları için MIT lisanslı [Pixel Art Studio](https://github.com/AnastasiyaW/codex-claude-code-config) skill'i (`.claude/skills/pixel-art-studio`) ve bir reviewer agent'ı (`.claude/agents`) var. Sprite'ları kendin puanlamak için (Pillow ve numpy kurulu Python gerekir):

```bash
node scripts/export-sprites.js /tmp/frames
python3 .claude/skills/pixel-art-studio/scripts/quality_check.py /tmp/frames/cat-base.png --verbose
```

"Pillow shading" uyarısı dış hatlı sprite'ların çoğunda çıkar; ona göre değişiklik yapmadan önce gözünle kontrol et.

Çeviriler de memnuniyetle kabul edilir: `src/game/i18n.js` içindeki `en` bloğunu kopyala ve dili `LANGS` listesine ekle (sağdan sola yazılan diller için `dir: 'rtl'`); `npm test` eksik metin olup olmadığını kontrol eder. Almanca, İspanyolca, Fransızca, Japonca ve Arapça metinleri yapay zekâ yazdı: ana dili bu olanların düzeltmeleri çok değerli.

## Lisans

[MIT](LICENSE). Bu repodaki tüm pixel art orijinaldir ve aynı lisansla dağıtılır.
