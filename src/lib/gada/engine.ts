import {
  BINARY_FALSE_WORDS,
  BINARY_TRUE_WORDS,
  CONSISTENCY_THRESHOLDS,
  DEFAULT_GADA_OPTIONS,
  HOURS_PER_DAY,
  METERS_PER_KILOMETER,
  MIN_ACTIVE_CRITERIA,
  MIN_ALTERNATIVES,
  MIN_RESPONDENTS,
  MINUTES_PER_HOUR,
  MISSING_VALUE_MARKERS,
  NUMERIC_EPSILON,
  PERCENTAGE_SCALE,
} from "./constants";
import type {
  AlternativeItem,
  AlternativeRankingResult,
  ConsistencyStatus,
  CriterionConfig,
  CriterionWeightResult,
  ExcludedCriterion,
  GadaInput,
  GadaOptions,
  GadaOutput,
  ImputationLog,
  ImputationStrategy,
  RawCellValue,
  RespondentConsistencyResult,
  RespondentItem,
} from "./types";

// ============================================================================
// MODUL 1: Parser & Normalisasi Nilai Sel Mentah
// Mengonversi berbagai format input (angka, teks, biner, durasi, jarak, uang)
// menjadi angka murni atau null (jika kosong) sebelum masuk ke matriks GADA.
// ============================================================================

const TIME_RANGE_REGEX = /^(\d{1,2})[.:](\d{2})\s*[-–—]\s*(\d{1,2})[.:](\d{2})$/;
const DISTANCE_UNIT_REGEX = /^([+-]?\d+(?:[.,]\d+)?)\s*(km|m)$/i;
const CURRENCY_PREFIX_REGEX = /^(?:rp|idr|\$)\s*/i;
const NUMBER_WITH_UNIT_REGEX = /^([+-]?[\d.,]+)(?:\s+[a-zA-Z/%]+(?:\s+[a-zA-Z/%]+)*)?$/;
const ID_THOUSAND_DOTS_REGEX = /^[+-]?\d{1,3}(?:\.\d{3})+(?:,\d+)?$/;
const US_THOUSAND_COMMAS_REGEX = /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;
const SINGLE_COMMA_DECIMAL_REGEX = /^[+-]?\d+,\d+$/;

/**
 * Mengurai rentang waktu (mis. "08.00-21.00") menjadi total durasi dalam jam.
 * Mendukung jam operasional lintas tengah malam dengan menambah 24 jam.
 */
function parseTimeRangeDuration(text: string): number | null {
  const match = TIME_RANGE_REGEX.exec(text);
  if (!match) {
    return null;
  }

  const startHour = Number(match[1]);
  const startMin = Number(match[2]);
  const endHour = Number(match[3]);
  const endMin = Number(match[4]);

  const invalidTime =
    startHour > HOURS_PER_DAY ||
    endHour > HOURS_PER_DAY ||
    startMin >= MINUTES_PER_HOUR ||
    endMin >= MINUTES_PER_HOUR ||
    (startHour === HOURS_PER_DAY && startMin > 0) ||
    (endHour === HOURS_PER_DAY && endMin > 0);

  if (invalidTime) {
    throw new Error(`Invalid time range format: "${text}"`);
  }

  const startTotalHours = startHour + startMin / MINUTES_PER_HOUR;
  const endTotalHours = endHour + endMin / MINUTES_PER_HOUR;
  const rawDuration = endTotalHours - startTotalHours;

  return rawDuration <= 0 ? rawDuration + HOURS_PER_DAY : rawDuration;
}

/**
 * Mengurai string jarak bersatuan ("m" atau "km") dan menormalisasi ke satuan meter.
 */
function parseDistanceWithUnit(text: string): number | null {
  const match = DISTANCE_UNIT_REGEX.exec(text);
  if (!match || match[1] === undefined || match[2] === undefined) {
    return null;
  }

  const numericValue = Number(match[1].replace(",", "."));
  if (!Number.isFinite(numericValue)) {
    throw new Error(`Invalid distance numeric value: "${text}"`);
  }

  const unit = match[2].toLowerCase();
  return unit === "km" ? numericValue * METERS_PER_KILOMETER : numericValue;
}

/**
 * Menormalisasi token angka berpemisah ribuan/desimal (format Indonesia & US)
 * menjadi tipe number standar JavaScript.
 */
function normalizeNumericToken(token: string): number {
  if (ID_THOUSAND_DOTS_REGEX.test(token)) {
    return Number(token.replaceAll(".", "").replace(",", "."));
  }
  if (US_THOUSAND_COMMAS_REGEX.test(token)) {
    return Number(token.replaceAll(",", ""));
  }
  if (SINGLE_COMMA_DECIMAL_REGEX.test(token)) {
    return Number(token.replace(",", "."));
  }
  return Number(token);
}

/**
 * Menghapus awalan mata uang (Rp/IDR/$) dan akhiran satuan teks, lalu mengurai angkanya.
 */
function parseCurrencyOrUnitNumber(text: string): number {
  const withoutCurrency = text.replace(CURRENCY_PREFIX_REGEX, "").trim();
  const match = NUMBER_WITH_UNIT_REGEX.exec(withoutCurrency);

  if (!match || match[1] === undefined) {
    throw new Error(`Unparseable cell value: "${text}"`);
  }

  const parsed = normalizeNumericToken(match[1]);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Unparseable numeric cell value: "${text}"`);
  }
  return parsed;
}

/**
 * Returns true if a raw cell represents a missing or empty value.
 */
export function isMissingRawCell(value: RawCellValue): boolean {
  if (value === null || value === undefined) {
    return true;
  }
  if (typeof value === "string") {
    return MISSING_VALUE_MARKERS.has(value.trim().toLowerCase());
  }
  return false;
}

/**
 * Universal cell value parser: normalizes missing markers, booleans,
 * HH.MM-HH.MM time ranges, m/km distances, and currency/unit strings.
 */
export function parseRawCell(
  rawValue: RawCellValue,
  options: GadaOptions = DEFAULT_GADA_OPTIONS
): number | null {
  if (rawValue === null || rawValue === undefined) {
    return null;
  }

  if (typeof rawValue === "boolean") {
    return rawValue ? options.binaryTrueValue : options.binaryFalseValue;
  }

  if (typeof rawValue === "number") {
    if (!Number.isFinite(rawValue)) {
      throw new Error(`Non-finite numeric cell value encountered: ${String(rawValue)}`);
    }
    return rawValue;
  }

  if (isMissingRawCell(rawValue)) {
    return null;
  }

  const trimmed = rawValue.trim();
  const normalized = trimmed.toLowerCase();

  if (BINARY_TRUE_WORDS.has(normalized)) {
    return options.binaryTrueValue;
  }
  if (BINARY_FALSE_WORDS.has(normalized)) {
    return options.binaryFalseValue;
  }

  const timeDuration = parseTimeRangeDuration(trimmed);
  if (timeDuration !== null) {
    return timeDuration;
  }

  const distanceMeters = parseDistanceWithUnit(trimmed);
  if (distanceMeters !== null) {
    return distanceMeters;
  }

  return parseCurrencyOrUnitNumber(trimmed);
}

// ============================================================================
// MODUL 2 / LANGKAH GADA 1: Preprocessing, Imputasi & Validasi Matriks Alternatif
// Menyeleksi kriteria aktif, mengurai sel mentah, mengimputasi nilai kosong,
// memvalidasi syarat x > 0, dan membuang kriteria bervarians nol.
// ============================================================================

/**
 * Menentukan nilai pengganti (imputasi) untuk sel kosong berdasarkan strategi
 * masing-masing kriteria (custom_penalty, penalty_max, min_value, atau mean).
 */
function resolveImputedValue(
  criterion: CriterionConfig,
  validValues: number[]
): number {
  const strategy: ImputationStrategy = criterion.missingStrategy;

  if (strategy === "custom_penalty") {
    const penalty = criterion.customPenalty;
    if (penalty === undefined || !Number.isFinite(penalty) || penalty <= 0) {
      throw new Error(
        `Criterion "${criterion.name}" (${criterion.code}) uses "custom_penalty" imputation but has an invalid customPenalty value.`
      );
    }
    return penalty;
  }

  if (validValues.length === 0) {
    throw new Error(
      `Criterion "${criterion.name}" (${criterion.code}) has no valid non-missing values to compute "${strategy}" imputation.`
    );
  }

  if (strategy === "penalty_max") {
    return Math.max(...validValues);
  }
  if (strategy === "min_value") {
    return Math.min(...validValues);
  }

  const total = validValues.reduce((acc, value) => acc + value, 0);
  return total / validValues.length;
}

/**
 * Guard positivitas ketat (x > 0): GADA memakai operator resiprokal (1/x) dan ln(x),
 * sehingga nilai <= 0 atau non-finite tidak diperbolehkan pada sel aktif.
 */
function assertStrictlyPositiveCell(
  value: number,
  alternativeName: string,
  criterion: CriterionConfig
): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(
      `Invalid value (${value}) for alternative "${alternativeName}" on criterion "${criterion.name}" (${criterion.code}): all active values must be strictly > 0.`
    );
  }
}

/**
 * Mengecek apakah seluruh nilai pada satu kolom kriteria identik (varians nol),
 * karena kriteria tanpa variasi tidak memberi daya pembeda antar alternatif.
 */
function isZeroVarianceColumn(values: number[]): boolean {
  if (values.length <= 1) {
    return false;
  }
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  return maxVal - minVal <= NUMERIC_EPSILON;
}

interface PreprocessedAlternatives {
  activeCriteria: CriterionConfig[];
  excludedCriteria: ExcludedCriterion[];
  imputationLogs: ImputationLog[];
  cleanedMatrix: number[][];
}

/**
 * Langkah 1.1: Memisahkan kriteria yang aktif (kandidat perhitungan) dan
 * kriteria yang dinonaktifkan oleh pengguna (dicatat ke excludedCriteria).
 */
function partitionCandidateCriteria(criteria: CriterionConfig[]): {
  candidateCriteria: CriterionConfig[];
  excludedCriteria: ExcludedCriterion[];
} {
  const excludedCriteria: ExcludedCriterion[] = [];
  const candidateCriteria: CriterionConfig[] = [];

  for (const criterion of criteria) {
    if (!criterion.active) {
      excludedCriteria.push({
        criterionId: criterion.id,
        code: criterion.code,
        name: criterion.name,
        reason: "inactive",
        detail: "Criterion marked inactive in configuration.",
      });
    } else {
      candidateCriteria.push(criterion);
    }
  }

  return { candidateCriteria, excludedCriteria };
}

/**
 * Langkah 1.2: Membersihkan satu kolom kriteria untuk seluruh alternatif:
 * parse sel mentah -> validasi nilai > 0 -> imputasi sel kosong -> catat log.
 */
function cleanCriterionColumn(
  criterion: CriterionConfig,
  alternatives: AlternativeItem[],
  alternativeValues: Record<string, Record<string, RawCellValue>>,
  options: GadaOptions
): { cleanedColumn: number[]; columnImputations: ImputationLog[] } {
  const parsedColumn: Array<{ raw: RawCellValue; value: number | null }> = [];
  const validValues: number[] = [];

  for (const alternative of alternatives) {
    const raw = alternativeValues[alternative.id]?.[criterion.id];
    let parsed: number | null;
    try {
      parsed = parseRawCell(raw, options);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(
        `Failed to parse value for alternative "${alternative.name}" on criterion "${criterion.name}" (${criterion.code}): ${message}`
      );
    }

    if (parsed !== null) {
      assertStrictlyPositiveCell(parsed, alternative.name, criterion);
      validValues.push(parsed);
    }
    parsedColumn.push({ raw, value: parsed });
  }

  const hasMissing = parsedColumn.some((entry) => entry.value === null);
  const imputedFillValue = hasMissing
    ? resolveImputedValue(criterion, validValues)
    : 0;

  const cleanedColumn: number[] = [];
  const columnImputations: ImputationLog[] = [];

  for (const [rowIdx, alternative] of alternatives.entries()) {
    const cell = parsedColumn[rowIdx];
    if (!cell) {
      continue;
    }

    if (cell.value === null) {
      assertStrictlyPositiveCell(imputedFillValue, alternative.name, criterion);
      cleanedColumn.push(imputedFillValue);
      columnImputations.push({
        alternativeId: alternative.id,
        alternativeName: alternative.name,
        criterionId: criterion.id,
        criterionCode: criterion.code,
        criterionName: criterion.name,
        rawValue: cell.raw,
        imputedValue: imputedFillValue,
        strategy: criterion.missingStrategy,
      });
    } else {
      cleanedColumn.push(cell.value);
    }
  }

  return { cleanedColumn, columnImputations };
}

/**
 * Langkah 1.3: Mengubah struktur array per-kolom [M][S] menjadi matriks [S][M]
 * (baris = alternatif, kolom = kriteria aktif).
 */
function transposeColumnsToMatrix(
  columns: number[][],
  rowCount: number
): number[][] {
  return Array.from({ length: rowCount }, (_, rowIdx) =>
    columns.map((column) => column[rowIdx] ?? 0)
  );
}

/**
 * Orkestrator Langkah 1 (Preprocessing):
 * 1.1 Filter kriteria aktif (minimal MIN_ACTIVE_CRITERIA).
 * 1.2 Parse & imputasi setiap kolom kriteria.
 * 1.3 Hapus kolom varians nol jika opsi autoDropZeroVariance aktif.
 * 1.4 Susun matriks bersih S x M (cleanedMatrix).
 */
function preprocessAlternatives(
  criteria: CriterionConfig[],
  alternatives: AlternativeItem[],
  alternativeValues: Record<string, Record<string, RawCellValue>>,
  options: GadaOptions
): PreprocessedAlternatives {
  const { candidateCriteria, excludedCriteria } =
    partitionCandidateCriteria(criteria);

  if (candidateCriteria.length < MIN_ACTIVE_CRITERIA) {
    throw new Error(
      `At least ${MIN_ACTIVE_CRITERIA} active criteria are required, found ${candidateCriteria.length}.`
    );
  }

  const imputationLogs: ImputationLog[] = [];
  const columnsByCriterion: number[][] = [];
  const activeCriteria: CriterionConfig[] = [];

  for (const criterion of candidateCriteria) {
    const { cleanedColumn, columnImputations } = cleanCriterionColumn(
      criterion,
      alternatives,
      alternativeValues,
      options
    );
    imputationLogs.push(...columnImputations);

    if (options.autoDropZeroVariance && isZeroVarianceColumn(cleanedColumn)) {
      const constantVal = cleanedColumn[0] ?? 0;
      excludedCriteria.push({
        criterionId: criterion.id,
        code: criterion.code,
        name: criterion.name,
        reason: "zero_variance",
        detail: `All ${alternatives.length} alternatives share identical value (${constantVal}).`,
      });
      continue;
    }

    activeCriteria.push(criterion);
    columnsByCriterion.push(cleanedColumn);
  }

  if (activeCriteria.length < MIN_ACTIVE_CRITERIA) {
    throw new Error(
      `At least ${MIN_ACTIVE_CRITERIA} active criteria with non-zero variance are required, found ${activeCriteria.length}.`
    );
  }

  return {
    activeCriteria,
    excludedCriteria,
    imputationLogs,
    cleanedMatrix: transposeColumnsToMatrix(
      columnsByCriterion,
      alternatives.length
    ),
  };
}

// ============================================================================
// MODUL 3 / LANGKAH GADA 2: Pembobotan Konsensus Kelompok (AGRPC)
// Mengukur keselarasan preferensi antar responden (α_i, √α_i) untuk memberi
// bobot kepercayaan pada tiap responden sebelum diagregasi menjadi bobot kriteria.
// ============================================================================

/**
 * Mengklasifikasikan tingkat konsistensi responden (high, moderate, low_warning)
 * berdasarkan ambang batas nilai alpha (α_i).
 */
function classifyConsistencyStatus(alpha: number): ConsistencyStatus {
  if (alpha >= CONSISTENCY_THRESHOLDS.HIGH_MIN_ALPHA) {
    return "high";
  }
  if (alpha >= CONSISTENCY_THRESHOLDS.MODERATE_MIN_ALPHA) {
    return "moderate";
  }
  return "low_warning";
}

/**
 * Menyusun peringkat bobot kriteria dari bobot ternormalisasi terbesar ke terkecil
 * serta mengonversi bobot ke bentuk persentase.
 */
function assignCriterionWeightRanks(
  criteria: CriterionConfig[],
  simulatedDeltas: number[],
  normalizedWeights: number[]
): CriterionWeightResult[] {
  const indexed = normalizedWeights.map((weight, index) => ({ index, weight }));
  indexed.sort((a, b) => b.weight - a.weight || a.index - b.index);

  const rankByIndex = new Array<number>(criteria.length).fill(0);
  indexed.forEach((entry, sortedPos) => {
    rankByIndex[entry.index] = sortedPos + 1;
  });

  return criteria.map((criterion, index) => {
    const normalizedWeight = normalizedWeights[index] ?? 0;
    return {
      criterionId: criterion.id,
      code: criterion.code,
      name: criterion.name,
      type: criterion.type,
      simulatedDelta: simulatedDeltas[index] ?? 0,
      normalizedWeight,
      percentage: normalizedWeight * PERCENTAGE_SCALE,
      rank: rankByIndex[index] ?? index + 1,
    };
  });
}

interface GroupWeightComputation {
  criteriaWeights: CriterionWeightResult[];
  respondentConsistency: RespondentConsistencyResult[];
  betaMatrix: number[][];
  zeroPointMatrix: number[][];
  agrpcMatrix: number[][];
  thetaMatrix: number[][];
}

/**
 * Langkah 2.1: Membentuk matriks preferensi ternormalisasi β_i(k) = score_ik / Σ score_i
 * agar total preferensi setiap responden bernilai 1.
 */
function computeBetaMatrix(
  respondents: RespondentItem[],
  activeCriteria: CriterionConfig[],
  respondentScores: Record<string, Record<string, number>>
): number[][] {
  return respondents.map((respondent) => {
    const scores = activeCriteria.map((criterion) => {
      const score = respondentScores[respondent.id]?.[criterion.id];
      if (score === undefined || !Number.isFinite(score) || score <= 0) {
        throw new Error(
          `Invalid score (${String(score)}) for respondent "${respondent.name}" on criterion "${criterion.name}" (${criterion.code}): all respondent scores must be strictly > 0.`
        );
      }
      return score;
    });

    const rowSum = scores.reduce((acc, s) => acc + s, 0);
    return scores.map((s) => s / rowSum);
  });
}

/**
 * Langkah 2.2: Menghitung matriks titik-nol x_i^0(k) = β_i(k) - β_i(0) dan
 * luas bertanda (signed area) s_i untuk menangkap pola kurva preferensi tiap responden.
 */
function computeZeroPointAndSignedAreas(betaMatrix: number[][]): {
  zeroPointMatrix: number[][];
  signedAreas: number[];
} {
  const zeroPointMatrix: number[][] = [];
  const signedAreas: number[] = [];

  for (const betaRow of betaMatrix) {
    const baseline = betaRow[0] ?? 0;
    const xZeroRow = betaRow.map((betaVal) => betaVal - baseline);
    zeroPointMatrix.push(xZeroRow);

    const lastIdx = xZeroRow.length - 1;
    let middleSum = 0;
    for (let k = 1; k < lastIdx; k++) {
      middleSum += xZeroRow[k] ?? 0;
    }
    const endpointTerm = 0.5 * (xZeroRow[lastIdx] ?? 0);
    signedAreas.push(middleSum + endpointTerm);
  }

  return { zeroPointMatrix, signedAreas };
}

/**
 * Langkah 2.3: Menghitung matriks AGRPC (ε_ij) antar semua pasangan responden:
 * ε_ij = (1 + |s_i| + |s_j|) / (1 + |s_i| + |s_j| + |s_i - s_j|).
 */
function computeAgrpcMatrix(signedAreas: number[]): number[][] {
  return signedAreas.map((sI) => {
    const absSi = Math.abs(sI);
    return signedAreas.map((sJ) => {
      const numerator = 1 + absSi + Math.abs(sJ);
      return numerator / (numerator + Math.abs(sI - sJ));
    });
  });
}

/**
 * Orkestrator Langkah 2 (Pembobotan Konsensus Kelompok):
 * 2.1 Hitung β_i(k) (normalisasi skor responden).
 * 2.2 Hitung titik-nol x_i^0 dan signed area s_i.
 * 2.3 Hitung matriks AGRPC (ε_ij).
 * 2.4 Hitung konsistensi tiap responden α_i = rata-rata baris ε_ij, dan √α_i.
 * 2.5 Kalikan preferensi dengan bobot konsistensi: θ_ik = β_i(k) * √α_i.
 * 2.6 Hitung rata-rata geometrik log-space δ(k) lalu normalisasi menjadi bobot w_k.
 */
function computeGroupCriterionWeights(
  respondents: RespondentItem[],
  activeCriteria: CriterionConfig[],
  respondentScores: Record<string, Record<string, number>>
): GroupWeightComputation {
  if (respondents.length < MIN_RESPONDENTS) {
    throw new Error(`At least ${MIN_RESPONDENTS} respondent is required.`);
  }

  // Langkah 2.1–2.3: Normalisasi preferensi, hitung signed area, dan matriks AGRPC
  const betaMatrix = computeBetaMatrix(
    respondents,
    activeCriteria,
    respondentScores
  );
  const { zeroPointMatrix, signedAreas } =
    computeZeroPointAndSignedAreas(betaMatrix);
  const agrpcMatrix = computeAgrpcMatrix(signedAreas);

  // Langkah 2.4: Hitung konsistensi rata-rata α_i, √α_i, dan status tiap responden
  const respondentCount = respondents.length;
  const respondentConsistency: RespondentConsistencyResult[] = respondents.map(
    (respondent, idx) => {
      const row = agrpcMatrix[idx] ?? [];
      const alpha =
        row.reduce((acc, value) => acc + value, 0) / respondentCount;
      const sqrtAlpha = Math.sqrt(alpha);
      const signedArea = signedAreas[idx] ?? 0;

      return {
        respondentId: respondent.id,
        name: respondent.name,
        signedArea,
        absSignedArea: Math.abs(signedArea),
        alpha,
        sqrtAlpha,
        status: classifyConsistencyStatus(alpha),
      };
    }
  );

  // Langkah 2.5: Terapkan bobot kepercayaan √α_i ke preferensi responden (θ_ik)
  const thetaMatrix: number[][] = betaMatrix.map((betaRow, respIdx) => {
    const sqrtAlpha = respondentConsistency[respIdx]?.sqrtAlpha ?? 0;
    return betaRow.map((betaVal) => betaVal * sqrtAlpha);
  });

  // Langkah 2.6a: Agregasi geometrik antar-responden untuk tiap kriteria δ(k)
  // Log-space geometric mean prevents floating-point underflow across large N
  const simulatedDeltas: number[] = activeCriteria.map((_, critIdx) => {
    let logSum = 0;
    for (let respIdx = 0; respIdx < respondentCount; respIdx++) {
      const theta = thetaMatrix[respIdx]?.[critIdx] ?? 0;
      logSum += Math.log(theta);
    }
    return Math.exp(logSum / respondentCount);
  });

  // Langkah 2.6b: Normalisasi δ(k) menjadi bobot akhir w_k (Σ w_k = 1) & beri ranking
  const deltaSum = simulatedDeltas.reduce((acc, d) => acc + d, 0);
  const normalizedWeights = simulatedDeltas.map((d) => d / deltaSum);
  const criteriaWeights = assignCriterionWeightRanks(
    activeCriteria,
    simulatedDeltas,
    normalizedWeights
  );

  return {
    criteriaWeights,
    respondentConsistency,
    betaMatrix,
    zeroPointMatrix,
    agrpcMatrix,
    thetaMatrix,
  };
}

// ============================================================================
// MODUL 4 / LANGKAH GADA 3: Transformasi Reciprocating Operator (RO)
// Menyeragamkan arah seluruh kriteria agar nilai lebih besar selalu lebih baik:
// kriteria "cost" dibalik menjadi 1/x, sedangkan kriteria "benefit" tetap x.
// ============================================================================

/**
 * Langkah 3: Menerapkan Reciprocating Operator pada matriks alternatif bersih.
 */
function computeReciprocatedMatrix(
  cleanedMatrix: number[][],
  activeCriteria: CriterionConfig[]
): number[][] {
  return cleanedMatrix.map((row) =>
    row.map((value, critIdx) => {
      const criterion = activeCriteria[critIdx];
      return criterion?.type === "cost" ? 1 / value : value;
    })
  );
}

// ============================================================================
// MODUL 5 / LANGKAH GADA 4: Indeks GADA & Pemeringkatan Alternatif
// Menggabungkan nilai RO dan bobot kriteria melalui rata-rata geometrik terbobot,
// lalu menormalisasi menjadi skor relatif dan mengurutkan peringkat akhir.
// ============================================================================

/**
 * Langkah 4: Menghitung indeks GADA (r̂_j), skor relatif (R̂_j), dan ranking akhir.
 */
function computeAlternativeRankings(
  alternatives: AlternativeItem[],
  reciprocatedMatrix: number[][],
  weights: CriterionWeightResult[]
): AlternativeRankingResult[] {
  // Langkah 4.1: Hitung Indeks GADA r̂_j = exp(Σ w_k * ln(r_jk)) dalam log-space
  const gadaIndexes = reciprocatedMatrix.map((row) => {
    let weightedLogSum = 0;
    for (let critIdx = 0; critIdx < weights.length; critIdx++) {
      const w = weights[critIdx]?.normalizedWeight ?? 0;
      const r = row[critIdx] ?? 0;
      weightedLogSum += w * Math.log(r);
    }
    return Math.exp(weightedLogSum);
  });

  // Langkah 4.2: Normalisasi r̂_j menjadi skor relatif R̂_j (Σ R̂_j = 1)
  const indexSum = gadaIndexes.reduce((acc, val) => acc + val, 0);

  const scored = alternatives.map((alternative, idx) => {
    const gadaIndex = gadaIndexes[idx] ?? 0;
    return {
      alternative,
      originalIndex: idx,
      gadaIndex,
      relativeScore: gadaIndex / indexSum,
    };
  });

  // Langkah 4.3: Urutkan skor relatif menurun (tie-breaker: urutan input awal)
  scored.sort(
    (a, b) =>
      b.relativeScore - a.relativeScore || a.originalIndex - b.originalIndex
  );

  return scored.map((entry, sortedIndex) => ({
    alternativeId: entry.alternative.id,
    name: entry.alternative.name,
    ...(entry.alternative.address !== undefined
      ? { address: entry.alternative.address }
      : {}),
    gadaIndex: entry.gadaIndex,
    relativeScore: entry.relativeScore,
    rank: sortedIndex + 1,
  }));
}

// ============================================================================
// MODUL 6: Entry Point Pipeline GADA
// ============================================================================

/**
 * Executes the complete adapted Grey Absolute Decision Analysis (GADA) pipeline
 * on any domain dataset.
 */
export function runGadaAnalysis(input: GadaInput): GadaOutput {
  // Validasi awal: minimal harus ada 1 alternatif
  if (input.alternatives.length < MIN_ALTERNATIVES) {
    throw new Error(
      `At least ${MIN_ALTERNATIVES} alternative is required, found ${input.alternatives.length}.`
    );
  }

  // Langkah 1: Preprocessing & pembersihan matriks alternatif (S x M)
  const preprocessed = preprocessAlternatives(
    input.criteria,
    input.alternatives,
    input.alternativeValues,
    input.options
  );

  // Langkah 2: Hitung bobot kriteria konsensus kelompok (AGRPC) & konsistensi responden
  const groupWeights = computeGroupCriterionWeights(
    input.respondents,
    preprocessed.activeCriteria,
    input.respondentScores
  );

  // Langkah 3: Transformasi Reciprocating Operator (cost -> 1/x, benefit -> x)
  const reciprocatedMatrix = computeReciprocatedMatrix(
    preprocessed.cleanedMatrix,
    preprocessed.activeCriteria
  );

  // Langkah 4: Hitung indeks GADA (r̂_j), skor relatif (R̂_j), dan ranking akhir
  const rankings = computeAlternativeRankings(
    input.alternatives,
    reciprocatedMatrix,
    groupWeights.criteriaWeights
  );

  // Kembalikan hasil perhitungan beserta jejak matriks audit (auditTrace)
  return {
    activeCriteria: preprocessed.activeCriteria,
    excludedCriteria: preprocessed.excludedCriteria,
    imputationLogs: preprocessed.imputationLogs,
    criteriaWeights: groupWeights.criteriaWeights,
    respondentConsistency: groupWeights.respondentConsistency,
    rankings,
    auditTrace: {
      cleanedMatrix: preprocessed.cleanedMatrix,
      betaMatrix: groupWeights.betaMatrix,
      zeroPointMatrix: groupWeights.zeroPointMatrix,
      agrpcMatrix: groupWeights.agrpcMatrix,
      thetaMatrix: groupWeights.thetaMatrix,
      reciprocatedMatrix,
    },
  };
}
