# Sanal Bayi — Canlı Kumarbaz Defteri

> Gerçek para yok. 15 kumarbaz (`docs/KUMARBAZ_BULGULAR.md`), beş paralel izde: **Track A-v7/v8/v9/v10** kapanışa yakın AGF + ilgili canlı model (`v7_tcjp`, `v8_an`, `v9_kssb`, `v10_hlb`), **Track B** sabah erken AGF + `fund_06`. Kasa 10.000 TL; ganyan/plase/ikili/sıralı/üçlü/çifte bahis 50 TL, Altılı Ayşe/Kuponcu Kemal'in kupon maliyeti değişken (en çok 200 TL). Kurallar `ganyan/kumarbaz_personas.py`'de, geriye dönük simülasyonla birebir aynı. **Not:** `v7`/`v8`/`v9` izleri `v10` ve `fund_06`'dan sonra eklendiği için kasa yanında sonuçlanan bahis sayısı da karşılaştırılmalıdır. Bitik Bilal (kaybedince bahis ikiye katlanır) ve Stratejik Selin (çeyrek Kelly) bahis tutarını sonuçlanma sırasına göre belirler; bekleyen bahislerde tutar henüz belli değildir (gösterilen 50 TL yer tutucudur). Selin'in Kelly'nin elediği bahisleri "Boş" sütununa düşer.


## Model Bazlı Kasa Özeti (TL — sonuçlanan bahis)

| Kumarbaz | A-v7 | A-v8 | A-v9 | A-v10 | B-sabah |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,948 (8) | 9,948 (8) | 9,948 (8) | 9,980 (12) | 9,730 (12) |
| Cesur Cemal | 9,600 (8) | 9,600 (8) | 9,600 (8) | 9,400 (12) | 9,805 (11) |
| Bitik Bilal | 10,070 (12) | 10,070 (12) | 10,070 (12) | 10,142 (18) | 0 (10) |
| Mantıklı Mehmet | 9,770 (8) | 9,770 (8) | 9,855 (8) | 10,000 (16) | 10,075 (16) |
| Değerci Deniz | 10,000 (0) | 10,465 (1) | 9,900 (2) | 9,800 (4) | 9,355 (24) |
| Stratejik Selin | 10,000 (0) | 10,316 (1) | 9,929 (2) | 9,836 (3) | 9,695 (15) |
| Plase Pınar | 9,935 (4) | 9,935 (4) | 9,955 (5) | 9,915 (9) | 10,065 (9) |
| Dengeli Derya | 10,000 (0) | 10,120 (1) | 9,950 (1) | 9,900 (2) | 9,482 (16) |
| İkili İlhan | 9,908 (7) | 9,908 (7) | 9,908 (7) | 9,688 (15) | 9,730 (16) |
| Sıralı Sibel | 10,080 (8) | 10,080 (8) | 10,080 (8) | 9,985 (16) | 10,858 (16) |
| Üçlü Ümit | 9,834 (6) | 9,834 (6) | 9,784 (7) | 9,527 (14) | 9,577 (13) |
| Çifte Çağla | 9,832 (8) | 10,095 (8) | 10,095 (8) | 10,085 (16) | 10,085 (16) |
| Rastgele Remzi | 10,032 (8) | 10,032 (8) | 10,032 (8) | 10,708 (16) | 10,682 (15) |
| Altılı Ayşe | 9,612 (2) | 9,612 (2) | 9,612 (2) | 9,440 (3) | 9,436 (3) |
| Kuponcu Kemal | 9,632 (2) | 9,632 (2) | 9,632 (2) | 9,452 (3) | 9,440 (3) |

## Track A-v7 (kapanış + v7_tcjp)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,948 | 8 | 50.0% | 4 | 0 |
| Cesur Cemal | 9,600 | 8 | 0.0% | 4 | 0 |
| Bitik Bilal | 10,070 | 12 | 16.7% | 6 | 0 |
| Mantıklı Mehmet | 9,770 | 8 | 25.0% | 4 | 0 |
| Değerci Deniz | 10,000 | 0 | — | 2 | 0 |
| Stratejik Selin | 10,000 | 0 | — | 2 | 0 |
| Plase Pınar | 9,935 | 4 | 50.0% | 4 | 4 |
| Dengeli Derya | 10,000 | 0 | — | 2 | 0 |
| İkili İlhan | 9,908 | 7 | 14.3% | 4 | 1 |
| Sıralı Sibel | 10,080 | 8 | 12.5% | 4 | 0 |
| Üçlü Ümit | 9,834 | 6 | 16.7% | 4 | 2 |
| Çifte Çağla | 9,832 | 8 | 12.5% | 4 | 0 |
| Rastgele Remzi | 10,032 | 8 | 12.5% | 4 | 0 |
| Altılı Ayşe | 9,612 | 2 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,632 | 2 | 0.0% | 1 | 0 |

## Track A-v8 (kapanış + v8_an)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,948 | 8 | 50.0% | 4 | 0 |
| Cesur Cemal | 9,600 | 8 | 0.0% | 4 | 0 |
| Bitik Bilal | 10,070 | 12 | 16.7% | 6 | 0 |
| Mantıklı Mehmet | 9,770 | 8 | 25.0% | 4 | 0 |
| Değerci Deniz | 10,465 | 1 | 100.0% | 2 | 0 |
| Stratejik Selin | 10,316 | 1 | 100.0% | 2 | 0 |
| Plase Pınar | 9,935 | 4 | 50.0% | 4 | 4 |
| Dengeli Derya | 10,120 | 1 | 100.0% | 2 | 0 |
| İkili İlhan | 9,908 | 7 | 14.3% | 4 | 1 |
| Sıralı Sibel | 10,080 | 8 | 12.5% | 4 | 0 |
| Üçlü Ümit | 9,834 | 6 | 16.7% | 4 | 2 |
| Çifte Çağla | 10,095 | 8 | 25.0% | 4 | 0 |
| Rastgele Remzi | 10,032 | 8 | 12.5% | 4 | 0 |
| Altılı Ayşe | 9,612 | 2 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,632 | 2 | 0.0% | 1 | 0 |

## Track A-v9 (kapanış + v9_kssb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,948 | 8 | 50.0% | 4 | 0 |
| Cesur Cemal | 9,600 | 8 | 0.0% | 4 | 0 |
| Bitik Bilal | 10,070 | 12 | 16.7% | 6 | 0 |
| Mantıklı Mehmet | 9,855 | 8 | 37.5% | 4 | 0 |
| Değerci Deniz | 9,900 | 2 | 0.0% | 2 | 0 |
| Stratejik Selin | 9,929 | 2 | 0.0% | 2 | 0 |
| Plase Pınar | 9,955 | 5 | 60.0% | 4 | 3 |
| Dengeli Derya | 9,950 | 1 | 0.0% | 2 | 1 |
| İkili İlhan | 9,908 | 7 | 14.3% | 4 | 1 |
| Sıralı Sibel | 10,080 | 8 | 12.5% | 4 | 0 |
| Üçlü Ümit | 9,784 | 7 | 14.3% | 4 | 1 |
| Çifte Çağla | 10,095 | 8 | 25.0% | 4 | 0 |
| Rastgele Remzi | 10,032 | 8 | 12.5% | 4 | 0 |
| Altılı Ayşe | 9,612 | 2 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,632 | 2 | 0.0% | 1 | 0 |

## Track A-v10 (kapanış + v10_hlb)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,980 | 12 | 58.3% | 4 | 0 |
| Cesur Cemal | 9,400 | 12 | 0.0% | 4 | 0 |
| Bitik Bilal | 10,142 | 18 | 27.8% | 6 | 0 |
| Mantıklı Mehmet | 10,000 | 16 | 56.2% | 4 | 0 |
| Değerci Deniz | 9,800 | 4 | 0.0% | 2 | 0 |
| Stratejik Selin | 9,836 | 3 | 0.0% | 2 | 0 |
| Plase Pınar | 9,915 | 9 | 66.7% | 4 | 7 |
| Dengeli Derya | 9,900 | 2 | 0.0% | 2 | 2 |
| İkili İlhan | 9,688 | 15 | 13.3% | 4 | 1 |
| Sıralı Sibel | 9,985 | 16 | 12.5% | 4 | 0 |
| Üçlü Ümit | 9,527 | 14 | 14.3% | 4 | 2 |
| Çifte Çağla | 10,085 | 16 | 25.0% | 4 | 0 |
| Rastgele Remzi | 10,708 | 16 | 18.8% | 4 | 0 |
| Altılı Ayşe | 9,440 | 3 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,452 | 3 | 0.0% | 1 | 0 |

## Track B (sabah + fund_06)

| Kumarbaz | Kasa (TL) | Sonuçlanan | İsabet | Bekleyen | Boş (oynanmamış) |
|---|---:|---:|---:|---:|---:|
| Temkinli Tarık | 9,730 | 12 | 25.0% | 4 | 0 |
| Cesur Cemal | 9,805 | 11 | 9.1% | 4 | 1 |
| Bitik Bilal | 0 | 10 | 20.0% | 6 | 8 |
| Mantıklı Mehmet | 10,075 | 16 | 62.5% | 4 | 0 |
| Değerci Deniz | 9,355 | 24 | 12.5% | 6 | 0 |
| Stratejik Selin | 9,695 | 15 | 20.0% | 6 | 3 |
| Plase Pınar | 10,065 | 9 | 77.8% | 4 | 7 |
| Dengeli Derya | 9,482 | 16 | 12.5% | 6 | 8 |
| İkili İlhan | 9,730 | 16 | 12.5% | 4 | 0 |
| Sıralı Sibel | 10,858 | 16 | 25.0% | 4 | 0 |
| Üçlü Ümit | 9,577 | 13 | 15.4% | 4 | 3 |
| Çifte Çağla | 10,085 | 16 | 25.0% | 4 | 0 |
| Rastgele Remzi | 10,682 | 15 | 13.3% | 4 | 1 |
| Altılı Ayşe | 9,436 | 3 | 0.0% | 1 | 0 |
| Kuponcu Kemal | 9,440 | 3 | 0.0% | 1 | 0 |
