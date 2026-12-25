# Rekonsiliasi PDF Al Faiz CPNS 2024 — gate rilis sumber

Tanggal: 25 Desember 2026  
Sumber: `AL FAIZ CPNS 2024 TWK TIU TKP.pdf` (434 halaman, dokumen pindai).

## Rekonsiliasi jumlah

| Kelompok | TWK | TIU | TKP | Total |
|---|---:|---:|---:|---:|
| Inventaris seluruh PDF | 185 | 275 | 90 | **550** |
| Arsip hasil ekstraksi | 147 | 237 | 56 | **440** |
| Antrean rekonstruksi | 38 | 38 | 34 | **110** |

Inventaris terkoreksi berjumlah 550, bukan 565. Selisih 15 berasal dari tiga tema TWK yang sebelumnya masing-masing dihitung 25, sedangkan inventaris terkoreksi menetapkan 20.

## Status rilis terkini

| Status | Jumlah | Perlakuan aplikasi |
|---|---:|---|
| Dicocokkan visual: stem, lima opsi, kunci, dan blok pembahasan | **47** | Aktif hanya dalam mode Sumber Al Faiz |
| Temuan ekstraksi dengan alasan karantina | **93** | Ditahan |
| Record arsip yang belum diverifikasi per halaman | **300** | Tidak ditampilkan |
| Soal yang belum masuk arsip ekstraksi | **110** | Antrean rekonstruksi |
| **Total sumber** | **550** | Seluruhnya memiliki status |

Distribusi 47 soal aktif: TWK 24, TIU 11, TKP 12. Kedua belas soal yang ditambahkan pada batch verifikasi kedua memiliki locator halaman soal dan pembahasan, kunci hasil pencocokan visual, dan penjelasan sumber yang ditelaah. Untuk butir yang redaksi OCR-nya perlu direkonstruksi, redaksi hasil ekstraksi lama tetap disimpan di `sourceExtractedQuestion` dan `sourceExtractedExplanation`.

## Batch verifikasi kedua

**12 record diaktifkan:** `ALF-TWK-06-004`, `ALF-TWK-06-012`, `ALF-TIU-07-023`, `ALF-TIU-07-024`, `ALF-TIU-07-025`, `ALF-TIU-10-004`, `ALF-TIU-10-007`, `ALF-TKP-01-009`, `ALF-TKP-03-008`, `ALF-TKP-03-010`, `ALF-TKP-04-006`, dan `ALF-TKP-04-010`.

Koreksi substantif utama:
- `ALF-TIU-10-004`: stem OCR menggandakan teks soal setelah opsi. Tampilan soal direkonstruksi dari halaman PDF; hasil OCR asli tetap disimpan.
- Lima soal TKP baru yang ditambahkan dilengkapi rubrik opsi 1–5 dari tabel PDF.
- Pembahasan TIU perbandingan waktu dan kapasitas dirapikan agar mengikuti angka pada soal dan jawaban sumber.

**3 record tidak diaktifkan:**
- `ALF-TIU-07-013`: blok pembahasan yang dipetakan membahas kebun dan selang, bukan soal kolam dan pompa; lokasi pembahasan yang benar belum dapat dipastikan.
- `ALF-TKP-04-007`: opsi E pada OCR terkontaminasi/tertumpuk; perlu transkripsi ulang opsi dari halaman soal.
- `ALF-TKP-04-011`: opsi A terpotong/tergabung dengan fragmen teks lain; kunci dan pembahasan tidak cukup untuk memulihkan lima opsi secara aman.

Detail batch kedua tersimpan di `alfaiz_visual_verification_batch_2.csv`. Audit gabungan 47 record disediakan dalam paket audit unduhan.

## Aturan integrasi

- `ALFAIZ_SOURCE_VERIFIED_RECORDS` menjadi satu-satunya allowlist untuk mode Sumber Al Faiz.
- Loader menolak ID verified yang tumpang tindih dengan karantina, salah kunci, salah locator, opsi duplikat, atau rubrik TKP yang tidak valid.
- Redaksi/opsi sumber tidak diacak dan tidak terkena generator Advance. `getActiveQuestionBank()` untuk Advance/CAT tidak memuat `ALFAIZ_BANK`.
- Koreksi stem/pembahasan dicatat terpisah dari OCR awal supaya dapat diaudit.
- Semua 300 record pending, 93 record quarantine, dan 110 soal antrean tetap tidak disajikan.

## Batas rilis

CI hijau memastikan validator struktur, pemetaan kunci, loader runtime, mode CAT, ejaan, dan sintaks pada commit terkait lulus. CI tidak menggantikan inspeksi manual seluruh 550 nomor. **47 soal aktif bukan klaim bahwa keseluruhan PDF sudah terintegrasi.** PR tetap Draft sampai semua 550 nomor direkonsiliasi, termasuk visual figural dan 110 soal antrean.
