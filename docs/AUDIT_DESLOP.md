# Laporan Audit Kode & Deslop — GADA DSS

Dokumen ini berisi hasil pemeriksaan menyeluruh seluruh berkas kode non-UI-primitif pada proyek **GADA DSS** (`src/app/`, `src/lib/`, `src/components/gada/`, `src/data/`, `tests/`, dan konfigurasi) menggunakan pendekatan skill **`deslop`** (menghapus *AI-generated code slop*, kode mati, *defensive checks* berlebihan, duplikasi, dan *over-abstraction* sambil menjaga perilaku tetap stabil).

---

## 1. Ringkasan Eksekutif

Secara keseluruhan, **kualitas fondasi kode proyek ini sudah tergolong sangat rapi dan disiplin** dibanding rata-rata kode hasil generasi AI:

| Indikator Kesehatan | Hasil Audit | Status |
| :--- | :--- | :---: |
| Penggunaan `any` / `as any` | **0** kemunculan di seluruh `src/` & `tests/` | Bersih |
| `@ts-ignore` / `@ts-expect-error` | **0** kemunculan | Bersih |
| Sisa `console.log` / `TODO` / `FIXME` | **0** kemunculan | Bersih |
| Komentar berlebihan (narasi per baris) | Hampir tidak ada (komentar hanya JSDoc singkat pada fungsi publik) | Bersih |
| Isolasi logika murni (`src/lib/gada/`) | 0 ketergantungan React/Next.js | Bersih |
| Verifikasi `typecheck`, `test`, `lint`, `build` | Seluruhnya lulus (14/14 unit test) | Lolos |

Meski demikian, masih ditemukan **17 temuan konkret** yang meliputi: **2 bug/ketidakakuratan kecil di UI**, **3 kode mati (*dead code*)**, **3 duplikasi logika/ketidakkonsistenan antar-modul**, **6 *defensive checks* berlebihan pada jalur kode terpercaya**, serta **3 *over-abstraction* / *boilerplate* minor**.

---

## 2. Ringkasan Temuan Berdasarkan Prioritas

| ID | Prioritas | Kategori | Lokasi | Ringkasan Temuan |
| :---: | :---: | :--- | :--- | :--- |
| **F-01** | **Tinggi** | Bug UI | [ResultsView.tsx](file:///d:/experiments/SPK/gada-dss/src/components/gada/ResultsView.tsx#L207-L209) | Label kartu menyebut semua `excludedCriteria` sebagai `"varians nol dieliminasi"`, padahal kriteria yang dinonaktifkan manual (`reason: "inactive"`) juga masuk ke daftar ini. |
| **F-02** | **Tinggi** | Akurasi Istilah | [AuditDiagnosticsView.tsx](file:///d:/experiments/SPK/gada-dss/src/components/gada/AuditDiagnosticsView.tsx#L174) | Judul matriks AGRPC tertulis `"Absolute Grey Relational Preference Coefficient"`, seharusnya `"Absolute Grey Relational Pairwise Comparison"` sesuai Javed et al. (2020) & laporan final. |
| **F-03** | **Sedang** | Inkonsistensi | [exporter.ts](file:///d:/experiments/SPK/gada-dss/src/lib/gada/exporter.ts#L307-L349) vs [AuditDiagnosticsView.tsx](file:///d:/experiments/SPK/gada-dss/src/components/gada/AuditDiagnosticsView.tsx#L135-L204) | Urutan 6 matriks audit berbeda antara UI (`Cleaned → Beta → Zero-Point → AGRPC → Theta → RO`) dan ekspor Excel (`Cleaned → RO → Beta → Zero-Point → AGRPC → Theta`). |
| **F-04** | **Sedang** | Dead Code | [SpreadsheetDropzone.tsx](file:///d:/experiments/SPK/gada-dss/src/components/gada/SpreadsheetDropzone.tsx#L12-L18) | Prop `compact` tidak lagi dipakai di mana pun setelah card di `DataEditor.tsx` dihapus (satu-satunya pemanggil adalah `WelcomeScreen.tsx`). |
| **F-05** | **Sedang** | Dead Code | [ResultsView.tsx](file:///d:/experiments/SPK/gada-dss/src/components/gada/ResultsView.tsx#L60-L72) | `useIsClient`, `subscribeNoop`, dan `chartSkeleton` tidak pernah terpicu sebagai SSR karena `ResultsView` hanya dirender setelah interaksi klien (`gadaInput !== null`). |
| **F-06** | **Sedang** | Dead File | [utils.ts](file:///d:/experiments/SPK/gada-dss/src/lib/utils.ts) & `src/components/ui/label.tsx` | `src/lib/utils.ts` memiliki **0 pemanggil** di seluruh proyek; `label.tsx` juga kini **0 pemanggil** (tetapi biarkan `components/ui/` bila mengikuti aturan shared primitives). |
| **F-07** | **Sedang** | Duplikasi | [DataEditor.tsx](file:///d:/experiments/SPK/gada-dss/src/components/gada/DataEditor.tsx#L101-L109), [excel.ts](file:///d:/experiments/SPK/gada-dss/src/lib/gada/excel.ts#L131-L139), [engine.ts](file:///d:/experiments/SPK/gada-dss/src/lib/gada/engine.ts#L120-L140) | Logika cek nilai kosong (`null`/`undefined`/`MISSING_VALUE_MARKERS`) ditulis ulang di 3 file berbeda. |
| **F-08** | **Sedang** | Over-Abstraction | [ResultsView.tsx](file:///d:/experiments/SPK/gada-dss/src/components/gada/ResultsView.tsx#L254-L360) | `HorizontalBarChartCard` memaksakan 15 props generik hanya untuk membungkus 2 grafik, sehingga pemanggilannya justru lebih panjang dan kurang *lean*. |
| **F-09** | **Rendah** | Edge-Case Bug | [engine.ts](file:///d:/experiments/SPK/gada-dss/src/lib/gada/engine.ts#L52-L56) | `parseTimeRangeDuration` meloloskan jam tidak valid seperti `24:59` (karena hanya cek `startHour > 24`, bukan `hour === 24 && min > 0`). |
| **F-10** | **Rendah** | Defensive Slop | [engine.ts](file:///d:/experiments/SPK/gada-dss/src/lib/gada/engine.ts#L285-L287) & [L488-L493](file:///d:/experiments/SPK/gada-dss/src/lib/gada/engine.ts#L488-L493) | Guard `if (!alternative || !cell)` dan `if (rowI && rowJ)` pada array yang baru saja dibuat dengan panjang identik. |
| **F-11** | **Rendah** | Defensive Slop | [excel.ts](file:///d:/experiments/SPK/gada-dss/src/lib/gada/excel.ts#L231-L235), [L307-L311](file:///d:/experiments/SPK/gada-dss/src/lib/gada/excel.ts#L307-L311), [L440-L444](file:///d:/experiments/SPK/gada-dss/src/lib/gada/excel.ts#L440-L444) | Beberapa guard `if (rawHeader === undefined)`, `if (!criterion)`, dan `if (col === undefined)` pada array yang dijamin terisi penuh. |
| **F-12** | **Rendah** | Defensive Slop | [exporter.ts](file:///d:/experiments/SPK/gada-dss/src/lib/gada/exporter.ts#L115), [L238-L241](file:///d:/experiments/SPK/gada-dss/src/lib/gada/exporter.ts#L238-L241), [L272-L275](file:///d:/experiments/SPK/gada-dss/src/lib/gada/exporter.ts#L272-L275) | Salinan array ganda (`rows.map(row => [...row])`) yang tidak perlu serta cabang *empty check* yang tak pernah tercapai pada output valid `runGadaAnalysis`. |
| **F-13** | **Rendah** | Defensive Slop | [AuditDiagnosticsView.tsx](file:///d:/experiments/SPK/gada-dss/src/components/gada/AuditDiagnosticsView.tsx#L587-L589), [L767-L769](file:///d:/experiments/SPK/gada-dss/src/components/gada/AuditDiagnosticsView.tsx#L767-L769), [L814-L816](file:///d:/experiments/SPK/gada-dss/src/components/gada/AuditDiagnosticsView.tsx#L814-L816) | Pengecekan `!Number.isFinite(value)` dan `rawMatrix.length === 0` yang sudah dijamin oleh kontrak `runGadaAnalysis`. |
| **F-14** | **Rendah** | Type Cast / Style | [page.tsx](file:///d:/experiments/SPK/gada-dss/src/app/page.tsx#L55-L58) & [L166](file:///d:/experiments/SPK/gada-dss/src/app/page.tsx#L166) | Dua type assertion `as string \| null` / `as GadaOutput \| null` serta ekspresi panjang `analysis?.error !== null && analysis?.error !== undefined`. |
| **F-15** | **Rendah** | Boilerplate Mikro | [ResultsView.tsx](file:///d:/experiments/SPK/gada-dss/src/components/gada/ResultsView.tsx#L577-L587) & [AuditDiagnosticsView.tsx](file:///d:/experiments/SPK/gada-dss/src/components/gada/AuditDiagnosticsView.tsx#L759-L761) | Wrapper 1 baris (`formatScore`, `formatWeight`, `formatPct`, `formatConsistencyMetric`) tersebar terpisah di 2 file UI padahal bisa disatukan di `gada-ui.ts` atau ditulis langsung. |
| **F-16** | **Rendah** | Komentar Template | [next.config.ts](file:///d:/experiments/SPK/gada-dss/next.config.ts#L4) | Sisa komentar bawaan generator Next.js: `/* config options here */`. |
| **F-17** | **Rendah** | Non-Null Assertion | [laundry.test.ts](file:///d:/experiments/SPK/gada-dss/tests/gada/laundry.test.ts#L281-L282) | Dua operator `!` (`criteria[0]!`, `criteria[8]!`) di file test (aman karena hanya test, namun tidak konsisten dengan gaya bebas-`!` di file lain). |

---

## 3. Rincian Temuan & Rekomendasi Perbaikan per File

### 3.1 `src/components/gada/ResultsView.tsx`
- **F-01 — Bug teks kriteria tereliminasi ([L205-L210](file:///d:/experiments/SPK/gada-dss/src/components/gada/ResultsView.tsx#L205-L210)):**
  Saat ini seluruh `result.excludedCriteria` dilabeli `"varians nol dieliminasi"`. Jika pengguna menekan tombol **Nonaktif** pada satu kriteria di tab *Data & Kriteria*, pesan tersebut menjadi menyesatkan.
  - **Saran perbaikan:** Hitung terpisah atau tampilkan rincian tepat:
    ```tsx
    const zeroVarCount = result.excludedCriteria.filter(
      (c) => c.reason === "zero_variance"
    ).length;
    const inactiveCount = result.excludedCriteria.length - zeroVarCount;
    ```
    Atau paling ringkas: `(${result.excludedCriteria.length} tidak diikutsertakan)`.
- **F-05 — Hapus *dead SSR workaround* ([L60-L72](file:///d:/experiments/SPK/gada-dss/src/components/gada/ResultsView.tsx#L60-L72)):**
  `ResultsView` hanya muncul ketika `gadaInput !== null` di klien (`page.tsx` selalu mulai dengan `useState<GadaInput | null>(null)`). Jadi `useIsClient()`, `subscribeNoop`, `chartSkeleton`, dan prop `isClient` pada `HorizontalBarChartCard` tidak pernah merender cabang skeleton. Menghapusnya memangkas ~20 baris *boilerplate* tanpa mengubah perilaku apa pun.
- **F-08 — Sederhanakan `HorizontalBarChartCard` ([L254-L360](file:///d:/experiments/SPK/gada-dss/src/components/gada/ResultsView.tsx#L254-L360)):**
  Abstraksi dengan 15 props generik membuat pemanggilannya sulit dipindai sekilas. Jika ingin lebih *lean*, cukup simpan wrapper kartu grafik kecil atau jadikan 2 subkomponen spesifik (`TopAlternativesChartCard` dan `CriteriaWeightsChartCard`) yang langsung membaca field data tanpa callback prop berlapis.

### 3.2 `src/components/gada/AuditDiagnosticsView.tsx`
- **F-02 — Perbaiki kepanjangan AGRPC ([L174](file:///d:/experiments/SPK/gada-dss/src/components/gada/AuditDiagnosticsView.tsx#L174)):**
  Ubah `"Matriks Absolute Grey Relational Preference Coefficient (εᵢⱼ)"` menjadi `"Matriks Absolute Grey Relational Pairwise Comparison (εᵢⱼ)"` agar 100% sinkron dengan Javed, Mahmoudi, & Liu (2020) dan laporan akhir.
- **F-13 — Ringkas guard tak tercapai ([L587-L589](file:///d:/experiments/SPK/gada-dss/src/components/gada/AuditDiagnosticsView.tsx#L587-L589), [L767-L769](file:///d:/experiments/SPK/gada-dss/src/components/gada/AuditDiagnosticsView.tsx#L767-L769), [L814-L816](file:///d:/experiments/SPK/gada-dss/src/components/gada/AuditDiagnosticsView.tsx#L814-L816)):**
  Output `runGadaAnalysis` sudah menjamin matriks tidak kosong dan semua angka berhingga (`Number.isFinite`). Guard tersebut aman diringkas saat refactoring lanjutan.

### 3.3 `src/components/gada/SpreadsheetDropzone.tsx`
- **F-04 — Hapus prop `compact` yang sudah mati ([L12](file:///d:/experiments/SPK/gada-dss/src/components/gada/SpreadsheetDropzone.tsx#L12), [L18](file:///d:/experiments/SPK/gada-dss/src/components/gada/SpreadsheetDropzone.tsx#L18), [L86](file:///d:/experiments/SPK/gada-dss/src/components/gada/SpreadsheetDropzone.tsx#L86), [L94](file:///d:/experiments/SPK/gada-dss/src/components/gada/SpreadsheetDropzone.tsx#L94)):**
  Karena `SpreadsheetDropzone` kini hanya dipakai oleh `WelcomeScreen.tsx` (tanpa prop `compact`), seluruh percabangan `compact ? ... : ...` dapat dihapus agar komponen lebih ringkas.

### 3.4 `src/lib/gada/engine.ts`, `excel.ts`, & `DataEditor.tsx` (Duplikasi & Guard)
- **F-07 — Satukan pengecekan nilai kosong (`isMissingRawCell`):**
  Saat ini fungsi yang sama ditulis 3 kali:
  - `isMissingRawValue` di [DataEditor.tsx](file:///d:/experiments/SPK/gada-dss/src/components/gada/DataEditor.tsx#L101-L109)
  - `isMissingOrEmpty` di [excel.ts](file:///d:/experiments/SPK/gada-dss/src/lib/gada/excel.ts#L131-L139)
  - Pengecekan inline di `parseRawCell` pada [engine.ts](file:///d:/experiments/SPK/gada-dss/src/lib/gada/engine.ts#L120-L140)
  - **Saran perbaikan:** Ekspor satu helper `isMissingRawCell(value: RawCellValue): boolean` dari `engine.ts` lalu impor di `excel.ts` dan `DataEditor.tsx`.
- **F-09 — Ketatkan validasi jam `24:xx` ([engine.ts](file:///d:/experiments/SPK/gada-dss/src/lib/gada/engine.ts#L52-L56)):**
  Tambahkan syarat `(startHour === HOURS_PER_DAY && startMin > 0) || (endHour === HOURS_PER_DAY && endMin > 0)` agar `24:30` tidak dianggap valid.
- **F-10 & F-11 — Kurangi guard indeks berlebihan di `engine.ts` & `excel.ts`:**
  Karena proyek mengaktifkan `noUncheckedIndexedAccess: true`, banyak loop index (`for (let i = 0; i < arr.length; i++)`) memaksa penulis menambahkan `if (!item) continue`. Menggantinya ke `for (const [idx, item] of arr.entries())` atau `.map()` menghilangkan guard tersebut secara alami tanpa melanggar *strict TypeScript*.

### 3.5 `src/lib/gada/exporter.ts`
- **F-03 — Selaraskan urutan 6 matriks audit ([L307-L349](file:///d:/experiments/SPK/gada-dss/src/lib/gada/exporter.ts#L307-L349)):**
  Samakan urutan matriks di sheet `Audit Matrices` dengan urutan 6 tahap pada tab `Audit Perhitungan` di web (`1. Cleaned → 2. Beta → 3. Zero-Point → 4. AGRPC → 5. Theta → 6. RO`) agar pembaca yang membandingkan web dan hasil ekspor Excel tidak bingung.
- **F-12 — Hilangkan kloning ganda `mutableRows` ([L112-L119](file:///d:/experiments/SPK/gada-dss/src/lib/gada/exporter.ts#L112-L119)):**
  Ubah parameter `buildWorksheet(rows: SheetCell[][])` dan langsung berikan `rows` ke `XLSX.utils.aoa_to_sheet(rows)`.

### 3.6 `src/app/page.tsx`, `src/lib/utils.ts`, & `next.config.ts`
- **F-14 — Rapikan tipe `useMemo` & kondisi `Alert` di [page.tsx](file:///d:/experiments/SPK/gada-dss/src/app/page.tsx#L48-L65):**
  Gunakan parameter generik `useMemo<{ result: GadaOutput | null; error: string | null } | null>(...)` sehingga tidak butuh `as string | null` dan `as GadaOutput | null`, serta ubah baris 166 dari `analysis?.error !== null && analysis?.error !== undefined` menjadi `analysis?.error`.
- **F-06 — Hapus `src/lib/utils.ts`:** File 1 baris ini tidak diimpor di mana pun (semua komponen `ui/` langsung mengimpor `{ cn } from "cn"`).
- **F-16 — Hapus komentar template di [next.config.ts](file:///d:/experiments/SPK/gada-dss/next.config.ts#L4):** Hapus `/* config options here */`.

---

## 4. Status Tindak Lanjut (Semua Temuan Selesai Diterapkan)

Seluruh temuan **F-01** hingga **F-17** (kecuali `src/components/ui/label.tsx` pada F-06 yang dipertahankan sesuai aturan *shared UI primitives*) telah selesai diperbaiki pada kode sumber:

- [x] **F-01:** `SummaryStrip` di `ResultsView.tsx` membedakan alasan eliminasi (`varians nol dieliminasi` vs `nonaktif`).
- [x] **F-02:** Judul matriks AGRPC di `AuditDiagnosticsView.tsx` diperbaiki menjadi *Absolute Grey Relational Pairwise Comparison*.
- [x] **F-03:** Urutan 6 matriks pada `exporter.ts` diselaraskan dengan urutan tab Audit di web (`Cleaned → Beta → Zero-Point → AGRPC → Theta → RO`).
- [x] **F-04, F-05, F-06, F-16:** *Dead code* dihapus (`compact` prop di `SpreadsheetDropzone.tsx`, `useIsClient` / `chartSkeleton` di `ResultsView.tsx`, `src/lib/utils.ts`, dan `/* config options here */` di `next.config.ts`).
- [x] **F-07:** Helper `isMissingRawCell` diekspor dari `engine.ts` dan dipakai bersama oleh `excel.ts` serta `DataEditor.tsx`.
- [x] **F-08, F-14, F-15:** `ChartCardShell` di `ResultsView.tsx` diringkas dari 15 props menjadi 6 props, wrapper 1-baris dihapus, dan `useMemo` di `page.tsx` diberi tipe generik tanpa `as` cast.
- [x] **F-09, F-10, F-11, F-12, F-13, F-17:** Validasi jam `24:xx` diperketat (disertai unit test), loop di `engine.ts` & `excel.ts` diringkas bebas guard tak terpakai, kloning array ganda di `exporter.ts` dihapus, guard tak tercapai di `AuditDiagnosticsView.tsx` dibersihkan, dan `!` di `laundry.test.ts` dihilangkan.
