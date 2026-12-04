# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,818 (16) | 9,818 (16) | 9,818 (16) | 9,850 (20) | 9,382 (20) | 9,852 (4) | 9,900 (17) |
| Cesur Cemal | 10,580 (16) | 10,580 (16) | 10,580 (16) | 10,380 (20) | 9,405 (19) | 9,800 (4) | 9,878 (16) |
| Bitik Bilal | 10,680 (24) | 10,680 (24) | 10,680 (24) | 10,752 (30) | 0 (10) | 9,252 (5) | 10,205 (6) |
| Mantıklı Mehmet | 9,725 (16) | 9,725 (16) | 9,810 (16) | 9,955 (24) | 9,812 (24) | 9,935 (4) | 9,970 (17) |
| Değerci Deniz | 9,850 (3) | 10,265 (5) | 9,750 (5) | 9,550 (9) | 8,755 (36) | 11,365 (5) | 9,850 (3) |
| Stratejik Selin | 9,810 (3) | 10,043 (5) | 9,628 (5) | 9,479 (8) | 8,206 (25) | 11,402 (5) | 9,870 (3) |
| Plase Pınar | 9,942 (7) | 9,942 (7) | 9,962 (8) | 9,922 (12) | 9,968 (12) | 10,022 (2) | 9,960 (11) |
| Dengeli Derya | 9,950 (1) | 10,070 (2) | 9,900 (2) | 9,800 (4) | 9,465 (22) | 9,850 (3) | 9,900 (2) |
| İkili İlhan | 9,690 (14) | 9,690 (14) | 9,690 (14) | 9,470 (22) | 9,905 (23) | 10,652 (3) | 9,540 (16) |
| Sıralı Sibel | 10,095 (16) | 10,095 (16) | 10,095 (16) | 10,000 (24) | 11,332 (24) | 9,800 (4) | 9,800 (17) |
| Üçlü Ümit | 10,343 (12) | 10,293 (13) | 9,807 (13) | 9,986 (21) | 10,076 (18) | 9,900 (2) | 9,789 (11) |
| Çifte Çağla | 9,962 (16) | 9,898 (16) | 9,898 (16) | 9,888 (24) | 9,685 (24) | 10,002 (4) | 10,000 (0) |
| Rastgele Remzi | 10,380 (16) | 10,380 (16) | 10,380 (16) | 11,055 (24) | 11,030 (23) | 9,800 (4) | 9,150 (17) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 9,069 (5) | 9,820 (1) | 10,000 (0) |
| Kuponcu Kemal | 9,820 (1) | 9,820 (1) | 9,820 (1) | 9,820 (1) | 9,060 (5) | 9,820 (1) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,818 | 16 | 50.0% | 0 | 0 |
| Cesur Cemal | 10,580 | 16 | 12.5% | 0 | 0 |
| Bitik Bilal | 10,680 | 24 | 45.8% | 0 | 0 |
| Mantıklı Mehmet | 9,725 | 16 | 43.8% | 0 | 0 |
| Değerci Deniz | 9,850 | 3 | 0.0% | 0 | 0 |
| Stratejik Selin | 9,810 | 3 | 0.0% | 0 | 0 |
| Plase Pınar | 9,942 | 7 | 71.4% | 0 | 9 |
| Dengeli Derya | 9,950 | 1 | 0.0% | 0 | 2 |
| İkili İlhan | 9,690 | 14 | 14.3% | 0 | 2 |
| Sıralı Sibel | 10,095 | 16 | 18.8% | 0 | 0 |
| Üçlü Ümit | 10,343 | 12 | 33.3% | 0 | 4 |
| Çifte Çağla | 9,962 | 16 | 18.8% | 0 | 0 |
| Rastgele Remzi | 10,380 | 16 | 18.8% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,820 | 1 | 0.0% | 0 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,818 | 16 | 50.0% | 0 | 0 |
| Cesur Cemal | 10,580 | 16 | 12.5% | 0 | 0 |
| Bitik Bilal | 10,680 | 24 | 45.8% | 0 | 0 |
| Mantıklı Mehmet | 9,725 | 16 | 43.8% | 0 | 0 |
| Değerci Deniz | 10,265 | 5 | 20.0% | 0 | 0 |
| Stratejik Selin | 10,043 | 5 | 20.0% | 0 | 0 |
| Plase Pınar | 9,942 | 7 | 71.4% | 0 | 9 |
| Dengeli Derya | 10,070 | 2 | 50.0% | 0 | 3 |
| İkili İlhan | 9,690 | 14 | 14.3% | 0 | 2 |
| Sıralı Sibel | 10,095 | 16 | 18.8% | 0 | 0 |
| Üçlü Ümit | 10,293 | 13 | 30.8% | 0 | 3 |
| Çifte Çağla | 9,898 | 16 | 18.8% | 0 | 0 |
| Rastgele Remzi | 10,380 | 16 | 18.8% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,820 | 1 | 0.0% | 0 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,818 | 16 | 50.0% | 0 | 0 |
| Cesur Cemal | 10,580 | 16 | 12.5% | 0 | 0 |
| Bitik Bilal | 10,680 | 24 | 45.8% | 0 | 0 |
| Mantıklı Mehmet | 9,810 | 16 | 50.0% | 0 | 0 |
| Değerci Deniz | 9,750 | 5 | 0.0% | 0 | 0 |
| Stratejik Selin | 9,628 | 5 | 0.0% | 0 | 0 |
| Plase Pınar | 9,962 | 8 | 75.0% | 0 | 8 |
| Dengeli Derya | 9,900 | 2 | 0.0% | 0 | 3 |
| İkili İlhan | 9,690 | 14 | 14.3% | 0 | 2 |
| Sıralı Sibel | 10,095 | 16 | 18.8% | 0 | 0 |
| Üçlü Ümit | 9,807 | 13 | 15.4% | 0 | 3 |
| Çifte Çağla | 9,898 | 16 | 18.8% | 0 | 0 |
| Rastgele Remzi | 10,380 | 16 | 18.8% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,820 | 1 | 0.0% | 0 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,850 | 20 | 55.0% | 0 | 0 |
| Cesur Cemal | 10,380 | 20 | 10.0% | 0 | 0 |
| Bitik Bilal | 10,752 | 30 | 46.7% | 0 | 0 |
| Mantıklı Mehmet | 9,955 | 24 | 58.3% | 0 | 0 |
| Değerci Deniz | 9,550 | 9 | 0.0% | 0 | 0 |
| Stratejik Selin | 9,479 | 8 | 0.0% | 0 | 0 |
| Plase Pınar | 9,922 | 12 | 75.0% | 0 | 12 |
| Dengeli Derya | 9,800 | 4 | 0.0% | 0 | 5 |
| İkili İlhan | 9,470 | 22 | 13.6% | 0 | 2 |
| Sıralı Sibel | 10,000 | 24 | 16.7% | 0 | 0 |
| Üçlü Ümit | 9,986 | 21 | 23.8% | 0 | 3 |
| Çifte Çağla | 9,888 | 24 | 20.8% | 0 | 0 |
| Rastgele Remzi | 11,055 | 24 | 20.8% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,820 | 1 | 0.0% | 0 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,382 | 20 | 20.0% | 4 | 0 |
| Cesur Cemal | 9,405 | 19 | 5.3% | 4 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 5 | 19 |
| Mantıklı Mehmet | 9,812 | 24 | 50.0% | 4 | 0 |
| Değerci Deniz | 8,755 | 36 | 8.3% | 6 | 0 |
| Stratejik Selin | 8,206 | 25 | 12.0% | 6 | 5 |
| Plase Pınar | 9,968 | 12 | 66.7% | 4 | 12 |
| Dengeli Derya | 9,465 | 22 | 18.2% | 6 | 14 |
| İkili İlhan | 9,905 | 23 | 17.4% | 4 | 1 |
| Sıralı Sibel | 11,332 | 24 | 25.0% | 4 | 0 |
| Üçlü Ümit | 10,076 | 18 | 27.8% | 4 | 6 |
| Çifte Çağla | 9,685 | 24 | 16.7% | 4 | 0 |
| Rastgele Remzi | 11,030 | 23 | 17.4% | 4 | 1 |
| Altılı Ayşe | 9,069 | 5 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,060 | 5 | 0.0% | 1 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,852 | 4 | 25.0% | 4 | 0 |
| Cesur Cemal | 9,800 | 4 | 0.0% | 4 | 0 |
| Bitik Bilal | 9,252 | 5 | 20.0% | 5 | 0 |
| Mantıklı Mehmet | 9,935 | 4 | 50.0% | 4 | 0 |
| Değerci Deniz | 11,365 | 5 | 20.0% | 6 | 0 |
| Stratejik Selin | 11,402 | 5 | 20.0% | 6 | 0 |
| Plase Pınar | 10,022 | 2 | 100.0% | 4 | 2 |
| Dengeli Derya | 9,850 | 3 | 0.0% | 6 | 2 |
| İkili İlhan | 10,652 | 3 | 33.3% | 4 | 1 |
| Sıralı Sibel | 9,800 | 4 | 0.0% | 4 | 0 |
| Üçlü Ümit | 9,900 | 2 | 0.0% | 4 | 2 |
| Çifte Çağla | 10,002 | 4 | 25.0% | 4 | 0 |
| Rastgele Remzi | 9,800 | 4 | 0.0% | 4 | 0 |
| Altılı Ayşe | 9,820 | 1 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,820 | 1 | 0.0% | 1 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,900 | 17 | 47.1% | 0 | 0 |
| Cesur Cemal | 9,878 | 16 | 6.2% | 0 | 0 |
| Bitik Bilal | 10,205 | 6 | 66.7% | 0 | 0 |
| Mantıklı Mehmet | 9,970 | 17 | 47.1% | 0 | 0 |
| Değerci Deniz | 9,850 | 3 | 0.0% | 0 | 0 |
| Stratejik Selin | 9,870 | 3 | 0.0% | 0 | 0 |
| Plase Pınar | 9,960 | 11 | 54.5% | 0 | 6 |
| Dengeli Derya | 9,900 | 2 | 0.0% | 0 | 1 |
| İkili İlhan | 9,540 | 16 | 6.2% | 0 | 1 |
| Sıralı Sibel | 9,800 | 17 | 11.8% | 0 | 0 |
| Üçlü Ümit | 9,789 | 11 | 9.1% | 0 | 6 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 9,150 | 17 | 0.0% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 4 | 1 | 3 | 24.40 |
| 3'LÜ GANYAN | Kuponcu Kemal | 4 | 1 | 3 | 24.40 |
| 4'LÜ GANYAN | Altılı Ayşe | 2 | 1 | 2 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 2 | 1 | 2 | 69.12 |
| 5'Lİ GANYAN | Altılı Ayşe | 3 | 1 | 2 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 3 | 1 | 2 | 205.20 |
| 7'Lİ GANYAN | Altılı Ayşe | 1 | 0 | 1 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 1 | 0 | 1 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 2 | 1 | 1 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 2 | 1 | 1 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 6 | 0 | 5 | 0.00 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 3 | 0 | 4 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 2 | 0 | 3 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 2 | 0 | 3 | 0.00 |
