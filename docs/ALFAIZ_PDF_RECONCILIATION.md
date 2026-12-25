# Rekonsiliasi PDF Al Faiz CPNS 2024 — gate rilis sumber

Tanggal pembaruan: 25 Desember 2026  
Sumber utama: `AL FAIZ CPNS 2024 TWK TIU TKP.pdf`, 434 halaman hasil pindai.

## Rekonsiliasi inventaris

| Kelompok | TWK | TIU | TKP | Total |
|---|---:|---:|---:|---:|
| Inventaris seluruh PDF | 185 | 275 | 90 | **550** |
| Arsip hasil ekstraksi | 147 | 237 | 56 | **440** |
| Antrean rekonstruksi | 38 | 38 | 34 | **110** |

Inventaris terkoreksi berjumlah 550, bukan 565. Selisih 15 berasal dari tiga tema TWK yang sebelumnya masing-masing dihitung 25, sedangkan inventaris terkoreksi menetapkan 20.

## Status rilis terkini

| Status | Jumlah | Perlakuan aplikasi |
|---|---:|---|
| Dicocokkan visual dan lolos telaah konten | **64** | Aktif hanya dalam mode Sumber Al Faiz |
| Temuan ekstraksi yang dikarantina | **93** | Ditahan |
| Record arsip yang menunggu verifikasi per halaman | **284** | Tidak disajikan |
| Soal yang belum direkonstruksi dari antrean | **109** | Antrean rekonstruksi tersisa |
| **Total sumber** | **550** | Seluruhnya memiliki status |

Satu nomor antrean, `ALF-TWK-02-003`, telah direkonstruksi ke file terpisah `alfaiz_reconstructed_items.json`, kemudian dipetakan ke manifest verifikasi 64 butir. Karena itu, 110 nomor antrean awal kini terbagi menjadi **1 direkonstruksi** dan **109 masih tersisa**. Satu nomor rekonstruksi tersebut sudah dihitung dalam 64 butir aktif, bukan dihitung dua kali.

Distribusi 64 soal aktif: **TWK 33, TIU 15, TKP 16**. Seluruh 16 soal TKP aktif memiliki rubrik opsi 1–5 yang dicocokkan dengan PDF. Locator, kunci, skor, dan koreksi redaksi untuk seluruh 64 butir tercatat pada `alfaiz_64_visual_spotcheck_manifest.csv`.

## Batch verifikasi terbaru

Batch ini memperluas bank aktif tanpa mengubah soal yang statusnya masih meragukan:
- `ALF-TKP-01-002`: opsi A–E dipulihkan dari PDF halaman 346–347; kunci B dan tabel skor A=1, B=5, C=2, D=3, E=4 dicocokkan pada halaman 353. Salinan teks OCR awal tetap disimpan terpisah.
- `ALF-TWK-05-004`: fragmen tata letak `TEMA 5 Integritasi81` dihapus dari stem; pertanyaan dan kunci D dicocokkan pada halaman 88–89 dan pembahasan halaman 97.
- `ALF-TWK-03-003`: salah baca `modemitas` dipulihkan menjadi `modernitas` sesuai halaman 48.
- `ALF-TIU-07-004`: ellipsis sebelum satuan km dipulihkan; perbandingan senilai menghasilkan 45 km dan kunci E.
- `ALF-TWK-06-006`: salah baca `Salah saru` dikoreksi menjadi `Salah satu`.
- `ALF-TWK-07-005`: `eksirak` dikoreksi menjadi `ekstrak`; pembahasan nomor 5 halaman 126 menyatakan kunci C.
- `ALF-TIU-10-018`: ekstraksi lama membawa kunci C dari record tetangga, sedangkan halaman 323 menunjukkan kunci D. Aplikasi menggunakan D dan menyimpan kunci OCR awal secara terpisah.
- `ALF-TKP-04-009`: rubrik PDF halaman 401 terverifikasi A=4, B=5, C=3, D=2, E=1.
- `ALF-TKP-04-007` dan `ALF-TKP-04-011`: opsi yang terkontaminasi OCR dipulihkan dari layout PDF; tabel skor mengikuti urutan A–E pada halaman sumber.
- `ALF-TWK-05-003`, `ALF-TWK-01-001`, `ALF-TWK-01-002`, `ALF-TWK-06-008`, `ALF-TIU-10-015`, `ALF-TKP-04-010` dan butir lain yang tercantum pada manifest juga memiliki locator halaman soal serta pembahasan.

- `ALF-TIU-10-003`: stem dan pembahasan ditautkan ke halaman soal 304 dan pembahasan 314–315; kunci C. Override sumber ditampilkan tanpa menghapus teks OCR arsip.

## ID yang sengaja ditahan

**`ALF-TWK-02-002` — hold akademis.** Stem menanyakan makna Pasal 1 ayat (1) UUD NRI Tahun 1945, yang memuat bentuk negara kesatuan berbentuk republik. Akan tetapi, kunci C dan pembahasannya menghubungkan pasal tersebut dengan pertanggungjawaban menteri kepada Presiden. Pertanggungjawaban menteri tidak dapat diturunkan dari Pasal 1 ayat (1) itu sendiri. Record ini dikeluarkan dari allowlist sampai stem, kunci, dan dasar konstitusionalnya diperbaiki secara akademis.

**`ALF-TIU-07-013` — hold kecocokan pembahasan.** Blok penjelasan yang terpetakan membahas kebun dan selang, sementara soal membahas kolam renang dan pompa. Hasil numerik yang tampak serupa bukan bukti kecocokan pembahasan.

ID lain yang tetap ditahan karena pergeseran record:
- `ALF-TWK-02-007`: isi record adalah soal cetak nomor 5, bukan nomor 7; kunci ekstraksi tidak sama dengan kunci PDF.
- `ALF-TWK-04-014`: isi record adalah soal cetak nomor 13, bukan nomor 14.
- `ALF-TIU-03-027`: isi record adalah soal cetak nomor 28, bukan nomor 27.

## Gate integrasi dan validasi

- `ALFAIZ_SOURCE_VERIFIED_RECORDS` adalah allowlist tunggal bagi mode Sumber Al Faiz.
- `ALFAIZ_SOURCE_REVIEW_HOLDS` mencatat dua penahanan akademis/kontekstual dan validator memastikan ID-nya tidak berada di allowlist.
- Loader mensyaratkan 64 ID terverifikasi, 93 quarantine, 284 pending pada arsip ekstraksi, dan satu record rekonstruksi terpisah; distribusi aktif TWK 33 / TIU 15 / TKP 16.
- Semua 16 soal TKP aktif wajib memiliki tabel skor opsi A–E dari PDF.
- Teks hasil ekstraksi, kunci awal, dan hasil koreksi disimpan terpisah untuk audit.
- Mode Al Faiz mempertahankan urutan sumber, tidak masuk bank Advance/CAT, dan tidak terkena generator kesulitan.
- 284 record pending, 93 karantina, dan 109 nomor antrean yang belum direkonstruksi tidak disajikan.

PR tetap Draft sampai semua 550 nomor, termasuk pemetaan ulang ID yang bergeser dan seluruh visual figural, direkonsiliasi. CI hijau menguji implementasi dan runtime; itu tidak menggantikan verifikasi sumber per butir.
