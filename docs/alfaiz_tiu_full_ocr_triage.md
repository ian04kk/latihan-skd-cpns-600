# TIU — consolidated OCR triage (275 soal)

Cakupan: 11 tema TIU pada inventaris Al Faiz 2024. Ini adalah **audit artefak OCR/reconciliation**, bukan verifikasi visual PDF dan bukan keputusan untuk mengaktifkan soal.

## Ringkasan lintas tema

| Ukuran audit | Hasil |
|---|---:|
| Total soal inventaris TIU | 275 |
| Stem tidak ditemukan pada OCR | 53 / 275 |
| Hitungan opsi OCR bukan lima | 134 / 275 |
| Kunci kandidat bank berbeda dari kunci urutan OCR (baris yang tersedia) | 108 / 216 |
| Kunci urutan OCR tidak tersedia | 59 / 275 |
| Blok pembahasan tidak terekstrak | 177 / 275 |
| Source ID dipetakan ke ID arsip berbeda | 136 / 275 |
| Kemiripan stem di bawah 0,80 | 120 / 275 |

## Rincian per tema

| Tema | Topik | Soal | Stem hilang | Opsi bukan 5 | Konflik kunci* | Kunci tersedia | Kunci hilang | Pembahasan hilang | ID bergeser | Similaritas <0,80 | Hal. soal | Hal. pembahasan |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| 1 | Pecahan dan Desimal | 30 | 7 | 24 | 22 | 29 | 1 | 30 | 19 | 12 | 146–150 | 151–157 |
| 2 | Hubungan X dan Y | 28 | 1 | 23 | 6 | 27 | 1 | 28 | 10 | 7 | 160–166 | 167–175 |
| 3 | Analogi Kata dan Kalimat | 30 | 1 | 2 | 3 | 16 | 14 | 12 | 20 | 5 | 179–183 | 184–187 |
| 4 | Pola Kalimat | 20 | 0 | 0 | 10 | 19 | 1 | 20 | 11 | 5 | 191–195 | 196–200 |
| 5 | Silogisme | 30 | 1 | 6 | 19 | 25 | 5 | 4 | 19 | 10 | 207–213 | 214–230 |
| 6 | Pola Bilangan | 27 | 6 | 11 | 17 | 26 | 1 | 27 | 24 | 11 | 233–237 | 238–243 |
| 7 | Perbandingan Senilai dan Tak Senilai | 25 | 4 | 15 | 3 | 23 | 2 | 2 | 3 | 8 | 246–251 | 252–260 |
| 8 | Figural 9 Kotak | 20 | 14 | 19 | 9 | 19 | 1 | 20 | 0 | 20 | 263–269 | 270–279 |
| 9 | Figural | 20 | 18 | 20 | 2 | 3 | 17 | 19 | 0 | 20 | 284–288 | 289–299 |
| 10 | Penalaran Analitis | 30 | 0 | 7 | 17 | 29 | 1 | 0 | 21 | 9 | 304–311 | 312–327 |
| 11 | Tabel | 15 | 1 | 7 | 0 | 0 | 15 | 15 | 9 | 13 | 329–334 | 335–343 |

*Konflik kunci dihitung hanya bila hasil kunci OCR tersedia. Sumber kunci pada seluruh batch ini tetap metode OCR (sering sequential-ocr), bukan bukti visual halaman kunci.

## Kesimpulan operasional

**Tidak ada nomor tambahan yang diaktifkan dari audit ini.** Angka di atas hanya mengukur kualitas hasil ekstraksi dan pencocokan kandidat. Stem, opsi, nomor cetak, kunci, penjelasan, rumus, tabel, serta gambar figural tetap membutuhkan pemeriksaan pada halaman PDF asli. Hal ini terutama penting untuk tema 8–9 (figural), yang mayoritas stem dan opsi tidak terbaca dengan baik, dan tema 11, yang kunci/pembahasan tidak berhasil diekstrak.

## Gate sumber per item

1. Cocokkan nomor cetak dan stem ke halaman soal yang tercantum.
2. Cocokkan kelima opsi, termasuk angka, tanda operasi, simbol, pecahan, desimal, tabel, atau gambar.
3. Cocokkan halaman pembahasan dengan stem yang sama dan kunci eksplisit.
4. Untuk soal hitungan, selesaikan ulang secara independen; untuk figural, pastikan crop/gambar opsi sama dengan halaman sumber.
5. Perbarui source allowlist dan manifest hanya setelah seluruh bukti nomor itu lengkap. Jika salah satu unsur tidak dapat dipastikan, tetap pending/hold.

**Provenance:** disusun dari `alfaiz_550_source_reconciliation.csv`, `pdf_question_ocr_parse_v2.csv`, `pdf_key_audit_v2.csv`, dan `pdf_explanation_blocks.csv` dalam paket audit. Tidak ada konten dari dokumen tersebut yang dianggap telah diverifikasi visual terhadap PDF.