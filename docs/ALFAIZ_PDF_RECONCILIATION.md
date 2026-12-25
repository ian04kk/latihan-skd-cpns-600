# Rekonsiliasi PDF Al Faiz CPNS 2024 — gate rilis sumber

Tanggal: 25 Desember 2026  
Sumber: `AL FAIZ CPNS 2024 TWK TIU TKP.pdf` (434 halaman, dokumen pindai).

## Rekonsiliasi jumlah

| Kelompok | TWK | TIU | TKP | Total |
|---|---:|---:|---:|---:|
| Inventaris seluruh PDF | 185 | 275 | 90 | **550** |
| Arsip hasil ekstraksi lama | 147 | 237 | 56 | **440** |
| Antrean rekonstruksi | 38 | 38 | 34 | **110** |

Inventaris terkoreksi berjumlah 550, bukan 565. Angka 565 berasal dari tiga tema TWK yang sebelumnya masing-masing dicatat 25, padahal hitungan terkoreksi masing-masing 20.

## Gate konten pada branch ini

| Status | Jumlah | Perlakuan aplikasi |
|---|---:|---|
| Cocok visual PDF pada stem, opsi, kunci, dan blok pembahasan | **35** | Aktif hanya dalam mode Sumber Al Faiz |
| Temuan ekstraksi yang sudah memiliki alasan karantina | **93** | Ditahan |
| Record arsip yang belum diverifikasi per halaman | **312** | Tidak ditampilkan pada sesi |
| Soal yang belum masuk arsip ekstraksi | **110** | Tetap di antrean rekonstruksi |
| **Total cakupan sumber** | **550** | Semua status terhitung |

35 record yang dibuka untuk latihan memiliki distribusi TWK 22, TIU 6, TKP 7. Tidak ada record aktif dengan duplikasi stem pada allowlist ini. 312 record di luar allowlist tidak otomatis dianggap salah, tetapi belum boleh disajikan sebagai soal sumber terverifikasi.

## Aturan allowlist

Aplikasi membaca `ALFAIZ_SOURCE_VERIFIED_RECORDS` sebagai daftar bukti per ID. Setiap record aktif wajib memiliki:
- locator rentang halaman soal dan pembahasan PDF;
- status inspeksi visual;
- kunci yang sama dengan hasil pencocokan halaman;
- lima opsi bersih dan berbeda;
- rubrik nilai 1–5 untuk soal TKP.

Koreksi OCR yang telah diterapkan hanya untuk materi yang diverifikasi: pada `ALF-TKP-01-005`, sufiks angka skor tidak ditampilkan sebagai bagian opsi dan disimpan sebagai `optionScores`; pada `ALF-TKP-03-004`, opsi E dibetulkan dari salah baca OCR “kemapuan” menjadi “kemampuan” sesuai PDF. Tujuh soal TKP yang telah diverifikasi memakai tabel nilai dari PDF, dengan opsi berkunci bernilai 5.

Semua soal Al Faiz berjalan melalui mode terpisah. `getActiveQuestionBank()` untuk Advance/CAT tidak menyertakan `ALFAIZ_BANK`; soal sumber tidak diubah oleh generator tingkat kesulitan, dan urutan serta opsi sumber dipertahankan.

## Batas rilis

- **35 soal aktif bukan berarti seluruh bank 550 soal selesai.**
- 93 temuan yang ditahan, 312 pending, dan 110 antrean tidak boleh diaktifkan massal.
- Atlas figural memiliki 38 referensi arsip; tidak ada soal figural di allowlist 35 ini. Crop/indeks visual tiap soal figural masih memerlukan pemeriksaan individual.
- CI yang lulus hanya memastikan struktur dan kontrak aplikasi pada commit tertentu; tidak menggantikan verifikasi sumber per butir.

PR tetap Draft sampai seluruh 550 nomor (termasuk rekonstruksi 110 antrean) direkonsiliasi dan CI penuh pada commit rilis akhir lulus.
