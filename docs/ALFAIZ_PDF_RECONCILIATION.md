# Rekonsiliasi PDF Al Faiz CPNS 2024 — gate rilis sumber

Tanggal pembaruan: 25 Desember 2026  
Sumber: `AL FAIZ CPNS 2024 TWK TIU TKP.pdf` (434 halaman, dokumen pindai).

## Rekonsiliasi jumlah

| Kelompok | TWK | TIU | TKP | Total |
|---|---:|---:|---:|---:|
| Inventaris seluruh PDF | 185 | 275 | 90 | **550** |
| Arsip hasil ekstraksi | 147 | 237 | 56 | **440** |
| Antrean rekonstruksi | 38 | 38 | 34 | **110** |

Inventaris terkoreksi berjumlah 550, bukan 565. Selisih 15 berasal dari tiga tema TWK yang sebelumnya masing-masing dihitung 25, sedangkan inventaris terkoreksi menetapkan 20.

## Status sumber terbaru

| Status | Jumlah | Perlakuan aplikasi |
|---|---:|---|
| Dicocokkan visual: stem, opsi, kunci, dan pembahasan | **49** | Aktif hanya dalam mode Sumber Al Faiz |
| Temuan ekstraksi dengan alasan karantina | **93** | Ditahan |
| Record arsip yang belum diverifikasi per halaman | **298** | Tidak ditampilkan |
| Soal yang belum masuk arsip ekstraksi | **110** | Antrean rekonstruksi |
| **Total sumber** | **550** | Seluruhnya memiliki status |

Distribusi 49 soal aktif: **TWK 24, TIU 11, TKP 14**. Pembuktian per butir, locator halaman soal dan pembahasan, kunci, serta tabel skor TKP disimpan dalam `alfaiz_49_visual_spotcheck_manifest.csv`.

## Batch verifikasi terbaru

Empat belas record pada batch berikut dicocokkan kembali dengan halaman soal dan penjelasan PDF: `ALF-TWK-06-004`, `ALF-TWK-06-012`, `ALF-TIU-07-023`, `ALF-TIU-07-024`, `ALF-TIU-07-025`, `ALF-TIU-10-004`, `ALF-TIU-10-007`, `ALF-TKP-01-009`, `ALF-TKP-03-008`, `ALF-TKP-03-010`, `ALF-TKP-04-006`, `ALF-TKP-04-007`, `ALF-TKP-04-010`, `ALF-TKP-04-011`.

Perbaikan utama yang dicatat:
- `ALF-TWK-06-004`: opsi D diselaraskan dengan penjelasan PDF yang menyatakan partai bebas dari KKN; teks cetak PDF dan alasan editorial direkam terpisah.
- `ALF-TIU-07-023` dan `ALF-TIU-07-024`: salah eja hasil OCR pada kata "menghabiskan" dinormalisasi, tanpa mengubah angka atau relasi perbandingan.
- `ALF-TIU-10-004`: nama "Bilqis" dan opsi yang tercampur fragmen stem dipulihkan dari halaman soal.
- `ALF-TKP-04-007` dan `ALF-TKP-04-011`: lima opsi dipulihkan dari layout halaman PDF karena OCR sebelumnya menggabungkan/menggeser fragmen opsi. Rubrik nilai dipertahankan sesuai tabel sumber.
- `ALF-TKP-03-010`: tabel skor sumber A=5, B=4, C=2, D=1, E=4 dipertahankan persis; tidak "dikoreksi" menjadi skala berurutan karena tabel PDF memang menampilkan nilai E=4.

Satu kandidat yang tetap ditahan: `ALF-TIU-07-013`. Pembahasan pada blok halaman yang sebelumnya dipetakan mengacu pada konteks kebun dan selang, sementara soal menanyakan kolam renang dan pompa air. Hasil numerik yang serupa bukan bukti bahwa pembahasan tersebut cocok. ID ini tidak masuk allowlist.

## Aturan integrasi dan CI

- `ALFAIZ_SOURCE_VERIFIED_RECORDS` adalah satu-satunya allowlist untuk mode Sumber Al Faiz.
- Loader mensyaratkan 49 ID verified, 93 quarantine, dan 298 pending; distribusi aktif TWK 24 / TIU 11 / TKP 14.
- Semua 14 soal TKP aktif wajib memiliki rubrik nilai A–E dari PDF.
- Koreksi OCR dan editorial disimpan bersama teks hasil ekstraksi asli agar perubahan dapat diaudit.
- Mode Al Faiz mempertahankan urutan sumber dan tidak melewati generator Advance. `getActiveQuestionBank()` untuk Advance/CAT tidak memasukkan `ALFAIZ_BANK`.

CI harus lulus pada commit implementasi terakhir. CI hijau membuktikan kontrak aplikasi dan runtime loader, bukan bahwa seluruh 550 nomor sudah selesai.

## Batas rilis

**49 soal aktif bukan klaim bahwa seluruh 550 soal telah terintegrasi.** Sebanyak 93 tetap dikarantina, 298 masih pending, dan 110 belum direkonstruksi. PR tetap Draft sampai semua nomor, termasuk visual figural dan semua antrean, dicocokkan dengan PDF dan seluruh validator/CI lulus pada satu commit rilis.