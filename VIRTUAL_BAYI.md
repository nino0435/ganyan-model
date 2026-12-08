# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,710 (32) | 9,710 (32) | 9,710 (32) | 9,742 (36) | 9,340 (36) | 9,810 (20) | 9,720 (77) |
| Cesur Cemal | 9,780 (32) | 9,780 (32) | 9,780 (32) | 9,580 (36) | 9,585 (35) | 9,980 (20) | 7,410 (74) |
| Bitik Bilal | 11,825 (46) | 11,825 (46) | 11,825 (46) | 11,898 (52) | 0 (10) | 8,002 (27) | 15,020 (30) |
| Mantıklı Mehmet | 9,440 (32) | 9,440 (32) | 9,525 (32) | 9,672 (40) | 9,650 (40) | 9,738 (20) | 9,175 (77) |
| Değerci Deniz | 9,720 (10) | 10,235 (10) | 9,620 (12) | 9,938 (16) | 8,500 (60) | 11,135 (14) | 10,188 (11) |
| Stratejik Selin | 9,863 (10) | 10,089 (10) | 9,639 (12) | 9,974 (15) | 8,524 (45) | 11,307 (14) | 10,390 (11) |
| Plase Pınar | 9,775 (17) | 9,768 (16) | 9,792 (18) | 9,698 (22) | 9,850 (20) | 10,032 (13) | 9,662 (49) |
| Dengeli Derya | 10,005 (5) | 9,920 (5) | 9,650 (7) | 9,550 (9) | 9,020 (35) | 9,600 (8) | 9,650 (7) |
| İkili İlhan | 9,140 (25) | 9,140 (25) | 9,322 (25) | 9,382 (33) | 9,355 (34) | 10,690 (15) | 9,542 (71) |
| Sıralı Sibel | 9,818 (32) | 9,620 (32) | 9,818 (32) | 9,722 (40) | 10,865 (40) | 9,752 (20) | 8,268 (77) |
| Üçlü Ümit | 10,110 (23) | 10,110 (23) | 9,574 (24) | 9,753 (32) | 10,109 (27) | 9,817 (10) | 9,088 (41) |
| Çifte Çağla | 9,695 (32) | 9,445 (32) | 9,630 (32) | 9,620 (40) | 9,070 (40) | 10,388 (20) | 10,000 (0) |
| Rastgele Remzi | 10,602 (32) | 10,602 (32) | 10,602 (32) | 11,278 (40) | 11,338 (37) | 10,108 (18) | 7,788 (77) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 8,289 (9) | 9,211 (8) | 10,000 (0) |
| Kuponcu Kemal | 9,781 (5) | 9,781 (5) | 9,781 (5) | 9,781 (5) | 9,061 (9) | 9,268 (8) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,710 | 32 | 53.1% | 0 | 0 |
| Cesur Cemal | 9,780 | 32 | 6.2% | 0 | 0 |
| Bitik Bilal | 11,825 | 46 | 45.7% | 0 | 0 |
| Mantıklı Mehmet | 9,440 | 32 | 43.8% | 0 | 0 |
| Değerci Deniz | 9,720 | 10 | 10.0% | 0 | 0 |
| Stratejik Selin | 9,863 | 10 | 10.0% | 0 | 0 |
| Plase Pınar | 9,775 | 17 | 64.7% | 0 | 15 |
| Dengeli Derya | 10,005 | 5 | 20.0% | 0 | 5 |
| İkili İlhan | 9,140 | 25 | 8.0% | 0 | 7 |
| Sıralı Sibel | 9,818 | 32 | 18.8% | 0 | 0 |
| Üçlü Ümit | 10,110 | 23 | 21.7% | 0 | 9 |
| Çifte Çağla | 9,695 | 32 | 15.6% | 0 | 0 |
| Rastgele Remzi | 10,602 | 32 | 21.9% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,781 | 5 | 20.0% | 0 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,710 | 32 | 53.1% | 0 | 0 |
| Cesur Cemal | 9,780 | 32 | 6.2% | 0 | 0 |
| Bitik Bilal | 11,825 | 46 | 45.7% | 0 | 0 |
| Mantıklı Mehmet | 9,440 | 32 | 43.8% | 0 | 0 |
| Değerci Deniz | 10,235 | 10 | 20.0% | 0 | 0 |
| Stratejik Selin | 10,089 | 10 | 20.0% | 0 | 0 |
| Plase Pınar | 9,768 | 16 | 62.5% | 0 | 16 |
| Dengeli Derya | 9,920 | 5 | 20.0% | 0 | 5 |
| İkili İlhan | 9,140 | 25 | 8.0% | 0 | 7 |
| Sıralı Sibel | 9,620 | 32 | 15.6% | 0 | 0 |
| Üçlü Ümit | 10,110 | 23 | 21.7% | 0 | 9 |
| Çifte Çağla | 9,445 | 32 | 12.5% | 0 | 0 |
| Rastgele Remzi | 10,602 | 32 | 21.9% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,781 | 5 | 20.0% | 0 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,710 | 32 | 53.1% | 0 | 0 |
| Cesur Cemal | 9,780 | 32 | 6.2% | 0 | 0 |
| Bitik Bilal | 11,825 | 46 | 45.7% | 0 | 0 |
| Mantıklı Mehmet | 9,525 | 32 | 46.9% | 0 | 0 |
| Değerci Deniz | 9,620 | 12 | 8.3% | 0 | 0 |
| Stratejik Selin | 9,639 | 12 | 8.3% | 0 | 0 |
| Plase Pınar | 9,792 | 18 | 66.7% | 0 | 14 |
| Dengeli Derya | 9,650 | 7 | 0.0% | 0 | 5 |
| İkili İlhan | 9,322 | 25 | 12.0% | 0 | 7 |
| Sıralı Sibel | 9,818 | 32 | 18.8% | 0 | 0 |
| Üçlü Ümit | 9,574 | 24 | 12.5% | 0 | 8 |
| Çifte Çağla | 9,630 | 32 | 15.6% | 0 | 0 |
| Rastgele Remzi | 10,602 | 32 | 21.9% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,781 | 5 | 20.0% | 0 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,742 | 36 | 55.6% | 0 | 0 |
| Cesur Cemal | 9,580 | 36 | 5.6% | 0 | 0 |
| Bitik Bilal | 11,898 | 52 | 46.2% | 0 | 0 |
| Mantıklı Mehmet | 9,672 | 40 | 52.5% | 0 | 0 |
| Değerci Deniz | 9,938 | 16 | 12.5% | 0 | 0 |
| Stratejik Selin | 9,974 | 15 | 13.3% | 0 | 0 |
| Plase Pınar | 9,698 | 22 | 63.6% | 0 | 18 |
| Dengeli Derya | 9,550 | 9 | 0.0% | 0 | 7 |
| İkili İlhan | 9,382 | 33 | 15.2% | 0 | 7 |
| Sıralı Sibel | 9,722 | 40 | 17.5% | 0 | 0 |
| Üçlü Ümit | 9,753 | 32 | 18.8% | 0 | 8 |
| Çifte Çağla | 9,620 | 40 | 17.5% | 0 | 0 |
| Rastgele Remzi | 11,278 | 40 | 22.5% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 9,781 | 5 | 20.0% | 0 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,340 | 36 | 33.3% | 4 | 0 |
| Cesur Cemal | 9,585 | 35 | 8.6% | 4 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 6 | 41 |
| Mantıklı Mehmet | 9,650 | 40 | 47.5% | 4 | 0 |
| Değerci Deniz | 8,500 | 60 | 13.3% | 6 | 0 |
| Stratejik Selin | 8,524 | 45 | 17.8% | 6 | 9 |
| Plase Pınar | 9,850 | 20 | 65.0% | 4 | 20 |
| Dengeli Derya | 9,020 | 35 | 17.1% | 6 | 25 |
| İkili İlhan | 9,355 | 34 | 11.8% | 4 | 6 |
| Sıralı Sibel | 10,865 | 40 | 20.0% | 4 | 0 |
| Üçlü Ümit | 10,109 | 27 | 22.2% | 4 | 13 |
| Çifte Çağla | 9,070 | 40 | 12.5% | 4 | 0 |
| Rastgele Remzi | 11,338 | 37 | 21.6% | 4 | 3 |
| Altılı Ayşe | 8,289 | 9 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,061 | 9 | 11.1% | 1 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,810 | 20 | 45.0% | 4 | 0 |
| Cesur Cemal | 9,980 | 20 | 10.0% | 4 | 0 |
| Bitik Bilal | 8,002 | 27 | 29.6% | 6 | 0 |
| Mantıklı Mehmet | 9,738 | 20 | 45.0% | 4 | 0 |
| Değerci Deniz | 11,135 | 14 | 14.3% | 4 | 0 |
| Stratejik Selin | 11,307 | 14 | 14.3% | 4 | 0 |
| Plase Pınar | 10,032 | 13 | 76.9% | 4 | 7 |
| Dengeli Derya | 9,600 | 8 | 0.0% | 4 | 6 |
| İkili İlhan | 10,690 | 15 | 20.0% | 4 | 5 |
| Sıralı Sibel | 9,752 | 20 | 15.0% | 4 | 0 |
| Üçlü Ümit | 9,817 | 10 | 10.0% | 4 | 10 |
| Çifte Çağla | 10,388 | 20 | 20.0% | 4 | 0 |
| Rastgele Remzi | 10,108 | 18 | 22.2% | 4 | 2 |
| Altılı Ayşe | 9,211 | 8 | 12.5% | 1 | 0 |
| Kuponcu Kemal | 9,268 | 8 | 12.5% | 1 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,720 | 77 | 39.0% | 0 | 0 |
| Cesur Cemal | 7,410 | 74 | 2.7% | 0 | 0 |
| Bitik Bilal | 15,020 | 30 | 46.7% | 0 | 0 |
| Mantıklı Mehmet | 9,175 | 77 | 36.4% | 0 | 0 |
| Değerci Deniz | 10,188 | 11 | 18.2% | 0 | 0 |
| Stratejik Selin | 10,390 | 11 | 18.2% | 0 | 0 |
| Plase Pınar | 9,662 | 49 | 53.1% | 0 | 28 |
| Dengeli Derya | 9,650 | 7 | 0.0% | 0 | 4 |
| İkili İlhan | 9,542 | 71 | 12.7% | 0 | 6 |
| Sıralı Sibel | 8,268 | 77 | 7.8% | 0 | 0 |
| Üçlü Ümit | 9,088 | 41 | 7.3% | 0 | 36 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 7,788 | 77 | 7.8% | 0 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 18 | 3 | 2 | 124.60 |
| 3'LÜ GANYAN | Kuponcu Kemal | 18 | 3 | 2 | 124.60 |
| 4'LÜ GANYAN | Altılı Ayşe | 10 | 1 | 1 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 10 | 1 | 1 | 69.12 |
| 5'Lİ GANYAN | Altılı Ayşe | 11 | 1 | 2 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 11 | 2 | 2 | 339.97 |
| 7'Lİ GANYAN | Altılı Ayşe | 3 | 0 | 1 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 3 | 0 | 1 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 8 | 1 | 1 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 8 | 1 | 1 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 32 | 4 | 9 | 43.60 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 18 | 0 | 9 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 13 | 0 | 6 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 13 | 0 | 6 | 0.00 |
