# Standar kurasi pengayaan online SKD CPNS 2026

Website hanya boleh menayangkan soal pengayaan yang sesuai dengan kisi-kisi SKD Tahun Anggaran 2026. Rujukan kompetensi adalah **Keputusan Menteri PANRB Nomor 674 Tahun 2026, Lampiran I huruf F**. Ini adalah acuan materi resmi; soal latihan yang ditulis sendiri bukan naskah resmi atau bocoran BKN.

## Pemetaan kompetensi wajib

- **TWK — 5 kompetensi:** nasionalisme, integritas, bela negara, empat konsensus kebangsaan, dan Bahasa Indonesia.
- **TIU — 10 kemampuan:** silogisme, penalaran induktif, analitis, berhitung, deret angka, perbandingan kuantitatif, soal cerita, serial figural, analogi figural, dan penalaran matriks.
- **TKP — 6 kompetensi:** pelayanan publik, jejaring kerja, sosial budaya, adaptasi terhadap perkembangan TIK, profesionalisme, dan anti-radikalisme.

Kode kompetensi harus tercantum pada setiap soal dan harus sesuai dengan subtesnya. Topik di luar daftar tersebut tidak diterima ke bank pengayaan aktif.

## Standar tingkat kesulitan

Setiap soal aktif wajib memiliki label **Sangat Advance**. Label ini tidak boleh hanya kosmetik. Butir harus menuntut satu atau beberapa kemampuan berikut: analisis multi-langkah, pemrosesan sejumlah batasan sekaligus, evaluasi bukti, interpretasi data, penerapan prinsip pada kasus baru, atau penilaian beberapa konsekuensi yang saling bersaing.

Panjang stem minimal 180 karakter. Panjang bukan tujuan tersendiri; kompleksitas penalaran harus nyata. Hindari hafalan dangkal, pertanyaan definisi satu langkah, opsi yang mudah dieliminasi tanpa membaca kasus, atau soal yang hanya mengganti nama dan angka dari soal lama.

## Standar mutu butir dan pembahasan

Setiap butir aktif harus memenuhi seluruh ketentuan ini:

1. Tepat lima opsi berbeda dan masuk akal, dengan satu jawaban terbaik yang dapat dipertanggungjawabkan.
2. Kunci harus konsisten dengan premis, data, kompetensi, dan sumber; tidak boleh bergantung pada asumsi yang tidak disebutkan.
3. Pembahasan minimal 120 karakter dan menjelaskan alur penalaran atau dasar mengapa opsi benar.
4. Empat opsi pengecoh harus memiliki analisis tersendiri yang menjelaskan mengapa masing-masing tidak tepat. Analisis ini ditampilkan saat meninjau hasil.
5. Soal figural wajib memiliki struktur gambar dan lima pilihan visual yang valid. Tidak cukup hanya menuliskan deskripsi gambar.
6. Butir ganda, ambigu, cacat logika, tidak sesuai kompetensi, atau tidak memiliki satu jawaban terbaik harus ditolak.

## Standar sumber, hak penggunaan, dan kemutakhiran

Setiap soal harus mencantumkan kode kompetensi, versi kurikulum, nama dan URL sumber, tanggal sumber, tanggal pemeriksaan terakhir, serta tanggal pemeriksaan ulang. Untuk sumber regulasi atau ketentuan, gunakan sumber pemerintah resmi dan cek versi yang masih berlaku. Feed saat ini mensyaratkan sumber resmi berdomain pemerintah, pemeriksaan maksimal 45 hari, dan tanggal pemeriksaan ulang yang belum lewat.

Soal baru harus ditulis secara orisinal, berasal dari lisensi terbuka, atau memiliki bukti izin tertulis. Materi berbayar, modul, rekaman, dan bank soal pihak ketiga tidak boleh disalin atau di-scrape tanpa hak yang sah. Al Faiz dapat digunakan sebagai referensi belajar eksternal; bukan sumber yang otomatis boleh disalin. Jika soal lama dari sumber sebelumnya ingin digunakan, soal tersebut harus dipetakan ulang ke kisi-kisi 2026, diperiksa kebenaran dan kemutakhirannya, serta ditulis ulang hanya sepanjang hak penggunaannya mengizinkan.

Materi 2024 atau periode sebelumnya tidak otomatis relevan untuk 2026. Ambang batas, jumlah soal, durasi, bentuk aturan, istilah, atau fakta yang sudah berubah tidak boleh dimasukkan. Materi lama hanya dapat digunakan bila kompetensinya masih tercantum dalam kisi-kisi 2026 dan seluruh fakta yang dipakai telah diverifikasi kembali.

## Perilaku feed dan arsip

Website mengambil `updates.json` saat halaman dibuka. Hanya item yang lolos semua pemeriksaan yang dimuat ke mode **Pengayaan online**. Item yang melewati tanggal pemeriksaan ulang atau gagal validasi tidak ditayangkan.

Soal yang telah terbit tidak boleh diedit atau dihapus diam-diam. Perubahan dilakukan dengan versi atau ID baru; item lama dapat ditandai sebagai arsip agar tidak muncul pada sesi aktif, tetapi rekamannya tetap disimpan. Bank inti 600 soal, pengayaan TWK 40 soal, dan pengayaan TIU 24 soal tidak ditimpa oleh feed daring.

## Pemeriksaan otomatis

GitHub Actions memeriksa pemetaan kompetensi, tingkat kesulitan, panjang stem dan pembahasan, lima opsi yang unik, kunci, analisis pengecoh, hak penggunaan, sumber, tanggal verifikasi, visual figural, ID duplikat, dan sifat append-only. Pemeriksaan otomatis adalah gerbang struktur serta metadata; bukan jaminan bahwa soal tersebut merupakan soal resmi atau prediksi soal CAT. Penelaahan isi tetap harus dilakukan sebelum publikasi.
