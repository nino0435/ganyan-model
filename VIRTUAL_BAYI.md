# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,352 (44) | 9,352 (44) | 9,352 (44) | 9,385 (48) | 9,288 (48) | 9,758 (32) | 9,060 (126) |
| Cesur Cemal | 9,540 (44) | 9,540 (44) | 9,540 (44) | 9,340 (48) | 9,312 (47) | 9,708 (32) | 7,072 (123) |
| Bitik Bilal | 13,056 (64) | 13,056 (64) | 13,056 (64) | 13,212 (70) | 0 (10) | 0 (29) | 16,372 (48) |
| Mantıklı Mehmet | 9,090 (44) | 9,090 (44) | 9,175 (44) | 9,322 (52) | 9,210 (52) | 9,685 (32) | 8,162 (126) |
| Değerci Deniz | 9,888 (13) | 10,085 (13) | 9,638 (18) | 10,148 (23) | 9,485 (77) | 11,805 (25) | 10,348 (19) |
| Stratejik Selin | 9,868 (13) | 9,907 (13) | 9,351 (18) | 9,880 (22) | 10,571 (59) | 11,870 (25) | 10,238 (19) |
| Plase Pınar | 9,848 (22) | 9,840 (21) | 9,865 (23) | 9,770 (27) | 9,838 (24) | 10,095 (19) | 9,295 (80) |
| Dengeli Derya | 10,108 (6) | 9,870 (6) | 9,602 (11) | 9,552 (12) | 9,258 (48) | 9,718 (12) | 9,652 (10) |
| İkili İlhan | 9,122 (34) | 9,112 (34) | 9,295 (34) | 9,355 (42) | 9,685 (43) | 10,468 (24) | 8,602 (117) |
| Sıralı Sibel | 9,448 (44) | 9,250 (44) | 9,448 (44) | 9,352 (52) | 11,415 (52) | 9,382 (32) | 7,722 (126) |
| Üçlü Ümit | 9,940 (31) | 9,940 (31) | 9,454 (31) | 9,633 (39) | 9,809 (33) | 9,517 (16) | 8,561 (63) |
| Çifte Çağla | 9,095 (44) | 8,845 (44) | 9,030 (44) | 9,020 (52) | 8,470 (52) | 9,788 (32) | 10,000 (0) |
| Rastgele Remzi | 10,575 (44) | 10,575 (44) | 10,575 (44) | 11,250 (52) | 11,272 (48) | 10,042 (29) | 6,045 (125) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 7,709 (12) | 8,271 (13) | 10,000 (0) |
| Kuponcu Kemal | 9,424 (7) | 9,424 (7) | 9,424 (7) | 9,424 (7) | 8,704 (11) | 8,141 (14) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,352 | 44 | 45.5% | 0 | 0 |
| Cesur Cemal | 9,540 | 44 | 6.8% | 0 | 0 |
| Bitik Bilal | 13,056 | 64 | 42.2% | 0 | 0 |
| Mantıklı Mehmet | 9,090 | 44 | 38.6% | 0 | 0 |
| Değerci Deniz | 9,888 | 13 | 15.4% | 0 | 0 |
| Stratejik Selin | 9,868 | 13 | 15.4% | 0 | 0 |
| Plase Pınar | 9,848 | 22 | 68.2% | 0 | 22 |
| Dengeli Derya | 10,108 | 6 | 33.3% | 0 | 7 |
| İkili İlhan | 9,122 | 34 | 14.7% | 0 | 10 |
| Sıralı Sibel | 9,448 | 44 | 15.9% | 0 | 0 |
| Üçlü Ümit | 9,940 | 31 | 19.4% | 0 | 13 |
| Çifte Çağla | 9,095 | 44 | 11.4% | 0 | 0 |
| Rastgele Remzi | 10,575 | 44 | 20.5% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,424 | 7 | 14.3% | 1 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,352 | 44 | 45.5% | 0 | 0 |
| Cesur Cemal | 9,540 | 44 | 6.8% | 0 | 0 |
| Bitik Bilal | 13,056 | 64 | 42.2% | 0 | 0 |
| Mantıklı Mehmet | 9,090 | 44 | 38.6% | 0 | 0 |
| Değerci Deniz | 10,085 | 13 | 15.4% | 0 | 0 |
| Stratejik Selin | 9,907 | 13 | 15.4% | 0 | 0 |
| Plase Pınar | 9,840 | 21 | 66.7% | 0 | 23 |
| Dengeli Derya | 9,870 | 6 | 16.7% | 0 | 7 |
| İkili İlhan | 9,112 | 34 | 14.7% | 0 | 10 |
| Sıralı Sibel | 9,250 | 44 | 13.6% | 0 | 0 |
| Üçlü Ümit | 9,940 | 31 | 19.4% | 0 | 13 |
| Çifte Çağla | 8,845 | 44 | 9.1% | 0 | 0 |
| Rastgele Remzi | 10,575 | 44 | 20.5% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,424 | 7 | 14.3% | 1 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,352 | 44 | 45.5% | 0 | 0 |
| Cesur Cemal | 9,540 | 44 | 6.8% | 0 | 0 |
| Bitik Bilal | 13,056 | 64 | 42.2% | 0 | 0 |
| Mantıklı Mehmet | 9,175 | 44 | 40.9% | 0 | 0 |
| Değerci Deniz | 9,638 | 18 | 11.1% | 0 | 0 |
| Stratejik Selin | 9,351 | 18 | 11.1% | 0 | 0 |
| Plase Pınar | 9,865 | 23 | 69.6% | 0 | 21 |
| Dengeli Derya | 9,602 | 11 | 9.1% | 0 | 7 |
| İkili İlhan | 9,295 | 34 | 17.6% | 0 | 10 |
| Sıralı Sibel | 9,448 | 44 | 15.9% | 0 | 0 |
| Üçlü Ümit | 9,454 | 31 | 12.9% | 0 | 13 |
| Çifte Çağla | 9,030 | 44 | 11.4% | 0 | 0 |
| Rastgele Remzi | 10,575 | 44 | 20.5% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,424 | 7 | 14.3% | 1 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,385 | 48 | 47.9% | 0 | 0 |
| Cesur Cemal | 9,340 | 48 | 6.2% | 0 | 0 |
| Bitik Bilal | 13,212 | 70 | 42.9% | 0 | 0 |
| Mantıklı Mehmet | 9,322 | 52 | 46.2% | 0 | 0 |
| Değerci Deniz | 10,148 | 23 | 17.4% | 0 | 0 |
| Stratejik Selin | 9,880 | 22 | 18.2% | 0 | 0 |
| Plase Pınar | 9,770 | 27 | 66.7% | 0 | 25 |
| Dengeli Derya | 9,552 | 12 | 8.3% | 0 | 11 |
| İkili İlhan | 9,355 | 42 | 19.0% | 0 | 10 |
| Sıralı Sibel | 9,352 | 52 | 15.4% | 0 | 0 |
| Üçlü Ümit | 9,633 | 39 | 17.9% | 0 | 13 |
| Çifte Çağla | 9,020 | 52 | 13.5% | 0 | 0 |
| Rastgele Remzi | 11,250 | 52 | 21.2% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,424 | 7 | 14.3% | 1 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,288 | 48 | 35.4% | 0 | 0 |
| Cesur Cemal | 9,312 | 47 | 8.5% | 0 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 0 | 59 |
| Mantıklı Mehmet | 9,210 | 52 | 40.4% | 0 | 0 |
| Değerci Deniz | 9,485 | 77 | 15.6% | 0 | 1 |
| Stratejik Selin | 10,571 | 59 | 18.6% | 0 | 13 |
| Plase Pınar | 9,838 | 24 | 66.7% | 0 | 28 |
| Dengeli Derya | 9,258 | 48 | 20.8% | 0 | 30 |
| İkili İlhan | 9,685 | 43 | 18.6% | 0 | 9 |
| Sıralı Sibel | 11,415 | 52 | 21.2% | 0 | 0 |
| Üçlü Ümit | 9,809 | 33 | 18.2% | 0 | 19 |
| Çifte Çağla | 8,470 | 52 | 9.6% | 0 | 0 |
| Rastgele Remzi | 11,272 | 48 | 20.8% | 0 | 4 |
| Altılı Ayşe | 7,709 | 12 | 0.0% | 0 | 0 |
| Kuponcu Kemal | 8,704 | 11 | 9.1% | 1 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,758 | 32 | 43.8% | 0 | 0 |
| Cesur Cemal | 9,708 | 32 | 9.4% | 0 | 0 |
| Bitik Bilal | 0 | 29 | 27.6% | 0 | 16 |
| Mantıklı Mehmet | 9,685 | 32 | 43.8% | 0 | 0 |
| Değerci Deniz | 11,805 | 25 | 28.0% | 0 | 0 |
| Stratejik Selin | 11,870 | 25 | 28.0% | 0 | 0 |
| Plase Pınar | 10,095 | 19 | 73.7% | 0 | 13 |
| Dengeli Derya | 9,718 | 12 | 25.0% | 0 | 13 |
| İkili İlhan | 10,468 | 24 | 20.8% | 0 | 8 |
| Sıralı Sibel | 9,382 | 32 | 12.5% | 0 | 0 |
| Üçlü Ümit | 9,517 | 16 | 6.2% | 0 | 16 |
| Çifte Çağla | 9,788 | 32 | 12.5% | 0 | 0 |
| Rastgele Remzi | 10,042 | 29 | 20.7% | 0 | 3 |
| Altılı Ayşe | 8,271 | 13 | 7.7% | 1 | 0 |
| Kuponcu Kemal | 8,141 | 14 | 7.1% | 0 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,060 | 126 | 34.1% | 0 | 0 |
| Cesur Cemal | 7,072 | 123 | 4.9% | 0 | 0 |
| Bitik Bilal | 16,372 | 48 | 37.5% | 0 | 0 |
| Mantıklı Mehmet | 8,162 | 126 | 31.0% | 0 | 0 |
| Değerci Deniz | 10,348 | 19 | 21.1% | 0 | 0 |
| Stratejik Selin | 10,238 | 19 | 21.1% | 0 | 0 |
| Plase Pınar | 9,295 | 80 | 50.0% | 0 | 46 |
| Dengeli Derya | 9,652 | 10 | 10.0% | 0 | 9 |
| İkili İlhan | 8,602 | 117 | 12.8% | 0 | 9 |
| Sıralı Sibel | 7,722 | 126 | 7.9% | 0 | 0 |
| Üçlü Ümit | 8,561 | 63 | 7.9% | 0 | 63 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 6,045 | 125 | 8.8% | 0 | 1 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 30 | 4 | 0 | 160.90 |
| 3'LÜ GANYAN | Kuponcu Kemal | 30 | 4 | 0 | 160.90 |
| 4'LÜ GANYAN | Altılı Ayşe | 16 | 1 | 0 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 16 | 2 | 0 | 792.39 |
| 5'Lİ GANYAN | Altılı Ayşe | 18 | 1 | 0 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 18 | 3 | 0 | 2,102.69 |
| 7'Lİ GANYAN | Altılı Ayşe | 5 | 0 | 0 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 5 | 0 | 0 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 14 | 1 | 0 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 14 | 1 | 0 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 56 | 9 | 0 | 73.90 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 35 | 0 | 0 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 25 | 0 | 0 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 25 | 1 | 0 | 19.12 |
