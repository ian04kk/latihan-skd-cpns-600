# Rekonsiliasi PDF Al Faiz CPNS 2024 — gate rilis sumber

Tanggal pembaruan: 25 Desember 2026  
Sumber: `AL FAIZ CPNS 2024 TWK TIU TKP.pdf` (434 halaman, dokumen pindai).

## Rekonsiliasi jumlah seluruh sumber

| Status sumber | TWK | TIU | TKP | Total |
|---|---:|---:|---:|---:|
| Arsip hasil ekstraksi OCR | 147 | 237 | 56 | **440** |
| Rekonstruksi manual terverifikasi | 2 | 0 | 0 | **2** |
| **Record dalam runtime archive** | **149** | **237** | **56** | **442** |
| Antrean rekonstruksi tersisa | 36 | 38 | 34 | **108** |
| **Cakupan PDF** | **185** | **275** | **90** | **550** |

Inventaris terkoreksi adalah **550 soal**, bukan 565. Selisih 15 pada inventaris lama berasal dari tiga tema TWK terakhir yang sebelumnya masing-masing dihitung 25, sedangkan inventaris terkoreksi menetapkan 20.

## Status verifikasi runtime

| Status | Jumlah | Perlakuan |
|---|---:|---|
| Soal terverifikasi, aktif dalam mode Sumber Al Faiz | **65** | Ditampilkan |
| Temuan ekstraksi yang sudah dikarantina | **93** | Ditahan |
| Arsip OCR yang belum diverifikasi per halaman | **284** | Tidak ditampilkan |
| Soal yang masih berada dalam antrean rekonstruksi | **108** | Belum dimuat |
| **Total** | **550** | Seluruh sumber memiliki status |

Distribusi 65 soal aktif: **TWK 34, TIU 15, TKP 16**. Keenam belas soal TKP aktif masing-masing memiliki rubrik skor A–E yang dicocokkan dengan PDF.

Rekonsiliasi:
`65 + 93 + 284 + 108 = 550`.

Perlu dibedakan bahwa 440 record OCR tetap berada pada `alfaiz_bank.json.gz`. Dua record yang direkonstruksi dari antrean disimpan terpisah pada `alfaiz_reconstructed_items.json`; arsip OCR awal tidak ditimpa.

## Rekonstruksi antrean

### Batch 1 — TWK Tema 2 nomor 3

- ID: `ALF-TWK-02-003`
- Halaman soal: PDF 33–34
- Halaman pembahasan/kunci: PDF 41–42
- Kunci: **E**
- Lima opsi lengkap ditranskripsi dari layout sumber.
- Halaman 41 menjelaskan kewenangan MK menguji konstitusionalitas undang-undang; halaman 42 mencantumkan `JAWABAN: E`.
- ID tidak ada di 440 arsip OCR. Record dibuat sebagai `sourceRecordType: reconstructed-from-pdf-queue`.
- Loader menyisipkan record setelah nomor cetak 2 dan sebelum nomor cetak 6.

### Batch 2 — TWK Tema 3 nomor 5

- ID: `ALF-TWK-03-005`
- Halaman soal: PDF 49
- Halaman pembahasan/kunci: PDF 58
- Kunci: **C**
- Stem dan lima opsi lengkap terlihat pada halaman 49. Halaman 58 menyatakan bahwa pilihan C merupakan yang terbaik karena mencakup kerja sama pemerintah dan masyarakat dalam program penanaman pohon serta konservasi habitat alami.
- ID tidak ada di 440 arsip OCR. Opsi, kunci, dan penjelasan ditranskripsi dari PDF lalu disimpan sebagai record rekonstruksi terpisah.
- Loader menyisipkan record sebelum nomor cetak 7 dalam tema Nasionalisme.

Antrean turun dari 110 menjadi 108. Distribusi antrean tersisa: TWK 36, TIU 38, TKP 34.

## Penahanan yang tetap berlaku

- **93 record** dengan alasan cacat OCR/opsi/kunci/pembahasan spesifik tetap dikarantina.
- **284 record** dari arsip OCR belum diverifikasi individual.
- `ALF-TWK-02-002` tetap ditahan secara akademis karena pembahasan yang mengaitkan pertanggungjawaban menteri kepada Pasal 1 ayat (1) UUD 1945 tidak sesuai.
- `ALF-TIU-07-013` tetap ditahan karena blok pembahasan membahas kebun/selang, bukan kolam/pompa.
- `ALF-TWK-02-007`, `ALF-TWK-04-014`, dan `ALF-TIU-03-027` tetap ditahan akibat pergeseran nomor cetak terhadap ID arsip.
- Visual figural lain tetap harus direkonsiliasi per butir; indeks atlas tidak boleh diaktifkan hanya berdasarkan urutan panel.

## Aturan integrasi

- `ALFAIZ_SOURCE_VERIFIED_RECORDS` menjadi allowlist tunggal untuk mode Sumber Al Faiz.
- Loader membaca arsip OCR dan berkas rekonstruksi secara terpisah, memverifikasi jumlah, provenance, ID, halaman, opsi, kunci, serta rubrik TKP.
- Urutan sumber dipertahankan; rekonstruksi disisipkan sesuai nomor cetak.
- Mode Al Faiz tidak masuk bank Advance/CAT dan tidak terkena generator kesulitan.
- Teks atau kunci OCR awal tetap dipertahankan secara terpisah saat ada koreksi.

## Batas rilis

CI menguji struktur dan fungsi runtime; CI tidak menggantikan verifikasi editorial seluruh 550 soal. **65 soal aktif bukan klaim bahwa seluruh PDF sudah selesai.** 93 hold, 284 pending, dan 108 antrean belum boleh disajikan sebelum verifikasi sumber per butir dituntaskan.
