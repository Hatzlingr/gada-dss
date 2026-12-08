# Panduan Revisi Draft Laporan Sistem Pendukung Keputusan (Metode GADA)

Dokumen ini disusun sebagai acuan revisi atas `Draft Laporan.md` berdasarkan pemeriksaan silang terhadap dua dokumen rujukan utama, yaitu lembar kerja perhitungan `Hasil Perhitungan.xlsx` dan artikel ilmiah asli metode GADA oleh Javed, Mahmoudi, & Liu (2020) (`JavedMahmoudiLiu2020-GADASCI.pdf`), serta kesesuaian dengan tampilan aplikasi web **GADA DSS** yang diimplementasikan.

---

## 1. Ringkasan Evaluasi

Secara umum, kerangka laporan dan ketepatan rumus matematis pada draf saat ini sudah berada di jalur yang benar. Namun, **draf laporan belum sepenuhnya sesuai dan belum siap dikumpulkan** karena masih terdapat beberapa kekurangan substansial, ketidaksinkronan data antar-bab, serta bagian wajib laporan akademik yang belum ditulis.

### Hal yang Sudah Sesuai (Pertahankan)
- **Rumus matematis di Bab 2 (11 persamaan):** Formulasi normalisasi $\beta_i(k)$, citra titik nol $x_i^0(k)$, luas bertanda $s_i$, perhitungan $\varepsilon_{ij}$, $\alpha_i$, $\sqrt{\alpha_i}$, $\theta_{ik}$, $\delta(k)$, $W_k$, *Reciprocating Operator* (RO), indeks GADA $\hat{r}_j$, dan skor relatif $\hat{R}_j$ sudah konsisten 100% antara teks, `Hasil Perhitungan.xlsx`, dan kode mesin hitung aplikasi web.
- **Data mentah 20 alternatif (Tabel Matriks Data di Bab 3):** Seluruh angka tarif, durasi, minimal berat, ketersediaan antar-jemput, QRIS, dan garansi sudah cocok secara nilai dengan *sheet* `Data Laundry` pada `Hasil Perhitungan.xlsx` (hanya perlu perapian format penulisan satuan dan jam).
- **Validasi numerik di Bab 4 (Tabel 4.3):** Seluruh angka bobot kriteria, konsistensi 30 responden, indeks GADA ($\hat{r}_j$), dan skor relatif ($\hat{R}_j$) untuk peringkat #1, #2, #3, dan #20 sudah akurat 100% sesuai `Hasil Perhitungan.xlsx`.
- **Alur penjelasan implementasi web (Bab 4):** Gambaran arsitektur modular, pembagian 3 tab utama, serta skenario pengujian *black-box* sudah disusun dengan cukup runtut.

### Ringkasan Temuan Berdasarkan Prioritas

| Prioritas | Kategori Masalah | Ringkasan Temuan Utama | Lokasi |
| :---: | :--- | :--- | :--- |
| **Tinggi** | Kelengkapan Isi | Bab 3 belum memuat praproses, perhitungan bobot AGRPC, transformasi RO, dan tabel hasil pemeringkatan 20 alternatif. | Bab 3 |
| **Tinggi** | Konsistensi Data | Bab 3 mencatat **31 responden** & **10 kriteria** (rata-rata berbeda), sedangkan Excel dan Bab 4 mengolah **30 responden** & **9 kriteria aktif**. | Bab 3 vs Excel & Bab 4 |
| **Tinggi** | Kelengkapan Struktur | **Bab 5 (Penutup: Kesimpulan & Saran)** dan **Daftar Pustaka** belum tersedia sama sekali. | Akhir Laporan |
| **Tinggi** | Akurasi Metodologi | Kepanjangan **AGRPC** keliru dibanding paper asli; narasi adaptasi metode terhadap Javed et al. (2020) perlu diperjelas; ada pernyataan keliru di akhir Bab 3.5 soal sumber bobot. | Bab 1, Bab 2, Bab 3.5 |
| **Sedang** | Konsistensi Kode & Istilah | Pengkodean `C9`/`C10` (QRIS vs Garansi) bentrok antara Bab 3, Excel, Tabel 4.3, dan screenshot UI; strategi *missing* `C3` di teks Bab 4 berbeda dengan screenshot. | Bab 3 & Bab 4 |
| **Sedang** | Kelengkapan Sampul | Typo nama mata kuliah ("Sistem Pengembangan Keputusan"), belum ada judul laporan spesifik dan nomor kelompok. | Halaman Sampul |
| **Rendah** | Tata Tulis & Format | Penomoran subbab/tabel/gambar/persamaan belum rapi, beberapa salah ketik (*typo*), kapitalisasi tidak seragam, dan catatan *encoding* kecil di file Excel perlu diperbaiki. | Seluruh Bab & Excel |

---

## 2. Panduan Revisi Detail per Bagian

### 2.1 Halaman Sampul dan Bagian Awal

1. **Perbaiki nama mata kuliah (baris 12):**
   - Tertulis: `Sistem Pengembangan Keputusan`
   - Perbaikan: **`Sistem Pendukung Keputusan`**
2. **Tambahkan judul laporan yang spesifik (menegaskan pendekatan GADA yang diadaptasi):**
   - Saat ini hanya tertulis judul umum `LAPORAN SISTEM PENDUKUNG KEPUTUSAN`. Gunakan judul final berikut agar secara jujur mencerminkan penggunaan pendekatan adaptasi GADA (bukan GADA murni seperti matriks 3D pada jurnal asli):
     > **Sistem Pendukung Keputusan Pemilihan Jasa *Laundry* di Sekitar Universitas Sriwijaya Kampus Indralaya Berbasis Pendekatan *Grey Absolute Decision Analysis* (GADA)**
3. **Cantumkan identitas kelompok:**
   - Tambahkan keterangan **Kelompok 6** di atas atau di bawah daftar penyusun agar selaras dengan penyebutan "Kelompok 6" di Bab 4 dan keterangan gambar.
4. **Lengkapi bagian awal laporan (disarankan):**
   - Tambahkan **Kata Pengantar**, **Daftar Isi**, **Daftar Tabel**, dan **Daftar Gambar** sebelum masuk ke Bab 1.

---

### 2.2 Bab 1 — Latar Belakang

1. **Perbaiki ketidaksesuaian fakta data pada Subbab 1.1 (baris 27):**
   - Tertulis: *"Estimasi durasi pengerjaan reguler juga berbeda-beda antara dua hingga tiga hari kerja..."*
   - Fakta pada data survei: **Mely Laundry** memiliki durasi pengerjaan reguler **1 hari**.
   - Perbaikan: Ubah menjadi **"antara satu hingga tiga hari kerja"**.
2. **Selaraskan kepanjangan istilah AGRPC pada Subbab 1.3 Tujuan poin 2 (baris 40):**
   - Tertulis: *Absolute Grey Relational Proximity Coefficient* (AGRPC).
   - Sesuai paper asli Javed, Mahmoudi, & Liu (2020, hlm. 9): kepanjangan resmi **AGRPC** adalah ***Absolute Grey Relational Pairwise Comparison*** (untuk matriks $[\varepsilon]$), sedangkan elemen $\varepsilon_{ij}$ disebut ***Absolute Grey Relational Grade* (AGRG)**.
   - Perbaikan: Ubah menjadi *Absolute Grey Relational Pairwise Comparison* (AGRPC) secara konsisten di Bab 1 dan Bab 2.
3. **Rapikan penomoran dan cetak miring:**
   - Ubah penomoran `1.`, `2.`, `3.` menjadi **`1.1`**, **`1.2`**, **`1.3`**.
   - Perbaiki tanda kurung pada baris 25 dari `(*laundry)*` menjadi `(*laundry*)`, dan pastikan seluruh kata asing (*laundry*, *express*, *domain-agnostic*) dimiringkan secara konsisten.

---

### 2.3 Bab 2 — Metode GADA (Kesesuaian terhadap Paper Asli Javed et al., 2020)

Secara matematis, rumus yang digunakan sudah benar dan ekuivalen. Namun, karena terdapat beberapa penyesuaian dibanding algoritma asli pada paper Javed, Mahmoudi, & Liu (2020), bagian ini **wajib dijelaskan secara transparan** agar pembaca atau dosen pengampu tidak menganggap adaptasi tersebut sebagai kekeliruan rumus.

1. **Perbaiki kepanjangan istilah AGRPC (baris 47 & 104):**
   - Ubah *Absolute Grey Relational Proximity Coefficient* menjadi ***Absolute Grey Relational Pairwise Comparison* (AGRPC)** untuk matriks perbandingan berpasangan $[\varepsilon]$, dan sebut koefisien tiap pasangannya ($\varepsilon_{ij}$) sebagai ***Absolute Grey Relational Grade* (AGRG)** sesuai Section 2.2 dan Section 4.2 (Step 2) pada paper asli.
2. **Jelaskan bentuk adaptasi dari algoritma asli Javed et al. (2020) pada Subbab 2.1 (selaras dengan judul "Berbasis Pendekatan GADA"):**
   Tambahkan satu paragraf ringkas (atau tabel pembanding singkat) yang menjelaskan dua penyesuaian utama, sekaligus hindari klaim sebagai "GADA murni" di Bab 1, Bab 2, dan Bab 5 (gunakan istilah *pendekatan GADA* atau *pendekatan adaptasi metode GADA*):
   - **Penerapan AGRPC pada vektor bobot kriteria ($\beta_i$):** Pada paper asli (Step 1–2 & Step 5), setiap responden (*decision subject*) menilai seluruh alternatif untuk masing-masing kriteria sehingga matriks AGRPC dan nilai $\alpha_i(k)$ dihitung terpisah per kriteria, lalu digabungkan secara lokal menjadi $\grave{r}_j(k)$. Pada studi kasus ini, kinerja alternatif diperoleh dari data observasi lapangan yang objektif (bukan penilaian subjektif responden), sehingga tahap agregasi lokal per kriteria dilewati dan AGRPC diterapkan pada vektor preferensi kriteria $\beta_i = (\beta_i(1), \dots, \beta_i(M))$ untuk menghasilkan satu nilai konsistensi global $\alpha_i$ (dan $\sqrt{\alpha_i}$) per responden.
   - **Normalisasi bobot simulasi $\delta(k)$ menjadi $W_k$ dan penyederhanaan notasi:** Jelaskan bahwa penggunaan pangkat $W_k = \delta(k) / \sum_{m=1}^{M}\delta(m)$ pada rumus $\hat{r}_j = \prod_{k=1}^{M} r_{jk}^{W_k}$ secara matematis **identik 100%** dengan formulasi global paper asli $\ddot{r}_j = \left(\prod_{k=1}^{M} \grave{r}_j(k)^{\delta(k)}\right)^{1/\sum_{k=1}^{M}\delta(k)}$, dan sesuai Step 4 paper asli (hlm. 10) yang menyatakan bahwa $\delta(k)$ dapat dinormalisasi untuk memperoleh bobot relatif presisi. Jelaskan pula bahwa notasi $\hat{r}_j$ dan $\hat{R}_j$ digunakan sebagai simbol ringkas menggantikan $\ddot{r}_j$ dan $\ddot{R}_j$.
3. **Beri keterangan sumber pada ambang batas konsistensi $\alpha_i$ (baris 120):**
   - Paper asli hanya menyatakan bahwa $\alpha_i \in (0{,}5;\ 1]$, di mana nilai mendekati 1 menunjukkan konsistensi tinggi dan nilai mendekati 0,5 menunjukkan asosiasi lemah yang perlu diwaspadai. Paper asli **tidak** menetapkan batas angka `0,85` dan `0,65`.
   - Perbaikan: Jelaskan bahwa rentang $(0{,}5;\ 1]$ mengacu pada Javed et al. (2020), sedangkan pembagian kategori **Tinggi ($\alpha_i \ge 0{,}85$)**, **Moderat ($0{,}65 \le \alpha_i < 0{,}85$)**, dan **Rendah/Peringatan ($\alpha_i < 0{,}65$)** merupakan **ambang diagnostik operasional** yang ditetapkan pada sistem GADA DSS.
4. **Tambahkan rasionalisasi strategi imputasi data kosong (Subbab 2.2 poin 2):**
   - Pada paper asli (Section 2.3 & 3.7–3.8), data kosong diisi menggunakan *Arithmetic Mean Operator* (AMO) atau *Geometric Mean Operator* (GMO).
   - Jelaskan singkat mengapa penelitian ini menyediakan strategi berbasis konteks domain (`penalty_max`, `custom_penalty`, `min_value`, selain `mean`): pada data observasi layanan, tanda `-` sering kali bukan sekadar nilai hilang acak, melainkan indikasi **ketiadaan layanan** (seperti tidak adanya paket *express*) atau **ketiadaan batas minimal berat**. Jika diisi rata-rata (AMO/GMO), alternatif yang tidak menyediakan paket *express* justru dapat memperoleh nilai lebih baik daripada penyedia yang memiliki paket *express* bertarif tinggi.
5. **Pertegas penyeragaman satuan intra-kriteria (Subbab 2.2 poin 1):**
   - Tambahkan penegasan bahwa metode GADA memang bersifat *dimensionless* antar-kriteria (rupiah, meter, hari, dan jam dapat diolah langsung tanpa normalisasi skala), tetapi **dalam satu kolom kriteria yang sama** satuan harus diseragamkan terlebih dahulu (misalnya `km` ke `meter`) agar proporsi nilai antar-alternatif akurat.
6. **Perbaiki tata tulis & penomoran Bab 2:**
   - Ubah penomoran subbab menjadi **`2.1`**, **`2.2`**, **`2.3`** (`2.3.1`, `2.3.2`, `2.3.3`), dan **`2.4`**.
   - Beri nomor urut pada seluruh 11 rumus, yaitu `(2.1)` sampai `(2.11)`.
   - Perbaiki ejaan tidak konsisten: `pra proses` → **`praproses`**, `Varians` (di tengah kalimat) → **`varians`**, `luas bertanda nya` → **`luas bertandanya`**.
   - Hapus dua baris heading kosong `##` pada baris 198 dan 200.

---

### 2.4 Bab 3 — Analisis Data dan Hasil Perhitungan (Fokus Revisi Utama)

Bagian ini membutuhkan revisi paling besar karena saat ini **hanya memuat data mentah dan belum menampilkan proses maupun hasil perhitungannya**, padahal judul bab adalah *Analisis Data dan Hasil Perhitungan* dan Bab 4 merujuk ke hasil perhitungan Excel di Bab 3.

#### A. Perbaikan pada Subbab 3.1 – 3.5 yang Sudah Ada

1. **Verifikasi Waktu Pengambilan Data (Subbab 3.1, baris 212):**
   - Tertulis *"bulan September 2026"*. Tanggal ini memang sesuai dengan *timestamp* di `Hasil Perhitungan.xlsx` (`22–23 September 2026`). Namun, mohon pastikan kembali apakah bulan/tahun tersebut memang jadwal pengambilan data aktual kelompok dan bukan kesalahan format tanggal (*MM/DD* vs *DD/MM*) atau tanggal simulasi.
2. **Seragamkan pengkodean & penamaan kriteria (Subbab 3.2, baris 222–233):**
   - Di Tabel 3.2 saat ini: `C9` = Pembayaran QRIS dan `C10` = Garansi Baju Hilang/Rusak.
   - Di `Hasil Perhitungan.xlsx` dan Tabel 4.3: `C9` = Garansi Pakaian (`W₉`), karena Pembayaran QRIS sudah dikeluarkan.
   - **Rekomendasi:** Tetapkan satu aturan yang jelas sejak awal. Cara paling rapi:
     - Pertahankan `C1`–`C10` pada Tabel Daftar Kriteria Awal (hasil survei), lalu berikan catatan eksplisit pada subbab praproses bahwa setelah `C9` (Pembayaran QRIS) dieliminasi karena varians nol, kriteria `C10` (Garansi Pakaian) **direindeks menjadi `C9`** pada seluruh matriks perhitungan (selaras dengan `Hasil Perhitungan.xlsx` dan Tabel 4.3).
     - Alternatif lain: beri kode khusus **`QRIS`** untuk Pembayaran QRIS (mengikuti `src/data/laundry-seed.ts`) sehingga kode `C1`–`C9` tidak pernah berubah di seluruh laporan. Jika memilih opsi ini, pastikan screenshot Bab 4 diselaraskan juga.
   - Perbaiki detail Tabel 3.2: tambahkan spasi pada header `Sifat (Cost/Benefit)`, ubah `Jarak Dari Kampus` menjadi `Jarak dari Kampus`, dan seragamkan nama kriteria agar konsisten dengan tabel kuesioner serta Bab 4.
3. **Perbaiki kesalahan ketik pada Subbab 3.3 & 3.4:**
   - Jadikan `3.3 Daftar Alternatif` sebagai heading subbab yang benar (saat ini masih berupa paragraf bernomor biasa di baris 235).
   - Baris 242: `A₆: Kaysha Lundry` → **`Kaysha Laundry`**.
   - Baris 254: `A₁₈: Express pro Laundry` → **`Express Pro Laundry`**.
   - Baris 265 & 270 (Tabel Matriks Data): `Apix laundry` → **`Apix Laundry`**, `Nayla laundry` → **`Nayla Laundry`**.
   - Kolom Jarak (Tabel Matriks Data): ubah satuan `Km` menjadi **`km`** (huruf kecil sesuai SI), dan ubah desimal titik (`1.5`, `2.5`, `4.5`) menjadi koma (**`1,5`**, **`2,5`**, **`4,5`**).
   - Kolom Jam Buka (Tabel Matriks Data): seragamkan format menjadi `HH.MM–HH.MM` (perbaiki `7.00-21.00` pada Silvy Laundry dan Para Laundry menjadi **`07.00–21.00`**, serta samakan penggunaan spasi pada tanda hubung di seluruh baris).
4. **Sinkronkan Jumlah Responden & Rata-Rata Kuesioner (Subbab 3.5, baris 288–304):**
   - **Konflik utama:** Draft menulis **31 responden** dan **10 kriteria** (termasuk QRIS), sedangkan `Hasil Perhitungan.xlsx` dan Bab 4 memakai **30 responden** dan **9 kriteria aktif**.
   - **Perbaikan:** Perbarui Subbab 3.5 agar merujuk pada **30 responden** yang diolah di Excel. Jika memang terdapat 1 responden tambahan yang tidak diikutsertakan dalam perhitungan (atau kriteria QRIS turut disurvei di awal namun tidak diolah karena varians nol pada data alternatif), tuliskan penjelasan singkatnya secara jujur.
   - Perbaiki tabel rata-rata skor berdasarkan 30 responden aktual dari *sheet* `Bobot Kriteria` pada `Hasil Perhitungan.xlsx`:

   | Kode | Kriteria Aktif | Rata-Rata Skor (N = 30) | Nilai Lama di Draft (N = 31) |
   | :---: | :--- | :---: | :---: |
   | C1 | Tarif Paket Cuci Kering Lipat | **3,97** | ~~4,00~~ |
   | C2 | Tarif Paket Cuci Kering Setrika | **4,13** | ~~4,16~~ |
   | C3 | Tarif Paket Kilat / Express | **3,90** | 3,90 |
   | C4 | Jarak Tempuh dari Kampus / Tempat Tinggal | **4,17** | ~~4,16~~ |
   | C5 | Durasi Pengerjaan Paket Reguler | **3,97** | 3,97 |
   | C6 | Batas Minimal Berat Cucian | **3,90** | ~~3,94~~ |
   | C7 | Panjangnya Jam Operasional Harian | **4,00** | ~~4,03~~ |
   | C8 | Layanan Antar-Jemput Cucian | **4,33** | ~~4,32~~ |
   | C9 | Garansi Pakaian Hilang / Rusak | **4,70** | ~~4,71~~ |

5. **Koreksi kalimat metodologis di akhir Subbab 3.5 (baris 304):**
   - Tertulis: *"Data rekapitulasi rata-rata ini nantinya akan digunakan sebagai landasan matematis untuk menentukan bobot prioritas masing-masing kriteria..."*
   - **Mengapa keliru:** Dalam metode GADA, bobot prioritas **tidak** dihitung dari rata-rata skor Likert mentah, melainkan dari matriks skor individual 30 responden yang dinormalisasi per responden ($\beta_i(k)$), dikoreksi dengan konsistensi AGRPC ($\sqrt{\alpha_i}$), lalu diagregasi secara geometrik ($\delta(k)$) dan dinormalisasi menjadi $W_k$.
   - **Perbaikan:** Ubah kalimat tersebut menjadi penjelasan bahwa tabel rata-rata di atas sekadar menggambarkan **kecenderungan deskriptif awal** preferensi responden, sedangkan bobot prioritas resmi akan dihitung dari skor individual 30 responden menggunakan mekanisme AGRPC dan rata-rata geometrik GADA.

#### B. Subbab Baru yang Wajib Ditambahkan pada Bab 3

Tambahkan tiga subbab perhitungan berikut (mengacu langsung pada `Hasil Perhitungan.xlsx`) agar isi Bab 3 utuh dan menjadi dasar bagi validasi di Bab 4:

##### 1) Subbab 3.6 — Praproses Data Alternatif
Jelaskan dan tampilkan:
- **Eliminasi kriteria varians nol:** Kriteria **Pembayaran QRIS** memiliki nilai `Ya` pada seluruh 20 *laundry* (varians = 0), sehingga tidak memiliki daya pembeda dan dieliminasi secara otomatis. Jumlah kriteria aktif menjadi **9 kriteria (`C1`–`C9`)**.
- **Penyeragaman satuan & pengkodean biner:**
  - `C4` (Jarak): seluruh nilai dalam `km` dikonversi ke **`meter`** (contoh: `2 km` → `2000`).
  - `C5` (Durasi): dikonversi ke angka satuan **`hari`**.
  - `C7` (Jam Buka): dikonversi ke total **`jam operasional harian`** (contoh: `07.00–21.30` → `14,5` jam).
  - `C8` & `C9` (Antar-Jemput & Garansi): dikonversi ke skala positif **`Ya = 5`** dan **`Tidak = 1`**.
- **Penanganan 8 sel nilai kosong (`-`) beserta alasannya:**

  | Alternatif | Kriteria | Nilai Mentah | Strategi Imputasi | Nilai Pengganti | Alasan Domain |
  | :--- | :---: | :---: | :--- | :---: | :--- |
  | Apix Laundry | C1 | `-` | Penalti Maks (`penalty_max`) | **6.000** | Tidak menyediakan paket cuci lipat; diberi tarif tertinggi di kolom C1 sebagai penalti. |
  | Laundry Pangeran | C3 | `-` | Penalti Maks / Kustom (`20.000`) | **20.000** | Tidak menyediakan layanan *express*; diberi penalti setara tarif *express* tertinggi (Rp20.000). |
  | Mely Laundry | C3 | `-` | Penalti Maks / Kustom (`20.000`) | **20.000** | Sama dengan di atas. |
  | Zeva Laundry | C3 | `-` | Penalti Maks / Kustom (`20.000`) | **20.000** | Sama dengan di atas. |
  | Rolansa Laundry | C3 | `-` | Penalti Maks / Kustom (`20.000`) | **20.000** | Sama dengan di atas. |
  | Laundry Neng Emi | C6 | `-` | Nilai Minimum (`min_value`) | **1** | Tidak menetapkan batas minimal tinggi; diasumsikan fleksibel minimal 1 kg. |
  | Nayla Laundry | C6 | `-` | Nilai Minimum (`min_value`) | **1** | Sama dengan di atas. |
  | Sahabat Laundry | C6 | `-` | Nilai Minimum (`min_value`) | **1** | Sama dengan di atas. |

- **Tabel Matriks Data Bersih ($20 \times 9$):** Salin langsung dari *sheet* `Data Bersih` sel `A1:J21` pada `Hasil Perhitungan.xlsx`.

##### 2) Subbab 3.7 — Perhitungan Pembobotan Kriteria (AGRPC)
Jelaskan langkah perhitungan dari *sheet* `Bobot Kriteria` (boleh tampilkan cuplikan 3–5 baris pertama matriks $\beta_i(k)$, $x_i^0(k)$, dan $\theta_{ik}$ sebagai ilustrasi jika seluruh 30 baris terlalu panjang, sementara tabel lengkap dapat diletakkan di Lampiran), lalu **wajib tampilkan dua ringkasan utama berikut**:
- **Ringkasan Konsistensi 30 Responden:**
  - Nilai minimum: $\sqrt{\alpha_i} = 0{,}863601$ ($\alpha_i = 0{,}745806$, responden **Olin**).
  - Nilai maksimum: $\sqrt{\alpha_i} = 0{,}944746$ ($\alpha_i = 0{,}892546$, dicapai oleh 3 responden yang memberi skor seragam 5 pada semua kriteria, yaitu Responden #2 Anonim, Responden #4 Anonim, dan Keiza Caroline dengan $s_i = 0$).
  - Rata-rata konsistensi kelompok: $\overline{\sqrt{\alpha_i}} = \mathbf{0{,}928959}$.
  - Sebaran kategori: **24 responden Konsisten Tinggi** ($\alpha_i \ge 0{,}85$), **6 responden Moderat** ($0{,}65 \le \alpha_i < 0{,}85$, yakni Anis, Responden #12 Anonim, Olin, Mega Wati, Revan, dan Al), serta **0 responden Rendah/Peringatan** ($\alpha_i < 0{,}65$). Ini menunjukkan preferensi kelompok mahasiswa sangat kohesif dan layak dijadikan bobot konsensus.
- **Tabel Bobot Akhir Kriteria Aktif (terverifikasi dari `Hasil Perhitungan.xlsx`):**

  | Kode | Nama Kriteria | Tipe | Bobot Simulasi ($\delta(k)$) | Bobot Relatif ($W_k$) | Persentase (%) | Peringkat Prioritas |
  | :---: | :--- | :---: | :---: | :---: | :---: | :---: |
  | C1 | Tarif Cuci Lipat | Cost | 0,095406 | 0,106332 | 10,63% | 7 |
  | C2 | Tarif Cuci Setrika | Cost | 0,101235 | 0,112829 | 11,28% | 4 |
  | C3 | Tarif Paket Kilat | Cost | 0,091615 | 0,102107 | 10,21% | 9 |
  | C4 | Jarak dari Kampus | Cost | 0,102613 | 0,114365 | 11,44% | 3 |
  | C5 | Durasi Pengerjaan | Cost | 0,093389 | 0,104084 | 10,41% | 8 |
  | C6 | Batas Minimal Berat | Cost | 0,096063 | 0,107065 | 10,71% | 6 |
  | C7 | Jam Operasional | Benefit | 0,097636 | 0,108817 | 10,88% | 5 |
  | C8 | Layanan Antar-Jemput | Benefit | 0,104025 | 0,115939 | 11,59% | 2 |
  | C9 | Garansi Pakaian | Benefit | 0,115263 | 0,128463 | 12,85% | 1 |
  | **Total** | | | **0,897244** | **1,000000** | **100,00%** | |

##### 3) Subbab 3.8 — Transformasi *Reciprocating Operator* (RO), Pemeringkatan, dan Analisis Hasil
- Tampilkan **Tabel Matriks Transformasi RO ($20 \times 9$)** dari *sheet* `Transformasi RO` (`A2:K22`) untuk menunjukkan hasil $1/a_{jk}$ pada `C1`–`C6` dan nilai tetap $a_{jk}$ pada `C7`–`C9`.
- Tampilkan **Tabel Hasil Pemeringkatan Lengkap 20 Alternatif** (terverifikasi dari `Hasil Perhitungan.xlsx`):

  | Peringkat | Kode | Nama Laundry | Indeks GADA ($\hat{r}_j$) | Skor Relatif ($\hat{R}_j$) | Persentase | Status Rekomendasi |
  | :---: | :---: | :--- | :---: | :---: | :---: | :--- |
  | 1 | A₁ | Laundry Bedeng Putih | 0,047294 | 0,062660 | 6,27% | Sangat Direkomendasikan (Top 3) |
  | 2 | A₁₂ | Laundry Mbak Vivin | 0,046062 | 0,061027 | 6,10% | Sangat Direkomendasikan (Top 3) |
  | 3 | A₁₈ | Express Pro Laundry | 0,045893 | 0,060804 | 6,08% | Sangat Direkomendasikan (Top 3) |
  | 4 | A₁₅ | Para Laundry | 0,045431 | 0,060192 | 6,02% | Direkomendasikan |
  | 5 | A₃ | Laundry Neng Emi | 0,044375 | 0,058792 | 5,88% | Direkomendasikan |
  | 6 | A₁₇ | Sahabat Laundry | 0,043984 | 0,058274 | 5,83% | Direkomendasikan |
  | 7 | A₉ | Nayla Laundry | 0,040387 | 0,053509 | 5,35% | Direkomendasikan |
  | 8 | A₇ | Cekgu Laundry | 0,039541 | 0,052388 | 5,24% | Direkomendasikan |
  | 9 | A₈ | Mely Laundry | 0,039489 | 0,052318 | 5,23% | Direkomendasikan |
  | 10 | A₅ | Ama Laundry | 0,037672 | 0,049911 | 4,99% | Direkomendasikan |
  | 11 | A₁₄ | Silvy Laundry | 0,037263 | 0,049369 | 4,94% | Kurang Direkomendasikan |
  | 12 | A₁₃ | Azka Laundry | 0,037025 | 0,049054 | 4,91% | Kurang Direkomendasikan |
  | 13 | A₂ | Laundry Pangeran | 0,035437 | 0,046950 | 4,70% | Kurang Direkomendasikan |
  | 14 | A₁₁ | Sanshan Laundry | 0,032842 | 0,043512 | 4,35% | Kurang Direkomendasikan |
  | 15 | A₁₆ | Pasti Fresh Laundry | 0,032252 | 0,042731 | 4,27% | Kurang Direkomendasikan |
  | 16 | A₄ | Apix Laundry | 0,030990 | 0,041059 | 4,11% | Kurang Direkomendasikan |
  | 17 | A₂₀ | Rolansa Laundry | 0,030250 | 0,040079 | 4,01% | Kurang Direkomendasikan |
  | 18 | A₁₉ | DMA Laundry | 0,029855 | 0,039555 | 3,96% | Kurang Direkomendasikan |
  | 19 | A₁₀ | Zeva Laundry | 0,029791 | 0,039471 | 3,95% | Kurang Direkomendasikan |
  | 20 | A₆ | Kaysha Laundry | 0,028940 | 0,038343 | 3,83% | Kurang Direkomendasikan |
  | **Total** | | | **0,754775** | **1,000000** | **100,00%** | |

- **Tambahkan paragraf analisis/interpretasi hasil:** Jelaskan secara ringkas mengapa 3 peringkat teratas unggul dan peringkat terbawah tertinggal:
  - **Laundry Bedeng Putih (#1)** unggul karena seimbang di hampir seluruh kriteria berbobot tinggi: memiliki Garansi (`Ya`, bobot 12,85%), Antar-Jemput (`Ya`, 11,59%), lokasi sangat dekat (`800 m`, 11,44%), minimal berat fleksibel (`1 kg`), serta tarif kompetitif (`Rp4.500` lipat / `Rp6.000` setrika / `Rp10.000` *express*).
  - **Laundry Mbak Vivin (#2)** dan **Express Pro Laundry (#3)** juga memiliki Garansi, Antar-Jemput, serta jarak dekat (`450 m` dan `1.000 m`).
  - **Para Laundry (#4)** sangat dekat (`100 m`), tetapi tertahan di posisi ke-4 karena tidak memiliki layanan antar-jemput (`Tidak`) dan minimal berat tinggi (`3 kg`).
  - **DMA Laundry (#18)** jatuh ke papan bawah terutama karena menjadi satu-satunya alternatif tanpa garansi pakaian (`Tidak` pada kriteria berbobot tertinggi 12,85%) sekaligus berjarak paling jauh (`5.000 m`), sedangkan **Kaysha Laundry (#20)** memiliki kombinasi tarif paling mahal (`Rp6.000 / Rp7.000 / Rp20.000`), minimal berat `3 kg`, dan tanpa antar-jemput.

---

### 2.5 Bab 4 — Implementasi Program dan Pengujian

Secara keseluruhan Bab 4 sudah ditulis dengan baik dan akurat terhadap kode sumber aplikasi. Namun, ada beberapa ketidaksinkronan antara teks dan tangkapan layar yang perlu dirapikan:

1. **Sinkronkan strategi *missing* untuk kriteria C3 antara teks dan tangkapan layar:**
   - Di teks Bab 4 (baris 368) tertulis: *"Kriteria Tarif Paket Kilat menggunakan strategi Penalti Kustom dengan nilai 20000..."*
   - Pada tangkapan layar `Data & Kriteria` (`image16`) dan `Log Imputasi Nilai Kosong` (`image19`), kriteria `C3 Harga Paket Ekspress` tercatat menggunakan **`Penalti Maks (Max)`** (`penalty_max`), bukan `Penalti Kustom` (`custom_penalty`). Hasil angkanya memang tetap sama-sama `20.000` karena nilai maksimum kolom C3 adalah `20.000` (Kaysha Laundry).
   - **Solusi (pilih salah satu):**
     - **Opsi A (paling praktis):** Sesuaikan kalimat pada baris 368 menjadi: *"Kriteria Harga Paket Express menggunakan strategi Penalti Maks (Max) yang menghasilkan nilai penalti Rp20.000 (setara dengan penalti kustom 20000 pada konfigurasi studi kasus), sedangkan kriteria Batas Minimal Berat menggunakan strategi Nilai Minimum."*
     - **Opsi B:** Ubah pengaturan `C3` di aplikasi web menjadi `Penalti Kustom = 20000`, lalu ambil ulang tangkapan layar tab *Data & Kriteria* dan *Audit Perhitungan*.
2. **Sinkronkan kode kriteria Garansi (`W₉` vs `[C10]`):**
   - Pada tangkapan layar `Hasil & Peringkat` (`image17`), kartu Kriteria Prioritas Utama menampilkan **`[C10] Garansi Baju Hilang / Rusak`**, sedangkan di Tabel 4.3 (baris 430) tertulis **`Garansi Pakaian (W₉)`**.
   - **Solusi:** Tambahkan catatan singkat di bawah Tabel 4.3 (atau samakan kode di file dataset yang diunggah ke aplikasi web) bahwa `C10` pada dataset mentah 10 kriteria berpadanan dengan `C9` (`W₉`) setelah kriteria `C9` (Pembayaran QRIS) tereliminasi otomatis.
3. **Sinkronkan jumlah angka desimal pada narasi kartu UI vs tangkapan layar:**
   - Di teks baris 376 & 388 tertulis kartu ringkasan menampilkan `0,928959`, `0,863601`, dan `0,944746` (6 desimal).
   - Di tangkapan layar (`image17` dan `image19`), kartu ringkasan menampilkan **4 desimal**, yaitu **`0,9290`**, **`0,8636`**, dan **`0,9447`**.
   - **Solusi:** Ubah penulisan di teks menjadi format yang tampil pada layar (4 desimal) sambil menyertakan nilai presisi 6 desimal di dalam kurung, contoh: `0,9290 (eksak: 0,928959)`.
4. **Perbaiki rujukan nama file Excel pada Subbab 4.3.2 (baris 424):**
   - Tertulis: *lembar kerja Excel METODE GADA (Kelompok 6)*.
   - Perbaikan: Selaraskan dengan nama berkas lampiran aktual, yakni **`Hasil Perhitungan.xlsx`** (atau sebutkan keduanya: *lembar kerja Excel `Hasil Perhitungan.xlsx` Kelompok 6*).
5. **Lengkapi judul tabel, keterangan gambar, penomoran subbab, dan perbaiki typo:**
   - **Typo baris 316:** `Bahasa Pemograman` → **`Bahasa Pemrograman`**.
   - **Format judul baris 403:** `Pengujian **Black-Box** dan Validasi Hasil` → **`4.3 Pengujian *Black-Box* dan Validasi Hasil`**.
   - **Penomoran subbab:** Rapikan seluruh hierarki menjadi `4.1`, `4.1.1`, `4.2`, `4.2.1`–`4.2.4`, `4.3`, `4.3.1`, `4.3.2`.
   - **Judul tabel:** Tambahkan judul resmi di atas ketiga tabel Bab 4:
     - `Tabel 4.1 Teknologi Pengembangan Aplikasi GADA DSS`
     - `Tabel 4.2 Hasil Pengujian Black-Box Aplikasi Web GADA DSS`
     - `Tabel 4.3 Validasi Kesesuaian Hasil Perhitungan Excel dan Aplikasi Web`
     *(Juga ganti frasa "Berdasarkan Tabel di atas" pada baris 420 & 440 menjadi "Berdasarkan Tabel 4.2" dan "Berdasarkan Tabel 4.3".)*
   - **Keterangan gambar (*caption*) & rujukan teks:** Berikan keterangan resmi di bawah seluruh 8 gambar Bab 4 (`Gambar 4.1` hingga `Gambar 4.8`) dan rujuk nomor gambarnya di dalam paragraf terkait (mis. *"...seperti ditunjukkan pada Gambar 4.1"*).
   - **Kualitas tangkapan layar:** Pada versi draf saat ini, beberapa gambar tangkapan layar antarmuka (`image15`–`image20`) mengalami kompresi sehingga tulisan kecil pada tabel dan grafik terlihat agak buram. Saat memindahkan ke dokumen final (Word/PDF), gunakan tangkapan layar PNG beresolusi penuh agar angka tetap terbaca jelas.

---

### 2.6 Bagian Penutup yang Belum Ada (Wajib Ditambahkan)

#### A. Bab 5 — Penutup

Tambahkan **Bab 5 Penutup** setelah Bab 4 yang terdiri dari dua subbab:

- **5.1 Kesimpulan** — Susun dalam 3 poin yang menjawab langsung 3 tujuan penelitian pada Bab 1:
  1. Berdasarkan penerapan metode GADA terhadap 20 alternatif *laundry* di sekitar Universitas Sriwijaya Kampus Indralaya pada 9 kriteria aktif (setelah kriteria Pembayaran QRIS tereliminasi karena varians nol), diperoleh tiga rekomendasi terbaik (*Top 3*), yaitu **Laundry Bedeng Putih** ($\hat{R}_1 = 0{,}062660$), **Laundry Mbak Vivin** ($\hat{R}_2 = 0{,}061027$), dan **Express Pro Laundry** ($\hat{R}_3 = 0{,}060804$), sedangkan peringkat terakhir ditempati **Kaysha Laundry** ($\hat{R}_{20} = 0{,}038343$).
  2. Hasil evaluasi konsistensi 30 responden mahasiswa melalui mekanisme AGRPC menunjukkan keselarasan kelompok yang kuat dengan rata-rata $\overline{\sqrt{\alpha_i}} = 0{,}928959$ (24 responden berkategori tinggi, 6 moderat, dan 0 peringatan rendah). Bobot konsensus tertinggi ditempati oleh kriteria **Garansi Pakaian** (12,85%), diikuti **Layanan Antar-Jemput** (11,59%) dan **Jarak dari Kampus** (11,44%).
  3. Aplikasi web **GADA DSS** berhasil diimplementasikan secara universal (*domain-agnostic*) mencakup impor spreadsheet, editor matriks langsung, visualisasi peringkat, audit 6 tahap matriks, dan ekspor laporan Excel 4 *sheet*. Seluruh skenario pengujian *black-box* (6/6) berstatus valid, dan validasi silang terhadap `Hasil Perhitungan.xlsx` membuktikan kecocokan 100% (selisih `0,000000` hingga 6 angka di belakang koma).
- **5.2 Saran** — Berikan 2–3 saran pengembangan yang realistis dan relevan, misalnya:
  1. Pembaruan data survei secara berkala mengingat tarif, jam buka, dan kebijakan batas minimal berat jasa *laundry* dapat berubah sewaktu-waktu.
  2. Penambahan kriteria kualitas layanan di masa mendatang, seperti kebersihan hasil cucian, ketepatan waktu aktual, atau ulasan pelanggan.
  3. Pengembangan fitur analisis sensitivitas (*what-if simulation*) pada aplikasi web agar pengguna dapat mensimulasikan perubahan bobot kriteria secara interaktif sesuai preferensi personal.

#### B. Daftar Pustaka

Tambahkan halaman **Daftar Pustaka** di akhir laporan. Rujukan utama yang wajib dicantumkan (sesuai berkas PDF rujukan):

> Javed, S. A., Mahmoudi, A., & Liu, S. (2020). Grey Absolute Decision Analysis (GADA) Method for Multiple Criteria Group Decision-Making Under Uncertainty. *International Journal of Fuzzy Systems*. https://doi.org/10.1007/s40815-020-00827-8
>
> *(Catatan: bila diperlukan gaya sitasi lengkap dengan volume/halaman cetak, silakan lengkapi informasi volume/isu jurnal dari laman resmi Springer sesuai DOI di atas.)*

Jika Bab 2 turut menyinggung teori dasar *Grey System Theory* atau *Reciprocating Operator*, dapat ditambahkan pula referensi pendukung berikut yang dirujuk oleh Javed et al. (2020):

> Liu, S., Yang, Y., & Forrest, J. (2017). *Grey Data Analysis: Methods, Models and Applications*. Singapore: Springer. https://doi.org/10.1007/978-981-10-1841-1

---

### 2.7 Catatan Perbaikan pada File Pendukung (`Hasil Perhitungan.xlsx`)

Saat melakukan audit silang, ditemukan satu kesalahan kecil pada catatan dokumentasi di dalam file Excel pendukung:
- **Lokasi:** *Sheet* `Data Bersih`, sel `Q9` dan `Q10` (kolom keterangan *Encoding* di tabel samping kanan).
- **Temuan:** Tertulis `Ya = 2, Tidak = 1` untuk kriteria `C8` (Antar-jemput) dan `C9` (Garansi), padahal nilai data aktual yang digunakan pada kolom `I2:I21` dan `J2:J21` (serta dihitung di *sheet* `Transformasi RO`) adalah **`Ya = 5, Tidak = 1`**.
- **Perbaikan:** Ubah teks keterangan pada sel `Q9` dan `Q10` menjadi **`Ya = 5, Tidak = 1`** agar file Excel selaras sepenuhnya dengan isi datanya, laporan, dan aplikasi web.

---

## 3. Checklist Final Sebelum Pengumpulan

Gunakan daftar periksa berikut untuk memastikan seluruh revisi telah selesai sebelum laporan diekspor ke format final (DOCX/PDF):

- [x] Nama mata kuliah di sampul sudah diperbaiki menjadi **Sistem Pendukung Keputusan**, dilengkapi judul final (**Sistem Pendukung Keputusan Pemilihan Jasa *Laundry* di Sekitar Universitas Sriwijaya Kampus Indralaya Berbasis Pendekatan *Grey Absolute Decision Analysis* (GADA)**) dan keterangan **Kelompok 6**.
- [ ] Daftar Isi, Daftar Tabel, dan Daftar Gambar sudah ditambahkan (dibuat otomatis saat layout final di Word/Google Docs).
- [x] Fakta durasi reguler di Bab 1 sudah diperbaiki menjadi **1 hingga 3 hari kerja**.
- [x] Istilah **AGRPC** (*Absolute Grey Relational Pairwise Comparison*) dan **AGRG** (*Absolute Grey Relational Grade*) sudah konsisten di Bab 1 & Bab 2.
- [x] Penjelasan adaptasi pendekatan GADA terhadap Javed et al. (2020), sifat operasional ambang batas $\alpha_i$, serta alasan strategi imputasi berbasis domain sudah ditambahkan di Bab 2.
- [x] Bab 3 sudah menggunakan data **30 responden** dan angka rata-rata kuesioner yang sesuai dengan `Hasil Perhitungan.xlsx`.
- [x] Bab 3 sudah dilengkapi Subbab **3.6 Praproses Data**, **3.7 Pembobotan Kriteria (AGRPC)**, dan **3.8 Transformasi RO, Pemeringkatan 20 Alternatif, serta Analisis Hasil**.
- [x] Pengkodean kriteria (`C9`/`C10` untuk QRIS dan Garansi) serta penamaan kriteria sudah diselaraskan di Bab 3 dan Bab 4 dengan catatan pemetaan yang eksplisit.
- [x] Strategi *missing* `C3` dan jumlah desimal pada kartu ringkasan UI di Bab 4 sudah sinkron dengan tangkapan layar.
- [x] Seluruh penomoran subbab, persamaan `(2.1)`–`(2.11)`, judul tabel, dan keterangan gambar (`Gambar 4.1`–`Gambar 4.8`) sudah lengkap dan dirujuk dalam teks.
- [x] Seluruh salah ketik (*Kaysha Lundry*, *Bahasa Pemograman*, *pra proses*, *luas bertanda nya*, kapitalisasi nama *laundry*, format `km` & jam buka) sudah diperbaiki.
- [x] **Bab 5 Penutup (Kesimpulan & Saran)** dan **Daftar Pustaka** sudah ditambahkan.
- [ ] Sel `Q9:Q10` pada *sheet* `Data Bersih` di `Hasil Perhitungan.xlsx` sudah diperbaiki menjadi `Ya = 5, Tidak = 1` (perlu diubah manual di Excel).
- [ ] Tangkapan layar `image15`–`image20` diganti versi PNG resolusi tinggi saat menyusun dokumen final (Word/PDF) dan tanggal "September 2026" di Bab 3.1 sudah diverifikasi ulang.
