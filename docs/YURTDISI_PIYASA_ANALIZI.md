# Yurtdışı Piyasa ve Koşu Seçimi Analizi (İleride Ele Alınacak)

**Tarih:** 08.12.2026 · **Durum:** Fikir ve strateji notu — canlı hatta, modellere veya kuponlara dokunmaz. Kullanıcı isteğiyle ileride değerlendirilmek üzere kaydedildi.

## 1. Kritik Ayrım

- **TJK üzerinden oynanan yurtdışı yarışları (ABD, İngiltere, Fransa, Güney Afrika):** Kazancı artırmaz, aksine düşürür. Kesinti yine Türkiye mevzuatına göre yüksek (~%30+ bandında) kalır; üstelik 20 yıllık TJK veritabanı, Yenibeygir hız ve Liderform galop verileri bu atlarda yoktur.
- **Yurtdışındaki düşük kesintili piyasalara doğrudan geçmek:** Asıl matematiksel kaldıraç buradadır; ancak **"kesinti düştükçe piyasa sertleşir"** dengesi göz önünde tutulmalıdır.

## 2. Bizim Sistemin Ölçülen Gücü ve Kesinti Eşiği

Mevcut ölçümler ([KUMARBAZ_BULGULAR.md](KUMARBAZ_BULGULAR.md), [V10_BULGULAR.md](V10_BULGULAR.md)):
- `V10_HLB_CAL` 1. tercihi favoriye karşı kalıcı olarak **+7,7 ila +8,0 puan** getiri üstünlüğü üretiyor (`ΔLL = −0,0329`, `2022–2025`, 24.515 koşu).
- TJK canlı ganyan kesintisi (`15.11–06.12.2026`, 335 koşu) ortanca **≈%30,5** (`Σ(1/ganyan) = 1,439`). Bu kesintide modelin 1. tercihi hâlâ **−%23,7** zararda.
- Asıl denklem: `(modelin piyasa üstünlüğü) − (efektif kesinti)`. Piyasa üstünlüğü keskin bir piyasada `+8` puandan `+3…+4` puana inse bile **%2 komisyonda** kâr şansı doğar.

## 3. Ülke ve Piyasa Sıralaması (Teorik Kâr Potansiyeli)

| Sıra | Ülke / Piyasa | Kesinti / Komisyon | Piyasa Sertliği | Not |
|---:|---|---|---|---|
| **1** | **İngiltere & İrlanda — Betfair Exchange** | Net kârdan **%2** (Basic) veya **%5** (Rewards); kayıpta **%0** (52 haftalık £25k brüt kâr üstü Expert Fee %20–40) | Yüksek (alt sınıflarda boşluk var) | **En güçlü aday.** Kesinti TJK'nın ~1/10'u; ayrıca şişmiş favoriye **Lay (kazanmaz)** oynama imkânı var ve kazanan hesap kısıtlanmaz. |
| **2** | **Avustralya — Betfair AU / TAB** | Betfair net kârdan **%8–10** (eyalete göre VIC/QLD %8, NSW/ACT %10; puan indirimi var); TAB Win/Place **%14,5–17** | Orta-Yüksek | **2. aday.** Çok yüksek yıllık koşu hacmi, zengin ara derece (sectional) verisi; taşra (*country/provincial*) koşuları daha yumuşak. |
| **3** | **ABD — ADW + Rebate (İade)** | Nominal Win/Place **%15–18**, egzotik **%20–25+**; büyük hacim iadesiyle efektif **%5–9** | Çok Yüksek (son saniye CAW sendikaları) | Yalnız büyük hacimli rebate hesabıyla anlamlı; küçük bütçeyle CAW sendikalarına karşı zor. |
| **4** | **Hong Kong — HKJC** | Win/Place **%17,5** (büyük kaybeden biletlere hedefli iade), egzotik **%20–25** | **Dünyanın en serti** | Veri yapısı `V10`/`FUND` mimarisine çok uygun (2 hipodrom, ~1.200 at, temiz ücretsiz veri, dev likidite), ancak dünyadaki en sert profesyonel sendikalar bu havuzda. |
| **5** | **Japonya (JRA) / Fransa (PMU)** | JRA Win **%20** (egzotik %25–30); PMU Win **~%21** (egzotik %26–35) | Orta-Yüksek | Kesinti hâlâ yüksek, erişim/dil bariyeri büyük. |

- **Klasik bahis büroları (Bet365 vb.):** Sabit oran marjı TJK'dan düşük olsa da düzenli kazanan hesabı hızla kısıtlar (*gubbing*). Uzun vadeli model oyunu yalnız **Exchange** veya **likit pari-mutuel** havuzda ölçeklenir.

## 4. Sistemimize En Uygun Koşu Profili

1. **Düşük/orta sınıf handikaplar:** UK Class 4–6, All-Weather (sentetik pist), Avustralya taşra (*country/provincial*), ABD küçük pist *claiming*. Büyük sendikalar G1/Cumartesi dev koşularına odaklandığından hafta içi alt sınıflarda fiyatlama hatası daha sık görülür; atların uzun geçmiş kaydı da vardır.
2. **Kalabalık sahalar (10–16+ at):** Bizim *Değerci Deniz* favoride değil, medyan `5,9` oranlı atlarda değer yakalıyor; kalabalık sahada orta/uzun oran yanlış fiyatlaması büyür.
3. **Kapalı / tekrarlı hipodrom ekosistemi:** Aynı atların aynı pistte sık karşılaşması `H2H` rövanş, `LOAD` ve pist/mesafe özelliklerini güçlendirir.
4. **Kaçınılacaklar:**
   - **2 yaşlı / Maiden (ilk kez koşanlar):** İstatistiksel geçmiş yok, ahır içi bilgi belirleyici.
   - **Çoklu piyango bahisleri (Altılı / Jackpot / Quinté):** Her ülkede kesintinin en ağır olduğu havuz.
5. **Bahis biçimi:** Exchange'de **Win Back** (model > piyasa), **Win Lay** (aşırı şişmiş favori) ve **Place**. Egzotik (ikili/üçlü) için ayrı 2./3. sıra sıralama modeli gerekir.

## 5. Kısıtlar ve Bilimsel İlk Adım

- **Model ağırlıkları taşınmaz:** `V10` TJK özellikleriyle eğitildi; hedef ülkede mimari taşınır ama o ülkenin en az 5–10 yıllık verisiyle sıfırdan özellik kurup yeniden eğitmek ve Aşama A→B protokolüyle sınamak şarttır.
- **Erişim/hukuk:** Türkiye'den Betfair Exchange, HKJC, JRA veya ABD ADW hesaplarına doğrudan yasal erişim yoktur (ilgili ülkede yasal ikamet/lisanslı yapı gerekir).
- **Para riske atmadan ilk sınama (sonra ele alınacak):**
  1. **Betfair Historical Data** (UK/IE veya AU) + yarış geçmişi veri kaynağının erişim ve maliyetini çıkarmak.
  2. İki aşamalı mimariyi (`FUND` + piyasa) geçmiş veride gerçek kapanış / `T−5 dk` Exchange oranları ve `%2–%5` komisyonla **out-of-sample** simüle etmek.
  3. Net artı ve istatistiksel güven aralığı sıfırın üstünde görülmeden hiçbir canlı adıma geçmemek.
