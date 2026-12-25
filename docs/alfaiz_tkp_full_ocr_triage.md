# TKP — consolidated OCR triage (90 soal)

Cakupan: enam tema TKP pada inventaris Al Faiz 2024. Dokumen ini adalah **audit hasil ekstraksi OCR/reconciliation**, bukan verifikasi visual PDF dan bukan validasi akhir rubrik penilaian.

## Ringkasan lintas tema

| Ukuran audit | Hasil |
|---|---:|
| Total soal inventaris TKP | 90 |
| Stem tidak ditemukan pada OCR | 3 / 90 |
| Hitungan opsi OCR bukan lima | 13 / 90 |
| Kunci kandidat bank berbeda dari kunci urutan OCR (baris yang tersedia) | 37 / 70 |
| Kunci urutan OCR tidak tersedia | 20 / 90 |
| Blok pembahasan tidak terekstrak | 34 / 90 |
| Source ID dipetakan ke ID arsip berbeda | 45 / 90 |
| Kemiripan stem di bawah 0,80 | 26 / 90 |

## Rincian per tema

| Tema | Jumlah | Stem hilang | Opsi bukan 5 | Konflik kunci* | Kunci tersedia | Kunci hilang | Pembahasan hilang | ID bergeser | Similaritas <0,80 | Hal. soal | Hal. pembahasan |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| 1 | 15 | 1 | 4 | 1 | 8 | 7 | 7 | 4 | 5 | 346–352 | 353–358 |
| 2 | 15 | 0 | 0 | 12 | 13 | 2 | 7 | 14 | 5 | 361–367 | 368–373 |
| 3 | 15 | 1 | 2 | 2 | 14 | 1 | 5 | 0 | 2 | 375–382 | 383–388 |
| 4 | 15 | 0 | 2 | 0 | 11 | 4 | 7 | 0 | 0 | 390–397 | 398–403 |
| 5 | 15 | 1 | 2 | 11 | 12 | 3 | 4 | 13 | 10 | 405–412 | 413–419 |
| 6 | 15 | 0 | 3 | 11 | 12 | 3 | 4 | 14 | 4 | 421–427 | 428–433 |

*Konflik dihitung hanya pada item dengan hasil kunci OCR tersedia. Nilai tersebut tetap hasil OCR; tidak membuktikan kunci tercetak telah diverifikasi.

## Gate khusus TKP

Selain mencocokkan nomor, stem, dan lima opsi, setiap butir TKP harus memiliki matriks skor A–E yang persis mengikuti rubrik di halaman pembahasan. Skor tidak boleh disimpulkan dari urutan pilihan atau dari asumsi bahwa jawaban yang paling baik secara umum selalu bernilai 5. Periksa kembali:
- kesesuaian situasi, aktor, dan konteks setiap opsi;
- seluruh skor A–E dan posisi skor maksimum;
- pembahasan yang merujuk pada tindakan dalam opsi yang sama;
- tidak adanya nilai skor OCR yang tersisip sebagai bagian redaksi opsi.

**Disposition:** audit ini tidak mengaktifkan nomor tambahan dan tidak mengubah klaim bahwa 16 soal TKP aktif yang telah melalui visual check mempunyai rubrik A–E. Record lain tetap pending/hold sampai seluruh sumber diperiksa per nomor.

**Provenance:** dihitung dari tabel rekonsiliasi dan hasil parser OCR dalam paket audit. Ini bukan pemeriksaan visual halaman PDF.
