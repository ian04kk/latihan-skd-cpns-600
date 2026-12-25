# Rekonsiliasi PDF Al Faiz CPNS 2024 — gate rilis sumber

Tanggal: 25 Desember 2026  
Sumber utama: `AL FAIZ CPNS 2024 TWK TIU TKP.pdf`, 434 halaman hasil pindai.

## Rekonsiliasi inventaris

| Kelompok | TWK | TIU | TKP | Total |
|---|---:|---:|---:|---:|
| Inventaris seluruh PDF | 185 | 275 | 90 | **550** |
| Arsip hasil ekstraksi | 147 | 237 | 56 | **440** |
| Antrean rekonstruksi | 38 | 38 | 34 | **110** |

Inventaris terkoreksi berjumlah 550, bukan 565. Selisih 15 berasal dari tiga tema TWK yang sebelumnya masing-masing dihitung 25, sedangkan inventaris terkoreksi menetapkan 20.

## Status rilis saat ini

| Status | Jumlah | Perlakuan aplikasi |
|---|---:|---|
| Dicocokkan visual: stem, lima opsi, kunci, dan blok pembahasan | **61** | Aktif hanya dalam mode Sumber Al Faiz |
| Temuan ekstraksi yang telah dikarantina | **93** | Ditahan |
| Record arsip yang menunggu verifikasi per halaman | **286** | Tidak disajikan |
| Soal yang belum masuk arsip ekstraksi | **110** | Antrean rekonstruksi |
| **Total sumber** | **550** | Semua berstatus |

Distribusi 61 soal aktif: **TWK 32, TIU 14, TKP 15**. Kelima belas soal TKP aktif masing-masing memiliki rubrik opsi 1–5 hasil pencocokan halaman PDF. Untuk koreksi OCR dan opsi yang direkonstruksi, nilai hasil ekstraksi sebelumnya disimpan secara terpisah agar dapat diaudit.

## Batch verifikasi ketiga

Dua belas record baru dicocokkan secara visual:
- TWK: `ALF-TWK-01-001`, `ALF-TWK-01-002`, `ALF-TWK-02-002`, `ALF-TWK-03-003`, `ALF-TWK-05-003`, `ALF-TWK-06-006`, `ALF-TWK-06-008`, `ALF-TWK-07-005`.
- TIU: `ALF-TIU-07-004`, `ALF-TIU-10-015`, `ALF-TIU-10-018`.
- TKP: `ALF-TKP-04-009`.

Koreksi yang berdampak pada isi:
- `ALF-TWK-05-003`: artefak OCR pada stem/opsi B dibersihkan; OCR awal tetap disimpan.
- `ALF-TWK-06-006` dan `ALF-TWK-06-008`: salah baca “saru” dan “berpartisipati” diperbaiki sesuai halaman.
- `ALF-TWK-07-005`: “eksirak” direkonstruksi menjadi “ekstrak”; halaman pembahasan secara eksplisit menyatakan kunci C.
- `ALF-TIU-10-018`: stem nomor 18 cocok dengan PDF halaman 308, tetapi hasil ekstraksi membawa kunci C dari record tetangga. PDF halaman 323 menunjukkan kunci **D**. Aplikasi kini menggunakan D dan menyimpan indeks kunci OCR awal C di `sourceOriginalCorrectIndex`.
- `ALF-TKP-04-009`: rubrik PDF diverifikasi sebagai A4, B5, C3, D2, E1.

Dua record TKP yang sebelumnya ditahan berhasil dipulihkan melalui transkripsi manual halaman sumber:
- `ALF-TKP-04-007`: opsi lengkap dari halaman 393, pembahasan dan rubrik halaman 400–401; kunci E, skor A1/B3/C4/D2/E5.
- `ALF-TKP-04-011`: opsi lengkap halaman 395, pembahasan dan rubrik halaman 402; kunci E, skor A1/B2/C3/D4/E5.
Redaksi OCR lama tetap disimpan pada data arsip.

## ID yang sengaja tetap ditahan

- `ALF-TWK-02-007`: isi record adalah soal cetak nomor 5, bukan nomor 7; kunci OCR D tidak cocok dengan kunci PDF nomor 5 (C).
- `ALF-TWK-04-014`: isi record adalah soal cetak nomor 13, bukan nomor 14. Penjelasan PDF nomor 13 berkunci D; nomor 14 adalah soal berbeda.
- `ALF-TIU-03-027`: isi record adalah soal cetak nomor 28, bukan nomor 27. Penjelasan PDF nomor 28 berkunci C; nomor 27 adalah soal berbeda.
- `ALF-TIU-07-013`: blok penjelasan yang terhubung membahas kebun/selang, bukan kolam/pompa. Penjelasan yang tepat belum dapat dipastikan.

Keempatnya **tidak masuk allowlist aktif**. Tidak ada upaya mengakali pergeseran nomor dengan sekadar mengganti kunci.

## Gate integrasi dan validasi

- `ALFAIZ_SOURCE_VERIFIED_RECORDS` adalah allowlist tunggal bagi mode Sumber Al Faiz.
- Loader memverifikasi manifest, key OCR asal (termasuk catatan koreksi eksplisit), locator halaman, lima opsi bersih, dan tabel nilai TKP.
- Teks sumber yang terkoreksi ditampilkan pada mode Al Faiz, sementara teks/key OCR asal tetap dicatat terpisah.
- Mode Al Faiz tetap berdiri sendiri. Tidak masuk bank Advance/CAT dan tidak terkena generator kesulitan atau pengacakan opsi.
- 286 record arsip pending, 93 karantina, dan 110 antrean tidak disajikan.

PR tetap Draft sampai semua 550 nomor, termasuk pemetaan ulang ID yang bergeser dan seluruh visual figural, selesai direkonsiliasi. CI hijau memastikan implementasi lolos tes teknis; itu tidak menggantikan verifikasi sumber per butir.
