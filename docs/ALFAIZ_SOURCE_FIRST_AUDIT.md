# Audit awal Al Faiz 2024 — dokumen historis (superseded)

Dokumen ini merekam screening heuristik awal sebelum seluruh hasil ekstraksi direkonsiliasi per halaman. Angka 347 kandidat non-karantina, 87 indikator anomali, 260 kandidat tanpa flag, dan 35 soal pada spot-check awal adalah **catatan historis**, bukan angka rilis saat ini.

## Hasil screening historis

- Arsip ekstraksi awal berisi 440 record; 110 nomor lain berada dalam antrean rekonstruksi.
- Screening heuristik awal mencatat 93 ID dengan alasan karantina, 87 kandidat berindikator tambahan, dan 260 tanpa flag otomatis. Ketiganya bukan penilaian akurasi akademis.
- Ditemukan 17 kelompok stem nonfigural yang perlu ditinjau terhadap PDF.
- Tidak ada kandidat yang boleh diaktifkan hanya berdasarkan lolos pemeriksaan struktur atau OCR.

## Acuan status terkini

Gunakan [ALFAIZ_PDF_RECONCILIATION.md](ALFAIZ_PDF_RECONCILIATION.md) dan manifest terkini [alfaiz_63_visual_spotcheck_manifest.csv](alfaiz_63_visual_spotcheck_manifest.csv). Kedua berkas tersebut harus sejalan dengan allowlist di `index.html` dan pemeriksaan otomatis di `scripts/validate-alfaiz-bank.mjs`.

**Batas rilis:** status aplikasi dan CI yang hijau tidak membuktikan seluruh 550 soal telah selesai. Record yang belum diverifikasi, temuan karantina, antrean rekonstruksi, dan pemetaan visual figural tetap tidak boleh disajikan sebagai soal aktif.
