# TWK SKD 2026 — standar variasi Advance

## Status dan prinsip

Dokumen ini menjadi spesifikasi editorial TWK untuk pool Advance 2026. Acuan kompetensi mengikuti daftar SKD 2026 pada matriks yang diberikan pengguna. Al Faiz 2024 digunakan sebagai **rujukan contoh variasi bentuk soal dan kedalaman pembahasan**, bukan sumber untuk menyalin stem, opsi, angka, tokoh, susunan premis, kunci, atau pembahasan.

Target desain adalah soal **Sangat Sulit** yang menguji penerapan, analisis, evaluasi, dan penalaran lintas-informasi. Label sulit tidak boleh diperoleh hanya dengan memperpanjang stem atau menambahkan angka acak.

## Lima kompetensi wajib

| Kode | Kompetensi | Batas cakupan |
|---|---|---|
| `TWK.NASIONALISME` | Nasionalisme | Kepentingan nasional, identitas kebangsaan, persatuan, keadilan substantif, kebijakan lintas wilayah, kepentingan publik, dan hubungan pusat-daerah dalam perspektif kebangsaan. |
| `TWK.INTEGRITAS` | Integritas | Konflik kepentingan, gratifikasi, tekanan atasan, kejujuran data, jejak audit, kerahasiaan pelapor, objektivitas, dan pertanggungjawaban keputusan. |
| `TWK.BELA_NEGARA` | Bela Negara | Ketahanan informasi, keamanan siber, kesiapsiagaan bencana, kesinambungan layanan, ketahanan rantai pasok, peran warga, dan batas kewenangan sipil. |
| `TWK.EMPAT_KONSENSUS` | Empat Konsensus Negara | Pancasila, UUD NRI Tahun 1945, NKRI, Bhinneka Tunggal Ika, hierarki norma, hak konstitusional, kewenangan lembaga, dan praktik demokrasi konstitusional. |
| `TWK.BAHASA_INDONESIA` | Bahasa Indonesia | Inferensi bacaan, fakta dan opini, evaluasi argumen, simpulan berbatas bukti, akurasi ringkasan, redaksi operasional, kalimat efektif, rujukan, dan hubungan logis. |

Topik lama seperti **Pilar NKRI** tidak dipertahankan sebagai kompetensi terpisah. Materinya direklasifikasi ke Empat Konsensus Negara, terutama aspek bentuk negara, otonomi, integrasi wilayah, dan tata hubungan pusat-daerah. Materi UUD/ketatanegaraan juga berada pada kompetensi Empat Konsensus Negara.

## Ragam bentuk soal yang harus tersebar

| Kompetensi | Ragam penalaran dan bentuk soal |
|---|---|
| Nasionalisme | Evaluasi trade-off kebijakan; matriks prioritas multi-kriteria; kombinasi pernyataan; evaluasi argumen; identitas nasional inklusif; kepentingan nasional vs risiko ketergantungan; analisis dampak pembangunan pada kelompok/wilayah. |
| Integritas | Dilema konflik kepentingan; urutan disclosure–recusal–dokumentasi; audit trail dan rekonsiliasi data; perlindungan pelapor; evaluasi intervensi atasan; gratifikasi; ketidakberpihakan layanan; pembuktian berbasis dokumen. |
| Bela Negara | Respons insiden siber; verifikasi informasi dan metadata; keputusan logistik bencana; ketahanan pasokan; kesinambungan layanan; peran warga dalam sistem pertahanan-keamanan; pemisahan kewenangan sipil dan aparat. |
| Empat Konsensus Negara | Klasifikasi dan hubungan empat konsensus; analisis kewenangan MK/MA/BPK/DPD/MPR; hierarki dan harmonisasi norma; pengujian proporsionalitas pembatasan hak; ambang kuorum/perubahan UUD; relasi NKRI–otonomi; hak minoritas vs keputusan mayoritas; proses legislasi. |
| Bahasa Indonesia | Inferensi multi-paragraf; pemisahan fakta/opini/asumsi; identifikasi lompatan logika; evaluasi kekuatan bukti; ringkasan yang tidak melebihkan temuan; perbaikan rujukan klausa; redaksi instruksi yang operasional; konsistensi hubungan logis. |

Bentuk-bentuk tersebut bukan kuota kosmetik. Setiap soal harus memiliki satu tugas kognitif utama yang jelas. Dua soal dengan kompetensi sama tetap harus berbeda pada struktur stimulus, operasi penalaran, sumber bukti, dan alasan pengecoh.

## Aturan desain dan mutu

1. Setiap soal harus memuat lima opsi A–E yang berbeda, tepat satu kunci, alasan kunci yang membuktikan hasil, dan empat alasan pengecoh yang menjelaskan kekeliruan spesifik.
2. Pembahasan menjelaskan dasar normatif atau rantai penalaran yang relevan. Cara cepat harus benar-benar berupa prosedur penyelesaian, bukan mengulang pembahasan.
3. Stimulus dapat berupa memo, notula, matriks data, kutipan aturan, kronologi, tabel pembanding, hasil audit, peta risiko, atau beberapa pernyataan. Jangan seluruh bank berupa vignette “Anda sebagai pegawai”.
4. Soal numerik konstitusional harus menunjukkan penyebut dan ambang yang benar. Soal kombinasi pernyataan harus menguji setiap pernyataan secara independen. Soal kebijakan harus menyebutkan kriteria keputusan yang cukup untuk membedakan opsi.
5. Angka, nama lembaga, kewenangan, dan rujukan pasal tidak boleh diacak tanpa dasar. Data tambahan hanya dipakai ketika relevan terhadap pertanyaan dan konsisten dengan kunci.
6. Tidak boleh menambahkan fakta acak yang mengubah atau mengaburkan stimulus. Kasus baru mempertahankan data sumbernya sendiri dan tidak menerima lapisan konteks sintetis yang tidak relevan.
7. Soal tidak boleh menjadi salinan atau parafrasa dekat dari soal Al Faiz. Rujukan Al Faiz hanya membantu menilai variasi tipe dan ekspektasi kelengkapan solusi.
8. Teks merah tercoret pada matriks kurikulum 2026 tidak masuk sebagai jenis inti. Teks hijau menjadi cakupan baru yang harus dipetakan secara nyata.

## Gate otomatis

Validator harus menghentikan build apabila:
- jumlah TWK aktif berubah dari 245;
- salah satu dari lima kode kompetensi hilang atau di bawah ambang minimum;
- metadata taksonomi, topik sumber, bentuk soal, atau arketipe penalaran kosong;
- suatu kompetensi hanya memiliki satu bentuk soal atau kurang dari empat arketipe penalaran;
- opsi ganda, kunci di luar rentang, stem kosong, atau pembahasan/cara cepat tidak memadai ditemukan;
- terdapat duplikasi stem identik atau konten opsi/pembahasan/cara cepat yang identik.

Gate otomatis struktural bukan pengganti telaah akademis. Perubahan fakta konstitusional tetap harus dicocokkan ke naskah UUD dan sumber resmi. Tingkat kesulitan empiris, daya pembeda, dan fungsi distraktor baru dapat disahkan setelah uji coba respons peserta; tanpa data itu, “Sangat Sulit” tetap merupakan sasaran desain editorial, bukan hasil kalibrasi psikometrik.

## Implementasi

- Generator memberi setiap soal TWK `competencyCode`, `competencyLabel`, `sourceTopic`, `questionFormat`, `twkArchetype`, dan `curriculumTaxonomyVersion`.
- Kompetensi lama `Pilar NKRI` diarahkan ke `TWK.EMPAT_KONSENSUS`.
- Materi UUD/ketatanegaraan diarahkan ke kompetensi Empat Konsensus Negara, bukan menjadi kompetensi keenam.
- Kasus baru yang menggunakan stimulus mandiri melewati lapisan fakta sintetis umum agar angka atau data tambahan tidak mengubah substansi soal.
