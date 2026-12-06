# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,788 (24) | 9,788 (24) | 9,788 (24) | 9,820 (28) | 9,442 (28) | 9,912 (12) | 10,258 (45) |
| Cesur Cemal | 10,180 (24) | 10,180 (24) | 10,180 (24) | 9,980 (28) | 9,005 (27) | 9,400 (12) | 8,528 (43) |
| Bitik Bilal | 11,472 (34) | 11,472 (34) | 11,472 (34) | 11,545 (40) | 0 (10) | 13,880 (15) | 13,158 (18) |
| Mantıklı Mehmet | 9,628 (24) | 9,628 (24) | 9,712 (24) | 9,860 (32) | 9,678 (32) | 9,840 (12) | 9,920 (45) |
| Değerci Deniz | 9,920 (6) | 10,335 (8) | 9,820 (8) | 9,570 (13) | 8,665 (48) | 11,285 (11) | 9,870 (7) |
| Stratejik Selin | 10,122 (6) | 10,267 (8) | 9,875 (8) | 9,687 (12) | 8,446 (35) | 11,567 (11) | 10,115 (7) |
| Plase Pınar | 9,855 (12) | 9,848 (11) | 9,868 (12) | 9,828 (16) | 9,922 (15) | 9,990 (7) | 9,970 (28) |
| Dengeli Derya | 9,850 (3) | 9,970 (4) | 9,800 (4) | 9,650 (7) | 9,370 (28) | 9,700 (6) | 9,750 (5) |
| İkili İlhan | 9,440 (19) | 9,440 (19) | 9,622 (19) | 9,402 (27) | 9,655 (28) | 10,695 (8) | 10,040 (41) |
| Sıralı Sibel | 10,028 (24) | 9,830 (24) | 10,028 (24) | 9,932 (32) | 11,265 (32) | 9,732 (12) | 9,678 (45) |
| Üçlü Ümit | 10,093 (17) | 10,043 (18) | 9,557 (18) | 9,736 (26) | 10,309 (23) | 9,750 (5) | 9,572 (25) |
| Çifte Çağla | 10,095 (24) | 9,845 (24) | 10,030 (24) | 10,020 (32) | 9,470 (32) | 9,912 (12) | 10,000 (0) |
| Rastgele Remzi | 9,980 (24) | 9,980 (24) | 9,980 (24) | 10,655 (32) | 10,825 (30) | 9,595 (11) | 8,470 (45) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 8,689 (7) | 9,973 (4) | 10,000 (0) |
| Kuponcu Kemal | 10,168 (3) | 10,168 (3) | 10,168 (3) | 10,168 (3) | 9,428 (7) | 9,988 (4) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,788 | 24 | 54.2% | 0 | 0 |
| Cesur Cemal | 10,180 | 24 | 8.3% | 0 | 0 |
| Bitik Bilal | 11,472 | 34 | 52.9% | 0 | 0 |
| Mantıklı Mehmet | 9,628 | 24 | 45.8% | 0 | 0 |
| Değerci Deniz | 9,920 | 6 | 16.7% | 0 | 0 |
| Stratejik Selin | 10,122 | 6 | 16.7% | 0 | 0 |
| Plase Pınar | 9,855 | 12 | 66.7% | 0 | 12 |
| Dengeli Derya | 9,850 | 3 | 0.0% | 0 | 3 |
| İkili İlhan | 9,440 | 19 | 10.5% | 0 | 5 |
| Sıralı Sibel | 10,028 | 24 | 20.8% | 0 | 0 |
| Üçlü Ümit | 10,093 | 17 | 23.5% | 0 | 7 |
| Çifte Çağla | 10,095 | 24 | 20.8% | 0 | 0 |
| Rastgele Remzi | 9,980 | 24 | 12.5% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,168 | 3 | 33.3% | 0 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,788 | 24 | 54.2% | 0 | 0 |
| Cesur Cemal | 10,180 | 24 | 8.3% | 0 | 0 |
| Bitik Bilal | 11,472 | 34 | 52.9% | 0 | 0 |
| Mantıklı Mehmet | 9,628 | 24 | 45.8% | 0 | 0 |
| Değerci Deniz | 10,335 | 8 | 25.0% | 0 | 0 |
| Stratejik Selin | 10,267 | 8 | 25.0% | 0 | 0 |
| Plase Pınar | 9,848 | 11 | 63.6% | 0 | 13 |
| Dengeli Derya | 9,970 | 4 | 25.0% | 0 | 4 |
| İkili İlhan | 9,440 | 19 | 10.5% | 0 | 5 |
| Sıralı Sibel | 9,830 | 24 | 16.7% | 0 | 0 |
| Üçlü Ümit | 10,043 | 18 | 22.2% | 0 | 6 |
| Çifte Çağla | 9,845 | 24 | 16.7% | 0 | 0 |
| Rastgele Remzi | 9,980 | 24 | 12.5% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,168 | 3 | 33.3% | 0 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,788 | 24 | 54.2% | 0 | 0 |
| Cesur Cemal | 10,180 | 24 | 8.3% | 0 | 0 |
| Bitik Bilal | 11,472 | 34 | 52.9% | 0 | 0 |
| Mantıklı Mehmet | 9,712 | 24 | 50.0% | 0 | 0 |
| Değerci Deniz | 9,820 | 8 | 12.5% | 0 | 0 |
| Stratejik Selin | 9,875 | 8 | 12.5% | 0 | 0 |
| Plase Pınar | 9,868 | 12 | 66.7% | 0 | 12 |
| Dengeli Derya | 9,800 | 4 | 0.0% | 0 | 4 |
| İkili İlhan | 9,622 | 19 | 15.8% | 0 | 5 |
| Sıralı Sibel | 10,028 | 24 | 20.8% | 0 | 0 |
| Üçlü Ümit | 9,557 | 18 | 11.1% | 0 | 6 |
| Çifte Çağla | 10,030 | 24 | 20.8% | 0 | 0 |
| Rastgele Remzi | 9,980 | 24 | 12.5% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,168 | 3 | 33.3% | 0 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,820 | 28 | 57.1% | 0 | 0 |
| Cesur Cemal | 9,980 | 28 | 7.1% | 0 | 0 |
| Bitik Bilal | 11,545 | 40 | 52.5% | 0 | 0 |
| Mantıklı Mehmet | 9,860 | 32 | 56.2% | 0 | 0 |
| Değerci Deniz | 9,570 | 13 | 7.7% | 0 | 0 |
| Stratejik Selin | 9,687 | 12 | 8.3% | 0 | 0 |
| Plase Pınar | 9,828 | 16 | 68.8% | 0 | 16 |
| Dengeli Derya | 9,650 | 7 | 0.0% | 0 | 6 |
| İkili İlhan | 9,402 | 27 | 14.8% | 0 | 5 |
| Sıralı Sibel | 9,932 | 32 | 18.8% | 0 | 0 |
| Üçlü Ümit | 9,736 | 26 | 19.2% | 0 | 6 |
| Çifte Çağla | 10,020 | 32 | 21.9% | 0 | 0 |
| Rastgele Remzi | 10,655 | 32 | 15.6% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,168 | 3 | 33.3% | 0 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,442 | 28 | 32.1% | 4 | 0 |
| Cesur Cemal | 9,005 | 27 | 3.7% | 4 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 6 | 29 |
| Mantıklı Mehmet | 9,678 | 32 | 46.9% | 4 | 0 |
| Değerci Deniz | 8,665 | 48 | 12.5% | 6 | 0 |
| Stratejik Selin | 8,446 | 35 | 17.1% | 6 | 7 |
| Plase Pınar | 9,922 | 15 | 66.7% | 4 | 17 |
| Dengeli Derya | 9,370 | 28 | 21.4% | 6 | 20 |
| İkili İlhan | 9,655 | 28 | 14.3% | 4 | 4 |
| Sıralı Sibel | 11,265 | 32 | 25.0% | 4 | 0 |
| Üçlü Ümit | 10,309 | 23 | 26.1% | 4 | 9 |
| Çifte Çağla | 9,470 | 32 | 15.6% | 4 | 0 |
| Rastgele Remzi | 10,825 | 30 | 16.7% | 4 | 2 |
| Altılı Ayşe | 8,689 | 7 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,428 | 7 | 14.3% | 1 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,912 | 12 | 50.0% | 4 | 0 |
| Cesur Cemal | 9,400 | 12 | 0.0% | 4 | 0 |
| Bitik Bilal | 13,880 | 15 | 40.0% | 6 | 0 |
| Mantıklı Mehmet | 9,840 | 12 | 50.0% | 4 | 0 |
| Değerci Deniz | 11,285 | 11 | 18.2% | 1 | 0 |
| Stratejik Selin | 11,567 | 11 | 18.2% | 1 | 0 |
| Plase Pınar | 9,990 | 7 | 85.7% | 4 | 5 |
| Dengeli Derya | 9,700 | 6 | 0.0% | 1 | 5 |
| İkili İlhan | 10,695 | 8 | 25.0% | 4 | 4 |
| Sıralı Sibel | 9,732 | 12 | 16.7% | 4 | 0 |
| Üçlü Ümit | 9,750 | 5 | 0.0% | 4 | 7 |
| Çifte Çağla | 9,912 | 12 | 25.0% | 4 | 0 |
| Rastgele Remzi | 9,595 | 11 | 9.1% | 4 | 1 |
| Altılı Ayşe | 9,973 | 4 | 25.0% | 1 | 0 |
| Kuponcu Kemal | 9,988 | 4 | 25.0% | 1 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 10,258 | 45 | 48.9% | 0 | 0 |
| Cesur Cemal | 8,528 | 43 | 2.3% | 0 | 0 |
| Bitik Bilal | 13,158 | 18 | 55.6% | 0 | 0 |
| Mantıklı Mehmet | 9,920 | 45 | 44.4% | 0 | 0 |
| Değerci Deniz | 9,870 | 7 | 14.3% | 0 | 0 |
| Stratejik Selin | 10,115 | 7 | 14.3% | 0 | 0 |
| Plase Pınar | 9,970 | 28 | 57.1% | 0 | 17 |
| Dengeli Derya | 9,750 | 5 | 0.0% | 0 | 2 |
| İkili İlhan | 10,040 | 41 | 14.6% | 0 | 4 |
| Sıralı Sibel | 9,678 | 45 | 11.1% | 0 | 0 |
| Üçlü Ümit | 9,572 | 25 | 8.0% | 0 | 20 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 8,470 | 45 | 4.4% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 10 | 3 | 2 | 124.60 |
| 3'LÜ GANYAN | Kuponcu Kemal | 10 | 3 | 2 | 124.60 |
| 4'LÜ GANYAN | Altılı Ayşe | 6 | 1 | 1 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 6 | 1 | 1 | 69.12 |
| 5'Lİ GANYAN | Altılı Ayşe | 7 | 1 | 1 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 7 | 2 | 1 | 339.97 |
| 7'Lİ GANYAN | Altılı Ayşe | 2 | 0 | 1 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 2 | 0 | 1 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 4 | 1 | 1 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 4 | 1 | 1 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 17 | 1 | 5 | 11.30 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 10 | 0 | 4 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 7 | 0 | 3 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 7 | 0 | 3 | 0.00 |
