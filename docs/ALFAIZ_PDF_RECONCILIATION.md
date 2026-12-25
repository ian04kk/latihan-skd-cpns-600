# Rekonsiliasi PDF Al Faiz CPNS 2024 — gate rilis sumber

Tanggal pembaruan: 25 Desember 2026  
Sumber: `AL FAIZ CPNS 2024 TWK TIU TKP.pdf` (434 halaman, dokumen pindai).

## Rekonsiliasi jumlah seluruh sumber

| Status sumber | TWK | TIU | TKP | Total |
|---|---:|---:|---:|---:|
| Arsip hasil ekstraksi OCR | 147 | 237 | 56 | **440** |
| Rekonstruksi manual terverifikasi | 12 | 0 | 0 | **12** |
| **Record dalam runtime archive** | **159** | **237** | **56** | **452** |
| Antrean rekonstruksi tersisa | 26 | 38 | 34 | **98** |
| **Cakupan PDF** | **185** | **275** | **90** | **550** |

Inventaris terkoreksi adalah **550 soal**, bukan 565. Selisih 15 pada inventaris lama berasal dari tiga tema TWK terakhir yang sebelumnya masing-masing dihitung 25, sedangkan inventaris terkoreksi menetapkan 20.

## Status verifikasi runtime

| Status | Jumlah | Perlakuan |
|---|---:|---|
| Soal terverifikasi, aktif dalam mode Sumber Al Faiz | **78** | Ditampilkan |
| Temuan ekstraksi yang sudah dikarantina | **92** | Ditahan |
| Arsip OCR yang belum diverifikasi per halaman | **282** | Tidak ditampilkan |
| Soal yang masih berada dalam antrean rekonstruksi | **98** | Belum dimuat |
| **Total** | **550** | Seluruh sumber memiliki status |

Distribusi 78 soal aktif: **TWK 47, TIU 15, TKP 16**. Keenam belas soal TKP aktif masing-masing memiliki rubrik skor A–E yang dicocokkan dengan PDF.

Rekonsiliasi:
`78 + 92 + 282 + 98 = 550`.

Perlu dibedakan bahwa 440 record OCR tetap berada pada `alfaiz_bank.json.gz`. Dua belas record yang direkonstruksi dari antrean disimpan terpisah pada `alfaiz_reconstructed_items.json`; arsip OCR awal tidak ditimpa.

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

Antrean turun dari 110 menjadi 99. Distribusi antrean tersisa: TWK 27, TIU 38, TKP 34.

### Batch 3 — TWK Tema 2 nomor 4, 5, 8, dan 23

Empat soal ini direkonstruksi setelah pencocokan visual halaman soal dan halaman kunci/pembahasan PDF fisik:

| ID | Halaman soal PDF | Halaman pembahasan PDF | Kunci | Dasar pencocokan |
|---|---:|---:|:---:|---|
| `ALF-TWK-02-004` | 34 | 42 | **C** | DPR memberi saran dan evaluasi terhadap calon duta. |
| `ALF-TWK-02-005` | 34 | 42 | **C** | Pembahasan menegaskan kedudukan lembaga negara dan prinsip check and balance. |
| `ALF-TWK-02-008` | 35 | 42–43 | **C** | Kewajiban yang berdampak pada ketertiban masyarakat ialah menaati peraturan dan perundangan. |
| `ALF-TWK-02-023` | 39 | 45 | **B** | Pembentukan TNI dan Kepolisian merupakan upaya melindungi seluruh rakyat. |

Kelima opsi tiap butir ditranskripsi dari halaman soal. Pada nomor 5, opsi D mempertahankan redaksi yang tercetak (“Para politiknya pejabat legislatif ...”); redaksi janggal tersebut tidak diam-diam diperbaiki. Kandidat OCR lama untuk nomor 5 menyebut kunci D, sedangkan halaman 42 secara eksplisit menyatakan `JAWABAN: C`; kunci C dipakai sesuai PDF. Seluruh butir disimpan terpisah dari arsip OCR mentah.

### Batch 4 — TWK Tema 1 nomor 4, 9, 18, 19, dan 24

Lima soal tambahan ini direkonstruksi dari halaman soal dan pembahasan yang diperiksa secara visual:

| ID | Halaman soal PDF | Halaman pembahasan PDF | Kunci |
|---|---:|---:|:---:|
| `ALF-TWK-01-004` | 16–17 | 25 | **E** |
| `ALF-TWK-01-009` | 18 | 27 | **D** |
| `ALF-TWK-01-018` | 21 | 28 | **C** |
| `ALF-TWK-01-019` | 21–22 | 28 | **E** |
| `ALF-TWK-01-024` | 23 | 29–30 | **B** |

Seluruh lima opsi dicocokkan ke halaman soal; setiap kunci dicocokkan lagi ke baris `JAWABAN` pada halaman pembahasan. Contoh penting: nomor 4 secara eksplisit berkunci E pada halaman 25, walaupun hasil ekstraksi kunci sebelumnya tidak selaras. Kelima record disimpan sebagai rekonstruksi terpisah tanpa mengubah arsip OCR.

### Batch 5 — TWK Tema 3 nomor 6–9

- `ALF-TWK-03-006`: soal PDF 49–50, pembahasan 58, kunci **D**. Direkonstruksi terpisah karena stem nomor 6 sebelumnya menempel pada ID nomor 7.
- `ALF-TWK-03-007`: stem dan opsi dipulihkan ke soal cetak nomor 7 halaman 50; pembahasan/kunci **E** halaman 58. ID dikeluarkan dari karantina setelah pemetaan sumber direkonsiliasi.
- `ALF-TWK-03-008`: stem dan opsi dipulihkan ke soal Sumpah Pemuda halaman 50; pembahasan/kunci **D** halaman 58.
- `ALF-TWK-03-009`: stem dan opsi dipulihkan ke soal nasionalisme inklusif halaman 50; pembahasan/kunci **D** halaman 59.

Batch ini memperbaiki pergeseran nomor dan kontaminasi blok pembahasan, bukan sekadar mengganti label kunci.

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

CI menguji struktur dan fungsi runtime; CI tidak menggantikan verifikasi editorial seluruh 550 soal. **78 soal aktif bukan klaim bahwa seluruh PDF sudah selesai.** 92 hold, 282 pending, dan 98 antrean belum boleh disajikan sebelum verifikasi sumber per butir dituntaskan.
