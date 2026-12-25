# Audit prioritas sumber Al Faiz 2024

Tanggal audit: 25 Desember 2026

## Rekonsiliasi jumlah

| Komponen | Jumlah |
|---|---:|
| TWK | 185 |
| TIU | 275 |
| TKP | 90 |
| **Total sumber terkoreksi** | **550** |
| Record hasil ekstraksi | 440 |
| Antrean koreksi | 110 |

Inventaris lama menyebut 565 karena tiga tema TWK terakhir masing-masing dihitung 25. Inventaris terkoreksi menetapkan 20 untuk Bela Negara, Gagasan Utama, dan Kalimat Efektif. Selisih 15 menghasilkan total 550. Distribusi 440 record hasil ekstraksi: TWK 147, TIU 237, TKP 56.

## Audit 440 record hasil ekstraksi

| Status screening | Jumlah | Makna |
|---|---:|---|
| ID dengan alasan karantina spesifik | 93 | Tetap ditahan |
| Kandidat dengan indikator anomali tambahan | 87 | Perlu tinjauan per ID; indikator dapat false positive |
| Kandidat tanpa indikator otomatis | 260 | Lolos screening heuristik saja; belum disahkan secara akademis |
| **Total** | **440** | Pemeriksaan struktural |

Indikator tambahan dapat tumpang tindih: 3 record memiliki istilah OCR mencurigakan; 34 record berada dalam kelompok stem nonfigural duplikat; 6 record memiliki opsi yang diawali tanda baca; 73 record memuat token tata letak/tema; 49 stem sangat pendek; 37 penjelasan pendek; dan 4 record memiliki kemungkinan artefak footer.

Ditemukan 17 kelompok stem nonfigural duplikat yang mencakup 34 record. Contoh yang ditelaah:
- ALF-TWK-01-005 dan ALF-TWK-01-006 mempunyai stem dan opsi identik, tetapi pembahasan membahas kasus/topik berbeda.
- ALF-TWK-01-013 dan ALF-TWK-01-014 mempunyai stem dan opsi identik, tetapi kunci serta pembahasan tidak konsisten dengan stem.
- ALF-TIU-03-021 dan ALF-TIU-03-022 mempunyai stem dan opsi identik, tetapi pembahasan merujuk soal lain dan kunci berbeda.
- ALF-TIU-05-012 dan ALF-TIU-05-016 mempunyai stem identik, tetapi pembahasan dan kunci mengacu pada penalaran berbeda.

## Keterbatasan sumber

Library berisi bank hasil OCR, atlas figural, inventaris terkoreksi, dan antrean koreksi 110 record. PDF pindai asli 434 halaman yang disebut dalam laporan paket tidak ditemukan di Library pada saat audit ini. Maka, redaksi, opsi, nomor soal, kunci, pembahasan, dan crop gambar belum dapat dicocokkan dengan halaman sumber.

Seluruh 440 record memenuhi pemeriksaan struktur dasar (lima opsi, indeks kunci dalam rentang, pembahasan tidak kosong). Pemeriksaan tersebut tidak membuktikan akurasi OCR, kesesuaian opsi, kebenaran kunci, atau kecocokan pembahasan.

## Keputusan integrasi

1. Jangan mengaktifkan 440 record secara massal.
2. Pertahankan 93 ID yang telah mempunyai alasan karantina spesifik.
3. Tinjau 87 kandidat dengan indikator anomali berdasarkan halaman PDF, bukan dugaan OCR.
4. Kandidat tanpa indikator otomatis tetap berstatus belum diverifikasi.
5. Selesaikan 110 antrean koreksi setelah PDF tersedia.
6. Buat mode Al Faiz terpisah dari generator Advance 2026 dan simulasi CAT. Pertahankan stem, opsi, urutan, visual, kunci, serta pembahasan sumber; jangan menulis ulang dengan generator.

## Status

Rekonsiliasi jumlah dan screening awal selesai. Integrasi source-faithful belum boleh dinyatakan selesai sampai PDF asli tersedia dan tinjauan per record diselesaikan.

File audit pendamping yang dihasilkan dalam pekerjaan ini:
- alfaiz_440_item_audit.csv — seluruh 440 record beserta indikator.
- alfaiz_source_review_worklist.csv — record yang memerlukan tindak lanjut.
- alfaiz_duplicate_stems.csv — kelompok stem nonfigural duplikat.
