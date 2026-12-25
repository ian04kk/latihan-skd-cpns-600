# Rekonsiliasi PDF Al Faiz CPNS 2024 — gate rilis sumber

Tanggal pembaruan: 25 Desember 2026  
Sumber: `AL FAIZ CPNS 2024 TWK TIU TKP.pdf` (434 halaman, dokumen pindai).

## Rekonsiliasi jumlah seluruh sumber

| Status sumber | TWK | TIU | TKP | Total |
|---|---:|---:|---:|---:|
| Arsip hasil ekstraksi OCR | 147 | 237 | 56 | **440** |
| Rekonstruksi manual yang sudah diverifikasi | 1 | 0 | 0 | **1** |
| **Record dalam runtime archive** | **148** | **237** | **56** | **441** |
| Antrean rekonstruksi yang masih tersisa | 37 | 38 | 34 | **109** |
| **Cakupan PDF** | **185** | **275** | **90** | **550** |

Inventaris terkoreksi adalah **550 soal**, bukan 565. Selisih 15 pada inventaris lama berasal dari tiga tema TWK terakhir yang sebelumnya masing-masing dihitung 25, padahal inventaris terkoreksi menetapkan 20.

## Status verifikasi runtime

| Status | Jumlah | Perlakuan |
|---|---:|---|
| Soal terverifikasi, aktif dalam mode Sumber Al Faiz | **64** | Ditampilkan |
| Temuan ekstraksi yang sudah dikarantina | **93** | Ditahan |
| Arsip OCR yang belum diverifikasi per halaman | **284** | Tidak ditampilkan |
| Soal yang masih berada dalam antrean rekonstruksi | **109** | Belum dimuat |
| **Total** | **550** | Seluruh sumber memiliki status |

Distribusi 64 soal aktif: **TWK 33, TIU 15, TKP 16**. Enam belas soal TKP aktif seluruhnya memiliki rubrik skor A–E yang dicocokkan dengan PDF.

Rekonsiliasi antarstatus:
`64 + 93 + 284 + 109 = 550`.

Perlu dibedakan bahwa 440 record OCR tetap tersimpan pada `alfaiz_bank.json.gz`; satu record yang direkonstruksi dari antrean disimpan terpisah pada `alfaiz_reconstructed_items.json`. Dengan demikian, aplikasi tidak menimpa atau mengubah arsip OCR awal.

## Rekonstruksi antrean pertama: TWK Tema 2 nomor 3

- ID: `ALF-TWK-02-003`
- Halaman soal: PDF 33–34
- Halaman pembahasan dan kunci: PDF 41–42
- Kunci: **E**
- Lima opsi lengkap ditranskripsi dari layout sumber.
- Pembahasan pada halaman 41 menjelaskan fungsi MK sebagai penjaga konstitusi dan kewenangan menguji konstitusionalitas undang-undang; halaman 42 mencantumkan `JAWABAN: E`.
- Record belum ada di 440 arsip OCR. Record ini direkonstruksi dari antrean `options`, bukan dibuat dengan menyalin kandidat satu opsi dari hasil ekstraksi.
- Berkas runtime baru: `alfaiz_reconstructed_items.json`, dengan provenance `reconstructed-from-pdf-queue` dan locator halaman.
- Loader memasukkan record di antara soal cetak nomor 2 dan 6 untuk mempertahankan urutan sumber.

Antrean berkurang dari 110 menjadi 109. Distribusi antrean yang tersisa: TWK 37, TIU 38, TKP 34.

## Penahanan yang tetap berlaku

- **93 record** dengan alasan cacat OCR/opsi/kunci/pembahasan spesifik tetap dikarantina.
- **284 record** dari arsip OCR masih perlu diperiksa individual, bukan otomatis aman karena tidak memiliki flag heuristik.
- `ALF-TWK-02-002` tetap ditahan secara akademis karena penjelasan yang mengaitkan pertanggungjawaban menteri kepada Pasal 1 ayat (1) UUD 1945 tidak sesuai.
- `ALF-TIU-07-013` tetap ditahan karena blok pembahasan membahas kebun/selang, bukan kolam/pompa.
- `ALF-TWK-02-007`, `ALF-TWK-04-014`, dan `ALF-TIU-03-027` tetap ditahan akibat pergeseran nomor cetak terhadap ID arsip.
- Visual figural lain tetap harus direkonsiliasi per butir; indeks atlas tidak boleh diaktifkan hanya berdasarkan urutan panel.

## Aturan integrasi

- `ALFAIZ_SOURCE_VERIFIED_RECORDS` menjadi allowlist tunggal bagi mode Sumber Al Faiz.
- Loader membaca arsip OCR dan berkas rekonstruksi secara terpisah, memeriksa jumlah, provenance, ID, halaman, kunci, lima opsi, serta rubrik TKP.
- Mode Sumber Al Faiz mempertahankan urutan/opsi sumber, tidak melewati generator Advance, dan tidak masuk bank Advance/CAT.
- Teks atau kunci OCR awal tetap dipertahankan terpisah saat terdapat koreksi.

## Batas rilis

CI memeriksa struktur dan fungsi runtime; CI tidak menggantikan verifikasi editorial seluruh 550 soal. **64 soal aktif bukan klaim bahwa semua soal PDF sudah selesai.** PR tetap Draft sampai 93 hold, 284 pending, 109 antrean, seluruh pemetaan ID, pembahasan, dan visual figural dituntaskan.
