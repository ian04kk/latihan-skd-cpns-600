# Latihan SKD CPNS — 600 Soal | Advanced 2026

Platform latihan mandiri berbasis HTML, tanpa framework dan tanpa backend. Aplikasi dapat dijalankan langsung dari `index.html` dan dapat dipublikasikan dengan GitHub Pages.

## Isi proyek

- `index.html` — aplikasi utuh; CSS, JavaScript, dan bank soal tertanam agar tetap mudah dibuka secara offline.
- `assets/favicon.svg` — ikon aplikasi vektor.
- `.github/workflows/pages.yml` — otomatis menerbitkan aplikasi ke GitHub Pages setiap ada push ke branch `main`.
- `.nojekyll` — menonaktifkan pemrosesan Jekyll untuk situs statis ini.

## Menjalankan lokal

Unduh atau clone repository, lalu buka `index.html` dengan browser modern. Font web menggunakan Google Fonts ketika tersedia; jika offline, aplikasi memakai fallback sistem. Ilustrasi utama dibuat sebagai inline SVG agar tidak membutuhkan file gambar eksternal.

## Menerbitkan melalui GitHub Pages

1. Buat repository baru di GitHub (misalnya `latihan-skd-cpns-600`).
2. Unggah seluruh isi folder proyek ini ke root branch `main`.
3. Buka **Settings → Pages**.
4. Pada bagian **Build and deployment**, pilih **GitHub Actions** sebagai Source.
5. Push ke branch `main` atau jalankan workflow **Deploy SKD CPNS app to GitHub Pages** dari tab **Actions**.
6. Setelah workflow sukses, alamat situs akan tampil di **Settings → Pages** dan pada deployment environment `github-pages`.

Workflow memakai alur resmi GitHub Pages Actions: checkout, konfigurasi Pages, upload artifact, lalu deploy. Dokumentasi: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

## Cakupan bank soal dan audit materi

- **Bank inti: 600 record sumber** — 200 TWK, 200 TIU, dan 200 TKP. Delapan belas record dari tipe yang secara eksplisit dicoret pada daftar SKD 2026 (17 analogi verbal dan satu ketidaksamaan figural) tetap tersimpan, tetapi dinonaktifkan dari pool latihan/CAT 2026.
- **Arsip Al Faiz 2024: 440 butir** — seluruhnya nonaktif dan tetap tersimpan sebagai arsip; 93 record memiliki temuan ekstraksi terdokumentasi, sedangkan 347 record lainnya belum dapat disahkan satu per satu terhadap PDF asli. Tidak ada butir Al Faiz yang disajikan dalam latihan sebelum rekonsiliasi sumber.
- **Paket pengayaan: 64 butir** — 24 TIU (12 penalaran induktif dan 12 analogi figural) serta 40 TWK Advance; terpisah dari bank inti.
- **Pengayaan online: 21 butir** — feed TWK, TIU, dan TKP yang ditelaah secara editorial dan diperiksa dengan validator akademis sampel.
- **Visual figural** — 33 diagram SVG dan ilustrasi opsi tertanam langsung di HTML agar tetap tampil saat offline.
- **Konteks pendukung** — 17 bacaan TWK pada bank inti dan satu tabel produksi untuk TIU-093 telah dilengkapi. Bacaan TWK dan visual pada TIU-068–072, TIU-074, serta TIU-076 merupakan rekonstruksi editorial berdasarkan petunjuk dan materi yang tersisa; bukan transkripsi atau reproduksi naskah/gambar sumber.
- **Koreksi terarah** — beberapa redaksi dan konstruksi soal TIU yang kehilangan informasi atau memiliki ketidaksesuaian opsi/kunci telah diperjelas. Identitas dan jumlah 600 soal inti tetap dipertahankan.

Pemeriksaan otomatis mencakup jumlah soal, keunikan ID, lima pilihan berbeda, indeks kunci, sintaks JavaScript, pemunculan 600 butir, pengacakan opsi, pemulihan progres, simulasi 110 butir, timer, dan tampilan hasil. Jalur validasi TIU menghitung ulang bukti matematis/logis dan pola figural. `scripts/validate-academic-samples.mjs` memeriksa ulang kunci, penalaran, dan pembahasan pada 21 butir feed online; validasi struktur seluruh bank tidak boleh ditafsirkan sebagai pengesahan semantik manual seluruh butir. Pengujian CAT juga mencakup durasi 100/130 menit serta ambang batas kebutuhan umum dan khusus sesuai KepmenPANRB No. 674 Tahun 2026.

Jumlah pool aktif untuk cakupan SKD 2026: **667 butir** (582 bank inti aktif + 64 pengayaan + 21 feed online), dengan distribusi TWK 245, TIU 216, dan TKP 206. Delapan belas record yang berasal dari tipe yang dicoret (17 analogi verbal dan satu ketidaksamaan figural) tetap tersimpan di bank sumber, tetapi tidak masuk latihan atau CAT 2026. Seluruh 440 record Al Faiz tetap dalam arsip dan tidak aktif sampai stem, opsi, gambar, kunci, dan pembahasan diverifikasi terhadap PDF asli. Dari 440 itu, 93 memiliki defect ekstraksi yang sudah diidentifikasi; 347 lainnya belum diverifikasi satu per satu. Di luar itu masih terdapat 110 record dalam antrean review ekstraksi yang belum diaktifkan. Pemeriksaan tersebut **bukan** pengesahan akademik atas seluruh kunci atau pembahasan dan bukan kalibrasi psikometrik. Belum ada data uji coba peserta untuk menghitung tingkat kesukaran empiris, daya pembeda, fungsi pengecoh, atau reliabilitas tes.

Untuk materi hasil rekonstruksi dan soal yang perlu pembacaan konteks, penelaah tetap disarankan membandingkannya dengan dokumen sumber asli. Aplikasi ini adalah sarana latihan, bukan naskah atau sistem CAT resmi.
 

Pemetaan subtipe dan hasil elaborasi berdasarkan daftar SKD 2026 tersedia di [`docs/TIU_2026_TYPE_COVERAGE.md`](docs/TIU_2026_TYPE_COVERAGE.md). Dokumen tersebut membedakan tipe yang sudah memiliki generator khusus, tipe tambahan/legacy, serta tipe yang belum dapat direplikasi tanpa contoh PDF Al Faiz (khususnya label “Hijab” dan “Template”).
## Privasi dan penyimpanan

Aplikasi tidak mengirim jawaban ke server. Progres sesi disimpan di `localStorage` browser. Hasil latihan yang disimpan lokal tidak otomatis tersinkron lintas perangkat.

## Batasan

Aplikasi ini merupakan alat latihan, bukan sistem CAT resmi dan bukan layanan pemerintah. Persentase hasil internal tidak boleh disamakan dengan skor/passing grade resmi.

## Generator pengayaan otomatis

- .github/workflows/generate-questions.yml menjalankan generator setiap Senin pukul 09.17 WIB dan dapat dijalankan manual dari tab Actions.
- scripts/generate-questions.mjs memeriksa status instrumen resmi JDIH, membuat empat soal orisinal per batch, dan memilih kompetensi yang paling sedikit terwakili.
- Generator menggunakan gpt-6.2-sol untuk penulisan serta gpt-6.3-astra sebagai pemeriksa independen.
- Hanya soal Sangat Advance yang lolos pemeriksaan skema, opsi, kunci, pembahasan, duplikasi, dan relevansi kurikulum yang ditambahkan.
- Feed aktif dimuat saat website dibuka online. Browser tidak menyimpan API key dan tidak membuat soal di perangkat pengunjung.
- Aktivasi memerlukan GitHub Actions Secret OPENAI_API_KEY; ikuti GENERATOR_SETUP.md.
- Generator menangani TWK, TKP, serta tujuh subkompetensi TIU verbal/numerik. Tiga jenis TIU figural memerlukan jalur aset visual terpisah.
- Soal otomatis ditandai automated-verified, bukan telaah manusia atau soal resmi BKN. Audit manusia tetap disarankan.
