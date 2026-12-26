# Rekonsiliasi PDF Al Faiz CPNS 2024 — gate rilis sumber

Tanggal pembaruan: 25 Desember 2026  
Sumber: `AL FAIZ CPNS 2024 TWK TIU TKP.pdf` (434 halaman, dokumen pindai).

## Rekonsiliasi jumlah seluruh sumber

| Status sumber | TWK | TIU | TKP | Total |
|---|---:|---:|---:|---:|
| Arsip hasil ekstraksi OCR | 147 | 237 | 56 | **440** |
| Rekonstruksi manual terverifikasi | 38 | 0 | 0 | **38** |
| **Record dalam runtime archive** | **185** | **237** | **56** | **478** |
| Antrean rekonstruksi tersisa | 0 | 38 | 34 | **72** |
| **Cakupan PDF** | **185** | **275** | **90** | **550** |

Inventaris terkoreksi adalah **550 soal**, bukan 565. Selisih 15 pada inventaris lama berasal dari tiga tema TWK terakhir yang sebelumnya masing-masing dihitung 25, sedangkan inventaris terkoreksi menetapkan 20.

## Status verifikasi runtime

| Status | Jumlah | Perlakuan |
|---|---:|---|
| Soal sumber unik terverifikasi dan aktif | **175** | Ditampilkan |
| Soal sumber unik yang tetap dikarantina | **76** | Ditahan |
| Soal sumber unik yang menunggu verifikasi OCR/halaman | **227** | Tidak ditampilkan |
| Soal sumber unik dalam antrean rekonstruksi (TIU/TKP) | **72** | Belum dimuat |
| **Total soal sumber unik** | **550** | Partisi tanpa duplikasi |

Distribusi 175 soal aktif: **TWK 144, TIU 15, TKP 16**. Keenam belas soal TKP aktif masing-masing memiliki rubrik skor A–E yang dicocokkan dengan PDF.

Rekonsiliasi:
`175 + 76 + 227 + 72 = 550` (status pada tingkat soal sumber unik).

Perlu dibedakan bahwa 440 record OCR tetap berada pada `alfaiz_bank.json.gz`. Tiga puluh delapan record yang direkonstruksi dari antrean disimpan terpisah pada `alfaiz_reconstructed_items.json`; arsip OCR awal tidak ditimpa.


### Rekonsiliasi ID runtime versus nomor soal sumber

Angka pada tabel di atas dihitung per **nomor soal cetak yang unik**, bukan jumlah ID runtime. Aplikasi masih memiliki 78 ID record karantina dan 225 record arsip pending. Dua ID karantina mentah, `ALF-TWK-03-007` dan `ALF-TWK-03-011`, merujuk soal cetak nomor 7 dan 11 yang sudah dipulihkan melalui record aktif `ALF-TWK-03-008` dan `ALF-TWK-03-013` (masing-masing memakai `sourceQuestionNumber` 7 dan 11). Karena itu, dua alias karantina tersebut tidak dihitung sebagai dua soal sumber tambahan yang masih ditahan. Record rekonstruksi `ALF-TWK-05-026` adalah nomor cetak 10 dan tetap ditahan. Pemetaan lengkap ID runtime ke 550 nomor sumber tersedia di `docs/alfaiz_550_master_review_matrix.csv`.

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
- `ALF-TWK-03-008`: stem dan opsi dipulihkan ke soal cetak nomor 7 halaman 50; pembahasan/kunci **E** halaman 58. Nomor cetak dan ID OCR direkonsiliasi terpisah.
- `ALF-TWK-03-009`: stem dan opsi dipulihkan ke soal Sumpah Pemuda halaman 50; pembahasan/kunci **D** halaman 58.
- `ALF-TWK-03-010`: soal nasionalisme inklusif nomor cetak 9 direkonstruksi dari halaman 50; pembahasan/kunci **D** halaman 59.

Batch ini memperbaiki pergeseran nomor dan kontaminasi blok pembahasan, bukan sekadar mengganti label kunci.

### Koreksi pemetaan Tema 3 — nomor cetak 6–13

Verifikasi visual halaman 49–52 dan 58–59 membuktikan bahwa nomor urut pada beberapa ID OCR bergeser. Pemetaan final:

| Nomor cetak | ID yang digunakan | Kunci |
|---:|---|:---:|
| 6 | `ALF-TWK-03-006` (rekonstruksi) | D |
| 7 | `ALF-TWK-03-008` | E |
| 8 | `ALF-TWK-03-009` | D |
| 9 | `ALF-TWK-03-010` (rekonstruksi) | D |
| 10 | `ALF-TWK-03-012` | C |
| 11 | `ALF-TWK-03-013` | B |
| 12 | `ALF-TWK-03-014` | B |
| 13 | `ALF-TWK-03-015` | C |

ID 007 dikembalikan ke karantina karena mencampur tail soal nomor 5 dan stem nomor 6. ID 012 dan 015 dikeluarkan dari karantina setelah stem, opsi, pembahasan, dan kunci dicocokkan. Nomor cetak disimpan terpisah dari ID OCR melalui `sourceQuestionNumber`.

### Batch 7 — TWK Tema 3 nomor 14–25

Verifikasi visual dilakukan pada halaman soal 52–56 serta halaman pembahasan 60–62. Nomor cetak dan ID OCR dipetakan terpisah karena tidak berurutan.

| Nomor cetak | ID yang digunakan | Halaman soal | Halaman pembahasan | Kunci | Perlakuan |
|---:|---|---:|---:|:---:|---|
| 14 | `ALF-TWK-03-026` | 52 | 60 | C | Rekonstruksi |
| 15 | `ALF-TWK-03-027` | 52–53 | 60 | B | Rekonstruksi |
| 16 | `ALF-TWK-03-028` | 53 | 60 | D | Rekonstruksi |
| 17 | `ALF-TWK-03-021` | 53 | 60 | E | Koreksi kunci A→E dan ejaan opsi B |
| 18 | `ALF-TWK-03-029` | 53–54 | 60–61 | E | Rekonstruksi |
| 19 | `ALF-TWK-03-024` | 54 | 61 | D | Koreksi pembahasan |
| 20 | `ALF-TWK-03-025` | 54–55 | 61 | B | Koreksi kunci C→B dan pemulihan opsi E |
| 21 | `ALF-TWK-03-030` | 55 | 61 | A | Rekonstruksi |
| 22 | `ALF-TWK-03-031` | 55 | 61 | B | Rekonstruksi |
| 23 | `ALF-TWK-03-032` | 55 | 62 | C | Rekonstruksi |
| 24 | `ALF-TWK-03-033` | 55–56 | 62 | D | Rekonstruksi |
| 25 | `ALF-TWK-03-034` | 56 | 62 | C | Rekonstruksi |

Sembilan rekonstruksi baru mengisi nomor yang tidak memiliki record OCR lengkap. Record 011 tetap dikarantina karena hanya memuat fragmen akhir soal lain dan tidak dipakai sebagai nomor 22. Record OCR 021, 024, 025 masing-masing dicocokkan ke soal cetak nomor 17, 19, dan 20.

### Batch 8 — Tema 4: Pilar NKRI, nomor cetak 1–25

Pencocokan visual dilakukan pada halaman soal 70–77 dan halaman pembahasan 78–83. Nomor ID OCR tidak selalu sama dengan nomor cetak PDF.

| Nomor cetak | ID runtime | Halaman soal | Halaman pembahasan | Kunci |
|---:|---|---:|---:|:---:|
| 1 | `ALF-TWK-04-001` | 70 | 78 | C |
| 2 | `ALF-TWK-04-002` | 70 | 78 | A |
| 3 | `ALF-TWK-04-003` | 70 | 78 | D |
| 4 | `ALF-TWK-04-004` | 71 | 78 | A |
| 5 | `ALF-TWK-04-005` | 71 | 78 | B |
| 6 | `ALF-TWK-04-006` | 71 | 79 | D |
| 7 | `ALF-TWK-04-026` (rekonstruksi) | 71–72 | 79 | D |
| 8 | `ALF-TWK-04-009` | 72 | 79 | C |
| 9 | `ALF-TWK-04-010` | 72 | 79 | A |
| 10 | `ALF-TWK-04-011` | 72 | 79 | D |
| 11 | `ALF-TWK-04-012` | 72 | 80 | D |
| 12 | `ALF-TWK-04-013` | 72–73 | 80 | C |
| 13 | `ALF-TWK-04-014` | 73 | 80 | D |
| 14 | `ALF-TWK-04-015` | 73 | 80 | C |
| 15 | `ALF-TWK-04-016` | 73–74 | 80 | C |
| 16 | `ALF-TWK-04-017` | 74 | 81 | C |
| 17 | `ALF-TWK-04-018` | 74 | 81 | D |
| 18 | `ALF-TWK-04-027` (rekonstruksi) | 74–75 | 81 | A |
| 19 | `ALF-TWK-04-020` | 75 | 82 | B |
| 20 | `ALF-TWK-04-028` (rekonstruksi) | 75 | 82 | B |
| 21 | `ALF-TWK-04-029` (rekonstruksi) | 76 | 82 | D |
| 22 | `ALF-TWK-04-024` | 76 | 82–83 | E |
| 23 | `ALF-TWK-04-025` | 76 | 83 | B |
| 24 | `ALF-TWK-04-030` (rekonstruksi) | 76–77 | 83 | A |
| 25 | `ALF-TWK-04-031` (rekonstruksi) | 77 | 83 | A |

Enam soal (nomor 7, 18, 20, 21, 24, dan 25) direkonstruksi dengan lima opsi dan pembahasan. Record OCR 009–018 dipetakan ke nomor cetak 8–17; ID 020 ke nomor 19; ID 024–025 ke nomor 22–23. Kunci dan pembahasan pada record terkait dicocokkan dengan halaman pembahasan. ID 003, 010, 013, dan 016 dilepas dari karantina setelah perbaikan opsi/kunci/pembahasan.

### Batch 8 — TWK Tema 5 Integritas nomor 1–25

Verifikasi dilakukan pada halaman soal 88–96 dan halaman pembahasan 97–101. Nomor cetak dipisahkan dari ID OCR karena pada nomor 11–24 terjadi pergeseran pasangan ID dan nomor soal.

| Nomor cetak | ID aktif / rekonstruksi | Halaman soal | Halaman pembahasan | Kunci | Perlakuan |
|---:|---|---:|---:|:---:|---|
| 1 | `ALF-TWK-05-001` | 88 | 97 | C | Verifikasi sumber |
| 2 | `ALF-TWK-05-002` | 88 | 97 | C | Verifikasi sumber |
| 3 | `ALF-TWK-05-003` | 88 | 97 | A | Perbaikan salah baca OCR |
| 4 | `ALF-TWK-05-004` | 88–89 | 97 | D | Footer OCR dihapus dari stem |
| 5 | `ALF-TWK-05-005` | 89 | 97 | C | Verifikasi sumber |
| 6 | `ALF-TWK-05-006` | 89 | 97 | B | Perapihan opsi OCR |
| 7 | `ALF-TWK-05-007` | 89–90 | 98 | C | Footer dibuang dari opsi B; dilepas dari hold |
| 8 | `ALF-TWK-05-008` | 90 | 98 | C | Lima opsi dipulihkan dari OCR salah sambung |
| 9 | `ALF-TWK-05-009` | 90 | 98 | D | Koreksi salah baca stem |
| 10 | `ALF-TWK-05-026` (rekonstruksi) | 90 | 98 | D | **Ditahan** karena pembahasan tidak sesuai stem |
| 11 | `ALF-TWK-05-012` | 91 | 98 | A | Koreksi kunci D→A dan pemetaan ID |
| 12 | `ALF-TWK-05-013` | 91 | 98 | D | Koreksi kunci B→D dan pemetaan ID |
| 13 | `ALF-TWK-05-014` | 91–92 | 99 | B | Footer opsi A dihapus; dilepas dari hold |
| 14 | `ALF-TWK-05-015` | 92 | 99 | D | Verifikasi pembahasan |
| 15 | `ALF-TWK-05-016` | 92–93 | 99 | B | Opsi B dipulihkan; koreksi kunci C→B |
| 16 | `ALF-TWK-05-017` | 93 | 99 | C | Koreksi kunci A→C |
| 17 | `ALF-TWK-05-018` | 93 | 99 | A | Koreksi kunci C→A |
| 18 | `ALF-TWK-05-019` | 93–94 | 100 | C | Koreksi kunci D→C |
| 19 | `ALF-TWK-05-020` | 94 | 100 | D | Koreksi kunci E→D |
| 20 | `ALF-TWK-05-021` | 94 | 100 | E | Verifikasi sumber |
| 21 | `ALF-TWK-05-022` | 94–95 | 100 | E | Pemulihan opsi A dan pemisahan opsi E |
| 22 | `ALF-TWK-05-023` | 95 | 100 | D | Koreksi kunci B→D |
| 23 | `ALF-TWK-05-024` | 95 | 101 | B | Koreksi kunci D→B |
| 24 | `ALF-TWK-05-025` | 95–96 | 101 | D | Koreksi kunci A→D |
| 25 | `ALF-TWK-05-027` (rekonstruksi) | 96 | 101 | A | Rekonstruksi independen |

Soal nomor 10 direkonstruksi agar stem, lima opsi, dan kunci cetaknya tidak hilang. Namun pembahasan tercetak untuk nomor tersebut justru membahas pemimpin yang meminta umpan balik dan peningkatan gaya bicara, bukan sikap Soekarno saat Proklamasi. Karena mismatch soal–pembahasan belum terselesaikan, ID `ALF-TWK-05-026` dikarantina dan tidak ditampilkan. Nomor 25 direkonstruksi lengkap dari halaman 96 dan pembahasan 101.

### Batch 9 — TWK Tema 6 Bela Negara nomor 1–20

Verifikasi visual dilakukan pada halaman soal 105–110 dan halaman pembahasan 111–116. Dua puluh record OCR telah dipetakan ke nomor cetak, seluruh kunci dicocokkan, dan tiga record yang semula ditahan (013, 017, 020) dilepas setelah kontaminasi OCR dipulihkan.

| Nomor cetak | ID | Halaman soal | Halaman pembahasan | Kunci | Perlakuan |
|---:|---|---:|---:|:---:|---|
| 1 | `ALF-TWK-06-001` | 105 | 111 | C | Kunci/pembahasan dicocokkan |
| 2 | `ALF-TWK-06-002` | 105 | 111 | A | Normalisasi redaksi “gerakan-gerakan” |
| 3 | `ALF-TWK-06-003` | 105 | 111 | A | Stem dipulihkan dari OCR |
| 4 | `ALF-TWK-06-004` | 105 | 111–112 | D | Pembahasan lintas halaman |
| 5 | `ALF-TWK-06-005` | 105–106 | 112 | D | Footer “enno 98” dihapus dari stem |
| 6 | `ALF-TWK-06-006` | 106 | 112 | B | Salah baca “saru” diperbaiki menjadi “satu” |
| 7 | `ALF-TWK-06-007` | 106 | 112 | B | Kunci/pembahasan dicocokkan |
| 8 | `ALF-TWK-06-008` | 106 | 113 | D | Salah baca “berpartisipati” diperbaiki |
| 9 | `ALF-TWK-06-009` | 106 | 113 | B | Kunci/pembahasan dicocokkan |
| 10 | `ALF-TWK-06-010` | 107 | 113 | B | Kunci/pembahasan dicocokkan |
| 11 | `ALF-TWK-06-011` | 107 | 113 | C | Kunci/pembahasan dicocokkan |
| 12 | `ALF-TWK-06-012` | 107 | 113–114 | A | Pembahasan lintas halaman |
| 13 | `ALF-TWK-06-013` | 107–108 | 114 | D | Footer “100|Bela Negara TEMA 6” dihapus dari opsi A; dilepas dari hold |
| 14 | `ALF-TWK-06-014` | 108 | 114 | A | Kunci/pembahasan dicocokkan |
| 15 | `ALF-TWK-06-015` | 108 | 114 | E | Kunci/pembahasan dicocokkan |
| 16 | `ALF-TWK-06-016` | 108 | 114 | B | Kunci/pembahasan dicocokkan |
| 17 | `ALF-TWK-06-017` | 108–109 | 114–115 | C | Typo stem dan footer opsi D/E diperbaiki; dilepas dari hold |
| 18 | `ALF-TWK-06-018` | 109 | 115 | A | Kunci/pembahasan dicocokkan |
| 19 | `ALF-TWK-06-019` | 109 | 115 | E | Stem dan lima opsi dipisahkan dari OCR salah sambung |
| 20 | `ALF-TWK-06-020` | 109–110 | 116 | A | Footer halaman dipisah dari opsi D dan angka OCR di akhir opsi E dihapus; dilepas dari hold |

Kunci sumber nomor 1–20: **C, A, A, D, D, B, B, D, B, B, C, A, D, A, E, B, C, A, E, A**. Semua 20 butir sekarang memakai locator halaman spesifik, bukan rentang umum untuk seluruh tema.

### Batch 10 — TWK Tema 7 Gagasan Utama nomor 1–20

Verifikasi visual halaman soal 119–125 dan pembahasan 126–129. Empat nomor tanpa record OCR utuh direkonstruksi terpisah. ID OCR yang bergeser atau tercampur diperbaiki melalui override; tiga record yang semula dikarantina dilepas setelah stem, opsi, dan pembahasan dipasangkan ke halaman yang benar.

| Nomor cetak | ID | Halaman soal | Halaman pembahasan | Kunci | Perlakuan |
|---:|---|---:|---:|:---:|---|
| 1 | `ALF-TWK-07-001` | 119 | 126 | C | Verifikasi halaman spesifik |
| 2 | `ALF-TWK-07-002` | 119 | 126 | A | Lima opsi dipulihkan |
| 3 | `ALF-TWK-07-003` | 119 | 126 | E | Stem dan opsi OCR dipulihkan |
| 4 | `ALF-TWK-07-021` | 119–120 | 126 | E | Rekonstruksi |
| 5 | `ALF-TWK-07-005` | 120 | 126 | C | Salah baca “eksirak” diperbaiki |
| 6 | `ALF-TWK-07-006` | 120 | 127 | C | Opsi C/D/E dipisahkan ulang |
| 7 | `ALF-TWK-07-007` | 120–121 | 127 | C | Opsi E dilacak ke halaman 121 |
| 8 | `ALF-TWK-07-008` | 121 | 127 | C | Opsi dipulihkan |
| 9 | `ALF-TWK-07-009` | 121 | 127 | D | Opsi dipulihkan |
| 10 | `ALF-TWK-07-010` | 121 | 127 | A | Footer opsi E dibuang; dilepas dari hold |
| 11 | `ALF-TWK-07-022` | 122 | 127–128 | C | Rekonstruksi |
| 12 | `ALF-TWK-07-013` | 122 | 128 | A | Stem/opsi dipulihkan |
| 13 | `ALF-TWK-07-014` | 122 | 128 | B | Koreksi kunci D→B |
| 14 | `ALF-TWK-07-015` | 123 | 128 | D | Koreksi kunci A→D |
| 15 | `ALF-TWK-07-023` | 123 | 128 | A | Rekonstruksi |
| 16 | `ALF-TWK-07-017` | 123 | 128 | D | Stem OCR dipulihkan; dilepas dari hold |
| 17 | `ALF-TWK-07-018` | 124 | 128–129 | A | Opsi dipulihkan |
| 18 | `ALF-TWK-07-019` | 124 | 129 | A | Pembahasan dipasangkan ulang; “dua pertiga” dinormalisasi |
| 19 | `ALF-TWK-07-020` | 124 | 129 | A | Stem/opsi dipulihkan; koreksi kunci C→A |
| 20 | `ALF-TWK-07-024` | 124–125 | 129 | C | Rekonstruksi |

Kunci sumber nomor 1–20: **C, A, E, E, C, C, C, C, D, A, C, A, B, D, A, D, A, A, A, C**. Nomor 4, 11, 15, dan 20 disimpan sebagai rekonstruksi independen. Pemetaan nomor cetak pada ID OCR disimpan melalui `sourceQuestionNumber`.

### Batch 11 — TWK Tema 8 Kalimat Efektif nomor 1–20

Pemeriksaan visual dilakukan pada halaman soal 132–136 dan pembahasan 137–139. Nomor cetak dan ID OCR bergeser mulai nomor 8; pembahasan OCR juga beberapa kali tertukar antarbutir. Empat nomor (4, 7, 19, dan 20) direkonstruksi karena tidak memiliki record OCR utuh. ID 08-010 dan 08-020 dilepas dari karantina setelah dipetakan ke soal cetak nomor 8 dan 18 serta diberi pembahasan yang sesuai.

| Nomor cetak | ID | Halaman soal | Halaman pembahasan | Kunci | Perlakuan |
|---:|---|---:|---:|:---:|---|
| 1 | `ALF-TWK-08-001` | 132 | 137 | C | Verifikasi ulang |
| 2 | `ALF-TWK-08-002` | 132 | 137 | B | Verifikasi ulang |
| 3 | `ALF-TWK-08-003` | 132 | 137 | D | Verifikasi ulang |
| 4 | `ALF-TWK-08-021` | 132 | 137 | C | Rekonstruksi |
| 5 | `ALF-TWK-08-005` | 132–133 | 137 | B | Stem OCR dipulihkan; opsi kesejajaran dipastikan |
| 6 | `ALF-TWK-08-006` | 133 | 137 | B | Verifikasi ulang |
| 7 | `ALF-TWK-08-022` | 133 | 138 | A | Rekonstruksi |
| 8 | `ALF-TWK-08-010` | 133 | 138 | C | ID OCR dipetakan ulang; kunci E→C |
| 9 | `ALF-TWK-08-011` | 134 | 138 | B | Kunci D→B |
| 10 | `ALF-TWK-08-012` | 134 | 138 | E | Kunci A→E |
| 11 | `ALF-TWK-08-013` | 134 | 138 | D | Kunci C→D |
| 12 | `ALF-TWK-08-014` | 134 | 138 | A | “Mempikat”→“memikat” |
| 13 | `ALF-TWK-08-015` | 134–135 | 138–139 | C | Kunci B→C |
| 14 | `ALF-TWK-08-016` | 135 | 139 | A | Kunci D→A |
| 15 | `ALF-TWK-08-017` | 135 | 139 | B | Kunci D→B; pembetulan ejaan |
| 16 | `ALF-TWK-08-018` | 135 | 139 | D | Kunci A→D |
| 17 | `ALF-TWK-08-019` | 135 | 139 | D | Kunci A→D |
| 18 | `ALF-TWK-08-020` | 135–136 | 139 | A | ID OCR dipetakan ulang; kunci C→A; hold dilepas |
| 19 | `ALF-TWK-08-023` | 136 | 139 | A | Rekonstruksi |
| 20 | `ALF-TWK-08-024` | 136 | 139 | C | Rekonstruksi |

Kunci nomor 1–20: **C, B, D, C, B, B, A, C, B, E, D, A, C, A, B, D, D, A, A, C**. Nomor cetak dicatat terpisah dari ID OCR melalui `sourceQuestionNumber`.

### Batch 12 — TIU Tema 1: Pecahan dan Desimal — triage OCR, belum verifikasi visual

Inventaris menunjuk halaman soal PDF 146–150 dan pembahasan 151–157, sebanyak 30 nomor. Artefak OCR/reconciliation menunjukkan 7 stem tidak ditemukan, 24/30 jumlah opsi ter-parse tidak sama dengan lima, 22/29 kunci kandidat berbeda dari kunci OCR berurutan (1 kunci tidak terekstrak), 30/30 blok pembahasan tidak terekstrak, 19/30 pemetaan ID berbeda, dan 12/30 kemiripan stem di bawah 0,80. Hanya 29/30 baris kunci urutan OCR tersedia; tidak satu pun dianggap sebagai konfirmasi visual heading kunci.

**Disposition:** tidak ada butir yang diaktifkan. Detail tiap nomor ada di `alfaiz_tiu01_ocr_triage.csv`; ringkasan gate ada di `alfaiz_tiu01_ocr_triage.md`. Audit ini bukan verifikasi halaman PDF. Tidak ada nilai kunci atau redaksi yang dipromosikan menjadi verified, dan status inventaris aktif tidak berubah.

### Batch 13 — TIU Tema 2: Hubungan X dan Y — triage OCR, belum verifikasi visual

Inventaris menunjuk halaman soal PDF 160–166 dan pembahasan 167–175, sebanyak 28 nomor. Artefak OCR/reconciliation menunjukkan 1 stem tidak ditemukan, 23/28 jumlah opsi ter-parse tidak sama dengan lima, 6/27 kunci kandidat berbeda dari hasil OCR berurutan, 1 kunci tidak terekstrak, 28/28 blok pembahasan tidak terekstrak, 10/28 pemetaan ID berbeda, dan 7/28 kemiripan stem di bawah 0,80.

**Disposition:** tidak ada butir yang diaktifkan. Rincian item: `alfaiz_tiu02_ocr_triage.csv`; penjelasan audit: `alfaiz_tiu02_ocr_triage.md`. Triage OCR tidak menggantikan pemeriksaan visual halaman sumber.

### TIU — konsolidasi 11 tema: triage OCR agregat

Audit triage atas seluruh **275 nomor TIU** disimpan di `docs/alfaiz_tiu_full_ocr_triage.md`. Rekap per item dan per tema tersedia dari paket audit OCR; dokumen baru merangkum indikator mutu ekstraksi lintas tema.

Hasilnya: 53/275 stem tidak ditemukan, 134/275 hitungan opsi OCR bukan lima, 108/216 kunci kandidat berbeda dari kunci urutan OCR yang tersedia, 59 kunci OCR tidak tersedia, 177/275 blok pembahasan tidak terekstrak, 136/275 pemetaan ID sumber bergeser, dan 120/275 kemiripan stem di bawah 0,80. Semua kunci itu tetap berstatus hasil OCR, bukan konfirmasi visual sumber.

**Disposition:** audit agregat ini tidak mengaktifkan nomor baru. Tema 1 dan 2 memiliki triage per item pada `docs/alfaiz_tiu01_ocr_triage.csv` dan `docs/alfaiz_tiu02_ocr_triage.csv`; kedua tema tetap pending/hold sampai PDF visual tersedia dan semua unsur diverifikasi.

### TKP — konsolidasi enam tema: triage OCR agregat

Audit agregat seluruh **90 nomor TKP** disimpan di `docs/alfaiz_tkp_full_ocr_triage.md`. Temuannya: 3/90 stem tidak ditemukan, 13/90 hasil parsing opsi bukan lima, 37/70 kunci kandidat berbeda dari kunci urutan OCR yang tersedia, 20 kunci OCR tidak tersedia, 34/90 pembahasan tidak terekstrak, 45/90 pemetaan ID berbeda, dan 26/90 kemiripan stem di bawah 0,80.

Ini tidak mengubah verifikasi 16 butir TKP yang telah aktif dan memiliki rubrik A–E. Audit ini tidak mengaktifkan soal tambahan. Semua item lainnya tetap pending/hold sampai stem, opsi, kunci, pembahasan, dan rubrik skor A–E dicocokkan ke PDF secara visual.

## Penahanan yang tetap berlaku

- **78 ID runtime** dengan alasan cacat OCR/opsi/kunci/pembahasan spesifik tetap dikarantina; dua di antaranya adalah alias mentah untuk soal cetak yang sudah dipulihkan, sehingga terdapat **76 soal sumber unik** yang masih ditahan.
- **225 record arsip OCR** belum diverifikasi individual; setelah resolusi alias ID, matriks sumber memiliki **227 nomor sumber unik** berstatus pending.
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

CI menguji struktur dan fungsi runtime; CI tidak menggantikan verifikasi editorial seluruh 550 soal. **175 soal aktif bukan klaim bahwa seluruh PDF sudah selesai.** Pada tingkat soal sumber unik, 76 hold, 227 pending, dan 72 antrean belum boleh disajikan sebelum verifikasi sumber per butir dituntaskan. Angka 78 hold dan 225 pending tetap dipakai validator untuk hitungan record runtime, bukan partisi nomor sumber.


## 26 December 2026 — TIU Tema 1 visual source batch

The uploaded 434-page PDF was visually inspected for TIU Tema 1 questions on PDF pages 146–150 and explanations on pages 151–157. Fourteen items (printed numbers 1, 3, 5, 6, 7, 9, 10, 11, 12, 15, 16, 17, 20, and 24) were reconstructed and activated after checking stems, five options, printed keys and explanations. Number 9 explanation spans pages 152–153. Number 13 was moved from the reconstruction queue to quarantine because the worked solution yields 1 1/12 (option C), while the printed key says E (1 3/12). Updated unique source totals: 189 active, 77 held, 227 pending OCR/source verification, and 57 remaining reconstruction-queue items. Runtime counts: 79 held IDs, 225 pending archive records, 53 reconstructed records (51 active, 2 held).


## 26 December 2026 — TIU Tema 2 visual source batch

The original PDF question pages 160–166 and explanation pages 167–175 were reviewed for the five outstanding reconstruction items. Printed numbers 2, 11, and 14 were activated. Printed number 5 is held because the explanation calculates X = −12 and Y = −2, making the printed answer E (1/7 X < Y) false and leaving no true option. Printed number 28 is held because the stem shows X = 1/(0.75 + 1/4 − 25%), whereas the explanation omits the numerator 1 and reports X = Y; with the displayed stem, X = 4/3 > 0.75. Updated source-level totals: 192 active, 79 unique holds, 227 pending OCR/source verification, and 52 remaining reconstruction items. Runtime counts: 81 held IDs, 225 pending archive records, 58 reconstructed records (54 active, 4 held).


## Current reconciled status after TIU Tema 1 and Tema 2 visual review

The two batches leave 192 active source questions, 79 unique source holds, 227 pending OCR/source-verification items, and 52 remaining reconstruction-queue items (18 TIU, 34 TKP). Runtime controls are 192 active, 81 held record IDs, 225 pending OCR archive records, and 58 reconstructed records (54 active and 4 held). The TIU Tema 2 batch activated printed items 2, 11, and 14 and quarantined items 5 and 28 due contradictory printed calculations/options.


## 26 December 2026 — TKP Tema 1–2 source batch

Thirteen items were reconstructed from question pages and checked against explanation pages and their A–E score tables. Activated: Tema 1 numbers 6, 7, 8, 11, 12, 13, 14, 15; Tema 2 numbers 1, 2, 4, 5, 15. Each has five distinct options, a keyed answer matching the source rubric, and page-range references. Updated unique-source totals: 205 active, 79 unique holds, 227 pending OCR/source verification, and 39 reconstruction-queue items (18 TIU, 21 TKP). Runtime: 440 extracted, 71 reconstructed (67 active, 4 held), 205 verified active, 81 quarantine IDs, 225 pending archive records.


## 26 December 2026 — TKP Tema 3 source batch

Printed items 1, 3, and 15 were visually transcribed from question pages 375–382 and checked against explanation pages 383–388. Rubrics: q1 C with A–E scores 3,4,5,1,2; q3 E with scores 1,2,3,4,5; q15 A with scores 5,4,3,2,1. Updated unique-source totals: 208 active, 79 unique holds, 227 pending verification, and 36 reconstruction-queue items (18 TIU, 18 TKP). Runtime: 440 extracted, 74 reconstructed (70 active, 4 held), 208 verified active, 81 quarantine IDs, 225 pending archive records.


## Visual reconstruction batch — final 18 TKP items

PDF question pages and explanation/rubric pages were checked directly. Activated Tema 4 items 14–15 (keys E, B); Tema 5 items 1, 2, 8, 9, 10, 12, 13, 14, 15 (keys C, B, D, E, D, C, B, B, E); Tema 6 items 1, 2, 10, 11, 13, 14, 15 (keys C, C, B, E, E, D, E). Each record stores five options, the full A–E score rubric, an explanation, and PDF locators. Tema 6 items 14–15 use explanation locator through PDF page 434. Updated unique-source totals: **226 active, 79 holds, 227 pending OCR/source verification, 18 TIU reconstruction queue**. Runtime: **226 active, 81 quarantine IDs, 225 pending archive records, 92 reconstructed records**.


## Visual reconstruction batch — 16 TIU items

Sixteen items were transcribed and reconciled against the PDF. Activated: Tema 3 item 30 (D), Tema 4 item 20 (A), Tema 5 items 3 and 5 (C, D), Tema 6 items 20–27 (C, A, C, E, B, D, E, A), Tema 7 items 8 and 18 (D, E), Tema 10 item 30 (A), and Tema 11 item 6 (B). The worked calculations were checked, including alternating arithmetic sequences, fraction sequences, proportional comparison, project labour-days, seating arrangement, and meal-time table totals. Remaining reconstruction queue: three source rows — two figural items needing validated image crops and one back-matter greeting that is not a valid question. Unique-source totals: **242 active, 79 holds, 226 pending OCR/source verification, 3 queue**. Runtime: **242 active, 81 quarantine IDs, 225 pending archive records, 108 reconstructed records**.


## Visual reconstruction batch — TIU Tema 9 item 20

Item 20 was verified against PDF question page 288 and explanation page 299. The figure sequence rotates 90 degrees counter-clockwise; answer C. The matching existing atlas tile 39 was linked to the active record. Updated unique-source totals: **243 active, 79 holds, 226 pending OCR/source verification, 2 queue**. Runtime: **243 active, 81 quarantine IDs, 225 pending archive records, 109 reconstructed records**.


## Visual verification batch — TIU Figural Themes 8–9

Twenty Tema 8 items and seventeen Tema 9 archive items were visually checked against the scanned PDF. Theme 9 item 17 remains pending because the printed explanation says both B and C satisfy the pattern; item 9 remains queued because its image crop is not present in the validated atlas. Updated unique-source totals: **280 active, 79 holds, 189 pending OCR/source verification, 2 queue**. Runtime: **280 active, 81 quarantine IDs, 188 pending archive records, 109 reconstructed records**.


## Visual verification batch — 16 TKP archive items

Verified and activated Tema 2 items 3, 6, 8, 11, 12, 13; Tema 3 items 12, 13; Tema 4 items 3, 4, 13; Tema 6 items 3, 5, 6, 7, 8. Each item was checked against the source score table and explanation; A–E score arrays and option rationale metadata are stored. Updated unique-source totals: **296 active, 79 holds, 173 pending OCR/source verification, 2 queue**. Runtime: **296 active, 81 quarantine IDs, 172 pending archive records, 109 reconstructed records**.


## Reconciliation correction — TKP theme status counts

Updated theme counts from the canonical CSV: Tema 1 active 12 / hold 2 / pending 1; Tema 2 active 11 / hold 2 / pending 2; Tema 3 active 10 / hold 3 / pending 2; Tema 4 active 12 / hold 3 / pending 0; Tema 5 active 9 / hold 2 / pending 4; Tema 6 active 12 / hold 2 / pending 1. Totals: 66 active, 14 held, 10 pending.
