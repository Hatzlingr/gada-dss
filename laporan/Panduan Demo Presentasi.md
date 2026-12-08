# Panduan Demo Aplikasi & Bedah Kodingan — GADA DSS (Kelompok 6)

Dokumen ini dibuat dengan bahasa sederhana supaya seluruh anggota tim (baik yang pegang laporan, UI, maupun perhitungan) sama-sama paham **alur demo**, **letak fungsi perhitungan di kode**, dan **arti setiap variabelnya** saat ditanya dosen besok.

---

## 1. Checklist Persiapan Sebelum Maju

1. **Jalankan server lokal sebelum presentasi:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser dan pastikan tampilannya bersih (tidak perlu zoom aneh-aneh).
2. **Siapkan file dataset yang BENAR:**
   - Gunakan file **`docs/datasetlaundry.xlsx`** untuk demo utama.
   - **Jangan** salah unggah `Hasil Perhitungan.xlsx` (file itu isinya tabel rumus manual, bukan format input 2 *sheet*).
3. **Cek satu pengaturan penting saat demo:**
   - Setelah `datasetlaundry.xlsx` diunggah, buka tab **Data & Kriteria**.
   - Pastikan **Minimal Berat Cucian (C6)** memakai strategi **Nilai Minimum (Min)** (supaya nilai `-` diisi `1 kg`, sehingga skor #1 **Laundry Bedeng Putih** tepat `0,062660` sama persis seperti di Excel dan laporan).
4. **Siapkan VS Code terbuka di latar belakang** pada file:
   - `src/lib/gada/engine.ts` (pusat semua rumus GADA)
   - `src/app/page.tsx` (penghubung tampilan dan mesin hitung)

---

## 2. Alur Demo Presentasi (Estimasi 5–8 Menit)

### Langkah 1 — Layar Awal (*Welcome Screen*) (±30 detik)
- **Yang ditunjukkan:** Dua tombol utama: **Unggah Dataset** (`.xlsx`/`.xls`/`.csv`, plus tombol *Download Template*) dan **Buat Dataset Manual**.
- **Yang dijelaskan:** *"Aplikasi ini tidak dikunci khusus untuk kasus laundry saja, Bu/Pak. Dataset apa pun—misalnya pilih kos, laptop, atau beasiswa—bisa langsung diunggah lewat template atau diinput manual."*
- **Aksi:** Tarik (*drag-and-drop*) file `docs/datasetlaundry.xlsx` ke kotak unggah.

### Langkah 2 — Tab Data & Kriteria (±1,5 menit)
- **Yang ditunjukkan:**
  - Di header atas langsung muncul dimensi dataset: **20 Alternatif**, **9 Kriteria Aktif**, **30 Responden**.
  - Di sub-tab **Kriteria**: tunjukkan **Pembayaran QRIS** otomatis diberi label kuning **`Tereliminasi: Varians Nol`** (karena semua 20 laundry sama-sama pakai QRIS). Tunjukkan juga kolom **Strategi Missing** yang **hanya muncul pada kriteria yang memang punya data kosong** (`C1`, `C3`, dan `C6`), sedangkan kriteria lain tertulis `Tidak ada data kosong`.
  - Di sub-tab **Alternatif**: tunjukkan bahwa data mentah seperti `800 m`, `2 km`, `3 hari`, `08.00 - 18.00`, `Ya/Tidak`, dan `-` langsung dibaca otomatis tanpa perlu dibersihkan manual dulu.
- **Momen pembuktian *real-time*:**
  - Ubah salah satu harga di tab Alternatif menjadi `0` sebentar → langsung muncul **Alert merah** (validasi nilai harus `> 0`) tanpa aplikasi *crash* → kembalikan lagi ke angka semula.
  - Ini membuktikan aplikasi benar-benar menghitung ulang secara langsung (*real-time*), bukan angka tempelan.

### Langkah 3 — Tab Hasil & Peringkat (±1,5 menit)
- **Yang ditunjukkan:**
  - **3 Kartu Ringkasan:**
    1. Peringkat #1: **Laundry Bedeng Putih** (`0,062660`).
    2. Kriteria Prioritas Utama: **Garansi** (`12,85%`, dengan 1 kriteria varians nol dieliminasi).
    3. Konsistensi Kelompok: **`0,9290`** (24 konsisten tinggi, 6 moderat, 0 peringatan rendah).
  - **2 Grafik Batang:** Top 10 Alternatif Terbaik (*Top 3* disorot warna berbeda) dan Bobot Konsensus Kriteria Aktif (warna beda antara *Benefit* dan *Cost*).
  - **Tabel Peringkat 20 Alternatif:** Coba ketik `"Bedeng"` atau `"Gang Buntu"` di kolom pencarian untuk pamer fitur filter.

### Langkah 4 — Tab Audit Perhitungan & Export Excel (±2 menit)
- **Yang dijelaskan:** *"Supaya hasil SPK tidak seperti kotak hitam (black-box), kami sediakan tab Audit untuk mengecek setiap tahap hitungannya."*
- **Yang ditunjukkan:**
  - **Log Praproses Otomatis:** Kriteria QRIS yang tereliminasi dan daftar 8 sel kosong yang otomatis diimputasi.
  - **Monitor Konsistensi 30 Responden:** Coba ganti filter status ke **Moderat** untuk melihat 6 responden moderat.
  - **Inspektor Matriks 6 Tahap:** Klik beberapa tab (*1. Cleaned → 2. Beta → 3. Zero-Point → 4. AGRPC → 5. Theta → 6. RO*) lalu tunjukkan tombol **Salin Markdown / Salin TSV**.
  - Klik **Export Excel** di header kanan atas → file `.xlsx` berisi **4 sheet** (*Ranking & Scores*, *Criteria Weights*, *Respondent Consistency*, *Audit Matrices*) langsung terunduh.

### Langkah 5 — Bukti Universal (*Opsional*, ±30 detik)
- Klik **Ganti Dataset** di header → klik **Buat Dataset Manual** → langsung muncul matriks starter 3×3 yang siap diedit untuk kasus apa saja.

---

## 3. Alur Kerja Aplikasi (Versi Bahasa Sederhana)

Kalau digambarkan dari awal sampai akhir, cara kerja program kita cuma 4 tahap:

```text
[1. INPUT]                       [2. MESIN HITUNG]                  [3. TAMPILAN]               [4. EKSPOR]
Upload Excel/CSV                 src/lib/gada/engine.ts             src/app/page.tsx            src/lib/gada/exporter.ts
(src/lib/gada/excel.ts)   --->   runGadaAnalysis(gadaInput)   --->  3 Tab Utama:          --->  Download Excel 4-Sheet
atau Input Manual                1) Bersihkan data & imputasi       - Data & Kriteria           atau Salin Markdown/TSV
                                 2) Hitung bobot AGRPC              - Hasil & Peringkat
                                 3) Transformasi RO (1/x)           - Audit Perhitungan
                                 4) Ranking akhir GADA
```

**Kenapa tiap kali kita edit 1 sel langsung berubah otomatis?**
Karena di `src/app/page.tsx` (baris 48–68), seluruh data disimpan di *state* `gadaInput`, dan fungsi `runGadaAnalysis(gadaInput)` dibungkus di dalam `useMemo`. Jadi begitu 1 huruf/angka berubah, React otomatis menghitung ulang dan memperbarui semua tab tanpa perlu klik tombol "Hitung" atau *reload* halaman.

---

## 4. Peta File & Lokasi Fungsi Perhitungan

Kalau dosen bertanya **"Ini dihitungnya di file mana dan fungsi apa?"**, cukup buka daftar ini:

### A. File Utama Logika Matematika: `src/lib/gada/engine.ts`
Seluruh rumus GADA ada di file ini (murni TypeScript, tanpa React sama sekali). Urutan eksekusinya dipanggil dari fungsi utama **`runGadaAnalysis`** (baris 629):

| Tahap | Nama Fungsi | Baris | Tugas Sederhananya |
| :--- | :--- | :---: | :--- |
| **0. Orkestrator** | `runGadaAnalysis` | L629 | Fungsi utama yang memanggil Tahap 1 sampai 4 secara berurutan lalu mengembalikan semua hasil + matriks audit. |
| **1A. Baca Sel** | `parseRawCell` | L131 | Mengubah teks mentah jadi angka: `"07.00 - 21.30"` → `14.5`, `"2 km"` → `2000`, `"Rp 5.000"` → `5000`, `"Ya"` → `5`, `"Tidak"` → `1`, `"-"` → `null`. |
| **1B. Cek Kosong** | `isMissingRawCell` & `resolveImputedValue` | L117 & L177 | Mendeteksi sel kosong (`""`, `"-"`, `"N/A"`, `"null"`), lalu mengisinya sesuai strategi (`penalty_max`, `min_value`, `mean`, atau `custom_penalty`). |
| **1C. Cek Positif & Varians Nol** | `assertStrictlyPositiveCell` & `isZeroVarianceColumn` | L210 & L222 | Memastikan semua angka `> 0` (kalau `≤ 0` langsung lempar error). Mengecek apakah nilai semua alternatif sama (`max - min <= 1e-12`); jika sama (seperti QRIS), otomatis dibuang. |
| **1D. Praproses** | `preprocessAlternatives` | L334 | Menjalankan pembersihan seluruh kolom kriteria dan membentuk matriks bersih `cleanedMatrix` ($S \times M$). |
| **2A. Normalisasi Responden** | `computeBetaMatrix` | L442 | Membagi skor tiap responden dengan total skor responden itu sendiri, sehingga tiap baris berjumlah `1` ($\beta_i$). |
| **2B. Titik Nol & Luas** | `computeZeroPointAndSignedAreas` | L463 | Menggeser skor responden terhadap kriteria pertama ($x_i^0$) lalu menghitung luas bertandanya ($s_i$). |
| **2C. Matriks AGRPC** | `computeAgrpcMatrix` | L487 | Membandingkan kemiripan pola preferensi setiap pasangan responden untuk membentuk matriks $\varepsilon_{ij}$ ($N \times N$). |
| **2D. Konsistensi & Bobot** | `computeGroupCriterionWeights` | L497 | Menghitung rata-rata kedekatan ($\alpha_i$), konsistensi ($\sqrt{\alpha_i}$), bobot terkoreksi ($\theta_{ik}$), rata-rata geometrik log-space ($\delta(k)$), dan bobot akhir ($W_k$). |
| **3. Transformasi RO** | `computeReciprocatedMatrix` | L569 | Membalik nilai kriteria *Cost* menjadi `1 / value`, sedangkan kriteria *Benefit* dibiarkan tetap. |
| **4. Ranking GADA** | `computeAlternativeRankings` | L581 | Menghitung Indeks GADA ($\hat{r}_j$) di ruang logaritma, menormalisasi jadi Skor Relatif ($\hat{R}_j$), lalu mengurutkan dari terbesar ke terkecil. |

### B. File Pendukung Lainnya
- **`src/lib/gada/constants.ts`**: Tempat menyimpan semua angka baku di satu tempat (supaya tidak tersebar): `Ya = 5`, `Tidak = 1`, ambang konsistensi (`0.85` untuk Tinggi, `0.65` untuk Moderat), daftar penanda kosong, dan minimal dimensi (`S >= 1`, `M >= 2`, `N >= 1`).
- **`src/lib/gada/types.ts`**: Cetakan tipe data (*interface* TypeScript) supaya bentuk input dan output selalu konsisten.
- **`src/lib/gada/excel.ts`**: Membaca file `.xlsx`/`.xls`/`.csv` (`parseSpreadsheetToGadaInput`, L501), membuat dataset manual 3×3 (`createBlankGadaInput`, L552), dan mengunduh template (`downloadTemplateWorkbook`, L609).
- **`src/lib/gada/exporter.ts`**: Menyusun laporan Excel 4 *sheet* (`exportGadaOutputToExcel`, L398) serta format teks Markdown/TSV (`formatMatrixAsMarkdown`, L55 & `formatMatrixAsTSV`, L65).
- **`src/app/page.tsx`**: Halaman utama. Menyimpan state `gadaInput`, menjalankan `runGadaAnalysis` di `useMemo` (L48), menangkap pesan error ke komponen `Alert`, dan mengatur perpindahan 3 tab.
- **`src/components/gada/`**:
  - `WelcomeScreen.tsx` — Layar awal unggah file / buat manual.
  - `DataEditor.tsx` — Tab 1 (*Data & Kriteria*) untuk tambah/edit/hapus kriteria, alternatif, dan responden.
  - `ResultsView.tsx` — Tab 2 (*Hasil & Peringkat*) berisi 3 kartu ringkasan, 2 grafik Recharts, dan tabel peringkat.
  - `AuditDiagnosticsView.tsx` — Tab 3 (*Audit Perhitungan*) berisi log praproses, tabel konsistensi responden, dan inspektor 6 matriks.
- **`tests/gada/laundry.test.ts`**: Pengujian otomatis (14 *test case*) yang membuktikan hasil aplikasi web 100% cocok dengan `Hasil Perhitungan.xlsx` sampai 6 angka di belakang koma.

---

## 5. Kamus Variabel Penting (Versi Gampang Dipahami)

### A. Variabel Input Utama (`GadaInput` di `types.ts`)
| Nama Variabel | Arti Sederhananya | Contoh di Kasus Laundry |
| :--- | :--- | :--- |
| `datasetName` | Judul dataset (tampil di header & jadi nama file ekspor) | `"datasetlaundry"` |
| `criteria` | Daftar kriteria beserta tipe (`cost`/`benefit`), status aktif, dan strategi *missing* | 10 kriteria awal (C1–C10) |
| `alternatives` | Daftar pilihan yang dinilai (nama + alamat opsional) | 20 tempat laundry |
| `respondents` | Daftar penilai/responden kuesioner | 30 mahasiswa |
| `alternativeValues` | Isi tabel nilai mentah setiap alternatif terhadap setiap kriteria | `alternativeValues["alt-1"]["c4"] = "800 m"` |
| `respondentScores` | Isi tabel skor kuesioner Likert (1–5) tiap responden terhadap tiap kriteria | `respondentScores["resp-1"]["c1"] = 3` |
| `options` | Pengaturan global: `binaryTrueValue` (5), `binaryFalseValue` (1), `autoDropZeroVariance` (`true`) | Diambil dari `DEFAULT_GADA_OPTIONS` |

### B. Variabel Output & Simbol Matematis (`GadaOutput` di `types.ts` & `engine.ts`)
| Variabel di Kode | Simbol di Rumus | Arti Sederhananya |
| :--- | :---: | :--- |
| `cleanedMatrix` | $A$ ($a_{jk}$) | Matriks nilai alternatif setelah bersih jadi angka semua & sel kosong sudah diisi. |
| `excludedCriteria` | — | Daftar kriteria yang dibuang (karena varians nol seperti QRIS, atau dinonaktifkan manual). |
| `imputationLogs` | — | Catatan riwayat sel kosong mana saja yang diisi otomatis dan berapa angka penggantinya. |
| `betaMatrix` | $\beta_i(k)$ | Proporsi kepentingan kriteria milik responden ke-$i$ (tiap baris totalnya = `1`). |
| `zeroPointMatrix` | $x_i^0(k)$ | Nilai $\beta_i(k)$ setelah dikurangi nilai kriteria pertama (digeser mulai dari titik nol). |
| `signedArea` / `absSignedArea` | $s_i$ / $\|s_i\|$ | Luas bertanda (dan nilai mutlaknya) yang meringkas bentuk pola jawaban responden ke-$i$. |
| `agrpcMatrix` | $\varepsilon_{ij}$ | Nilai kemiripan pola jawaban antara responden $i$ dan $j$ (berkisar `> 0,5` sampai `1`). |
| `alpha` | $\alpha_i$ | Rata-rata kedekatan responden ke-$i$ terhadap semua responden lain. |
| `sqrtAlpha` | $\sqrt{\alpha_i}$ | Tingkat konsistensi responden ke-$i$ (dipakai sebagai pengali koreksi bobot). |
| `status` | — | Label kategori konsistensi: `"high"` ($\alpha \ge 0{,}85$), `"moderate"` ($0{,}65 \le \alpha < 0{,}85$), `"low_warning"` ($\alpha < 0{,}65$). |
| `thetaMatrix` | $\theta_{ik}$ | Bobot individu yang sudah dikoreksi konsistensi ($\beta_i(k) \times \sqrt{\alpha_i}$). |
| `simulatedDelta` | $\delta(k)$ | Rata-rata geometrik dari $\theta_{ik}$ seluruh responden untuk kriteria ke-$k$. |
| `normalizedWeight` / `percentage` | $W_k$ | Bobot akhir kriteria yang totalnya tepat `1` (`100%`). |
| `reciprocatedMatrix` | $R$ ($r_{jk}$) | Matriks hasil *Reciprocating Operator* (`1 / a` untuk *cost*, tetap `a` untuk *benefit*) agar semua kriteria searah ("makin besar makin bagus"). |
| `gadaIndex` | $\hat{r}_j$ | Indeks gabungan GADA tiap alternatif hasil perkalian geometrik terbobot. |
| `relativeScore` | $\hat{R}_j$ | Skor akhir ternormalisasi (total seluruh alternatif = `1`). Yang terbesar jadi **Peringkat #1**. |

---

## 6. Contekan Cepat Jika Dosen Bertanya

1. **"Kenapa hitung rata-rata geometrik pakai `Math.exp` dan `Math.log`?"**
   > Karena angka hasil `1 / harga` sangat kecil (contoh `1 / 20000 = 0,00005`). Kalau dikalikan langsung banyak kali, di komputer bisa meluncur jadi `0` (*floating-point underflow*). Dengan logaritma (`exp(sum(w * ln(r)))`), perkalian berubah jadi penjumlahan sehingga jauh lebih aman dan hasilnya secara matematis sama persis.

2. **"Kenapa nilai 0 atau negatif ditolak?"**
   > Karena metode GADA pakai `1 / x` dan `ln(x)`. Kalau `x <= 0`, pembagian nol atau logaritma tidak terdefinisi (`NaN`). Jadi kami pasang penjagaan di `assertStrictlyPositiveCell` (`engine.ts`) supaya langsung muncul peringatan yang jelas tanpa bikin aplikasi error.

3. **"Apakah Pembayaran QRIS dihapus secara manual (*hardcode*)?"**
   > Tidak. Di `isZeroVarianceColumn` (`engine.ts`), sistem otomatis mengecek `max - min <= 1e-12` di setiap kolom kriteria. Kriteria apa pun di dataset mana pun yang nilainya sama semua otomatis dieliminasi dan dicatat di log.

4. **"Bagaimana cara memastikan hasil web ini sama persis dengan Excel?"**
   > Selain dicek manual di tab Audit dan fitur Export Excel, kami juga membuat *unit test* otomatis di `tests/gada/laundry.test.ts`. *(Kalau dosen ingin lihat, cukup ketik `npm run test` di terminal untuk melihat 14 test lulus semua.)*

5. **"Apakah ini GADA murni seperti jurnal Javed et al. (2020)?"**
   > Sesuai judul laporan kami, ini **pendekatan adaptasi GADA**. Di jurnal asli, setiap responden menilai semua alternatif per kriteria. Di kasus kami, data alternatif berupa observasi lapangan yang objektif (harga, jarak, jam buka), sementara 30 responden menilai tingkat kepentingan kriteria. Jadi AGRPC dipakai untuk mengukur konsistensi bobot antar-responden, sedangkan data kosong diisi berbasis konteks domain (penalti untuk layanan yang tidak tersedia).
