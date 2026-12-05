# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,692 (20) | 9,692 (20) | 9,692 (20) | 9,725 (24) | 9,442 (28) | 9,912 (12) | 10,308 (44) |
| Cesur Cemal | 10,380 (20) | 10,380 (20) | 10,380 (20) | 10,180 (24) | 9,055 (26) | 9,450 (11) | 8,578 (42) |
| Bitik Bilal | 10,950 (29) | 10,950 (29) | 10,950 (29) | 11,022 (35) | 0 (10) | 13,880 (15) | 13,158 (18) |
| Mantıklı Mehmet | 9,525 (20) | 9,525 (20) | 9,610 (20) | 9,755 (28) | 9,678 (32) | 9,840 (12) | 9,970 (44) |
| Değerci Deniz | 9,920 (6) | 10,335 (8) | 9,820 (8) | 9,570 (13) | 8,715 (47) | 11,285 (11) | 9,870 (7) |
| Stratejik Selin | 10,122 (6) | 10,267 (8) | 9,875 (8) | 9,687 (12) | 8,549 (34) | 11,567 (11) | 10,115 (7) |
| Plase Pınar | 9,845 (10) | 9,845 (10) | 9,865 (11) | 9,825 (15) | 9,922 (15) | 9,990 (7) | 10,020 (27) |
| Dengeli Derya | 9,850 (3) | 9,970 (4) | 9,800 (4) | 9,650 (7) | 9,420 (27) | 9,700 (6) | 9,750 (5) |
| İkili İlhan | 9,540 (17) | 9,540 (17) | 9,722 (17) | 9,502 (25) | 9,655 (28) | 10,695 (8) | 10,090 (40) |
| Sıralı Sibel | 9,895 (20) | 9,895 (20) | 9,895 (20) | 9,800 (28) | 11,265 (32) | 9,732 (12) | 9,728 (44) |
| Üçlü Ümit | 10,193 (15) | 10,143 (16) | 9,657 (16) | 9,836 (24) | 10,309 (23) | 9,750 (5) | 9,572 (25) |
| Çifte Çağla | 9,762 (20) | 9,698 (20) | 9,698 (20) | 9,688 (28) | 9,470 (32) | 9,912 (12) | 10,000 (0) |
| Rastgele Remzi | 10,180 (20) | 10,180 (20) | 10,180 (20) | 10,855 (28) | 10,825 (30) | 9,595 (11) | 8,520 (44) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 8,689 (7) | 9,973 (4) | 10,000 (0) |
| Kuponcu Kemal | 9,620 (2) | 9,620 (2) | 9,620 (2) | 9,620 (2) | 9,428 (7) | 9,988 (4) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,692 | 20 | 45.0% | 4 | 0 |
| Cesur Cemal | 10,380 | 20 | 10.0% | 4 | 0 |
| Bitik Bilal | 10,950 | 29 | 44.8% | 5 | 0 |
| Mantıklı Mehmet | 9,525 | 20 | 35.0% | 4 | 0 |
| Değerci Deniz | 9,920 | 6 | 16.7% | 0 | 0 |
| Stratejik Selin | 10,122 | 6 | 16.7% | 0 | 0 |
| Plase Pınar | 9,845 | 10 | 60.0% | 4 | 10 |
| Dengeli Derya | 9,850 | 3 | 0.0% | 0 | 3 |
| İkili İlhan | 9,540 | 17 | 11.8% | 4 | 3 |
| Sıralı Sibel | 9,895 | 20 | 15.0% | 4 | 0 |
| Üçlü Ümit | 10,193 | 15 | 26.7% | 4 | 5 |
| Çifte Çağla | 9,762 | 20 | 15.0% | 4 | 0 |
| Rastgele Remzi | 10,180 | 20 | 15.0% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,620 | 2 | 0.0% | 1 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,692 | 20 | 45.0% | 4 | 0 |
| Cesur Cemal | 10,380 | 20 | 10.0% | 4 | 0 |
| Bitik Bilal | 10,950 | 29 | 44.8% | 5 | 0 |
| Mantıklı Mehmet | 9,525 | 20 | 35.0% | 4 | 0 |
| Değerci Deniz | 10,335 | 8 | 25.0% | 0 | 0 |
| Stratejik Selin | 10,267 | 8 | 25.0% | 0 | 0 |
| Plase Pınar | 9,845 | 10 | 60.0% | 4 | 10 |
| Dengeli Derya | 9,970 | 4 | 25.0% | 0 | 4 |
| İkili İlhan | 9,540 | 17 | 11.8% | 4 | 3 |
| Sıralı Sibel | 9,895 | 20 | 15.0% | 4 | 0 |
| Üçlü Ümit | 10,143 | 16 | 25.0% | 4 | 4 |
| Çifte Çağla | 9,698 | 20 | 15.0% | 4 | 0 |
| Rastgele Remzi | 10,180 | 20 | 15.0% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,620 | 2 | 0.0% | 1 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,692 | 20 | 45.0% | 4 | 0 |
| Cesur Cemal | 10,380 | 20 | 10.0% | 4 | 0 |
| Bitik Bilal | 10,950 | 29 | 44.8% | 5 | 0 |
| Mantıklı Mehmet | 9,610 | 20 | 40.0% | 4 | 0 |
| Değerci Deniz | 9,820 | 8 | 12.5% | 0 | 0 |
| Stratejik Selin | 9,875 | 8 | 12.5% | 0 | 0 |
| Plase Pınar | 9,865 | 11 | 63.6% | 4 | 9 |
| Dengeli Derya | 9,800 | 4 | 0.0% | 0 | 4 |
| İkili İlhan | 9,722 | 17 | 17.6% | 4 | 3 |
| Sıralı Sibel | 9,895 | 20 | 15.0% | 4 | 0 |
| Üçlü Ümit | 9,657 | 16 | 12.5% | 4 | 4 |
| Çifte Çağla | 9,698 | 20 | 15.0% | 4 | 0 |
| Rastgele Remzi | 10,180 | 20 | 15.0% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,620 | 2 | 0.0% | 1 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,725 | 24 | 50.0% | 4 | 0 |
| Cesur Cemal | 10,180 | 24 | 8.3% | 4 | 0 |
| Bitik Bilal | 11,022 | 35 | 45.7% | 5 | 0 |
| Mantıklı Mehmet | 9,755 | 28 | 50.0% | 4 | 0 |
| Değerci Deniz | 9,570 | 13 | 7.7% | 0 | 0 |
| Stratejik Selin | 9,687 | 12 | 8.3% | 0 | 0 |
| Plase Pınar | 9,825 | 15 | 66.7% | 4 | 13 |
| Dengeli Derya | 9,650 | 7 | 0.0% | 0 | 6 |
| İkili İlhan | 9,502 | 25 | 16.0% | 4 | 3 |
| Sıralı Sibel | 9,800 | 28 | 14.3% | 4 | 0 |
| Üçlü Ümit | 9,836 | 24 | 20.8% | 4 | 4 |
| Çifte Çağla | 9,688 | 28 | 17.9% | 4 | 0 |
| Rastgele Remzi | 10,855 | 28 | 17.9% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,620 | 2 | 0.0% | 1 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,442 | 28 | 32.1% | 0 | 0 |
| Cesur Cemal | 9,055 | 26 | 3.8% | 1 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 0 | 29 |
| Mantıklı Mehmet | 9,678 | 32 | 46.9% | 0 | 0 |
| Değerci Deniz | 8,715 | 47 | 12.8% | 1 | 0 |
| Stratejik Selin | 8,549 | 34 | 17.6% | 1 | 7 |
| Plase Pınar | 9,922 | 15 | 66.7% | 0 | 17 |
| Dengeli Derya | 9,420 | 27 | 22.2% | 1 | 20 |
| İkili İlhan | 9,655 | 28 | 14.3% | 0 | 4 |
| Sıralı Sibel | 11,265 | 32 | 25.0% | 0 | 0 |
| Üçlü Ümit | 10,309 | 23 | 26.1% | 0 | 9 |
| Çifte Çağla | 9,470 | 32 | 15.6% | 0 | 0 |
| Rastgele Remzi | 10,825 | 30 | 16.7% | 0 | 2 |
| Altılı Ayşe | 8,689 | 7 | 0.0% | 0 | 0 |
| Kuponcu Kemal | 9,428 | 7 | 14.3% | 0 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,912 | 12 | 50.0% | 0 | 0 |
| Cesur Cemal | 9,450 | 11 | 0.0% | 1 | 0 |
| Bitik Bilal | 13,880 | 15 | 40.0% | 0 | 0 |
| Mantıklı Mehmet | 9,840 | 12 | 50.0% | 0 | 0 |
| Değerci Deniz | 11,285 | 11 | 18.2% | 0 | 0 |
| Stratejik Selin | 11,567 | 11 | 18.2% | 0 | 0 |
| Plase Pınar | 9,990 | 7 | 85.7% | 0 | 5 |
| Dengeli Derya | 9,700 | 6 | 0.0% | 0 | 5 |
| İkili İlhan | 10,695 | 8 | 25.0% | 0 | 4 |
| Sıralı Sibel | 9,732 | 12 | 16.7% | 0 | 0 |
| Üçlü Ümit | 9,750 | 5 | 0.0% | 0 | 7 |
| Çifte Çağla | 9,912 | 12 | 25.0% | 0 | 0 |
| Rastgele Remzi | 9,595 | 11 | 9.1% | 0 | 1 |
| Altılı Ayşe | 9,973 | 4 | 25.0% | 0 | 0 |
| Kuponcu Kemal | 9,988 | 4 | 25.0% | 0 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 10,308 | 44 | 50.0% | 1 | 0 |
| Cesur Cemal | 8,578 | 42 | 2.4% | 1 | 0 |
| Bitik Bilal | 13,158 | 18 | 55.6% | 0 | 0 |
| Mantıklı Mehmet | 9,970 | 44 | 45.5% | 1 | 0 |
| Değerci Deniz | 9,870 | 7 | 14.3% | 0 | 0 |
| Stratejik Selin | 10,115 | 7 | 14.3% | 0 | 0 |
| Plase Pınar | 10,020 | 27 | 59.3% | 1 | 17 |
| Dengeli Derya | 9,750 | 5 | 0.0% | 0 | 2 |
| İkili İlhan | 10,090 | 40 | 15.0% | 1 | 4 |
| Sıralı Sibel | 9,728 | 44 | 11.4% | 1 | 0 |
| Üçlü Ümit | 9,572 | 25 | 8.0% | 1 | 19 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 8,520 | 44 | 4.5% | 1 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 9 | 3 | 1 | 124.60 |
| 3'LÜ GANYAN | Kuponcu Kemal | 9 | 3 | 1 | 124.60 |
| 4'LÜ GANYAN | Altılı Ayşe | 5 | 1 | 1 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 5 | 1 | 1 | 69.12 |
| 5'Lİ GANYAN | Altılı Ayşe | 6 | 1 | 1 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 6 | 2 | 1 | 339.97 |
| 7'Lİ GANYAN | Altılı Ayşe | 1 | 0 | 1 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 1 | 0 | 1 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 3 | 1 | 1 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 3 | 1 | 1 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 16 | 1 | 1 | 11.30 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 9 | 0 | 1 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 6 | 0 | 1 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 6 | 0 | 1 | 0.00 |
