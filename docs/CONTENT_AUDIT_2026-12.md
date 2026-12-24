# Audit Integritas Materi SKD — Desember 2026

## Status dan ruang lingkup

Audit ini memisahkan integritas struktur, keterbacaan sumber, dan kebenaran akademis. Keberhasilan validasi otomatis tidak diperlakukan sebagai bukti bahwa semua kunci pada semua butir telah diperiksa manual.

## Inventaris aktif setelah tindakan korektif

| Sumber | TWK | TIU | TKP | Total |
|---|---:|---:|---:|---:|
| Bank inti | 200 | 200 | 200 | 600 |
| Pengayaan | 40 | 24 | 0 | 64 |
| Feed online editorial | 5 | 10 | 6 | 21 |
| Al Faiz aktif | 118 | 187 | 42 | 347 |
| **Total aktif** | **363** | **421** | **248** | **1.032** |

Arsip sumber Al Faiz tetap menyimpan 440 record asli. Dari jumlah itu, 93 record dikarantina dan tidak disajikan dalam sesi latihan: 29 TWK, 50 TIU, dan 14 TKP. Alasan spesifik per ID tercantum dalam `ALFAIZ_QUARANTINE` di `index.html`. Antara lain: fragmen stem, angka/tabel yang rusak oleh OCR, footer halaman yang ikut menjadi opsi, opsi yang tercampur dengan butir lain, dan pembahasan yang jelas tidak sesuai dengan stem.

Karantina mempertahankan data mentah sumber; tidak ada record yang dihapus dari arsip. Jumlah aktif berkurang karena mempertahankan soal yang cacat akan membuat kunci dan skor latihan tidak dapat dipertanggungjawabkan.

## Perbaikan yang sudah diterapkan

1. **17 soal TWK yang kehilangan bacaan** (`TWK-091`–`TWK-095`, `TWK-177`–`TWK-188`) kini memuat paragraf lengkap di dalam stem. Pembahasannya disesuaikan agar menjelaskan gagasan yang ditanyakan. Konteks ini merupakan rekonstruksi editorial dari stem, opsi, kunci, dan pembahasan yang masih tersisa; bukan transkripsi asli PDF.
2. **93 butir Al Faiz** yang tidak dapat dipercaya dari ekstraksi saat ini dikeluarkan dari bank aktif dan tetap disimpan di arsip.
3. **Regresi otomatis** kini memeriksa bahwa seluruh referensi paragraf pada bank inti memiliki konteks yang terbaca, ID aktif tidak ganda, opsi lengkap dan unik, kunci berada pada rentang yang valid, semua alasan karantina terdokumentasi, serta tidak ada footer/artefak halaman dalam opsi Al Faiz yang masih aktif.
4. Validasi bank dan mode Advance diperbarui sesuai inventaris baru 1.032 soal, termasuk kapasitas subtes untuk simulasi CAT 30/35/45.

## Keterbatasan yang masih harus dibedakan

- 21 soal feed online mendapat pemeriksaan akademis terperinci melalui `scripts/validate-academic-samples.mjs`. Validator struktural seluruh bank tidak sama dengan verifikasi semantik satu per satu.
- 600 butir inti, 64 butir pengayaan, serta 347 butir Al Faiz aktif sudah melewati pemeriksaan struktur yang diperluas; itu belum membuktikan setiap jawaban TWK/TIU/TKP benar secara akademis.
- Tidak ada data respons peserta yang dapat dipakai untuk mengukur indeks kesukaran, daya pembeda, fungsi pengecoh, atau reliabilitas.
- Arsip publikasi saat ini memuat 440 record Al Faiz. Proses ekstraksi sebelumnya juga memiliki 110 record dalam antrean review yang belum diaktifkan. Naskah PDF sumber asli tidak tersedia pada berkas percakapan/Library yang dapat diakses saat audit ini berlangsung. Karena itu, record yang dikarantina dan antrean tersebut tidak boleh dipulihkan dengan menebak stem, opsi, gambar, atau kunci.

## Syarat pemulihan materi Al Faiz

Untuk mengembalikan butir yang dikarantina atau memeriksa antrean 110 record, bandingkan kembali setiap stem, lima opsi, jawaban, pembahasan, serta gambar dengan PDF sumber asli. Setelah pencocokan dan pemeriksaan akademis, butir dapat diaktifkan melalui perubahan manifest karantina dan validasi CI. Sampai saat itu, arsip dipertahankan tetapi tidak disajikan sebagai soal aktif.
