# Audit Integritas Materi SKD — Desember 2026

## Status akhir aktivasi

Audit lanjutan menemukan ketidaksesuaian semantik yang tidak terdeteksi oleh pemeriksaan struktur sebelumnya pada beberapa record Al Faiz yang semula aktif. Gejalanya mencakup pembahasan bernomor milik soal lain, pembahasan yang tidak menjawab stem, kunci yang bertentangan dengan penjelasan, serta angka/tabel/ekspresi yang rusak akibat OCR. Karena PDF asli tidak tersedia untuk rekonsiliasi, seluruh sumber Al Faiz dinonaktifkan secara konservatif.

## Inventaris bank yang boleh disajikan

| Sumber | TWK | TIU | TKP | Total |
|---|---:|---:|---:|---:|
| Bank inti sumber | 200 | 200 | 200 | 600 |
| Dari bank inti yang dikecualikan (tipe dicoret) | 0 | 18 | 0 | 18 |
| Bank inti yang masuk pool aktif | 200 | 182 | 200 | 582 |
| Pengayaan | 40 | 24 | 0 | 64 |
| Feed online editorial | 5 | 10 | 6 | 21 |
| Al Faiz aktif | 0 | 0 | 0 | 0 |
| **Total pool aktif SKD 2026** | **245** | **216** | **206** | **667** |

Dari 600 record bank inti, 18 record yang masuk kategori tercoret pada daftar kurikulum—17 analogi verbal dan satu ketidaksamaan figural—disimpan sebagai sumber tetapi dikecualikan dari latihan dan CAT 2026. Komposisi pool aktif adalah 582 bank inti, 64 pengayaan, dan 21 feed online. Kapasitas tetap mencukupi komposisi simulasi CAT 30 TWK, 35 TIU, dan 45 TKP.

## Elaborasi variasi SKD 2026

Generator Advance telah diperluas agar jalur yang sebelumnya belum tersedia muncul secara terpisah: silogisme naratif tiga premis; analitis memperkuat/melemahkan argumen, distribusi/kategori, dan logika pernyataan; kecukupan data aljabar, bilangan, dan soal cerita; perkalian/pembagian setara; tabel pernyataan; serta deret tower satu/dua/tiga dan operasi campuran. Matriks deret numerik dan matriks figural juga dibedakan. Rincian pemetaan tipe, jumlah keluaran, dan batasan validasinya tersedia di `docs/TIU_2026_TYPE_COVERAGE.md`.

Dua kategori bertanda merah pada daftar gambar sudah dikeluarkan dari pool aktif: analogi verbal (17 butir) dan ketidaksamaan figural (1 butir). Record sumbernya tetap tersimpan. Istilah “Hijab” dan “Template” belum direplikasi sebagai tipe khusus karena definisi polanya tidak dapat dipastikan tanpa halaman contoh Al Faiz. Beberapa pola perkalian/pembagian setara dan tower masih merupakan elaborasi orisinal sementara, bukan reproduksi terverifikasi standar Al Faiz.

Pemeriksaan pada branch pengembangan mensimulasikan 667 keluaran Advance. Kelima opsi harus terisi dan berbeda; pembuktian ulang TIU dijalankan pada seluruh 216 keluaran TIU. Tipe wajib yang baru ditambahkan juga menjadi syarat lulus validator CI.

## Arsip Al Faiz dan antrean ekstraksi

- **440 record Al Faiz asli** tetap tersimpan tanpa dihapus. Tidak satu pun yang disajikan sebagai soal aktif.
- **93 record** memiliki defect ekstraksi spesifik yang didokumentasikan per ID di `ALFAIZ_QUARANTINE` pada `index.html`.
- **347 record sisanya** tidak dinyatakan rusak satu per satu, tetapi belum diverifikasi semantik dan kesesuaian kunci/pembahasannya terhadap PDF asli. Karena audit mendalam menemukan contoh mismatch pada bagian yang semula aktif, seluruh kelompok ini juga ditahan hingga rekonsiliasi sumber selesai.
- **110 record tambahan** dari antrean review ekstraksi sebelumnya tetap disimpan dan belum aktif.

Audit lokal terhadap kelompok 347 sebelumnya menemukan 59 pembahasan dengan nomor pembuka yang tidak sama dengan nomor butir pada ID; selain itu ditemukan kasus nyata salah pasangan pembahasan, data tabel tidak lengkap, dan hasil hitung yang bertentangan dengan kunci. Pemeriksaan nomor ini merupakan indikator mismatch yang kuat, bukan dengan sendirinya bukti bahwa setiap item tersebut salah. Temuan ini cukup untuk membatalkan asumsi bahwa validasi struktur sebelumnya sudah cukup menjamin kebenaran isi.

## Perbaikan yang sudah diterapkan

1. **17 soal TWK yang kehilangan bacaan** (`TWK-091`–`TWK-095`, `TWK-177`–`TWK-188`) kini memuat paragraf mandiri di dalam stem. Pembahasannya disesuaikan agar menjelaskan gagasan yang ditanyakan. Konteks tersebut merupakan rekonstruksi editorial, bukan transkripsi naskah PDF asli.
2. **Seluruh Al Faiz dinonaktifkan**: loader memverifikasi integritas 440 record arsip, lalu memasukkan nol record ke bank aktif. Arsip dan atlas figural tetap disimpan.
3. **Penghitung dan konfigurasi Advance** diselaraskan dengan 667 soal aktif dan distribusi TWK/TIU/TKP 245/216/206; 18 record dari tipe yang dicoret disimpan di luar pool aktif.
4. **Regresi CI** memeriksa konteks bacaan, ID, lima opsi, indeks kunci, pembahasan, inventaris arsip, jumlah nonaktif, dan keberadaan alasan bagi 93 defect ekstraksi yang sudah diketahui.

## Batas jaminan akademis

- 21 butir feed online mendapat penghitungan/pemeriksaan kunci independen melalui `scripts/validate-academic-samples.mjs`.
- Bank inti 600 butir dan pengayaan 64 butir melewati pemeriksaan struktur, duplikasi, opsi, kunci-index, ejaan, serta regresi generator. Itu **bukan** verifikasi editorial manual satu per satu atas seluruh 664 kunci dan pembahasannya.
- Tidak ada data respons peserta untuk menghitung indeks kesukaran, daya pembeda, fungsi pengecoh, atau reliabilitas empiris.
- PDF sumber Al Faiz 434 halaman tidak tersedia di berkas percakapan/Library yang dapat diakses. Tanpa PDF, 440 record arsip dan 110 antrean ekstraksi tidak dapat direkonstruksi atau disahkan dengan presisi. Tidak ada stem, opsi, gambar, atau kunci yang dibuat-buat untuk memulihkannya.

## Syarat mengaktifkan kembali Al Faiz

Setiap butir wajib dicocokkan langsung dengan PDF asli: stem utuh, kelima opsi, gambar/diagram, kunci, dan pembahasan. Untuk soal hitungan/penalaran, hasil juga perlu dihitung ulang secara independen; untuk TWK, dasar hukum/fakta harus diperiksa; untuk TKP, setiap opsi dan urutan skor harus punya justifikasi yang konsisten. Setelah itu, butir dapat diajukan kembali melalui PR dan CI. Sampai seluruh pemeriksaan tersebut selesai, status nonaktif dipertahankan.
