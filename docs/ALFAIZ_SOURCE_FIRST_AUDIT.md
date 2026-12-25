# Audit awal Al Faiz 2024 — dokumen historis (superseded)

Dokumen ini merekam screening heuristik awal sebelum seluruh hasil ekstraksi direkonsiliasi per halaman. Angka 347 kandidat non-karantina, 87 indikator anomali, 260 kandidat tanpa flag, serta spot-check awal 35/63 butir adalah **catatan historis**, bukan angka rilis saat ini.

## Hasil screening historis

- Arsip ekstraksi awal berisi 440 record; antrean rekonstruksi awal berisi 110 nomor.
- Screening heuristik awal mencatat 93 ID dengan alasan karantina, 87 kandidat berindikator tambahan, dan 260 tanpa flag otomatis. Ketiganya bukan penilaian akurasi akademis.
- Ditemukan 17 kelompok stem nonfigural yang perlu ditinjau terhadap PDF.
- Tidak ada kandidat yang boleh diaktifkan hanya berdasarkan lolos pemeriksaan struktur atau OCR.

## Acuan status terkini

Gunakan [ALFAIZ_PDF_RECONCILIATION.md](ALFAIZ_PDF_RECONCILIATION.md) dan manifest aktif [alfaiz_115_visual_spotcheck_manifest.csv](alfaiz_115_visual_spotcheck_manifest.csv). Dua puluh delapan record hasil rekonstruksi tersimpan terpisah di `alfaiz_reconstructed_items.json` (TWK 01-004, 01-009, 01-018, 01-019, 01-024, 02-003, 02-004, 02-005, 02-008, 02-023, 03-005, 03-006, 03-010, 04-026, 04-027, 04-028, 04-029, 04-030, dan 04-031); **82 nomor antrean lainnya** masih memerlukan rekonstruksi. Manifest harus sejalan dengan allowlist di `index.html` dan validasi otomatis di `scripts/validate-alfaiz-bank.mjs`.

**Batas rilis:** status aplikasi dan CI yang hijau tidak membuktikan seluruh 550 soal telah selesai. Record yang belum diverifikasi, temuan karantina, antrean rekonstruksi, pemetaan ID, pembahasan, serta aset figural tetap tidak boleh disajikan sebagai soal aktif.
