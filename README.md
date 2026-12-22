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

## Catatan integritas soal

Bank soal 600 butir dipertahankan dari file sumber versi Premium UX. Tidak ada perubahan pada teks soal, opsi jawaban, kunci, atau pembahasan. Sejumlah butir yang kehilangan konteks visual/paragraf pada sumber tetap memerlukan verifikasi sumber; jangan menganggap penanda struktur sebagai validasi materi.

## Privasi dan penyimpanan

Aplikasi tidak mengirim jawaban ke server. Progres sesi disimpan di `localStorage` browser. Hasil latihan yang disimpan lokal tidak otomatis tersinkron lintas perangkat.

## Batasan

Aplikasi ini merupakan alat latihan, bukan sistem CAT resmi dan bukan layanan pemerintah. Persentase hasil internal tidak boleh disamakan dengan skor/passing grade resmi.
