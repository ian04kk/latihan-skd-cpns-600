# Setup generator soal otomatis SKD

Repository: https://github.com/ian04kk/latihan-skd-cpns-600

## A. Simpan OpenAI API key sebagai GitHub Actions Secret

1. Buka https://platform.openai.com/api-keys.
2. Buat API key untuk project OpenAI API. Pastikan billing/credit API aktif.
3. Jangan tempel key ke chat, file index.html, atau updates.json.
4. Buka https://github.com/ian04kk/latihan-skd-cpns-600/settings/secrets/actions/new.
5. Isi Name: OPENAI_API_KEY.
6. Tempel key di Secret, lalu klik Add secret.

ChatGPT dan penggunaan OpenAI API ditagihkan terpisah. Model generator: gpt-6.2-sol; model pemeriksa independen: gpt-6.3-astra. Biaya API bergantung pada jumlah token.

## B. Pastikan GitHub Pages menggunakan GitHub Actions

1. Buka https://github.com/ian04kk/latihan-skd-cpns-600/settings/pages.
2. Pada Build and deployment, ubah Source menjadi GitHub Actions.
3. Simpan bila GitHub meminta konfirmasi.

Workflow generator melakukan deployment pada run yang sama setelah pemeriksaan lolos. GitHub Pages dari branch biasa tidak otomatis terpicu oleh commit yang memakai GITHUB_TOKEN, karena itu alur deployment Actions digunakan.

## C. Jalankan uji pertama

1. Buka https://github.com/ian04kk/latihan-skd-cpns-600/actions/workflows/generate-questions.yml.
2. Klik Run workflow.
3. Pastikan job generate-validate-deploy selesai dengan status Success.
4. Buka https://ian04kk.github.io/latihan-skd-cpns-600/ dan refresh halaman.

Jadwal berikutnya berjalan setiap Senin pukul 09.17 WIB (02.17 UTC).

## D. Cara kerja dan batasan

- Satu batch berisi empat soal baru: satu TWK, dua TIU nonfigural, dan satu TKP.
- Kompetensi dipilih bergilir berdasarkan subkompetensi yang paling sedikit terwakili.
- Setiap soal harus memiliki lima opsi, satu kunci, pembahasan, empat analisis pengecoh, pemetaan kompetensi, alasan kesulitan, dan URL sumber resmi.
- gpt-6.2-sol menyusun soal; gpt-6.3-astra mengerjakan ulang dan memeriksa kunci, kelengkapan premis, seluruh opsi, relevansi kisi-kisi, orisinalitas, dan tingkat kesulitan.
- Soal yang gagal pemeriksaan ditolak. Jika sumber JDIH tidak dapat diverifikasi atau tidak berstatus Berlaku, generator berhenti dan tidak mengubah feed.
- Semua soal terbit bersifat append-only untuk stem, opsi, penjelasan, kunci dan ID. Hanya tanggal pemeriksaan sumber yang boleh diperbarui.
- Generator otomatis ini belum mencakup figural serial, analogi figural, dan matriks visual. Butir visual memerlukan jalur aset visual terpisah.
- Pemeriksaan AI adalah kontrol mutu otomatis, bukan jaminan nol kesalahan dan bukan pengesahan BKN. Review akademik manusia tetap disarankan.
- Pengunjung yang online mengambil updates.json terbaru ketika membuka halaman; browser tidak menjalankan AI sendiri. Pembuatan soal dilakukan oleh GitHub Actions.
- Jika tidak ada batch yang lolos, tidak ada soal yang ditambahkan.
