# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,458 (40) | 9,458 (40) | 9,458 (40) | 9,490 (44) | 9,252 (44) | 9,722 (28) | 9,162 (110) |
| Cesur Cemal | 9,740 (40) | 9,740 (40) | 9,740 (40) | 9,540 (44) | 9,512 (43) | 9,908 (28) | 7,498 (107) |
| Bitik Bilal | 12,396 (58) | 12,396 (58) | 12,396 (58) | 12,552 (64) | 0 (10) | 0 (29) | 16,442 (42) |
| Mantıklı Mehmet | 9,290 (40) | 9,290 (40) | 9,375 (40) | 9,522 (48) | 9,410 (48) | 9,650 (28) | 8,415 (110) |
| Değerci Deniz | 9,670 (11) | 10,185 (11) | 9,420 (16) | 9,980 (20) | 9,080 (72) | 11,320 (20) | 10,180 (16) |
| Stratejik Selin | 9,724 (11) | 9,951 (11) | 9,229 (16) | 9,770 (19) | 9,015 (55) | 11,427 (20) | 10,123 (16) |
| Plase Pınar | 9,822 (20) | 9,815 (19) | 9,840 (21) | 9,745 (25) | 9,835 (23) | 10,098 (17) | 9,410 (70) |
| Dengeli Derya | 10,005 (5) | 9,920 (5) | 9,550 (9) | 9,500 (10) | 9,405 (44) | 9,665 (10) | 9,600 (8) |
| İkili İlhan | 9,142 (31) | 8,938 (31) | 9,120 (31) | 9,180 (39) | 9,705 (40) | 10,488 (21) | 8,758 (102) |
| Sıralı Sibel | 9,648 (40) | 9,450 (40) | 9,648 (40) | 9,552 (48) | 11,615 (48) | 9,582 (28) | 8,112 (110) |
| Üçlü Ümit | 10,040 (29) | 10,040 (29) | 9,554 (29) | 9,733 (37) | 9,909 (31) | 9,617 (14) | 8,619 (55) |
| Çifte Çağla | 9,295 (40) | 9,045 (40) | 9,230 (40) | 9,220 (48) | 8,670 (48) | 9,988 (28) | 10,000 (0) |
| Rastgele Remzi | 10,775 (40) | 10,775 (40) | 10,775 (40) | 11,450 (48) | 11,260 (44) | 10,030 (25) | 6,392 (110) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 7,909 (11) | 8,651 (11) | 10,000 (0) |
| Kuponcu Kemal | 9,593 (6) | 9,593 (6) | 9,593 (6) | 9,593 (6) | 8,873 (10) | 8,521 (12) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,458 | 40 | 47.5% | 0 | 0 |
| Cesur Cemal | 9,740 | 40 | 7.5% | 0 | 0 |
| Bitik Bilal | 12,396 | 58 | 43.1% | 0 | 0 |
| Mantıklı Mehmet | 9,290 | 40 | 42.5% | 0 | 0 |
| Değerci Deniz | 9,670 | 11 | 9.1% | 0 | 0 |
| Stratejik Selin | 9,724 | 11 | 9.1% | 0 | 0 |
| Plase Pınar | 9,822 | 20 | 65.0% | 0 | 20 |
| Dengeli Derya | 10,005 | 5 | 20.0% | 0 | 6 |
| İkili İlhan | 9,142 | 31 | 12.9% | 0 | 9 |
| Sıralı Sibel | 9,648 | 40 | 17.5% | 0 | 0 |
| Üçlü Ümit | 10,040 | 29 | 20.7% | 0 | 11 |
| Çifte Çağla | 9,295 | 40 | 12.5% | 0 | 0 |
| Rastgele Remzi | 10,775 | 40 | 22.5% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,593 | 6 | 16.7% | 1 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,458 | 40 | 47.5% | 0 | 0 |
| Cesur Cemal | 9,740 | 40 | 7.5% | 0 | 0 |
| Bitik Bilal | 12,396 | 58 | 43.1% | 0 | 0 |
| Mantıklı Mehmet | 9,290 | 40 | 42.5% | 0 | 0 |
| Değerci Deniz | 10,185 | 11 | 18.2% | 0 | 0 |
| Stratejik Selin | 9,951 | 11 | 18.2% | 0 | 0 |
| Plase Pınar | 9,815 | 19 | 63.2% | 0 | 21 |
| Dengeli Derya | 9,920 | 5 | 20.0% | 0 | 6 |
| İkili İlhan | 8,938 | 31 | 9.7% | 0 | 9 |
| Sıralı Sibel | 9,450 | 40 | 15.0% | 0 | 0 |
| Üçlü Ümit | 10,040 | 29 | 20.7% | 0 | 11 |
| Çifte Çağla | 9,045 | 40 | 10.0% | 0 | 0 |
| Rastgele Remzi | 10,775 | 40 | 22.5% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,593 | 6 | 16.7% | 1 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,458 | 40 | 47.5% | 0 | 0 |
| Cesur Cemal | 9,740 | 40 | 7.5% | 0 | 0 |
| Bitik Bilal | 12,396 | 58 | 43.1% | 0 | 0 |
| Mantıklı Mehmet | 9,375 | 40 | 45.0% | 0 | 0 |
| Değerci Deniz | 9,420 | 16 | 6.2% | 0 | 0 |
| Stratejik Selin | 9,229 | 16 | 6.2% | 0 | 0 |
| Plase Pınar | 9,840 | 21 | 66.7% | 0 | 19 |
| Dengeli Derya | 9,550 | 9 | 0.0% | 0 | 7 |
| İkili İlhan | 9,120 | 31 | 12.9% | 0 | 9 |
| Sıralı Sibel | 9,648 | 40 | 17.5% | 0 | 0 |
| Üçlü Ümit | 9,554 | 29 | 13.8% | 0 | 11 |
| Çifte Çağla | 9,230 | 40 | 12.5% | 0 | 0 |
| Rastgele Remzi | 10,775 | 40 | 22.5% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,593 | 6 | 16.7% | 1 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,490 | 44 | 50.0% | 0 | 0 |
| Cesur Cemal | 9,540 | 44 | 6.8% | 0 | 0 |
| Bitik Bilal | 12,552 | 64 | 43.8% | 0 | 0 |
| Mantıklı Mehmet | 9,522 | 48 | 50.0% | 0 | 0 |
| Değerci Deniz | 9,980 | 20 | 15.0% | 0 | 0 |
| Stratejik Selin | 9,770 | 19 | 15.8% | 0 | 0 |
| Plase Pınar | 9,745 | 25 | 64.0% | 0 | 23 |
| Dengeli Derya | 9,500 | 10 | 0.0% | 0 | 10 |
| İkili İlhan | 9,180 | 39 | 15.4% | 0 | 9 |
| Sıralı Sibel | 9,552 | 48 | 16.7% | 0 | 0 |
| Üçlü Ümit | 9,733 | 37 | 18.9% | 0 | 11 |
| Çifte Çağla | 9,220 | 48 | 14.6% | 0 | 0 |
| Rastgele Remzi | 11,450 | 48 | 22.9% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,593 | 6 | 16.7% | 1 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,252 | 44 | 34.1% | 4 | 0 |
| Cesur Cemal | 9,512 | 43 | 9.3% | 4 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 6 | 53 |
| Mantıklı Mehmet | 9,410 | 48 | 43.8% | 4 | 0 |
| Değerci Deniz | 9,080 | 72 | 15.3% | 6 | 0 |
| Stratejik Selin | 9,015 | 55 | 18.2% | 6 | 11 |
| Plase Pınar | 9,835 | 23 | 65.2% | 4 | 25 |
| Dengeli Derya | 9,405 | 44 | 20.5% | 6 | 28 |
| İkili İlhan | 9,705 | 40 | 17.5% | 4 | 8 |
| Sıralı Sibel | 11,615 | 48 | 22.9% | 4 | 0 |
| Üçlü Ümit | 9,909 | 31 | 19.4% | 4 | 17 |
| Çifte Çağla | 8,670 | 48 | 10.4% | 4 | 0 |
| Rastgele Remzi | 11,260 | 44 | 20.5% | 4 | 4 |
| Altılı Ayşe | 7,909 | 11 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 8,873 | 10 | 10.0% | 2 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,722 | 28 | 42.9% | 4 | 0 |
| Cesur Cemal | 9,908 | 28 | 10.7% | 4 | 0 |
| Bitik Bilal | 0 | 29 | 27.6% | 6 | 10 |
| Mantıklı Mehmet | 9,650 | 28 | 42.9% | 4 | 0 |
| Değerci Deniz | 11,320 | 20 | 20.0% | 5 | 0 |
| Stratejik Selin | 11,427 | 20 | 20.0% | 5 | 0 |
| Plase Pınar | 10,098 | 17 | 76.5% | 4 | 11 |
| Dengeli Derya | 9,665 | 10 | 20.0% | 5 | 10 |
| İkili İlhan | 10,488 | 21 | 19.0% | 4 | 7 |
| Sıralı Sibel | 9,582 | 28 | 14.3% | 4 | 0 |
| Üçlü Ümit | 9,617 | 14 | 7.1% | 4 | 14 |
| Çifte Çağla | 9,988 | 28 | 14.3% | 4 | 0 |
| Rastgele Remzi | 10,030 | 25 | 20.0% | 4 | 3 |
| Altılı Ayşe | 8,651 | 11 | 9.1% | 2 | 0 |
| Kuponcu Kemal | 8,521 | 12 | 8.3% | 1 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,162 | 110 | 34.5% | 0 | 0 |
| Cesur Cemal | 7,498 | 107 | 4.7% | 0 | 0 |
| Bitik Bilal | 16,442 | 42 | 40.5% | 0 | 0 |
| Mantıklı Mehmet | 8,415 | 110 | 31.8% | 0 | 0 |
| Değerci Deniz | 10,180 | 16 | 18.8% | 0 | 0 |
| Stratejik Selin | 10,123 | 16 | 18.8% | 0 | 0 |
| Plase Pınar | 9,410 | 70 | 50.0% | 0 | 40 |
| Dengeli Derya | 9,600 | 8 | 0.0% | 0 | 8 |
| İkili İlhan | 8,758 | 102 | 11.8% | 0 | 8 |
| Sıralı Sibel | 8,112 | 110 | 8.2% | 0 | 0 |
| Üçlü Ümit | 8,619 | 55 | 7.3% | 0 | 55 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 6,392 | 110 | 7.3% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 26 | 4 | 2 | 160.90 |
| 3'LÜ GANYAN | Kuponcu Kemal | 26 | 4 | 2 | 160.90 |
| 4'LÜ GANYAN | Altılı Ayşe | 14 | 1 | 1 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 14 | 2 | 1 | 792.39 |
| 5'Lİ GANYAN | Altılı Ayşe | 16 | 1 | 1 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 16 | 3 | 1 | 2,102.69 |
| 7'Lİ GANYAN | Altılı Ayşe | 4 | 0 | 1 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 4 | 0 | 1 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 12 | 1 | 1 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 12 | 1 | 1 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 48 | 7 | 8 | 64.00 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 31 | 0 | 5 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 22 | 0 | 3 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 22 | 0 | 3 | 0.00 |
