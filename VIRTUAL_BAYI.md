# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,215 (48) | 9,215 (48) | 9,215 (48) | 9,248 (52) | 9,255 (52) | 9,725 (36) | 9,088 (138) |
| Cesur Cemal | 9,942 (48) | 9,942 (48) | 9,942 (48) | 9,742 (52) | 9,715 (51) | 10,110 (36) | 6,472 (135) |
| Bitik Bilal | 13,231 (69) | 13,231 (69) | 13,231 (69) | 13,387 (75) | 0 (10) | 0 (29) | 18,068 (54) |
| Mantıklı Mehmet | 8,952 (48) | 8,952 (48) | 9,038 (48) | 9,185 (56) | 9,072 (56) | 9,548 (36) | 8,085 (138) |
| Değerci Deniz | 9,838 (14) | 10,035 (14) | 9,588 (19) | 10,098 (24) | 9,718 (83) | 11,755 (26) | 10,248 (21) |
| Stratejik Selin | 9,815 (14) | 9,843 (14) | 9,280 (19) | 9,813 (23) | 10,035 (65) | 11,785 (26) | 10,142 (21) |
| Plase Pınar | 9,885 (25) | 9,878 (24) | 9,902 (26) | 9,808 (30) | 9,875 (27) | 10,132 (22) | 9,372 (88) |
| Dengeli Derya | 10,108 (6) | 9,870 (6) | 9,602 (11) | 9,552 (12) | 9,108 (51) | 9,718 (12) | 9,652 (10) |
| İkili İlhan | 9,100 (37) | 9,090 (37) | 9,272 (37) | 9,332 (45) | 9,535 (46) | 10,445 (27) | 8,180 (128) |
| Sıralı Sibel | 9,248 (48) | 9,050 (48) | 9,248 (48) | 9,152 (56) | 11,215 (56) | 9,182 (36) | 7,122 (138) |
| Üçlü Ümit | 10,359 (34) | 10,359 (34) | 9,873 (34) | 10,052 (42) | 9,792 (36) | 9,935 (19) | 8,730 (71) |
| Çifte Çağla | 9,082 (48) | 8,832 (48) | 9,018 (48) | 9,008 (56) | 8,842 (56) | 9,775 (36) | 10,000 (0) |
| Rastgele Remzi | 10,375 (48) | 10,375 (48) | 10,375 (48) | 11,050 (56) | 11,072 (52) | 9,842 (33) | 5,445 (137) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 7,529 (13) | 7,911 (15) | 10,000 (0) |
| Kuponcu Kemal | 9,244 (8) | 9,244 (8) | 9,244 (8) | 9,244 (8) | 8,524 (12) | 7,781 (16) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,215 | 48 | 43.8% | 0 | 0 |
| Cesur Cemal | 9,942 | 48 | 8.3% | 0 | 0 |
| Bitik Bilal | 13,231 | 69 | 42.0% | 0 | 0 |
| Mantıklı Mehmet | 8,952 | 48 | 37.5% | 0 | 0 |
| Değerci Deniz | 9,838 | 14 | 14.3% | 0 | 0 |
| Stratejik Selin | 9,815 | 14 | 14.3% | 0 | 0 |
| Plase Pınar | 9,885 | 25 | 72.0% | 0 | 23 |
| Dengeli Derya | 10,108 | 6 | 33.3% | 0 | 8 |
| İkili İlhan | 9,100 | 37 | 16.2% | 0 | 11 |
| Sıralı Sibel | 9,248 | 48 | 14.6% | 0 | 0 |
| Üçlü Ümit | 10,359 | 34 | 26.5% | 0 | 14 |
| Çifte Çağla | 9,082 | 48 | 12.5% | 0 | 0 |
| Rastgele Remzi | 10,375 | 48 | 18.8% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,244 | 8 | 12.5% | 1 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,215 | 48 | 43.8% | 0 | 0 |
| Cesur Cemal | 9,942 | 48 | 8.3% | 0 | 0 |
| Bitik Bilal | 13,231 | 69 | 42.0% | 0 | 0 |
| Mantıklı Mehmet | 8,952 | 48 | 37.5% | 0 | 0 |
| Değerci Deniz | 10,035 | 14 | 14.3% | 0 | 0 |
| Stratejik Selin | 9,843 | 14 | 14.3% | 0 | 0 |
| Plase Pınar | 9,878 | 24 | 70.8% | 0 | 24 |
| Dengeli Derya | 9,870 | 6 | 16.7% | 0 | 8 |
| İkili İlhan | 9,090 | 37 | 16.2% | 0 | 11 |
| Sıralı Sibel | 9,050 | 48 | 12.5% | 0 | 0 |
| Üçlü Ümit | 10,359 | 34 | 26.5% | 0 | 14 |
| Çifte Çağla | 8,832 | 48 | 10.4% | 0 | 0 |
| Rastgele Remzi | 10,375 | 48 | 18.8% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,244 | 8 | 12.5% | 1 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,215 | 48 | 43.8% | 0 | 0 |
| Cesur Cemal | 9,942 | 48 | 8.3% | 0 | 0 |
| Bitik Bilal | 13,231 | 69 | 42.0% | 0 | 0 |
| Mantıklı Mehmet | 9,038 | 48 | 39.6% | 0 | 0 |
| Değerci Deniz | 9,588 | 19 | 10.5% | 0 | 0 |
| Stratejik Selin | 9,280 | 19 | 10.5% | 0 | 0 |
| Plase Pınar | 9,902 | 26 | 73.1% | 0 | 22 |
| Dengeli Derya | 9,602 | 11 | 9.1% | 0 | 8 |
| İkili İlhan | 9,272 | 37 | 18.9% | 0 | 11 |
| Sıralı Sibel | 9,248 | 48 | 14.6% | 0 | 0 |
| Üçlü Ümit | 9,873 | 34 | 20.6% | 0 | 14 |
| Çifte Çağla | 9,018 | 48 | 12.5% | 0 | 0 |
| Rastgele Remzi | 10,375 | 48 | 18.8% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,244 | 8 | 12.5% | 1 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,248 | 52 | 46.2% | 0 | 0 |
| Cesur Cemal | 9,742 | 52 | 7.7% | 0 | 0 |
| Bitik Bilal | 13,387 | 75 | 42.7% | 0 | 0 |
| Mantıklı Mehmet | 9,185 | 56 | 44.6% | 0 | 0 |
| Değerci Deniz | 10,098 | 24 | 16.7% | 0 | 0 |
| Stratejik Selin | 9,813 | 23 | 17.4% | 0 | 0 |
| Plase Pınar | 9,808 | 30 | 70.0% | 0 | 26 |
| Dengeli Derya | 9,552 | 12 | 8.3% | 0 | 12 |
| İkili İlhan | 9,332 | 45 | 20.0% | 0 | 11 |
| Sıralı Sibel | 9,152 | 56 | 14.3% | 0 | 0 |
| Üçlü Ümit | 10,052 | 42 | 23.8% | 0 | 14 |
| Çifte Çağla | 9,008 | 56 | 14.3% | 0 | 0 |
| Rastgele Remzi | 11,050 | 56 | 19.6% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,244 | 8 | 12.5% | 1 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,255 | 52 | 36.5% | 4 | 0 |
| Cesur Cemal | 9,715 | 51 | 9.8% | 4 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 6 | 64 |
| Mantıklı Mehmet | 9,072 | 56 | 39.3% | 4 | 0 |
| Değerci Deniz | 9,718 | 83 | 15.7% | 6 | 1 |
| Stratejik Selin | 10,035 | 65 | 18.5% | 6 | 13 |
| Plase Pınar | 9,875 | 27 | 70.4% | 4 | 29 |
| Dengeli Derya | 9,108 | 51 | 19.6% | 6 | 33 |
| İkili İlhan | 9,535 | 46 | 17.4% | 4 | 10 |
| Sıralı Sibel | 11,215 | 56 | 19.6% | 4 | 0 |
| Üçlü Ümit | 9,792 | 36 | 19.4% | 4 | 20 |
| Çifte Çağla | 8,842 | 56 | 12.5% | 4 | 0 |
| Rastgele Remzi | 11,072 | 52 | 19.2% | 4 | 4 |
| Altılı Ayşe | 7,529 | 13 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 8,524 | 12 | 8.3% | 2 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,725 | 36 | 44.4% | 4 | 0 |
| Cesur Cemal | 10,110 | 36 | 11.1% | 4 | 0 |
| Bitik Bilal | 0 | 29 | 27.6% | 6 | 21 |
| Mantıklı Mehmet | 9,548 | 36 | 41.7% | 4 | 0 |
| Değerci Deniz | 11,755 | 26 | 26.9% | 3 | 0 |
| Stratejik Selin | 11,785 | 26 | 26.9% | 3 | 0 |
| Plase Pınar | 10,132 | 22 | 77.3% | 4 | 14 |
| Dengeli Derya | 9,718 | 12 | 25.0% | 3 | 14 |
| İkili İlhan | 10,445 | 27 | 22.2% | 4 | 9 |
| Sıralı Sibel | 9,182 | 36 | 11.1% | 4 | 0 |
| Üçlü Ümit | 9,935 | 19 | 21.1% | 4 | 17 |
| Çifte Çağla | 9,775 | 36 | 13.9% | 4 | 0 |
| Rastgele Remzi | 9,842 | 33 | 18.2% | 4 | 3 |
| Altılı Ayşe | 7,911 | 15 | 6.7% | 2 | 0 |
| Kuponcu Kemal | 7,781 | 16 | 6.2% | 1 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,088 | 138 | 34.8% | 0 | 0 |
| Cesur Cemal | 6,472 | 135 | 4.4% | 0 | 0 |
| Bitik Bilal | 18,068 | 54 | 38.9% | 0 | 0 |
| Mantıklı Mehmet | 8,085 | 138 | 31.2% | 0 | 0 |
| Değerci Deniz | 10,248 | 21 | 19.0% | 0 | 0 |
| Stratejik Selin | 10,142 | 21 | 19.0% | 0 | 0 |
| Plase Pınar | 9,372 | 88 | 52.3% | 0 | 50 |
| Dengeli Derya | 9,652 | 10 | 10.0% | 0 | 11 |
| İkili İlhan | 8,180 | 128 | 12.5% | 0 | 10 |
| Sıralı Sibel | 7,122 | 138 | 7.2% | 0 | 0 |
| Üçlü Ümit | 8,730 | 71 | 11.3% | 0 | 67 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 5,445 | 137 | 8.0% | 0 | 1 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 32 | 5 | 2 | 201.40 |
| 3'LÜ GANYAN | Kuponcu Kemal | 32 | 5 | 2 | 201.40 |
| 4'LÜ GANYAN | Altılı Ayşe | 18 | 2 | 1 | 183.83 |
| 4'LÜ GANYAN | Kuponcu Kemal | 18 | 3 | 1 | 907.10 |
| 5'Lİ GANYAN | Altılı Ayşe | 20 | 1 | 2 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 20 | 3 | 2 | 2,102.69 |
| 7'Lİ GANYAN | Altılı Ayşe | 5 | 0 | 1 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 5 | 0 | 1 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 14 | 1 | 1 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 14 | 1 | 1 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 59 | 9 | 10 | 73.90 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 37 | 0 | 8 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 26 | 0 | 3 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 26 | 1 | 3 | 19.12 |
