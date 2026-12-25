# Audit awal Al Faiz 2024 — status superseded

Dokumen ini merekam screening heuristik awal sebelum PDF asli diunggah. Angka kandidat 347 dalam audit lama **bukan** jumlah soal yang aman untuk ditayangkan. Setelah PDF 434 halaman diterima dan diperiksa, keputusan rilis diperketat menjadi 35 soal yang diverifikasi per halaman.

Lihat dokumen yang menjadi acuan status sekarang: [ALFAIZ_PDF_RECONCILIATION.md](ALFAIZ_PDF_RECONCILIATION.md) dan [alfaiz_35_visual_spotcheck_manifest.csv](alfaiz_35_visual_spotcheck_manifest.csv).

## Hasil screening awal (historis)

- Paket ekstraksi lama berisi 440 record dan 110 soal antrean.
- Pemeriksaan heuristik menemukan 93 ID dengan alasan karantina, 87 kandidat berindikator anomali tambahan, dan 260 record tanpa flag heuristik. Ketiganya bukan putusan akurasi sumber.
- Ditemukan 17 kelompok duplikasi stem nonfigural pada 347 kandidat non-karantina awal.
- Temuan tersebut mengharuskan pencocokan per nomor terhadap PDF, bukan aktivasi otomatis.

## Status terkini

Dari 440 record ekstraksi, 35 sudah dicocokkan secara visual dengan halaman soal, opsi, kunci, dan blok pembahasan PDF, lalu diaktifkan hanya dalam mode Sumber Al Faiz. Sebanyak 93 tetap ditahan karena temuan ekstraksi dan 312 masih menunggu verifikasi. Sebanyak 110 nomor lain belum direkonstruksi ke arsip aplikasi.

**Jangan gunakan angka 347 sebagai active inventory.** Angka itu hanya jumlah non-karantina dalam screening struktural awal; tidak membuktikan kebenaran stem, opsi, kunci, pembahasan, atau gambar.
