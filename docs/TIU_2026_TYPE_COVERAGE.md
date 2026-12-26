# Pemetaan Variasi Soal SKD 2026 — Audit Advance

## Ringkasan status

Daftar pada gambar dipakai sebagai taksonomi kurikulum: teks hijau adalah tipe baru, sedangkan teks merah tercoret adalah tipe yang dikeluarkan. Pool aktif setelah pengecualian tipe yang dicoret berisi **667 soal Advance**: **245 TWK, 216 TIU, dan 206 TKP**. Komposisinya adalah 582 record bank inti yang masih sesuai pool, 64 pengayaan, dan 21 feed online.

Seluruh 667 butir berhasil dibuat oleh generator. Pemeriksaan terkini menunjukkan lima opsi terisi dan unik, indeks kunci valid, pembahasan/cara cepat tersedia, tidak ada karakter escape baris yang rusak, serta tidak ada kesalahan pada pembuktian ulang independen untuk 216 butir TIU. Angka ini menjelaskan hasil validasi generator, bukan kalibrasi psikometrik kesulitan.

## Pemetaan terhadap daftar SKD 2026

### TWK

Taksonomi TWK kini menggunakan lima kompetensi kurikulum 2026: **Nasionalisme, Integritas, Bela Negara, Empat Konsensus Negara, dan Bahasa Indonesia**. Materi UUD/ketatanegaraan serta topik lama Pilar NKRI diarahkan ke Empat Konsensus Negara; tidak ada kompetensi terpisah bernama Pilar NKRI.

Setiap keluaran TWK membawa metadata `competencyCode`, `sourceTopic`, `questionFormat`, dan `twkArchetype`. Variasi bentuk soal meliputi kombinasi pernyataan, evaluasi argumen/bukti, matriks prioritas kebijakan, dilema etika, urutan pengelolaan konflik, audit trail, pelaporan terlindungi, respons insiden siber/bencana, klasifikasi empat konsensus, hierarki norma, ambang perubahan UUD, pengujian proporsionalitas hak, penalaran bacaan, dan penyuntingan kalimat.

Jumlah aktual dan sebaran arketipe dihitung otomatis oleh `scripts/validate-challenge-mode.mjs`, bukan ditulis sebagai angka statis dalam dokumen ini. Rincian spesifikasi serta gate editorial ada di [TWK 2026 Advance Diversity](TWK_2026_ADVANCE_DIVERSITY.md).

### TKP

| Jenis pada daftar | Implementasi aktif | Status |
|---|---:|---|
| Pelayanan Publik | Masuk kelompok kasus TKP; topik sumber aktif 34 butir | Tersedia |
| Jejaring Kerja | Masuk kelompok kasus TKP; topik sumber aktif 33 butir | Tersedia |
| Sosial Budaya | Masuk kelompok kasus TKP; topik sumber aktif 32 butir | Tersedia |
| Adaptasi terhadap Perkembangan TIK | 34 keluaran adaptasi TIK | Tersedia |
| Profesionalisme | Masuk kelompok kasus TKP; topik sumber aktif 34 butir | Tersedia |
| Anti Radikalisme | 33 keluaran khusus, termasuk kasus pengambilan keputusan | Tersedia |

### TIU — Verbal

| Jenis pada daftar | Variasi generator yang teruji | Jumlah keluaran |
|---|---|---:|
| Silogisme | Silogisme umum | 9 |
| Silogisme narasi 2 premis | Rangkaian dua premis dalam kasus | 6 |
| Silogisme narasi 3 premis | Rantai A → B → C, tiga skenario | 6 |
| Analitis: memperkuat/melemahkan argumen | Evaluasi faktor perancu dan keterbandingan kelompok | 10 |
| Analitis: susunan, posisi, urutan, peringkat, jadwal | Kendala urutan dan penjadwalan | 3 |
| Analitis: distribusi dan kategori | Penempatan empat petugas pada empat kategori; solusi diuji melalui enumerasi 4! | 5 |
| Analitis: logika pernyataan | Disjungsi, implikasi, negasi; validator menguji 16 kombinasi nilai kebenaran | 4 |
| Analitis: rute dan jalur | Perbandingan total waktu lintasan | 1 |
| Penalaran induktif | Evaluasi pola data, bukti, dan kekuatan simpulan | 13 |

Catatan: satu keluaran analitis generik tambahan tetap memakai kendala urutan; tipe tersebut tidak dihitung sebagai jenis baru yang berdiri sendiri.

### TIU — Numerik

| Jenis pada daftar | Variasi generator yang teruji | Jumlah keluaran |
|---|---|---:|
| Operasi hitung / pecahan sederhana | Operasi pecahan dan aritmetika bertahap | 12 |
| Aritmetika sosial sebagai soal hitung kontekstual | Diskon, pajak, dan biaya tetap | 8 |
| Perkalian setara | Perubahan kedua suku rasio dengan faktor pengali sama; interpretasi sementara | 7 |
| Pembagian setara | Penyederhanaan kedua suku rasio dengan faktor pembagi sama; interpretasi sementara | 4 |
| Deret 1 tower | Pola selisih bertingkat | 6 |
| Deret 2 tower | Dua deret dengan pola masing-masing | 2 |
| Deret 3 tower | Tiga deret dengan pola berbeda | 2 |
| Deret campuran | Operasi perkalian dan penjumlahan bergantian | 4 |
| Fibonacci | Rekurensi dua suku sebelumnya | 4 |
| Matriks deret / pola bilangan tabel | Matriks numerik 3 × 3 dengan kenaikan horizontal dan vertikal | 4 |
| Matriks dua sumbu | Matriks angka dan arah panah | 1 |
| Perbandingan kuantitatif: kecukupan data | Aljabar (6), bilangan/keterbagian (7), dan soal cerita laju-waktu (4) | 17 |
| Soal cerita: tabel pernyataan | Tiga pernyataan dan kombinasi kebenarannya, hitung unit baik/produktivitas | 9 |
| Soal cerita: kombinasi optimal | Kombinasi paket dengan batas anggaran dan output bersih | 9 |
| Perbandingan laju dan debit | Kecepatan rata-rata dan laju bersih | 6 |

**Batas penting:** keluaran perkalian/pembagian setara dan pola satu/dua/tiga tower adalah elaborasi orisinal sementara berdasarkan interpretasi label. Bentuk soal tersebut belum dapat diklaim identik dengan contoh Al Faiz karena halaman contoh sumber belum tersedia.

### TIU — Figural

| Jenis pada daftar | Variasi generator yang teruji | Jumlah keluaran |
|---|---|---:|
| Analogi figural | Transformasi bentuk/orientasi | 13 |
| Serial figural | Urutan bentuk dan rotasi | 8 |
| Penalaran matriks | Matriks visual 3 × 3, termasuk bentuk, orientasi, dan arsiran | 25 |

## Tipe yang dicoret dan dinonaktifkan

Sebanyak **18 record sumber** tidak masuk pool latihan atau simulasi CAT 2026:
- 17 record bertopik `Analogi Kata dan Kalimat` (ID TIU-020–TIU-028 dan TIU-119–TIU-126).
- 1 record keluaran lama tipe `TIU-FIGURAL-ODD` / ketidaksamaan figural (TIU-177).

Record tersebut tidak dihapus dari berkas sumber; hanya dikecualikan dari bank aktif. Soal tambahan `Pola Kalimat` tetap tersedia sebagai latihan pendamping, tetapi tidak diklaim sebagai salah satu tipe spesifik pada daftar gambar.

## Tipe yang belum dapat disahkan terhadap standar Al Faiz

1. **Hijab** — belum dibuat sebagai tipe khusus. Nama label saja tidak cukup untuk menyimpulkan aturan visual atau numerik yang dimaksud.
2. **Template** — belum dibuat sebagai tipe khusus karena pola, instruksi, dan aturan pengisian template belum dapat dipastikan dari nama.
3. **Perkalian setara / pembagian setara dan tower 1/2/3** — sudah ada soal orisinal sementara, tetapi pola persisnya belum dicocokkan ke contoh Al Faiz.
4. **Standar bentuk, opsi, kunci, dan pembahasan Al Faiz** — format aplikasi saat ini mengikuti format latihan lima opsi A–E, satu kunci, pembahasan, serta cara cepat. Ini belum berarti seluruh hasil elaborasi sudah sama dengan contoh redaksi Al Faiz.

Agar bagian tersebut dapat dituntaskan, diperlukan PDF Al Faiz asli (atau foto halaman contoh yang memuat masing-masing tipe, termasuk soal, semua opsi, kunci, dan pembahasan). Tidak ada pola yang akan direkayasa hanya dari nama kategori.

## Mutu dan batas validasi

- Generator menjalankan seluruh 667 soal aktif pada label Advance/Sangat Sulit.
- Lima opsi unik, indeks kunci, pembahasan, dan cara cepat diperiksa secara struktural.
- Validator menghitung ulang pembuktian matematis dan logis untuk seluruh 216 butir TIU, termasuk varian baru.
- Validasi untuk subtipe baru mencakup enumerasi solusi tunggal, truth-table 16 kombinasi, rekalkulasi deret, rasio, tabel, dan kecukupan data.
- Tidak ada data uji peserta untuk mengukur tingkat kesukaran empiris, daya pembeda, fungsi distraktor, atau reliabilitas. Oleh sebab itu, kata **Advance** adalah target desain/editorial dan belum merupakan hasil kalibrasi psikometrik.
- Bank Al Faiz 440 record tetap nonaktif: 93 memiliki defect ekstraksi terdokumentasi dan 347 belum diperiksa satu per satu terhadap PDF. Ada 110 record lain dalam antrean ekstraksi.

## Validator CI

Cakupan subtipe baru diwajibkan oleh `scripts/validate-challenge-mode.mjs`. Build tidak boleh lulus bila salah satu tipe wajib tidak muncul, opsi tidak lengkap, atau pembuktian independennya tidak konsisten.
