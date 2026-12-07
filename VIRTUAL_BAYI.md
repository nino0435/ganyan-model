# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,825 (28) | 9,825 (28) | 9,825 (28) | 9,858 (32) | 9,305 (35) | 9,775 (19) | 9,785 (74) |
| Cesur Cemal | 9,980 (28) | 9,980 (28) | 9,980 (28) | 9,780 (32) | 9,635 (34) | 10,030 (19) | 7,560 (71) |
| Bitik Bilal | 11,895 (40) | 11,895 (40) | 11,895 (40) | 11,968 (46) | 0 (10) | 8,002 (27) | 15,020 (30) |
| Mantıklı Mehmet | 9,555 (28) | 9,555 (28) | 9,640 (28) | 9,788 (36) | 9,665 (38) | 9,702 (19) | 9,092 (74) |
| Değerci Deniz | 9,870 (7) | 10,285 (9) | 9,770 (9) | 9,520 (14) | 8,600 (58) | 11,185 (13) | 10,238 (10) |
| Stratejik Selin | 9,984 (7) | 10,137 (9) | 9,769 (9) | 9,588 (13) | 8,777 (43) | 11,397 (13) | 10,454 (10) |
| Plase Pınar | 9,808 (14) | 9,800 (13) | 9,820 (14) | 9,780 (18) | 9,885 (18) | 10,018 (12) | 9,612 (46) |
| Dengeli Derya | 9,800 (4) | 9,920 (5) | 9,750 (5) | 9,600 (8) | 9,120 (33) | 9,650 (7) | 9,700 (6) |
| İkili İlhan | 9,340 (21) | 9,340 (21) | 9,522 (21) | 9,302 (29) | 9,405 (33) | 10,395 (14) | 9,412 (68) |
| Sıralı Sibel | 10,018 (28) | 9,820 (28) | 10,018 (28) | 9,922 (36) | 10,915 (39) | 9,382 (19) | 8,418 (74) |
| Üçlü Ümit | 9,993 (19) | 9,943 (20) | 9,457 (20) | 9,636 (28) | 10,159 (26) | 9,867 (9) | 9,188 (39) |
| Çifte Çağla | 9,895 (28) | 9,645 (28) | 9,830 (28) | 9,820 (36) | 9,170 (38) | 9,612 (18) | 10,000 (0) |
| Rastgele Remzi | 10,270 (28) | 10,270 (28) | 10,270 (28) | 10,945 (36) | 11,338 (37) | 10,108 (18) | 7,852 (74) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 8,489 (8) | 9,398 (7) | 10,000 (0) |
| Kuponcu Kemal | 9,968 (4) | 9,968 (4) | 9,968 (4) | 9,968 (4) | 9,248 (8) | 9,448 (7) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,825 | 28 | 57.1% | 4 | 0 |
| Cesur Cemal | 9,980 | 28 | 7.1% | 4 | 0 |
| Bitik Bilal | 11,895 | 40 | 50.0% | 6 | 0 |
| Mantıklı Mehmet | 9,555 | 28 | 46.4% | 4 | 0 |
| Değerci Deniz | 9,870 | 7 | 14.3% | 3 | 0 |
| Stratejik Selin | 9,984 | 7 | 14.3% | 3 | 0 |
| Plase Pınar | 9,808 | 14 | 64.3% | 4 | 14 |
| Dengeli Derya | 9,800 | 4 | 0.0% | 3 | 3 |
| İkili İlhan | 9,340 | 21 | 9.5% | 4 | 7 |
| Sıralı Sibel | 10,018 | 28 | 21.4% | 4 | 0 |
| Üçlü Ümit | 9,993 | 19 | 21.1% | 4 | 9 |
| Çifte Çağla | 9,895 | 28 | 17.9% | 4 | 0 |
| Rastgele Remzi | 10,270 | 28 | 21.4% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,968 | 4 | 25.0% | 1 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,825 | 28 | 57.1% | 4 | 0 |
| Cesur Cemal | 9,980 | 28 | 7.1% | 4 | 0 |
| Bitik Bilal | 11,895 | 40 | 50.0% | 6 | 0 |
| Mantıklı Mehmet | 9,555 | 28 | 46.4% | 4 | 0 |
| Değerci Deniz | 10,285 | 9 | 22.2% | 1 | 0 |
| Stratejik Selin | 10,137 | 9 | 22.2% | 1 | 0 |
| Plase Pınar | 9,800 | 13 | 61.5% | 4 | 15 |
| Dengeli Derya | 9,920 | 5 | 20.0% | 1 | 4 |
| İkili İlhan | 9,340 | 21 | 9.5% | 4 | 7 |
| Sıralı Sibel | 9,820 | 28 | 17.9% | 4 | 0 |
| Üçlü Ümit | 9,943 | 20 | 20.0% | 4 | 8 |
| Çifte Çağla | 9,645 | 28 | 14.3% | 4 | 0 |
| Rastgele Remzi | 10,270 | 28 | 21.4% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,968 | 4 | 25.0% | 1 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,825 | 28 | 57.1% | 4 | 0 |
| Cesur Cemal | 9,980 | 28 | 7.1% | 4 | 0 |
| Bitik Bilal | 11,895 | 40 | 50.0% | 6 | 0 |
| Mantıklı Mehmet | 9,640 | 28 | 50.0% | 4 | 0 |
| Değerci Deniz | 9,770 | 9 | 11.1% | 3 | 0 |
| Stratejik Selin | 9,769 | 9 | 11.1% | 3 | 0 |
| Plase Pınar | 9,820 | 14 | 64.3% | 4 | 14 |
| Dengeli Derya | 9,750 | 5 | 0.0% | 3 | 4 |
| İkili İlhan | 9,522 | 21 | 14.3% | 4 | 7 |
| Sıralı Sibel | 10,018 | 28 | 21.4% | 4 | 0 |
| Üçlü Ümit | 9,457 | 20 | 10.0% | 4 | 8 |
| Çifte Çağla | 9,830 | 28 | 17.9% | 4 | 0 |
| Rastgele Remzi | 10,270 | 28 | 21.4% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,968 | 4 | 25.0% | 1 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,858 | 32 | 59.4% | 4 | 0 |
| Cesur Cemal | 9,780 | 32 | 6.2% | 4 | 0 |
| Bitik Bilal | 11,968 | 46 | 50.0% | 6 | 0 |
| Mantıklı Mehmet | 9,788 | 36 | 55.6% | 4 | 0 |
| Değerci Deniz | 9,520 | 14 | 7.1% | 2 | 0 |
| Stratejik Selin | 9,588 | 13 | 7.7% | 2 | 0 |
| Plase Pınar | 9,780 | 18 | 66.7% | 4 | 18 |
| Dengeli Derya | 9,600 | 8 | 0.0% | 2 | 6 |
| İkili İlhan | 9,302 | 29 | 13.8% | 4 | 7 |
| Sıralı Sibel | 9,922 | 36 | 19.4% | 4 | 0 |
| Üçlü Ümit | 9,636 | 28 | 17.9% | 4 | 8 |
| Çifte Çağla | 9,820 | 36 | 19.4% | 4 | 0 |
| Rastgele Remzi | 10,945 | 36 | 22.2% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,968 | 4 | 25.0% | 1 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,305 | 35 | 31.4% | 1 | 0 |
| Cesur Cemal | 9,635 | 34 | 8.8% | 1 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 0 | 41 |
| Mantıklı Mehmet | 9,665 | 38 | 47.4% | 2 | 0 |
| Değerci Deniz | 8,600 | 58 | 13.8% | 2 | 0 |
| Stratejik Selin | 8,777 | 43 | 18.6% | 2 | 9 |
| Plase Pınar | 9,885 | 18 | 66.7% | 2 | 20 |
| Dengeli Derya | 9,120 | 33 | 18.2% | 2 | 25 |
| İkili İlhan | 9,405 | 33 | 12.1% | 1 | 6 |
| Sıralı Sibel | 10,915 | 39 | 20.5% | 1 | 0 |
| Üçlü Ümit | 10,159 | 26 | 23.1% | 1 | 13 |
| Çifte Çağla | 9,170 | 38 | 13.2% | 2 | 0 |
| Rastgele Remzi | 11,338 | 37 | 21.6% | 0 | 3 |
| Altılı Ayşe | 8,489 | 8 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,248 | 8 | 12.5% | 1 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,775 | 19 | 42.1% | 1 | 0 |
| Cesur Cemal | 10,030 | 19 | 10.5% | 1 | 0 |
| Bitik Bilal | 8,002 | 27 | 29.6% | 0 | 0 |
| Mantıklı Mehmet | 9,702 | 19 | 42.1% | 1 | 0 |
| Değerci Deniz | 11,185 | 13 | 15.4% | 1 | 0 |
| Stratejik Selin | 11,397 | 13 | 15.4% | 1 | 0 |
| Plase Pınar | 10,018 | 12 | 75.0% | 1 | 7 |
| Dengeli Derya | 9,650 | 7 | 0.0% | 1 | 6 |
| İkili İlhan | 10,395 | 14 | 14.3% | 1 | 5 |
| Sıralı Sibel | 9,382 | 19 | 10.5% | 1 | 0 |
| Üçlü Ümit | 9,867 | 9 | 11.1% | 1 | 10 |
| Çifte Çağla | 9,612 | 18 | 16.7% | 2 | 0 |
| Rastgele Remzi | 10,108 | 18 | 22.2% | 0 | 2 |
| Altılı Ayşe | 9,398 | 7 | 14.3% | 1 | 0 |
| Kuponcu Kemal | 9,448 | 7 | 14.3% | 1 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,785 | 74 | 39.2% | 3 | 0 |
| Cesur Cemal | 7,560 | 71 | 2.8% | 3 | 0 |
| Bitik Bilal | 15,020 | 30 | 46.7% | 0 | 0 |
| Mantıklı Mehmet | 9,092 | 74 | 35.1% | 3 | 0 |
| Değerci Deniz | 10,238 | 10 | 20.0% | 1 | 0 |
| Stratejik Selin | 10,454 | 10 | 20.0% | 1 | 0 |
| Plase Pınar | 9,612 | 46 | 50.0% | 3 | 28 |
| Dengeli Derya | 9,700 | 6 | 0.0% | 1 | 4 |
| İkili İlhan | 9,412 | 68 | 11.8% | 3 | 6 |
| Sıralı Sibel | 8,418 | 74 | 8.1% | 3 | 0 |
| Üçlü Ümit | 9,188 | 39 | 7.7% | 3 | 35 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 7,852 | 74 | 6.8% | 3 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 17 | 3 | 1 | 124.60 |
| 3'LÜ GANYAN | Kuponcu Kemal | 17 | 3 | 1 | 124.60 |
| 4'LÜ GANYAN | Altılı Ayşe | 9 | 1 | 1 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 9 | 1 | 1 | 69.12 |
| 5'Lİ GANYAN | Altılı Ayşe | 10 | 1 | 1 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 10 | 2 | 1 | 339.97 |
| 7'Lİ GANYAN | Altılı Ayşe | 3 | 0 | 1 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 3 | 0 | 1 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 7 | 1 | 1 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 7 | 1 | 1 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 30 | 2 | 2 | 16.70 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 17 | 0 | 1 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 12 | 0 | 1 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 12 | 0 | 1 | 0.00 |
