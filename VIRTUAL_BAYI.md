# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,600 (36) | 9,600 (36) | 9,600 (36) | 9,632 (40) | 9,292 (40) | 9,762 (24) | 9,355 (94) |
| Cesur Cemal | 9,940 (36) | 9,940 (36) | 9,940 (36) | 9,740 (40) | 9,385 (39) | 9,780 (24) | 7,562 (91) |
| Bitik Bilal | 12,474 (52) | 12,474 (52) | 12,474 (52) | 12,630 (58) | 0 (10) | 0 (29) | 11,870 (36) |
| Mantıklı Mehmet | 9,330 (36) | 9,330 (36) | 9,415 (36) | 9,562 (44) | 9,450 (44) | 9,690 (24) | 8,898 (94) |
| Değerci Deniz | 9,720 (10) | 10,235 (10) | 9,620 (12) | 10,130 (17) | 8,200 (66) | 11,420 (18) | 10,330 (13) |
| Stratejik Selin | 9,863 (10) | 10,089 (10) | 9,639 (12) | 10,143 (16) | 7,842 (50) | 11,580 (18) | 10,510 (13) |
| Plase Pınar | 9,822 (20) | 9,815 (19) | 9,840 (21) | 9,745 (25) | 9,802 (22) | 10,032 (16) | 9,592 (61) |
| Dengeli Derya | 10,005 (5) | 9,920 (5) | 9,650 (7) | 9,550 (9) | 8,820 (39) | 9,665 (10) | 9,650 (7) |
| İkili İlhan | 9,038 (29) | 9,038 (29) | 9,220 (29) | 9,280 (37) | 9,252 (38) | 10,588 (19) | 9,110 (88) |
| Sıralı Sibel | 9,618 (36) | 9,420 (36) | 9,618 (36) | 9,522 (44) | 10,665 (44) | 9,552 (24) | 7,882 (94) |
| Üçlü Ümit | 9,910 (27) | 9,910 (27) | 9,374 (28) | 9,553 (36) | 9,959 (30) | 9,617 (14) | 8,738 (48) |
| Çifte Çağla | 9,495 (36) | 9,245 (36) | 9,430 (36) | 9,420 (44) | 8,870 (44) | 10,188 (24) | 10,000 (0) |
| Rastgele Remzi | 10,975 (36) | 10,975 (36) | 10,975 (36) | 11,650 (44) | 11,460 (40) | 10,230 (21) | 7,028 (94) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 8,109 (10) | 9,011 (9) | 10,000 (0) |
| Kuponcu Kemal | 9,781 (5) | 9,781 (5) | 9,781 (5) | 9,781 (5) | 9,061 (9) | 8,908 (10) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,600 | 36 | 50.0% | 0 | 0 |
| Cesur Cemal | 9,940 | 36 | 8.3% | 0 | 0 |
| Bitik Bilal | 12,474 | 52 | 42.3% | 0 | 0 |
| Mantıklı Mehmet | 9,330 | 36 | 41.7% | 0 | 0 |
| Değerci Deniz | 9,720 | 10 | 10.0% | 0 | 0 |
| Stratejik Selin | 9,863 | 10 | 10.0% | 0 | 0 |
| Plase Pınar | 9,822 | 20 | 65.0% | 0 | 16 |
| Dengeli Derya | 10,005 | 5 | 20.0% | 0 | 5 |
| İkili İlhan | 9,038 | 29 | 10.3% | 0 | 7 |
| Sıralı Sibel | 9,618 | 36 | 16.7% | 0 | 0 |
| Üçlü Ümit | 9,910 | 27 | 18.5% | 0 | 9 |
| Çifte Çağla | 9,495 | 36 | 13.9% | 0 | 0 |
| Rastgele Remzi | 10,975 | 36 | 25.0% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,781 | 5 | 20.0% | 1 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,600 | 36 | 50.0% | 0 | 0 |
| Cesur Cemal | 9,940 | 36 | 8.3% | 0 | 0 |
| Bitik Bilal | 12,474 | 52 | 42.3% | 0 | 0 |
| Mantıklı Mehmet | 9,330 | 36 | 41.7% | 0 | 0 |
| Değerci Deniz | 10,235 | 10 | 20.0% | 0 | 0 |
| Stratejik Selin | 10,089 | 10 | 20.0% | 0 | 0 |
| Plase Pınar | 9,815 | 19 | 63.2% | 0 | 17 |
| Dengeli Derya | 9,920 | 5 | 20.0% | 0 | 5 |
| İkili İlhan | 9,038 | 29 | 10.3% | 0 | 7 |
| Sıralı Sibel | 9,420 | 36 | 13.9% | 0 | 0 |
| Üçlü Ümit | 9,910 | 27 | 18.5% | 0 | 9 |
| Çifte Çağla | 9,245 | 36 | 11.1% | 0 | 0 |
| Rastgele Remzi | 10,975 | 36 | 25.0% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,781 | 5 | 20.0% | 1 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,600 | 36 | 50.0% | 0 | 0 |
| Cesur Cemal | 9,940 | 36 | 8.3% | 0 | 0 |
| Bitik Bilal | 12,474 | 52 | 42.3% | 0 | 0 |
| Mantıklı Mehmet | 9,415 | 36 | 44.4% | 0 | 0 |
| Değerci Deniz | 9,620 | 12 | 8.3% | 0 | 0 |
| Stratejik Selin | 9,639 | 12 | 8.3% | 0 | 0 |
| Plase Pınar | 9,840 | 21 | 66.7% | 0 | 15 |
| Dengeli Derya | 9,650 | 7 | 0.0% | 0 | 5 |
| İkili İlhan | 9,220 | 29 | 13.8% | 0 | 7 |
| Sıralı Sibel | 9,618 | 36 | 16.7% | 0 | 0 |
| Üçlü Ümit | 9,374 | 28 | 10.7% | 0 | 8 |
| Çifte Çağla | 9,430 | 36 | 13.9% | 0 | 0 |
| Rastgele Remzi | 10,975 | 36 | 25.0% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,781 | 5 | 20.0% | 1 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,632 | 40 | 52.5% | 0 | 0 |
| Cesur Cemal | 9,740 | 40 | 7.5% | 0 | 0 |
| Bitik Bilal | 12,630 | 58 | 43.1% | 0 | 0 |
| Mantıklı Mehmet | 9,562 | 44 | 50.0% | 0 | 0 |
| Değerci Deniz | 10,130 | 17 | 17.6% | 0 | 0 |
| Stratejik Selin | 10,143 | 16 | 18.8% | 0 | 0 |
| Plase Pınar | 9,745 | 25 | 64.0% | 0 | 19 |
| Dengeli Derya | 9,550 | 9 | 0.0% | 0 | 8 |
| İkili İlhan | 9,280 | 37 | 16.2% | 0 | 7 |
| Sıralı Sibel | 9,522 | 44 | 15.9% | 0 | 0 |
| Üçlü Ümit | 9,553 | 36 | 16.7% | 0 | 8 |
| Çifte Çağla | 9,420 | 44 | 15.9% | 0 | 0 |
| Rastgele Remzi | 11,650 | 44 | 25.0% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,781 | 5 | 20.0% | 1 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,292 | 40 | 32.5% | 4 | 0 |
| Cesur Cemal | 9,385 | 39 | 7.7% | 4 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 6 | 47 |
| Mantıklı Mehmet | 9,450 | 44 | 43.2% | 4 | 0 |
| Değerci Deniz | 8,200 | 66 | 12.1% | 6 | 0 |
| Stratejik Selin | 7,842 | 50 | 16.0% | 6 | 10 |
| Plase Pınar | 9,802 | 22 | 63.6% | 4 | 22 |
| Dengeli Derya | 8,820 | 39 | 15.4% | 6 | 27 |
| İkili İlhan | 9,252 | 38 | 13.2% | 4 | 6 |
| Sıralı Sibel | 10,665 | 44 | 18.2% | 4 | 0 |
| Üçlü Ümit | 9,959 | 30 | 20.0% | 4 | 14 |
| Çifte Çağla | 8,870 | 44 | 11.4% | 4 | 0 |
| Rastgele Remzi | 11,460 | 40 | 22.5% | 4 | 4 |
| Altılı Ayşe | 8,109 | 10 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,061 | 9 | 11.1% | 2 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,762 | 24 | 41.7% | 4 | 0 |
| Cesur Cemal | 9,780 | 24 | 8.3% | 4 | 0 |
| Bitik Bilal | 0 | 29 | 27.6% | 6 | 4 |
| Mantıklı Mehmet | 9,690 | 24 | 41.7% | 4 | 0 |
| Değerci Deniz | 11,420 | 18 | 22.2% | 2 | 0 |
| Stratejik Selin | 11,580 | 18 | 22.2% | 2 | 0 |
| Plase Pınar | 10,032 | 16 | 75.0% | 4 | 8 |
| Dengeli Derya | 9,665 | 10 | 20.0% | 2 | 8 |
| İkili İlhan | 10,588 | 19 | 21.1% | 4 | 5 |
| Sıralı Sibel | 9,552 | 24 | 12.5% | 4 | 0 |
| Üçlü Ümit | 9,617 | 14 | 7.1% | 4 | 10 |
| Çifte Çağla | 10,188 | 24 | 16.7% | 4 | 0 |
| Rastgele Remzi | 10,230 | 21 | 23.8% | 4 | 3 |
| Altılı Ayşe | 9,011 | 9 | 11.1% | 2 | 0 |
| Kuponcu Kemal | 8,908 | 10 | 10.0% | 1 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,355 | 94 | 35.1% | 0 | 0 |
| Cesur Cemal | 7,562 | 91 | 4.4% | 0 | 0 |
| Bitik Bilal | 11,870 | 36 | 38.9% | 0 | 0 |
| Mantıklı Mehmet | 8,898 | 94 | 34.0% | 0 | 0 |
| Değerci Deniz | 10,330 | 13 | 23.1% | 0 | 0 |
| Stratejik Selin | 10,510 | 13 | 23.1% | 0 | 0 |
| Plase Pınar | 9,592 | 61 | 52.5% | 0 | 33 |
| Dengeli Derya | 9,650 | 7 | 0.0% | 0 | 6 |
| İkili İlhan | 9,110 | 88 | 12.5% | 0 | 6 |
| Sıralı Sibel | 7,882 | 94 | 7.4% | 0 | 0 |
| Üçlü Ümit | 8,738 | 48 | 6.2% | 0 | 46 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 7,028 | 94 | 7.4% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 22 | 4 | 2 | 160.90 |
| 3'LÜ GANYAN | Kuponcu Kemal | 22 | 4 | 2 | 160.90 |
| 4'LÜ GANYAN | Altılı Ayşe | 12 | 1 | 1 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 12 | 2 | 1 | 792.39 |
| 5'Lİ GANYAN | Altılı Ayşe | 14 | 1 | 1 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 14 | 3 | 1 | 2,102.69 |
| 7'Lİ GANYAN | Altılı Ayşe | 4 | 0 | 1 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 4 | 0 | 1 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 10 | 1 | 1 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 10 | 1 | 1 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 41 | 6 | 7 | 56.40 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 26 | 0 | 5 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 19 | 0 | 3 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 19 | 0 | 3 | 0.00 |
