# Canlı Ganyan Harmanı — Bulgular

**Tarih:** 05.12.2026 · **Karar:** Harman canlıya da gölge modele de **alınmadı**; `v10_hlb` aynen kalır. Canlı hatta dokunulmadı.

Betik: `scripts/run_canli_ganyan_harmani.py` (salt-okunur, yalnız standart kütüphane).

## 1. Soru

`v10_hlb` tahmini koşuya yaklaşık 7,5 dk kala yazılıyor. Aynı anda canlı ganyan oranı da kaydediliyor (`agf_snapshots.ganyan_live`) ama model bunu girdi almıyor. Dışarıdan gelen öneri (Antigravity oturumu):

`p_son ∝ p_v10 · (p_canlı_ganyan / p_AGF)^β`

## 2. Veri

- **110 koşu, 29.11–05.12.2026.** `ganyan.db` içinde canlı ganyan 29.11 öncesinde yok (dakikalık ayrı kayıt için bkz. madde 4.3). Bu 110 koşuda oranı eksik at yok.
- 05.12 İstanbul 8. koşunun sonucu yedekte henüz yoktu; resmi sonuçtan eklendi (kazanan 12 numara). Kapanış oranı isteyen satırlar bu yüzden 109 koşu.
- Doğrulama: aynı yükleme kodu 182 koşuda AGF `1,9031` / v10 `1,8756` verdi; `FORWARD_V5.md` ile birebir.

Log-loss (LL): düşük iyi. ΔLL v10'a göre; eksi = harman daha iyi.

| Yöntem (kayıt anı) | LL | İlk tercih | Düz ganyan ROI (109) |
|---|---:|---:|---:|
| **v10** | **1,8206** | 43/110 | −%11,8 |
| AGF | 1,8751 | 39/110 | −%20,0 |
| Yalnız canlı ganyan | 1,9831 | 45/110 | −%6,9 |
| Kapanış ganyan (oynanamaz) | 1,8548 | 46/109 | — |

## 3. Harman sonucu

| Sınama | Koşu | v10 LL | Harman LL | ΔLL | %95 GA (koşu bazlı) |
|---|---:|---:|---:|---:|---|
| İleri-yürüyen (β yalnız önceki günlerden, ilk 2 gün ısınma) | 77 | 1,8454 | 1,8526 | **+0,0072** | [−0,0095; +0,0260] |
| Bir günü dışarıda bırak | 110 | 1,8206 | 1,8264 | **+0,0058** | [−0,0013; +0,0131] |
| Yalnız AGF'si donmuş ayaklar (dışarıda bırak) | 80 | 1,8473 | 1,8540 | +0,0067 | [−0,0059; +0,0191] |
| Diğer koşular (dışarıda bırak) | 30 | 1,7495 | 1,7917 | +0,0422 | [+0,0029; +0,0919] |

- Geriye bakıp en iyi β seçilse bile (iyimser) β = 0,06 ve ΔLL = −0,0004, yani sıfır.
- Serbest iki katsayılı harman (`v10^a · canlı^c`) da geçmedi: dışarıda bırakmada +0,0166.
- **Kapanış tanısı:** Aynı harman kimsenin önceden bilemeyeceği kapanış oranıyla kurulsa ileri-yürüyen ΔLL yalnız −0,0088, GA [−0,034; +0,016]. "Geç parayı görememek modelin ana zayıflığı" iddiasını bu veri desteklemiyor.

## 4. Hat ve veri hakkında öğrenilenler

1. **Altılı başlayınca AGF donuyor.** Kayıt anındaki AGF ile resmi kapanış AGF'si (en büyük at farkı ≤ 0,05 puan):

   | Kayıt anında koşuyu kapsayan altılı | Koşu | Aynı olan |
   |---|---:|---:|
   | Başlamamış | 13 | 0 (ortanca fark 1,44 puan) |
   | İki altılıdan biri başlamış | 11 | 11 |
   | Başlamış | 80 | 79 |
   | Altılı dışı | 6 | 5 |

2. **Koşuya 7,5 dk kala ganyan havuzu sığ.** At başına oran kapanışa kadar ortanca %29 oynuyor, en oynak onda birlik %97'den fazla. Örnek (05.12): İstanbul 3'te 1 numara 1,50 → 7,35; İstanbul 7'de 7 numara 1,90 → 12,75. Bu kayıtlar tam ve toplam `1/oran` kapanışla aynı düzeyde, yani okuma hatası değil.
3. **`ganyan.db`'de start öncesi tek kayıt var; dakikalık seri ayrı repoda** (06.12.2026 düzeltmesi). `agf_snapshots` kaydı ortanca 7,5 dk kala (7,0–22,5) alınıyor ve bu ölçüm yalnız onu kullandı. Ancak `nino0435/tjk-canli-oran` (`veri` dalı) 15.11'den beri son 20 dakikada yaklaşık dakikada bir kayıt tutuyor: 05.12'ye kadar 334 koşu, 319'unda start'a ≤4 dk kala kayıt var (eksikler çoğunlukla 15.11 ve 24.11). 183 `v10_hlb` koşusunun 174'ünde ≤3 dk kala kayıt var. 25 dakika yalnız dosya dışa aktarma aralığıdır. Saatler **planlanan** koşu saatidir; sınamada özellikler planlanan T−2/T−3'te kesilmeli, sıfır ve eksi dakikalı satırlar kullanılmamalı. Örnek (05.12 Adana 4): 4 numara T−7,5'te canlı favoriydi, T−3,4 ile T−0,35 arasında değildi, 2,15'e planlanan saatten sonra indi.
4. **AGF'siz koşu kapsanmıyor.** Program CSV'sinde AGF'si olan şehirde `snapshot_agf` yalnız AGF'si olan atları yazar; AGF'siz koşuda canlı ganyan kaydı oluşmaz (ör. 05.12 Adana 1: kayıt da ileri-test tahmini de yok).
5. **v10'un AGF üstünlüğü henüz kesin değil.** 182 koşuda ΔLL −0,0275, GA [−0,0574; +0,0016]. Tek günün iyi sonucu (05.12: 14 koşuda +%42) genellenmez; 109 koşuda v10 düz ganyan −%11,8.
6. **Canlı ganyan favorisi ile v10** 32 koşuda ayrıştı: canlı 9, v10 7 bildi. İlk tercih ve ROI'de canlı favori biraz önde ama bu örneklemde gürültü; üç yöntem de zararda.

## 5. Diğer öneriler

- **İki fazlı kesim (T−8 → T−2,5):** T−3'e kadar görülen geç para v10'u iyileştirmedi (§8); kurulmadı. Kuponun yayımlanıp elle iletilmesi ve oynanması için de süre çok dar.
- **Canlı oran ivmesi (zaman serisi):** 06.12.2026'da dakikalık veriyle sınandı, kanıt yok (§8). `V10_VE_ILERI_FIKIRLER.md`'de V11 ve V12 adları başka fikirlerle dolu (bkz. `V11_KARAR.md`); sınanırsa yeni numara almalı.
- **Akşam altılı kuponunu 60 yerine 15–20 dk kala kesmek:** ölçülmedi; teslim süresiyle ödünleşim, tercih meselesi.

## 6. Ne zaman yeniden açılır

- Geç para ve oran hızı dakikalık veriyle ölçüldü (§8); yeniden sınama koşulu §8 sonunda.
- Harman, canlı ganyanlı sonuçlanmış koşu birkaç yüzü aşınca (örn. ≥ 500) yeniden sınanır.
- β hiçbir durumda geçmiş veritabanındaki **kapanış** `ganyan` sütununa göre ayarlanmaz (iyimser sızıntı).

## 7. Yeniden çalıştırma

```bash
mkdir -p /tmp/ganyan_state
gh release download v6-state-backup -p ganyan-v6-state.tar.zst -D /tmp/ganyan_state --clobber   # ~365 MB
zstd -dc /tmp/ganyan_state/ganyan-v6-state.tar.zst | tar -xf - -C /tmp/ganyan_state data/ganyan.db   # ~1,3 GB
git fetch origin actions-state && git show origin/actions-state:forward_v5.db > /tmp/ganyan_state/forward_v5.db
python3 scripts/run_canli_ganyan_harmani.py --main-db /tmp/ganyan_state/data/ganyan.db --state-db /tmp/ganyan_state/forward_v5.db
```

Yedek her gün üzerine yazılır; yukarıdaki sayılar için `--until 2026-12-05` verin. İstanbul 8 sonucu henüz yazılmamış bir yedekte ayrıca `--sonuc 2026-12-05_İstanbul_8=12` gerekir. Sonucu yazılmış yedekte kapanış oranlı satırlar 110 koşuya çıkar ve hafifçe değişir.

## 8. Geç para ve oran hızı — dakikalık veriyle (06.12.2026)

**Karar:** İki fikir de geçmedi; modele, kupona ya da sayfaya eklenmedi. Betik: `scripts/run_gec_para_olcumu.py`. Kurallar (pencereler, dört sınama, geçme şartı) sonuçlara bakılmadan betiğin başına yazıldı.

**Veri:** `tjk-canli-oran` `veri` dalı, 15.11–05.12.2026. 334 koşunun 318'inde hem T−3 (kalan 2–4 dk) hem T−15 (15–20 dk) tam. Saatler planlanan koşu saati; ödeme resmi kapanış ganyanı.

### 8.1 Oran düzeyi (LL, düşük iyi)

| Koşu | AGF (T−3) | Canlı ganyan T−15 | Canlı ganyan T−3 |
|---:|---:|---:|---:|
| 318 | — | 2,0483 | 1,9826 |
| 308 (AGF tam) | **1,9371** | 2,0652 | 2,0014 |

Havuz son dakikalarda bilgi topluyor ama T−3'te bile AGF'nin gerisinde.

### 8.2 Oran hızı ve v10 sonrası geç para

| Sınama | Koşu | Bir günü dışarıda ΔLL (gün kümeli %95 GA) | İleri-yürüyen ΔLL | Sonuç |
|---|---:|---|---:|---|
| Hız: `q3·(q3/q15)^b` (taban q3) | 318 | −0,0008 [−0,0092; +0,0087] | −0,0014 | kanıt yok |
| Geç para: `v10·(q3/q7,5)^b` (taban v10) | 173 | +0,0019 [+0,0006; +0,0038] | +0,0050 | geçmedi |

- Hızda en iyi b hafif eksi (−0,18): sert hareket olduğu gibi alınmaktansa bir miktar geri çekilmeli; fark gürültü içinde.
- Geç parada en iyi b = 0,02, yani v10'un üstüne eklenecek bir şey çıkmadı. Aynı koşularda v10 LL 1,8781, canlı ganyan T−3 LL 2,0022.

### 8.3 "Oranı hızla düşen at" (T−15 → T−3, 318 koşu)

| Kova (ham oran değişimi) | At | Kazanan / T−3 oranının beklediği | At başına fark, puan [%95 GA] | Düz ganyan ROI [%95 GA] |
|---|---:|---:|---|---|
| Sert düşen (≤ −%30) | 637 | 73 / 84,5 | −1,81 [−4,01; +0,30] | −%27,7 [−44; −11] |
| Düşen (−%30…−%10) | 574 | 75 / 61,6 | +2,33 [+0,12; +4,66] | −%16,0 [−38; +9] |
| Yatay (±%10) | 587 | 62 / 63,1 | −0,19 [−2,15; +1,86] | −%43,5 [−60; −24] |
| Yükselen (≥ +%10) | 1473 | 108 / 108,8 | −0,05 [−1,10; +1,00] | −%47,9 [−59; −35] |

- En sert düşen atlar T−3 oranlarının söylediğinden **fazla** kazanmadı (hatta az; kesin değil).
- Orta düşüş kovasında küçük bir fazlalık var, GA sıfırı kıl payı dışlıyor. Dört kovaya birden bakıldığı için tek başına şansla çıkabilir; desen de tutarlı değil (daha sert düşüşte kayboluyor). Düz bahis yine zararda.
- **Ürün sonucu:** "Para hareketi" ekranı bilgi olarak gösterilebilir; "bu at kazanır/avantajlı" iddiasını bu veri taşımıyor.

### 8.4 Ne zaman yeniden bakılır

Yalnız orta düşüş kovası (−%30…−%10), 06.12.2026 ve sonrasının **yeni** koşularında, yaklaşık 300 koşu birikince (≈3 hafta) aynı kuralla sınanır. Eşikler değiştirilmez. Yalnız bu kovanın satırı sayılır ve "at başına fark" güven aralığı sıfırı dışlamalıdır. Güncel yedek ve güncel `veri` dalıyla (§8.5):

```bash
python3 scripts/run_gec_para_olcumu.py --oran-dir /tmp/ganyan_state/oran --main-db /tmp/ganyan_state/data/ganyan.db --state-db /tmp/ganyan_state/forward_v5.db --since 2026-12-06
```

### 8.5 Yeniden çalıştırma

§7'deki yedek ve `forward_v5.db` ile:

```bash
git clone -b veri https://github.com/nino0435/tjk-canli-oran /tmp/ganyan_state/oran
python3 scripts/run_gec_para_olcumu.py --oran-dir /tmp/ganyan_state/oran --main-db /tmp/ganyan_state/data/ganyan.db --state-db /tmp/ganyan_state/forward_v5.db --until 2026-12-05
```

İstanbul 8 (05.12) sonucu olmayan yedekte `--sonuc 2026-12-05_İstanbul_8=12` eklenir.
