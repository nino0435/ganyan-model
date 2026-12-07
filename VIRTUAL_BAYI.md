# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,825 (28) | 9,825 (28) | 9,825 (28) | 9,858 (32) | 9,335 (32) | 9,805 (16) | 9,935 (61) |
| Cesur Cemal | 9,980 (28) | 9,980 (28) | 9,980 (28) | 9,780 (32) | 8,805 (31) | 9,200 (16) | 7,778 (58) |
| Bitik Bilal | 11,895 (40) | 11,895 (40) | 11,895 (40) | 11,968 (46) | 0 (10) | 14,302 (21) | 13,580 (24) |
| Mantıklı Mehmet | 9,555 (28) | 9,555 (28) | 9,640 (28) | 9,788 (36) | 9,645 (36) | 9,732 (16) | 9,622 (61) |
| Değerci Deniz | 9,870 (7) | 10,285 (9) | 9,770 (9) | 9,520 (14) | 8,800 (54) | 11,235 (12) | 9,770 (9) |
| Stratejik Selin | 9,984 (7) | 10,137 (9) | 9,769 (9) | 9,588 (13) | 9,265 (39) | 11,481 (12) | 9,994 (9) |
| Plase Pınar | 9,808 (14) | 9,800 (13) | 9,820 (14) | 9,780 (18) | 9,880 (17) | 10,062 (10) | 9,942 (37) |
| Dengeli Derya | 9,800 (4) | 9,920 (5) | 9,750 (5) | 9,600 (8) | 9,270 (30) | 9,650 (7) | 9,700 (6) |
| İkili İlhan | 9,340 (21) | 9,340 (21) | 9,522 (21) | 9,302 (29) | 9,555 (30) | 10,545 (11) | 10,062 (55) |
| Sıralı Sibel | 10,018 (28) | 9,820 (28) | 10,018 (28) | 9,922 (36) | 11,065 (36) | 9,532 (16) | 9,068 (61) |
| Üçlü Ümit | 9,993 (19) | 9,943 (20) | 9,457 (20) | 9,636 (28) | 10,209 (25) | 9,650 (7) | 9,222 (32) |
| Çifte Çağla | 9,895 (28) | 9,645 (28) | 9,830 (28) | 9,820 (36) | 9,270 (36) | 9,712 (16) | 10,000 (0) |
| Rastgele Remzi | 10,270 (28) | 10,270 (28) | 10,270 (28) | 10,945 (36) | 11,005 (33) | 9,775 (14) | 7,985 (61) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 8,489 (8) | 9,578 (6) | 10,000 (0) |
| Kuponcu Kemal | 9,968 (4) | 9,968 (4) | 9,968 (4) | 9,968 (4) | 9,248 (8) | 9,628 (6) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,825 | 28 | 57.1% | 0 | 0 |
| Cesur Cemal | 9,980 | 28 | 7.1% | 0 | 0 |
| Bitik Bilal | 11,895 | 40 | 50.0% | 0 | 0 |
| Mantıklı Mehmet | 9,555 | 28 | 46.4% | 0 | 0 |
| Değerci Deniz | 9,870 | 7 | 14.3% | 0 | 0 |
| Stratejik Selin | 9,984 | 7 | 14.3% | 0 | 0 |
| Plase Pınar | 9,808 | 14 | 64.3% | 0 | 14 |
| Dengeli Derya | 9,800 | 4 | 0.0% | 0 | 3 |
| İkili İlhan | 9,340 | 21 | 9.5% | 0 | 7 |
| Sıralı Sibel | 10,018 | 28 | 21.4% | 0 | 0 |
| Üçlü Ümit | 9,993 | 19 | 21.1% | 0 | 9 |
| Çifte Çağla | 9,895 | 28 | 17.9% | 0 | 0 |
| Rastgele Remzi | 10,270 | 28 | 21.4% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,968 | 4 | 25.0% | 0 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,825 | 28 | 57.1% | 0 | 0 |
| Cesur Cemal | 9,980 | 28 | 7.1% | 0 | 0 |
| Bitik Bilal | 11,895 | 40 | 50.0% | 0 | 0 |
| Mantıklı Mehmet | 9,555 | 28 | 46.4% | 0 | 0 |
| Değerci Deniz | 10,285 | 9 | 22.2% | 0 | 0 |
| Stratejik Selin | 10,137 | 9 | 22.2% | 0 | 0 |
| Plase Pınar | 9,800 | 13 | 61.5% | 0 | 15 |
| Dengeli Derya | 9,920 | 5 | 20.0% | 0 | 4 |
| İkili İlhan | 9,340 | 21 | 9.5% | 0 | 7 |
| Sıralı Sibel | 9,820 | 28 | 17.9% | 0 | 0 |
| Üçlü Ümit | 9,943 | 20 | 20.0% | 0 | 8 |
| Çifte Çağla | 9,645 | 28 | 14.3% | 0 | 0 |
| Rastgele Remzi | 10,270 | 28 | 21.4% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,968 | 4 | 25.0% | 0 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,825 | 28 | 57.1% | 0 | 0 |
| Cesur Cemal | 9,980 | 28 | 7.1% | 0 | 0 |
| Bitik Bilal | 11,895 | 40 | 50.0% | 0 | 0 |
| Mantıklı Mehmet | 9,640 | 28 | 50.0% | 0 | 0 |
| Değerci Deniz | 9,770 | 9 | 11.1% | 0 | 0 |
| Stratejik Selin | 9,769 | 9 | 11.1% | 0 | 0 |
| Plase Pınar | 9,820 | 14 | 64.3% | 0 | 14 |
| Dengeli Derya | 9,750 | 5 | 0.0% | 0 | 4 |
| İkili İlhan | 9,522 | 21 | 14.3% | 0 | 7 |
| Sıralı Sibel | 10,018 | 28 | 21.4% | 0 | 0 |
| Üçlü Ümit | 9,457 | 20 | 10.0% | 0 | 8 |
| Çifte Çağla | 9,830 | 28 | 17.9% | 0 | 0 |
| Rastgele Remzi | 10,270 | 28 | 21.4% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,968 | 4 | 25.0% | 0 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,858 | 32 | 59.4% | 0 | 0 |
| Cesur Cemal | 9,780 | 32 | 6.2% | 0 | 0 |
| Bitik Bilal | 11,968 | 46 | 50.0% | 0 | 0 |
| Mantıklı Mehmet | 9,788 | 36 | 55.6% | 0 | 0 |
| Değerci Deniz | 9,520 | 14 | 7.1% | 0 | 0 |
| Stratejik Selin | 9,588 | 13 | 7.7% | 0 | 0 |
| Plase Pınar | 9,780 | 18 | 66.7% | 0 | 18 |
| Dengeli Derya | 9,600 | 8 | 0.0% | 0 | 6 |
| İkili İlhan | 9,302 | 29 | 13.8% | 0 | 7 |
| Sıralı Sibel | 9,922 | 36 | 19.4% | 0 | 0 |
| Üçlü Ümit | 9,636 | 28 | 17.9% | 0 | 8 |
| Çifte Çağla | 9,820 | 36 | 19.4% | 0 | 0 |
| Rastgele Remzi | 10,945 | 36 | 22.2% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,968 | 4 | 25.0% | 0 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,335 | 32 | 31.2% | 4 | 0 |
| Cesur Cemal | 8,805 | 31 | 3.2% | 4 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 6 | 35 |
| Mantıklı Mehmet | 9,645 | 36 | 47.2% | 4 | 0 |
| Değerci Deniz | 8,800 | 54 | 14.8% | 6 | 0 |
| Stratejik Selin | 9,265 | 39 | 20.5% | 6 | 9 |
| Plase Pınar | 9,880 | 17 | 64.7% | 4 | 19 |
| Dengeli Derya | 9,270 | 30 | 20.0% | 6 | 24 |
| İkili İlhan | 9,555 | 30 | 13.3% | 4 | 6 |
| Sıralı Sibel | 11,065 | 36 | 22.2% | 4 | 0 |
| Üçlü Ümit | 10,209 | 25 | 24.0% | 4 | 11 |
| Çifte Çağla | 9,270 | 36 | 13.9% | 4 | 0 |
| Rastgele Remzi | 11,005 | 33 | 21.2% | 4 | 3 |
| Altılı Ayşe | 8,489 | 8 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,248 | 8 | 12.5% | 1 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,805 | 16 | 43.8% | 4 | 0 |
| Cesur Cemal | 9,200 | 16 | 0.0% | 4 | 0 |
| Bitik Bilal | 14,302 | 21 | 38.1% | 6 | 0 |
| Mantıklı Mehmet | 9,732 | 16 | 43.8% | 4 | 0 |
| Değerci Deniz | 11,235 | 12 | 16.7% | 2 | 0 |
| Stratejik Selin | 11,481 | 12 | 16.7% | 2 | 0 |
| Plase Pınar | 10,062 | 10 | 80.0% | 4 | 6 |
| Dengeli Derya | 9,650 | 7 | 0.0% | 2 | 5 |
| İkili İlhan | 10,545 | 11 | 18.2% | 4 | 5 |
| Sıralı Sibel | 9,532 | 16 | 12.5% | 4 | 0 |
| Üçlü Ümit | 9,650 | 7 | 0.0% | 4 | 9 |
| Çifte Çağla | 9,712 | 16 | 18.8% | 4 | 0 |
| Rastgele Remzi | 9,775 | 14 | 21.4% | 4 | 2 |
| Altılı Ayşe | 9,578 | 6 | 16.7% | 1 | 0 |
| Kuponcu Kemal | 9,628 | 6 | 16.7% | 1 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,935 | 61 | 44.3% | 0 | 0 |
| Cesur Cemal | 7,778 | 58 | 1.7% | 0 | 0 |
| Bitik Bilal | 13,580 | 24 | 50.0% | 0 | 0 |
| Mantıklı Mehmet | 9,622 | 61 | 41.0% | 0 | 0 |
| Değerci Deniz | 9,770 | 9 | 11.1% | 0 | 0 |
| Stratejik Selin | 9,994 | 9 | 11.1% | 0 | 0 |
| Plase Pınar | 9,942 | 37 | 56.8% | 0 | 24 |
| Dengeli Derya | 9,700 | 6 | 0.0% | 0 | 3 |
| İkili İlhan | 10,062 | 55 | 14.5% | 0 | 6 |
| Sıralı Sibel | 9,068 | 61 | 9.8% | 0 | 0 |
| Üçlü Ümit | 9,222 | 32 | 6.2% | 0 | 29 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 7,985 | 61 | 6.6% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 14 | 3 | 2 | 124.60 |
| 3'LÜ GANYAN | Kuponcu Kemal | 14 | 3 | 2 | 124.60 |
| 4'LÜ GANYAN | Altılı Ayşe | 8 | 1 | 1 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 8 | 1 | 1 | 69.12 |
| 5'Lİ GANYAN | Altılı Ayşe | 9 | 1 | 1 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 9 | 2 | 1 | 339.97 |
| 7'Lİ GANYAN | Altılı Ayşe | 3 | 0 | 1 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 3 | 0 | 1 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 6 | 1 | 1 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 6 | 1 | 1 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 22 | 1 | 10 | 11.30 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 13 | 0 | 6 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 10 | 0 | 3 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 10 | 0 | 3 | 0.00 |
