# TIU Tema 2 — audit triage OCR, bukan verifikasi sumber

Subtes: TIU — Hubungan X dan Y  
Locator inventaris: soal PDF 160–166; pembahasan PDF 167–175.  
Jumlah: 28 nomor.

## Temuan pada artefak ekstraksi

| Pemeriksaan | Temuan |
|---|---:|
| Stem tidak ditemukan pada rekonsiliasi OCR | 1/28 |
| Hitungan opsi OCR tidak sama dengan lima | 23/28 |
| Kunci kandidat berbeda dari kunci OCR berurutan (kunci tersedia) | 6/27 |
| Kunci OCR tidak tersedia | 1/28 |
| Blok pembahasan tidak berhasil diekstrak | 28/28 |
| ID sumber dipetakan ke ID arsip berbeda | 10/28 |
| Kemiripan stem di bawah 0,80 | 7/28 |

## Keputusan sementara

**Tidak ada butir yang diaktifkan dari triage ini.** Kunci `sequential-ocr` (jika tersedia) hanya menunjukkan hasil pembacaan urutan OCR, bukan konfirmasi visual terhadap heading kunci PDF. Tanpa halaman visual dan pembahasan yang terbaca, stem, lima opsi, kunci, dan solusi tidak boleh dipromosikan menjadi verified.

CSV pendamping memuat seluruh nomor dan flag per item. Triage ini membantu memprioritaskan verifikasi halaman, bukan menggantikannya.

## Syarat aktivasi

Cocokkan nomor cetak, redaksi stem, lima opsi lengkap, simbol dan notasi matematika pada halaman soal; lanjutkan dengan kunci eksplisit dan pembahasan yang tepat pada halaman pembahasan. Untuk soal hitungan, verifikasi ulang jawaban dengan perhitungan independen. Kesalahan OCR tidak boleh diperbaiki dengan menebak.

**Provenance:** audit ini dibuat dari file rekonsiliasi dan parser OCR yang tersedia. Tidak ada redaksi atau kunci yang dianggap telah diperiksa secara visual terhadap PDF.