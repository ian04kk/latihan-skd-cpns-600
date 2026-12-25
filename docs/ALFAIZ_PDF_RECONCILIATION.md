# Rekonsiliasi PDF Al Faiz CPNS 2024 — gate rilis sumber

Tanggal pembaruan: 25 Desember 2026  
Sumber utama: `AL FAIZ CPNS 2024 TWK TIU TKP.pdf`, 434 halaman hasil pindai.

## Rekonsiliasi inventaris

| Kelompok | TWK | TIU | TKP | Total |
|---|---:|---:|---:|---:|
| Inventaris seluruh PDF | 185 | 275 | 90 | **550** |
| Arsip hasil ekstraksi | 147 | 237 | 56 | **440** |
| Antrean rekonstruksi | 38 | 38 | 34 | **110** |

Inventaris terkoreksi berjumlah 550, bukan 565. Selisih 15 berasal dari tiga tema TWK yang sebelumnya masing-masing dihitung 25, sedangkan inventaris terkoreksi menetapkan 20.

## Status rilis terkini

| Status | Jumlah | Perlakuan aplikasi |
|---|---:|---|
| Dicocokkan visual dan lolos telaah konten | **61** | Aktif hanya dalam mode Sumber Al Faiz |
| Temuan ekstraksi yang dikarantina | **93** | Ditahan |
| Record arsip yang belum diverifikasi per halaman | **286** | Tidak disajikan |
| Soal yang belum masuk arsip ekstraksi | **110** | Antrean rekonstruksi |
| **Total sumber** | **550** | Seluruhnya memiliki status |

Distribusi 61 soal aktif: **TWK 32, TIU 14, TKP 15**. Kelima belas soal TKP aktif memiliki rubrik opsi 1–5 hasil pencocokan halaman PDF. Locator, kunci, skor, dan koreksi redaksi untuk 61 butir tercatat pada `alfaiz_61_visual_spotcheck_manifest.csv`.

## Batch verifikasi ketiga — 14 record

Batch ketiga berisi:
- TWK: `ALF-TWK-01-001`, `ALF-TWK-01-002`, `ALF-TWK-03-003`, `ALF-TWK-05-003`, `ALF-TWK-05-004`, `ALF-TWK-06-006`, `ALF-TWK-06-008`, `ALF-TWK-07-005`.
- TIU: `ALF-TIU-07-004`, `ALF-TIU-10-015`, `ALF-TIU-10-018`.
- TKP: `ALF-TKP-04-007`, `ALF-TKP-04-009`, `ALF-TKP-04-011`.

Koreksi dan temuan utama:
- `ALF-TWK-05-003`: karakter OCR pada stem dan opsi diperbaiki dengan mempertahankan salinan ekstraksi awal.
- `ALF-TWK-05-004`: fragmen header/tata letak `TEMA 5 Integritasi81` dibuang dari stem; halaman PDF menunjukkan pertanyaan utuh dan kunci D.
- `ALF-TWK-03-003`: salah baca `modemitas` dipulihkan menjadi `modernitas` menurut halaman soal.
- `ALF-TWK-06-006`: salah baca `Salah saru` dikoreksi menjadi `Salah satu`. Untuk `ALF-TWK-06-008`, ejaan sumber `berpartisipati` dipertahankan karena itulah yang tercetak pada PDF; tidak diubah hanya demi membakukan sumber.
- `ALF-TWK-07-005`: salah baca `eksirak` dikoreksi menjadi `ekstrak`; pembahasan dipulihkan dari halaman 126 dan kunci C.
- `ALF-TIU-07-004`: ellipsis sebelum satuan km dikembalikan; pembahasan perbandingan senilai menghasilkan 45 km dan kunci E.
- `ALF-TIU-10-018`: hasil ekstraksi membawa kunci C dari record tetangga, sedangkan halaman 323 menyatakan kunci D. Aplikasi menggunakan D dan menyimpan indeks OCR awal C secara terpisah.
- `ALF-TKP-04-009`: tabel nilai halaman 401 terverifikasi A=4, B=5, C=3, D=2, E=1; kunci B.
- `ALF-TKP-04-007` dan `ALF-TKP-04-011`: opsi yang terkontaminasi OCR dipulihkan manual dari layout PDF; tabel skor tetap sesuai urutan A–E pada halaman sumber.

## ID yang sengaja ditahan

**`ALF-TWK-02-002` — hold akademis.** Stem menanyakan makna Pasal 1 ayat (1) UUD NRI Tahun 1945, yang memuat bentuk negara kesatuan berbentuk republik. Akan tetapi, kunci C dan pembahasannya menghubungkan pasal tersebut dengan pertanggungjawaban menteri kepada Presiden. Pertanggungjawaban menteri tidak dapat diturunkan dari Pasal 1 ayat (1) itu sendiri. Record ini dikeluarkan dari allowlist sampai stem, kunci, dan dasar konstitusionalnya diperbaiki secara akademis.

**`ALF-TIU-07-013` — hold kecocokan pembahasan.** Blok penjelasan yang terpetakan membahas kebun dan selang, sementara soal membahas kolam renang dan pompa. Hasil numerik yang tampak serupa bukan bukti kecocokan pembahasan.

ID lain yang tetap ditahan karena pergeseran record:
- `ALF-TWK-02-007`: isi record adalah soal cetak nomor 5, bukan nomor 7; kunci ekstraksi tidak sama dengan kunci PDF.
- `ALF-TWK-04-014`: isi record adalah soal cetak nomor 13, bukan nomor 14.
- `ALF-TIU-03-027`: isi record adalah soal cetak nomor 28, bukan nomor 27.

## Gate integrasi dan validasi

- `ALFAIZ_SOURCE_VERIFIED_RECORDS` adalah allowlist tunggal bagi mode Sumber Al Faiz.
- `ALFAIZ_SOURCE_REVIEW_HOLDS` mencatat dua penahanan akademis/kontekstual dan validator memastikan ID-nya tidak berada di allowlist.
- Loader mensyaratkan 61 ID terverifikasi, 93 quarantine, dan 286 pending; distribusi aktif TWK 32 / TIU 14 / TKP 15.
- Semua 15 soal TKP aktif wajib memiliki tabel skor opsi A–E dari PDF.
- Teks hasil ekstraksi, kunci awal, dan hasil koreksi disimpan terpisah untuk audit.
- Mode Al Faiz mempertahankan urutan sumber serta tidak masuk bank Advance/CAT dan tidak melewati generator kesulitan.
- 286 record pending, 93 karantina, dan 110 antrean tidak disajikan.

PR tetap Draft sampai semua 550 nomor, termasuk pemetaan ulang ID yang bergeser dan visual figural, direkonsiliasi. CI hijau menguji implementasi dan runtime, bukan menggantikan verifikasi sumber per butir.
