# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,692 (20) | 9,692 (20) | 9,692 (20) | 9,725 (24) | 9,338 (24) | 9,808 (8) | 10,052 (31) |
| Cesur Cemal | 10,380 (20) | 10,380 (20) | 10,380 (20) | 10,180 (24) | 9,205 (23) | 9,600 (8) | 9,228 (29) |
| Bitik Bilal | 10,950 (29) | 10,950 (29) | 10,950 (29) | 11,022 (35) | 0 (10) | 13,422 (10) | 7,055 (12) |
| Mantıklı Mehmet | 9,525 (20) | 9,525 (20) | 9,610 (20) | 9,755 (28) | 9,612 (28) | 9,735 (8) | 9,625 (31) |
| Değerci Deniz | 9,920 (6) | 10,335 (8) | 9,820 (8) | 9,570 (13) | 8,965 (42) | 11,285 (11) | 9,870 (7) |
| Stratejik Selin | 10,122 (6) | 10,267 (8) | 9,875 (8) | 9,687 (12) | 9,160 (29) | 11,567 (11) | 10,115 (7) |
| Plase Pınar | 9,845 (10) | 9,845 (10) | 9,865 (11) | 9,825 (15) | 9,920 (14) | 9,978 (5) | 10,020 (20) |
| Dengeli Derya | 9,850 (3) | 9,970 (4) | 9,800 (4) | 9,650 (7) | 9,470 (26) | 9,700 (6) | 9,750 (5) |
| İkili İlhan | 9,540 (17) | 9,540 (17) | 9,722 (17) | 9,502 (25) | 9,755 (26) | 10,795 (6) | 10,490 (29) |
| Sıralı Sibel | 9,895 (20) | 9,895 (20) | 9,895 (20) | 9,800 (28) | 11,132 (28) | 9,600 (8) | 10,045 (31) |
| Üçlü Ümit | 10,193 (15) | 10,143 (16) | 9,657 (16) | 9,836 (24) | 10,409 (21) | 9,800 (4) | 9,922 (18) |
| Çifte Çağla | 9,762 (20) | 9,698 (20) | 9,698 (20) | 9,688 (28) | 9,485 (28) | 9,802 (8) | 10,000 (0) |
| Rastgele Remzi | 10,180 (20) | 10,180 (20) | 10,180 (20) | 10,855 (28) | 11,025 (26) | 9,795 (7) | 8,450 (31) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 8,889 (6) | 9,620 (2) | 10,000 (0) |
| Kuponcu Kemal | 9,620 (2) | 9,620 (2) | 9,620 (2) | 9,620 (2) | 8,880 (6) | 9,640 (2) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,692 | 20 | 45.0% | 0 | 0 |
| Cesur Cemal | 10,380 | 20 | 10.0% | 0 | 0 |
| Bitik Bilal | 10,950 | 29 | 44.8% | 0 | 0 |
| Mantıklı Mehmet | 9,525 | 20 | 35.0% | 0 | 0 |
| Değerci Deniz | 9,920 | 6 | 16.7% | 0 | 0 |
| Stratejik Selin | 10,122 | 6 | 16.7% | 0 | 0 |
| Plase Pınar | 9,845 | 10 | 60.0% | 0 | 10 |
| Dengeli Derya | 9,850 | 3 | 0.0% | 0 | 3 |
| İkili İlhan | 9,540 | 17 | 11.8% | 0 | 3 |
| Sıralı Sibel | 9,895 | 20 | 15.0% | 0 | 0 |
| Üçlü Ümit | 10,193 | 15 | 26.7% | 0 | 5 |
| Çifte Çağla | 9,762 | 20 | 15.0% | 0 | 0 |
| Rastgele Remzi | 10,180 | 20 | 15.0% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,620 | 2 | 0.0% | 0 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,692 | 20 | 45.0% | 0 | 0 |
| Cesur Cemal | 10,380 | 20 | 10.0% | 0 | 0 |
| Bitik Bilal | 10,950 | 29 | 44.8% | 0 | 0 |
| Mantıklı Mehmet | 9,525 | 20 | 35.0% | 0 | 0 |
| Değerci Deniz | 10,335 | 8 | 25.0% | 0 | 0 |
| Stratejik Selin | 10,267 | 8 | 25.0% | 0 | 0 |
| Plase Pınar | 9,845 | 10 | 60.0% | 0 | 10 |
| Dengeli Derya | 9,970 | 4 | 25.0% | 0 | 4 |
| İkili İlhan | 9,540 | 17 | 11.8% | 0 | 3 |
| Sıralı Sibel | 9,895 | 20 | 15.0% | 0 | 0 |
| Üçlü Ümit | 10,143 | 16 | 25.0% | 0 | 4 |
| Çifte Çağla | 9,698 | 20 | 15.0% | 0 | 0 |
| Rastgele Remzi | 10,180 | 20 | 15.0% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,620 | 2 | 0.0% | 0 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,692 | 20 | 45.0% | 0 | 0 |
| Cesur Cemal | 10,380 | 20 | 10.0% | 0 | 0 |
| Bitik Bilal | 10,950 | 29 | 44.8% | 0 | 0 |
| Mantıklı Mehmet | 9,610 | 20 | 40.0% | 0 | 0 |
| Değerci Deniz | 9,820 | 8 | 12.5% | 0 | 0 |
| Stratejik Selin | 9,875 | 8 | 12.5% | 0 | 0 |
| Plase Pınar | 9,865 | 11 | 63.6% | 0 | 9 |
| Dengeli Derya | 9,800 | 4 | 0.0% | 0 | 4 |
| İkili İlhan | 9,722 | 17 | 17.6% | 0 | 3 |
| Sıralı Sibel | 9,895 | 20 | 15.0% | 0 | 0 |
| Üçlü Ümit | 9,657 | 16 | 12.5% | 0 | 4 |
| Çifte Çağla | 9,698 | 20 | 15.0% | 0 | 0 |
| Rastgele Remzi | 10,180 | 20 | 15.0% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,620 | 2 | 0.0% | 0 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,725 | 24 | 50.0% | 0 | 0 |
| Cesur Cemal | 10,180 | 24 | 8.3% | 0 | 0 |
| Bitik Bilal | 11,022 | 35 | 45.7% | 0 | 0 |
| Mantıklı Mehmet | 9,755 | 28 | 50.0% | 0 | 0 |
| Değerci Deniz | 9,570 | 13 | 7.7% | 0 | 0 |
| Stratejik Selin | 9,687 | 12 | 8.3% | 0 | 0 |
| Plase Pınar | 9,825 | 15 | 66.7% | 0 | 13 |
| Dengeli Derya | 9,650 | 7 | 0.0% | 0 | 6 |
| İkili İlhan | 9,502 | 25 | 16.0% | 0 | 3 |
| Sıralı Sibel | 9,800 | 28 | 14.3% | 0 | 0 |
| Üçlü Ümit | 9,836 | 24 | 20.8% | 0 | 4 |
| Çifte Çağla | 9,688 | 28 | 17.9% | 0 | 0 |
| Rastgele Remzi | 10,855 | 28 | 17.9% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,620 | 2 | 0.0% | 0 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,338 | 24 | 20.8% | 4 | 0 |
| Cesur Cemal | 9,205 | 23 | 4.3% | 4 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 5 | 24 |
| Mantıklı Mehmet | 9,612 | 28 | 42.9% | 4 | 0 |
| Değerci Deniz | 8,965 | 42 | 14.3% | 6 | 0 |
| Stratejik Selin | 9,160 | 29 | 20.7% | 6 | 7 |
| Plase Pınar | 9,920 | 14 | 64.3% | 4 | 14 |
| Dengeli Derya | 9,470 | 26 | 23.1% | 6 | 16 |
| İkili İlhan | 9,755 | 26 | 15.4% | 4 | 2 |
| Sıralı Sibel | 11,132 | 28 | 21.4% | 4 | 0 |
| Üçlü Ümit | 10,409 | 21 | 28.6% | 4 | 7 |
| Çifte Çağla | 9,485 | 28 | 14.3% | 4 | 0 |
| Rastgele Remzi | 11,025 | 26 | 19.2% | 4 | 2 |
| Altılı Ayşe | 8,889 | 6 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 8,880 | 6 | 0.0% | 1 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,808 | 8 | 25.0% | 4 | 0 |
| Cesur Cemal | 9,600 | 8 | 0.0% | 4 | 0 |
| Bitik Bilal | 13,422 | 10 | 20.0% | 5 | 0 |
| Mantıklı Mehmet | 9,735 | 8 | 25.0% | 4 | 0 |
| Değerci Deniz | 11,285 | 11 | 18.2% | 0 | 0 |
| Stratejik Selin | 11,567 | 11 | 18.2% | 0 | 0 |
| Plase Pınar | 9,978 | 5 | 80.0% | 4 | 3 |
| Dengeli Derya | 9,700 | 6 | 0.0% | 0 | 5 |
| İkili İlhan | 10,795 | 6 | 33.3% | 4 | 2 |
| Sıralı Sibel | 9,600 | 8 | 0.0% | 4 | 0 |
| Üçlü Ümit | 9,800 | 4 | 0.0% | 4 | 4 |
| Çifte Çağla | 9,802 | 8 | 12.5% | 4 | 0 |
| Rastgele Remzi | 9,795 | 7 | 14.3% | 4 | 1 |
| Altılı Ayşe | 9,620 | 2 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,640 | 2 | 0.0% | 1 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 10,052 | 31 | 41.9% | 0 | 0 |
| Cesur Cemal | 9,228 | 29 | 3.4% | 0 | 0 |
| Bitik Bilal | 7,055 | 12 | 33.3% | 0 | 0 |
| Mantıklı Mehmet | 9,625 | 31 | 35.5% | 0 | 0 |
| Değerci Deniz | 9,870 | 7 | 14.3% | 0 | 0 |
| Stratejik Selin | 10,115 | 7 | 14.3% | 0 | 0 |
| Plase Pınar | 10,020 | 20 | 55.0% | 0 | 11 |
| Dengeli Derya | 9,750 | 5 | 0.0% | 0 | 2 |
| İkili İlhan | 10,490 | 29 | 17.2% | 0 | 2 |
| Sıralı Sibel | 10,045 | 31 | 9.7% | 0 | 0 |
| Üçlü Ümit | 9,922 | 18 | 11.1% | 0 | 13 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 8,450 | 31 | 0.0% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 7 | 1 | 1 | 24.40 |
| 3'LÜ GANYAN | Kuponcu Kemal | 7 | 1 | 1 | 24.40 |
| 4'LÜ GANYAN | Altılı Ayşe | 4 | 1 | 1 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 4 | 1 | 1 | 69.12 |
| 5'Lİ GANYAN | Altılı Ayşe | 5 | 1 | 1 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 5 | 1 | 1 | 205.20 |
| 7'Lİ GANYAN | Altılı Ayşe | 1 | 0 | 0 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 1 | 0 | 0 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 3 | 1 | 0 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 3 | 1 | 0 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 11 | 1 | 6 | 11.30 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 7 | 0 | 3 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 5 | 0 | 2 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 5 | 0 | 2 | 0.00 |
