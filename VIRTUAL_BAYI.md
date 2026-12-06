# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,788 (24) | 9,788 (24) | 9,788 (24) | 9,820 (28) | 9,385 (31) | 9,855 (15) | 10,010 (58) |
| Cesur Cemal | 10,180 (24) | 10,180 (24) | 10,180 (24) | 9,980 (28) | 8,855 (30) | 9,250 (15) | 7,928 (55) |
| Bitik Bilal | 11,472 (34) | 11,472 (34) | 11,472 (34) | 11,545 (40) | 0 (10) | 14,302 (21) | 13,580 (24) |
| Mantıklı Mehmet | 9,628 (24) | 9,628 (24) | 9,712 (24) | 9,860 (32) | 9,620 (35) | 9,732 (16) | 9,698 (58) |
| Değerci Deniz | 9,920 (6) | 10,335 (8) | 9,820 (8) | 9,570 (13) | 8,950 (51) | 11,235 (12) | 9,770 (9) |
| Stratejik Selin | 10,122 (6) | 10,267 (8) | 9,875 (8) | 9,687 (12) | 9,421 (38) | 11,481 (12) | 9,994 (9) |
| Plase Pınar | 9,855 (12) | 9,848 (11) | 9,868 (12) | 9,828 (16) | 9,880 (17) | 9,942 (9) | 9,922 (35) |
| Dengeli Derya | 9,850 (3) | 9,970 (4) | 9,800 (4) | 9,650 (7) | 9,370 (28) | 9,650 (7) | 9,700 (6) |
| İkili İlhan | 9,440 (19) | 9,440 (19) | 9,622 (19) | 9,402 (27) | 9,605 (29) | 10,595 (10) | 9,652 (53) |
| Sıralı Sibel | 10,028 (24) | 9,830 (24) | 10,028 (24) | 9,932 (32) | 11,165 (34) | 9,582 (15) | 9,028 (58) |
| Üçlü Ümit | 10,093 (17) | 10,043 (18) | 9,557 (18) | 9,736 (26) | 10,259 (24) | 9,700 (6) | 9,272 (31) |
| Çifte Çağla | 10,095 (24) | 9,845 (24) | 10,030 (24) | 10,020 (32) | 9,320 (35) | 9,712 (16) | 10,000 (0) |
| Rastgele Remzi | 9,980 (24) | 9,980 (24) | 9,980 (24) | 10,655 (32) | 11,005 (33) | 9,775 (14) | 8,135 (58) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 8,489 (8) | 9,773 (5) | 10,000 (0) |
| Kuponcu Kemal | 10,168 (3) | 10,168 (3) | 10,168 (3) | 10,168 (3) | 9,248 (8) | 9,808 (5) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,788 | 24 | 54.2% | 4 | 0 |
| Cesur Cemal | 10,180 | 24 | 8.3% | 4 | 0 |
| Bitik Bilal | 11,472 | 34 | 52.9% | 6 | 0 |
| Mantıklı Mehmet | 9,628 | 24 | 45.8% | 4 | 0 |
| Değerci Deniz | 9,920 | 6 | 16.7% | 1 | 0 |
| Stratejik Selin | 10,122 | 6 | 16.7% | 1 | 0 |
| Plase Pınar | 9,855 | 12 | 66.7% | 4 | 12 |
| Dengeli Derya | 9,850 | 3 | 0.0% | 1 | 3 |
| İkili İlhan | 9,440 | 19 | 10.5% | 4 | 5 |
| Sıralı Sibel | 10,028 | 24 | 20.8% | 4 | 0 |
| Üçlü Ümit | 10,093 | 17 | 23.5% | 4 | 7 |
| Çifte Çağla | 10,095 | 24 | 20.8% | 4 | 0 |
| Rastgele Remzi | 9,980 | 24 | 12.5% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,168 | 3 | 33.3% | 1 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,788 | 24 | 54.2% | 4 | 0 |
| Cesur Cemal | 10,180 | 24 | 8.3% | 4 | 0 |
| Bitik Bilal | 11,472 | 34 | 52.9% | 6 | 0 |
| Mantıklı Mehmet | 9,628 | 24 | 45.8% | 4 | 0 |
| Değerci Deniz | 10,335 | 8 | 25.0% | 1 | 0 |
| Stratejik Selin | 10,267 | 8 | 25.0% | 1 | 0 |
| Plase Pınar | 9,848 | 11 | 63.6% | 4 | 13 |
| Dengeli Derya | 9,970 | 4 | 25.0% | 1 | 4 |
| İkili İlhan | 9,440 | 19 | 10.5% | 4 | 5 |
| Sıralı Sibel | 9,830 | 24 | 16.7% | 4 | 0 |
| Üçlü Ümit | 10,043 | 18 | 22.2% | 4 | 6 |
| Çifte Çağla | 9,845 | 24 | 16.7% | 4 | 0 |
| Rastgele Remzi | 9,980 | 24 | 12.5% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,168 | 3 | 33.3% | 1 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,788 | 24 | 54.2% | 4 | 0 |
| Cesur Cemal | 10,180 | 24 | 8.3% | 4 | 0 |
| Bitik Bilal | 11,472 | 34 | 52.9% | 6 | 0 |
| Mantıklı Mehmet | 9,712 | 24 | 50.0% | 4 | 0 |
| Değerci Deniz | 9,820 | 8 | 12.5% | 1 | 0 |
| Stratejik Selin | 9,875 | 8 | 12.5% | 1 | 0 |
| Plase Pınar | 9,868 | 12 | 66.7% | 4 | 12 |
| Dengeli Derya | 9,800 | 4 | 0.0% | 1 | 4 |
| İkili İlhan | 9,622 | 19 | 15.8% | 4 | 5 |
| Sıralı Sibel | 10,028 | 24 | 20.8% | 4 | 0 |
| Üçlü Ümit | 9,557 | 18 | 11.1% | 4 | 6 |
| Çifte Çağla | 10,030 | 24 | 20.8% | 4 | 0 |
| Rastgele Remzi | 9,980 | 24 | 12.5% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,168 | 3 | 33.3% | 1 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,820 | 28 | 57.1% | 4 | 0 |
| Cesur Cemal | 9,980 | 28 | 7.1% | 4 | 0 |
| Bitik Bilal | 11,545 | 40 | 52.5% | 6 | 0 |
| Mantıklı Mehmet | 9,860 | 32 | 56.2% | 4 | 0 |
| Değerci Deniz | 9,570 | 13 | 7.7% | 1 | 0 |
| Stratejik Selin | 9,687 | 12 | 8.3% | 1 | 0 |
| Plase Pınar | 9,828 | 16 | 68.8% | 4 | 16 |
| Dengeli Derya | 9,650 | 7 | 0.0% | 1 | 6 |
| İkili İlhan | 9,402 | 27 | 14.8% | 4 | 5 |
| Sıralı Sibel | 9,932 | 32 | 18.8% | 4 | 0 |
| Üçlü Ümit | 9,736 | 26 | 19.2% | 4 | 6 |
| Çifte Çağla | 10,020 | 32 | 21.9% | 4 | 0 |
| Rastgele Remzi | 10,655 | 32 | 15.6% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,168 | 3 | 33.3% | 1 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,385 | 31 | 32.3% | 1 | 0 |
| Cesur Cemal | 8,855 | 30 | 3.3% | 1 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 0 | 35 |
| Mantıklı Mehmet | 9,620 | 35 | 45.7% | 1 | 0 |
| Değerci Deniz | 8,950 | 51 | 15.7% | 3 | 0 |
| Stratejik Selin | 9,421 | 38 | 21.1% | 2 | 8 |
| Plase Pınar | 9,880 | 17 | 64.7% | 1 | 18 |
| Dengeli Derya | 9,370 | 28 | 21.4% | 3 | 23 |
| İkili İlhan | 9,605 | 29 | 13.8% | 2 | 5 |
| Sıralı Sibel | 11,165 | 34 | 23.5% | 2 | 0 |
| Üçlü Ümit | 10,259 | 24 | 25.0% | 2 | 10 |
| Çifte Çağla | 9,320 | 35 | 14.3% | 1 | 0 |
| Rastgele Remzi | 11,005 | 33 | 21.2% | 0 | 3 |
| Altılı Ayşe | 8,489 | 8 | 0.0% | 0 | 0 |
| Kuponcu Kemal | 9,248 | 8 | 12.5% | 0 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,855 | 15 | 46.7% | 1 | 0 |
| Cesur Cemal | 9,250 | 15 | 0.0% | 1 | 0 |
| Bitik Bilal | 14,302 | 21 | 38.1% | 0 | 0 |
| Mantıklı Mehmet | 9,732 | 16 | 43.8% | 0 | 0 |
| Değerci Deniz | 11,235 | 12 | 16.7% | 0 | 0 |
| Stratejik Selin | 11,481 | 12 | 16.7% | 0 | 0 |
| Plase Pınar | 9,942 | 9 | 77.8% | 1 | 6 |
| Dengeli Derya | 9,650 | 7 | 0.0% | 0 | 5 |
| İkili İlhan | 10,595 | 10 | 20.0% | 1 | 5 |
| Sıralı Sibel | 9,582 | 15 | 13.3% | 1 | 0 |
| Üçlü Ümit | 9,700 | 6 | 0.0% | 2 | 8 |
| Çifte Çağla | 9,712 | 16 | 18.8% | 0 | 0 |
| Rastgele Remzi | 9,775 | 14 | 21.4% | 0 | 2 |
| Altılı Ayşe | 9,773 | 5 | 20.0% | 1 | 0 |
| Kuponcu Kemal | 9,808 | 5 | 20.0% | 1 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 10,010 | 58 | 44.8% | 3 | 0 |
| Cesur Cemal | 7,928 | 55 | 1.8% | 3 | 0 |
| Bitik Bilal | 13,580 | 24 | 50.0% | 0 | 0 |
| Mantıklı Mehmet | 9,698 | 58 | 41.4% | 3 | 0 |
| Değerci Deniz | 9,770 | 9 | 11.1% | 0 | 0 |
| Stratejik Selin | 9,994 | 9 | 11.1% | 0 | 0 |
| Plase Pınar | 9,922 | 35 | 57.1% | 3 | 23 |
| Dengeli Derya | 9,700 | 6 | 0.0% | 0 | 3 |
| İkili İlhan | 9,652 | 53 | 13.2% | 3 | 5 |
| Sıralı Sibel | 9,028 | 58 | 8.6% | 3 | 0 |
| Üçlü Ümit | 9,272 | 31 | 6.5% | 3 | 27 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 8,135 | 58 | 6.9% | 3 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 13 | 3 | 1 | 124.60 |
| 3'LÜ GANYAN | Kuponcu Kemal | 13 | 3 | 1 | 124.60 |
| 4'LÜ GANYAN | Altılı Ayşe | 7 | 1 | 1 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 7 | 1 | 1 | 69.12 |
| 5'Lİ GANYAN | Altılı Ayşe | 8 | 1 | 1 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 8 | 2 | 1 | 339.97 |
| 7'Lİ GANYAN | Altılı Ayşe | 3 | 0 | 1 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 3 | 0 | 1 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 5 | 1 | 1 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 5 | 1 | 1 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 21 | 1 | 1 | 11.30 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 12 | 0 | 1 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 9 | 0 | 1 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 9 | 0 | 1 | 0.00 |
