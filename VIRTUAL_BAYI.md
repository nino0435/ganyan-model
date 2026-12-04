# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,818 (16) | 9,818 (16) | 9,818 (16) | 9,850 (20) | 9,338 (24) | 9,808 (8) | 9,815 (30) |
| Cesur Cemal | 10,580 (16) | 10,580 (16) | 10,580 (16) | 10,380 (20) | 9,255 (22) | 9,650 (7) | 9,278 (28) |
| Bitik Bilal | 10,680 (24) | 10,680 (24) | 10,680 (24) | 10,752 (30) | 0 (10) | 13,422 (10) | 7,055 (12) |
| Mantıklı Mehmet | 9,725 (16) | 9,725 (16) | 9,810 (16) | 9,955 (24) | 9,612 (28) | 9,735 (8) | 9,675 (30) |
| Değerci Deniz | 9,850 (3) | 10,265 (5) | 9,750 (5) | 9,550 (9) | 9,015 (41) | 11,285 (11) | 9,870 (7) |
| Stratejik Selin | 9,810 (3) | 10,043 (5) | 9,628 (5) | 9,479 (8) | 9,160 (29) | 11,567 (11) | 10,115 (7) |
| Plase Pınar | 9,942 (7) | 9,942 (7) | 9,962 (8) | 9,922 (12) | 9,920 (14) | 9,978 (5) | 9,958 (19) |
| Dengeli Derya | 9,950 (1) | 10,070 (2) | 9,900 (2) | 9,800 (4) | 9,408 (25) | 9,700 (6) | 9,750 (5) |
| İkili İlhan | 9,690 (14) | 9,690 (14) | 9,690 (14) | 9,470 (22) | 9,755 (26) | 10,795 (6) | 10,010 (28) |
| Sıralı Sibel | 10,095 (16) | 10,095 (16) | 10,095 (16) | 10,000 (24) | 11,132 (28) | 9,600 (8) | 10,095 (30) |
| Üçlü Ümit | 10,343 (12) | 10,293 (13) | 9,807 (13) | 9,986 (21) | 10,409 (21) | 9,800 (4) | 9,922 (18) |
| Çifte Çağla | 9,962 (16) | 9,898 (16) | 9,898 (16) | 9,888 (24) | 9,485 (28) | 9,802 (8) | 10,000 (0) |
| Rastgele Remzi | 10,380 (16) | 10,380 (16) | 10,380 (16) | 11,055 (24) | 11,025 (26) | 9,795 (7) | 8,500 (30) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 8,889 (6) | 9,620 (2) | 10,000 (0) |
| Kuponcu Kemal | 9,820 (1) | 9,820 (1) | 9,820 (1) | 9,820 (1) | 9,060 (5) | 9,820 (1) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,818 | 16 | 50.0% | 4 | 0 |
| Cesur Cemal | 10,580 | 16 | 12.5% | 4 | 0 |
| Bitik Bilal | 10,680 | 24 | 45.8% | 5 | 0 |
| Mantıklı Mehmet | 9,725 | 16 | 43.8% | 4 | 0 |
| Değerci Deniz | 9,850 | 3 | 0.0% | 3 | 0 |
| Stratejik Selin | 9,810 | 3 | 0.0% | 3 | 0 |
| Plase Pınar | 9,942 | 7 | 71.4% | 4 | 9 |
| Dengeli Derya | 9,950 | 1 | 0.0% | 3 | 2 |
| İkili İlhan | 9,690 | 14 | 14.3% | 4 | 2 |
| Sıralı Sibel | 10,095 | 16 | 18.8% | 4 | 0 |
| Üçlü Ümit | 10,343 | 12 | 33.3% | 4 | 4 |
| Çifte Çağla | 9,962 | 16 | 18.8% | 4 | 0 |
| Rastgele Remzi | 10,380 | 16 | 18.8% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,820 | 1 | 0.0% | 1 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,818 | 16 | 50.0% | 4 | 0 |
| Cesur Cemal | 10,580 | 16 | 12.5% | 4 | 0 |
| Bitik Bilal | 10,680 | 24 | 45.8% | 5 | 0 |
| Mantıklı Mehmet | 9,725 | 16 | 43.8% | 4 | 0 |
| Değerci Deniz | 10,265 | 5 | 20.0% | 3 | 0 |
| Stratejik Selin | 10,043 | 5 | 20.0% | 3 | 0 |
| Plase Pınar | 9,942 | 7 | 71.4% | 4 | 9 |
| Dengeli Derya | 10,070 | 2 | 50.0% | 3 | 3 |
| İkili İlhan | 9,690 | 14 | 14.3% | 4 | 2 |
| Sıralı Sibel | 10,095 | 16 | 18.8% | 4 | 0 |
| Üçlü Ümit | 10,293 | 13 | 30.8% | 4 | 3 |
| Çifte Çağla | 9,898 | 16 | 18.8% | 4 | 0 |
| Rastgele Remzi | 10,380 | 16 | 18.8% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,820 | 1 | 0.0% | 1 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,818 | 16 | 50.0% | 4 | 0 |
| Cesur Cemal | 10,580 | 16 | 12.5% | 4 | 0 |
| Bitik Bilal | 10,680 | 24 | 45.8% | 5 | 0 |
| Mantıklı Mehmet | 9,810 | 16 | 50.0% | 4 | 0 |
| Değerci Deniz | 9,750 | 5 | 0.0% | 3 | 0 |
| Stratejik Selin | 9,628 | 5 | 0.0% | 3 | 0 |
| Plase Pınar | 9,962 | 8 | 75.0% | 4 | 8 |
| Dengeli Derya | 9,900 | 2 | 0.0% | 3 | 3 |
| İkili İlhan | 9,690 | 14 | 14.3% | 4 | 2 |
| Sıralı Sibel | 10,095 | 16 | 18.8% | 4 | 0 |
| Üçlü Ümit | 9,807 | 13 | 15.4% | 4 | 3 |
| Çifte Çağla | 9,898 | 16 | 18.8% | 4 | 0 |
| Rastgele Remzi | 10,380 | 16 | 18.8% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,820 | 1 | 0.0% | 1 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,850 | 20 | 55.0% | 4 | 0 |
| Cesur Cemal | 10,380 | 20 | 10.0% | 4 | 0 |
| Bitik Bilal | 10,752 | 30 | 46.7% | 5 | 0 |
| Mantıklı Mehmet | 9,955 | 24 | 58.3% | 4 | 0 |
| Değerci Deniz | 9,550 | 9 | 0.0% | 4 | 0 |
| Stratejik Selin | 9,479 | 8 | 0.0% | 4 | 0 |
| Plase Pınar | 9,922 | 12 | 75.0% | 4 | 12 |
| Dengeli Derya | 9,800 | 4 | 0.0% | 4 | 5 |
| İkili İlhan | 9,470 | 22 | 13.6% | 4 | 2 |
| Sıralı Sibel | 10,000 | 24 | 16.7% | 4 | 0 |
| Üçlü Ümit | 9,986 | 21 | 23.8% | 4 | 3 |
| Çifte Çağla | 9,888 | 24 | 20.8% | 4 | 0 |
| Rastgele Remzi | 11,055 | 24 | 20.8% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,820 | 1 | 0.0% | 1 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,338 | 24 | 20.8% | 0 | 0 |
| Cesur Cemal | 9,255 | 22 | 4.5% | 1 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 0 | 24 |
| Mantıklı Mehmet | 9,612 | 28 | 42.9% | 0 | 0 |
| Değerci Deniz | 9,015 | 41 | 14.6% | 1 | 0 |
| Stratejik Selin | 9,160 | 29 | 20.7% | 1 | 6 |
| Plase Pınar | 9,920 | 14 | 64.3% | 0 | 14 |
| Dengeli Derya | 9,408 | 25 | 20.0% | 1 | 16 |
| İkili İlhan | 9,755 | 26 | 15.4% | 0 | 2 |
| Sıralı Sibel | 11,132 | 28 | 21.4% | 0 | 0 |
| Üçlü Ümit | 10,409 | 21 | 28.6% | 0 | 7 |
| Çifte Çağla | 9,485 | 28 | 14.3% | 0 | 0 |
| Rastgele Remzi | 11,025 | 26 | 19.2% | 0 | 2 |
| Altılı Ayşe | 8,889 | 6 | 0.0% | 0 | 0 |
| Kuponcu Kemal | 9,060 | 5 | 0.0% | 1 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,808 | 8 | 25.0% | 0 | 0 |
| Cesur Cemal | 9,650 | 7 | 0.0% | 1 | 0 |
| Bitik Bilal | 13,422 | 10 | 20.0% | 0 | 0 |
| Mantıklı Mehmet | 9,735 | 8 | 25.0% | 0 | 0 |
| Değerci Deniz | 11,285 | 11 | 18.2% | 0 | 0 |
| Stratejik Selin | 11,567 | 11 | 18.2% | 0 | 0 |
| Plase Pınar | 9,978 | 5 | 80.0% | 0 | 3 |
| Dengeli Derya | 9,700 | 6 | 0.0% | 0 | 5 |
| İkili İlhan | 10,795 | 6 | 33.3% | 0 | 2 |
| Sıralı Sibel | 9,600 | 8 | 0.0% | 0 | 0 |
| Üçlü Ümit | 9,800 | 4 | 0.0% | 0 | 4 |
| Çifte Çağla | 9,802 | 8 | 12.5% | 0 | 0 |
| Rastgele Remzi | 9,795 | 7 | 14.3% | 0 | 1 |
| Altılı Ayşe | 9,620 | 2 | 0.0% | 0 | 0 |
| Kuponcu Kemal | 9,820 | 1 | 0.0% | 1 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,815 | 30 | 40.0% | 1 | 0 |
| Cesur Cemal | 9,278 | 28 | 3.6% | 1 | 0 |
| Bitik Bilal | 7,055 | 12 | 33.3% | 0 | 0 |
| Mantıklı Mehmet | 9,675 | 30 | 36.7% | 1 | 0 |
| Değerci Deniz | 9,870 | 7 | 14.3% | 0 | 0 |
| Stratejik Selin | 10,115 | 7 | 14.3% | 0 | 0 |
| Plase Pınar | 9,958 | 19 | 52.6% | 1 | 11 |
| Dengeli Derya | 9,750 | 5 | 0.0% | 0 | 2 |
| İkili İlhan | 10,010 | 28 | 14.3% | 1 | 2 |
| Sıralı Sibel | 10,095 | 30 | 10.0% | 1 | 0 |
| Üçlü Ümit | 9,922 | 18 | 11.1% | 1 | 12 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 8,500 | 30 | 0.0% | 1 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 6 | 1 | 1 | 24.40 |
| 3'LÜ GANYAN | Kuponcu Kemal | 6 | 1 | 1 | 24.40 |
| 4'LÜ GANYAN | Altılı Ayşe | 3 | 1 | 1 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 3 | 1 | 1 | 69.12 |
| 5'Lİ GANYAN | Altılı Ayşe | 4 | 1 | 1 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 4 | 1 | 1 | 205.20 |
| 7'Lİ GANYAN | Altılı Ayşe | 1 | 0 | 1 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 1 | 0 | 1 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 2 | 1 | 1 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 2 | 1 | 1 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 10 | 1 | 1 | 11.30 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 6 | 0 | 1 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 4 | 0 | 1 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 4 | 0 | 1 | 0.00 |
