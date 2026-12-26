# TIU Tema 1 — audit triage OCR, bukan verifikasi sumber

Subtes: TIU — Pecahan dan Desimal  
Locator inventaris: soal PDF 146–150; pembahasan PDF 151–157.  
Jumlah: 30 nomor.

## Temuan pada artefak ekstraksi

| Pemeriksaan | Temuan |
|---|---:|
| Stem tidak ditemukan pada rekonsiliasi OCR | 7/30 |
| Hitungan opsi OCR tidak sama dengan lima | 24/30 |
| Kunci kandidat berbeda dari kunci OCR berurutan (kunci tersedia) | 22/29 |
| Kunci OCR tidak tersedia | 1/30 |
| Blok pembahasan tidak berhasil diekstrak | 30/30 |
| ID sumber dipetakan ke ID arsip berbeda | 19/30 |
| Kemiripan stem di bawah 0,80 | 12/30 |

## Keputusan sementara

**Tidak ada butir yang diaktifkan dari triage ini.** Kunci `sequential-ocr` (jika tersedia) hanya menunjukkan hasil pembacaan urutan OCR, bukan konfirmasi visual terhadap heading kunci PDF. Tanpa halaman visual dan pembahasan yang terbaca, stem, lima opsi, kunci, dan solusi tidak boleh dipromosikan menjadi verified.

CSV pendamping memuat seluruh nomor dan flag per item. Satu kunci tidak terekstrak; konflik kunci dihitung hanya terhadap 29 baris yang benar-benar memiliki kunci OCR.

## Syarat aktivasi

Cocokkan nomor cetak, redaksi stem, lima opsi lengkap, simbol dan notasi matematika pada halaman soal; lanjutkan dengan kunci eksplisit dan pembahasan yang tepat pada halaman pembahasan. Untuk soal hitungan, verifikasi ulang jawaban dengan perhitungan independen. Kesalahan OCR tidak boleh diperbaiki dengan menebak.

**Provenance:** audit ini dibuat dari file rekonsiliasi dan parser OCR yang tersedia. Tidak ada redaksi atau kunci yang dianggap telah diperiksa secara visual terhadap PDF.