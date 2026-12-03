# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), yedi paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B / B-v10** sabah erken AGF + `fund_06` / `v10_hlb` (B-v10 3 Aralık 2026'da eklendi), **C-canlı** her koşudan önce `v10_hlb` ile tekil koşu tavsiyesi (altılı/çifte yok, Bitik günde ilk 6 koşu; 3 Aralık 2026'da eklendi). Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. A izlerinde altılı yalnız ilk ayak saatine kadarki veriyle kurulur (Altılı Ayşe bu yüzden oynayamaz); sonraki ayakların kapanış verisiyle kurulmuş eski A izi kuponları sayılmaz. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah | B-v10 | C-canlı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,820 (12) | 9,820 (12) | 9,820 (12) | 9,852 (16) | 9,382 (20) | 9,852 (4) | 9,950 (16) |
| Cesur Cemal | 10,780 (12) | 10,780 (12) | 10,780 (12) | 10,580 (16) | 9,405 (19) | 9,800 (4) | 9,928 (15) |
| Bitik Bilal | 10,375 (18) | 10,375 (18) | 10,375 (18) | 10,448 (24) | 0 (10) | 9,252 (5) | 10,205 (6) |
| Mantıklı Mehmet | 9,728 (12) | 9,728 (12) | 9,812 (12) | 9,958 (20) | 9,812 (24) | 9,935 (4) | 10,020 (16) |
| Değerci Deniz | 9,900 (2) | 10,365 (3) | 9,800 (4) | 9,700 (6) | 8,805 (35) | 11,365 (5) | 9,850 (3) |
| Stratejik Selin | 9,896 (2) | 10,186 (3) | 9,697 (4) | 9,600 (5) | 8,206 (25) | 11,402 (5) | 9,870 (3) |
| Plase Pınar | 9,940 (6) | 9,940 (6) | 9,960 (7) | 9,920 (11) | 9,968 (12) | 10,022 (2) | 10,010 (10) |
| Dengeli Derya | 10,000 (0) | 10,120 (1) | 9,950 (1) | 9,900 (2) | 9,420 (21) | 9,850 (3) | 9,900 (2) |
| İkili İlhan | 9,840 (11) | 9,840 (11) | 9,840 (11) | 9,620 (19) | 9,905 (23) | 10,652 (3) | 9,590 (15) |
| Sıralı Sibel | 10,122 (12) | 10,122 (12) | 10,122 (12) | 10,028 (20) | 11,332 (24) | 9,800 (4) | 9,850 (16) |
| Üçlü Ümit | 10,155 (9) | 10,105 (10) | 9,957 (10) | 9,797 (18) | 10,076 (18) | 9,900 (2) | 9,789 (11) |
| Çifte Çağla | 9,632 (12) | 9,895 (12) | 9,895 (12) | 9,885 (20) | 9,685 (24) | 10,002 (4) | 10,000 (0) |
| Rastgele Remzi | 10,580 (12) | 10,580 (12) | 10,580 (12) | 11,255 (20) | 11,030 (23) | 9,800 (4) | 9,200 (16) |
| Altılı Ayşe | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 9,069 (5) | 9,820 (1) | 10,000 (0) |
| Kuponcu Kemal | 10,000 (0) | 10,000 (0) | 10,000 (0) | 10,000 (0) | 9,060 (5) | 9,820 (1) | 10,000 (0) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,820 | 12 | 41.7% | 4 | 0 |
| Cesur Cemal | 10,780 | 12 | 16.7% | 4 | 0 |
| Bitik Bilal | 10,375 | 18 | 33.3% | 6 | 0 |
| Mantıklı Mehmet | 9,728 | 12 | 33.3% | 4 | 0 |
| Değerci Deniz | 9,900 | 2 | 0.0% | 1 | 0 |
| Stratejik Selin | 9,896 | 2 | 0.0% | 1 | 0 |
| Plase Pınar | 9,940 | 6 | 66.7% | 4 | 6 |
| Dengeli Derya | 10,000 | 0 | — | 1 | 2 |
| İkili İlhan | 9,840 | 11 | 18.2% | 4 | 1 |
| Sıralı Sibel | 10,122 | 12 | 16.7% | 4 | 0 |
| Üçlü Ümit | 10,155 | 9 | 33.3% | 4 | 3 |
| Çifte Çağla | 9,632 | 12 | 8.3% | 4 | 0 |
| Rastgele Remzi | 10,580 | 12 | 25.0% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 1 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,820 | 12 | 41.7% | 4 | 0 |
| Cesur Cemal | 10,780 | 12 | 16.7% | 4 | 0 |
| Bitik Bilal | 10,375 | 18 | 33.3% | 6 | 0 |
| Mantıklı Mehmet | 9,728 | 12 | 33.3% | 4 | 0 |
| Değerci Deniz | 10,365 | 3 | 33.3% | 2 | 0 |
| Stratejik Selin | 10,186 | 3 | 33.3% | 2 | 0 |
| Plase Pınar | 9,940 | 6 | 66.7% | 4 | 6 |
| Dengeli Derya | 10,120 | 1 | 100.0% | 2 | 2 |
| İkili İlhan | 9,840 | 11 | 18.2% | 4 | 1 |
| Sıralı Sibel | 10,122 | 12 | 16.7% | 4 | 0 |
| Üçlü Ümit | 10,105 | 10 | 30.0% | 4 | 2 |
| Çifte Çağla | 9,895 | 12 | 16.7% | 4 | 0 |
| Rastgele Remzi | 10,580 | 12 | 25.0% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 1 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,820 | 12 | 41.7% | 4 | 0 |
| Cesur Cemal | 10,780 | 12 | 16.7% | 4 | 0 |
| Bitik Bilal | 10,375 | 18 | 33.3% | 6 | 0 |
| Mantıklı Mehmet | 9,812 | 12 | 41.7% | 4 | 0 |
| Değerci Deniz | 9,800 | 4 | 0.0% | 1 | 0 |
| Stratejik Selin | 9,697 | 4 | 0.0% | 1 | 0 |
| Plase Pınar | 9,960 | 7 | 71.4% | 4 | 5 |
| Dengeli Derya | 9,950 | 1 | 0.0% | 1 | 3 |
| İkili İlhan | 9,840 | 11 | 18.2% | 4 | 1 |
| Sıralı Sibel | 10,122 | 12 | 16.7% | 4 | 0 |
| Üçlü Ümit | 9,957 | 10 | 20.0% | 4 | 2 |
| Çifte Çağla | 9,895 | 12 | 16.7% | 4 | 0 |
| Rastgele Remzi | 10,580 | 12 | 25.0% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 1 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,852 | 16 | 50.0% | 4 | 0 |
| Cesur Cemal | 10,580 | 16 | 12.5% | 4 | 0 |
| Bitik Bilal | 10,448 | 24 | 37.5% | 6 | 0 |
| Mantıklı Mehmet | 9,958 | 20 | 55.0% | 4 | 0 |
| Değerci Deniz | 9,700 | 6 | 0.0% | 3 | 0 |
| Stratejik Selin | 9,600 | 5 | 0.0% | 3 | 0 |
| Plase Pınar | 9,920 | 11 | 72.7% | 4 | 9 |
| Dengeli Derya | 9,900 | 2 | 0.0% | 3 | 4 |
| İkili İlhan | 9,620 | 19 | 15.8% | 4 | 1 |
| Sıralı Sibel | 10,028 | 20 | 15.0% | 4 | 0 |
| Üçlü Ümit | 9,797 | 18 | 22.2% | 4 | 2 |
| Çifte Çağla | 9,885 | 20 | 20.0% | 4 | 0 |
| Rastgele Remzi | 11,255 | 20 | 25.0% | 4 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 1 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,382 | 20 | 20.0% | 0 | 0 |
| Cesur Cemal | 9,405 | 19 | 5.3% | 0 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 0 | 19 |
| Mantıklı Mehmet | 9,812 | 24 | 50.0% | 0 | 0 |
| Değerci Deniz | 8,805 | 35 | 8.6% | 1 | 0 |
| Stratejik Selin | 8,206 | 25 | 12.0% | 1 | 4 |
| Plase Pınar | 9,968 | 12 | 66.7% | 0 | 12 |
| Dengeli Derya | 9,420 | 21 | 14.3% | 1 | 14 |
| İkili İlhan | 9,905 | 23 | 17.4% | 0 | 1 |
| Sıralı Sibel | 11,332 | 24 | 25.0% | 0 | 0 |
| Üçlü Ümit | 10,076 | 18 | 27.8% | 0 | 6 |
| Çifte Çağla | 9,685 | 24 | 16.7% | 0 | 0 |
| Rastgele Remzi | 11,030 | 23 | 17.4% | 0 | 1 |
| Altılı Ayşe | 9,069 | 5 | 0.0% | 0 | 0 |
| Kuponcu Kemal | 9,060 | 5 | 0.0% | 0 | 0 |

## Track B-v10 (sabah + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,852 | 4 | 25.0% | 0 | 0 |
| Cesur Cemal | 9,800 | 4 | 0.0% | 0 | 0 |
| Bitik Bilal | 9,252 | 5 | 20.0% | 0 | 0 |
| Mantıklı Mehmet | 9,935 | 4 | 50.0% | 0 | 0 |
| Değerci Deniz | 11,365 | 5 | 20.0% | 0 | 0 |
| Stratejik Selin | 11,402 | 5 | 20.0% | 0 | 0 |
| Plase Pınar | 10,022 | 2 | 100.0% | 0 | 2 |
| Dengeli Derya | 9,850 | 3 | 0.0% | 0 | 2 |
| İkili İlhan | 10,652 | 3 | 33.3% | 0 | 1 |
| Sıralı Sibel | 9,800 | 4 | 0.0% | 0 | 0 |
| Üçlü Ümit | 9,900 | 2 | 0.0% | 0 | 2 |
| Çifte Çağla | 10,002 | 4 | 25.0% | 0 | 0 |
| Rastgele Remzi | 9,800 | 4 | 0.0% | 0 | 0 |
| Altılı Ayşe | 9,820 | 1 | 0.0% | 0 | 0 |
| Kuponcu Kemal | 9,820 | 1 | 0.0% | 0 | 0 |

## Track C (canlı + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,950 | 16 | 50.0% | 1 | 0 |
| Cesur Cemal | 9,928 | 15 | 6.7% | 1 | 0 |
| Bitik Bilal | 10,205 | 6 | 66.7% | 0 | 0 |
| Mantıklı Mehmet | 10,020 | 16 | 50.0% | 1 | 0 |
| Değerci Deniz | 9,850 | 3 | 0.0% | 0 | 0 |
| Stratejik Selin | 9,870 | 3 | 0.0% | 0 | 0 |
| Plase Pınar | 10,010 | 10 | 60.0% | 1 | 6 |
| Dengeli Derya | 9,900 | 2 | 0.0% | 0 | 1 |
| İkili İlhan | 9,590 | 15 | 6.7% | 1 | 1 |
| Sıralı Sibel | 9,850 | 16 | 12.5% | 1 | 0 |
| Üçlü Ümit | 9,789 | 11 | 9.1% | 1 | 5 |
| Çifte Çağla | 10,000 | 0 | — | 0 | 0 |
| Rastgele Remzi | 9,200 | 16 | 0.0% | 1 | 0 |
| Altılı Ayşe | 10,000 | 0 | — | 0 | 0 |
| Kuponcu Kemal | 10,000 | 0 | — | 0 | 0 |

## Diğer bahis türleri (Track B-v10; kasaya yazılmaz)

| Tür | Kumarbaz | Sonuçlanan | Tutan | Bekleyen | Tutanların resmî ikramiye toplamı (TL) |
|---|---|---:|---:|---:|---:|
| 3'LÜ GANYAN | Altılı Ayşe | 3 | 1 | 1 | 24.40 |
| 3'LÜ GANYAN | Kuponcu Kemal | 3 | 1 | 1 | 24.40 |
| 4'LÜ GANYAN | Altılı Ayşe | 1 | 1 | 1 | 69.12 |
| 4'LÜ GANYAN | Kuponcu Kemal | 1 | 1 | 1 | 69.12 |
| 5'Lİ GANYAN | Altılı Ayşe | 2 | 1 | 1 | 205.20 |
| 5'Lİ GANYAN | Kuponcu Kemal | 2 | 1 | 1 | 205.20 |
| 7'Lİ GANYAN | Altılı Ayşe | 1 | 0 | 1 | 0.00 |
| 7'Lİ GANYAN | Kuponcu Kemal | 1 | 0 | 1 | 0.00 |
| 7'Lİ PLASE | Altılı Ayşe | 1 | 1 | 1 | 58.50 |
| 7'Lİ PLASE | Kuponcu Kemal | 1 | 1 | 1 | 58.50 |
| PLASE İKİLİ | İkili İlhan | 5 | 0 | 1 | 0.00 |
| SIRALI 5 Lİ BAHİS | Sıralı Sibel | 2 | 0 | 1 | 0.00 |
| TABELA BAHİS | Üçlü Ümit | 1 | 0 | 1 | 0.00 |
| TABELA BAHİS SIRASIZ | Üçlü Ümit | 1 | 0 | 1 | 0.00 |
