import fs from "node:fs";
import { gunzipSync } from "node:zlib";

const root = new URL("../", import.meta.url);
const bankPath = new URL("../alfaiz_bank.json.gz", import.meta.url);
const atlasPath = new URL("../alfaiz_figural_atlas.webp", import.meta.url);
const htmlPath = new URL("../index.html", import.meta.url);
const errors = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}

let payload;
try {
  payload = JSON.parse(gunzipSync(fs.readFileSync(bankPath)).toString("utf8"));
} catch (error) {
  console.error("Unable to read/decompress alfaiz_bank.json.gz:", error.message);
  process.exit(1);
}

const extractedQuestions = Array.isArray(payload.questions) ? payload.questions : [];
const reconstructedPayload = JSON.parse(fs.readFileSync(new URL("../alfaiz_reconstructed_items.json", import.meta.url), "utf8"));
const reconstructedQuestions = Array.isArray(reconstructedPayload.questions) ? reconstructedPayload.questions : [];
const questions = [...extractedQuestions, ...reconstructedQuestions];
const archiveExpected = { TWK: 147, TIU: 237, TKP: 56 };
const reconstructedExpected = { TWK: 22, TIU: 0, TKP: 0 };
const activeExpected = { TWK: 63, TIU: 15, TKP: 16 };
const archiveCounts = { TWK: 0, TIU: 0, TKP: 0 };
const reconstructedCounts = { TWK: 0, TIU: 0, TKP: 0 };
const activeCounts = { TWK: 0, TIU: 0, TKP: 0 };
const knownDefectIds = new Set(["ALF-TIU-06-001","ALF-TIU-06-004","ALF-TIU-06-018","ALF-TWK-01-008","ALF-TWK-01-012","ALF-TWK-02-009","ALF-TWK-02-013","ALF-TWK-02-014","ALF-TWK-02-015","ALF-TWK-02-016","ALF-TWK-02-019","ALF-TWK-02-020","ALF-TWK-02-021","ALF-TWK-02-022","ALF-TWK-03-011","ALF-TWK-04-003","ALF-TWK-04-010","ALF-TWK-04-013","ALF-TWK-04-016","ALF-TWK-05-007","ALF-TWK-07-019","ALF-TWK-08-010","ALF-TWK-08-020","ALF-TIU-01-008","ALF-TIU-01-014","ALF-TIU-01-022","ALF-TIU-01-023","ALF-TIU-01-026","ALF-TIU-01-028","ALF-TIU-01-029","ALF-TIU-01-030","ALF-TIU-02-003","ALF-TIU-02-004","ALF-TIU-02-026","ALF-TIU-02-027","ALF-TIU-03-006","ALF-TIU-03-007","ALF-TIU-03-008","ALF-TIU-03-009","ALF-TIU-03-010","ALF-TIU-03-011","ALF-TIU-05-001","ALF-TIU-05-010","ALF-TIU-05-020","ALF-TIU-06-005","ALF-TIU-06-006","ALF-TIU-06-007","ALF-TIU-06-008","ALF-TIU-06-009","ALF-TIU-06-010","ALF-TIU-06-011","ALF-TIU-06-014","ALF-TIU-06-016","ALF-TIU-06-017","ALF-TIU-06-019","ALF-TIU-07-009","ALF-TIU-07-017","ALF-TIU-10-021","ALF-TIU-10-023","ALF-TIU-11-003","ALF-TIU-11-007","ALF-TKP-01-004","ALF-TKP-01-010","ALF-TKP-02-010","ALF-TKP-02-014","ALF-TKP-03-007","ALF-TKP-03-009","ALF-TKP-03-011","ALF-TKP-04-005","ALF-TKP-04-008","ALF-TKP-04-012","ALF-TKP-05-004","ALF-TKP-05-007","ALF-TKP-06-004","ALF-TKP-06-009","ALF-TWK-05-014","ALF-TWK-06-013","ALF-TWK-06-017","ALF-TWK-06-020","ALF-TWK-07-010","ALF-TWK-07-017","ALF-TIU-02-008","ALF-TIU-02-017","ALF-TIU-03-018","ALF-TIU-04-010","ALF-TIU-04-014","ALF-TIU-05-022","ALF-TIU-07-005","ALF-TIU-07-012","ALF-TIU-07-022","ALF-TWK-03-007"]);
const quarantinedIds = knownDefectIds;
const quarantineReasons = Object.fromEntries([...knownDefectIds].map(id => [
  id,
  "Stem, opsi, data visual/angka, atau pembahasan tidak dapat dipertanggungjawabkan akibat OCR/cross-contamination; lihat index.html untuk alasan spesifik."
]));

const html = fs.readFileSync(htmlPath, "utf8");
function extractFrozenObject(source, declaration) {
  const markerAt = source.indexOf(declaration);
  if (markerAt < 0) throw new Error("Missing declaration: " + declaration);
  const start = source.indexOf("{", markerAt + declaration.length);
  if (start < 0) throw new Error("Missing object literal: " + declaration);
  let depth = 0, quote = null, escaped = false;
  for (let index = start; index < source.length; index++) {
    const char = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") { quote = char; continue; }
    if (char === "{") depth++;
    else if (char === "}" && --depth === 0) return JSON.parse(source.slice(start, index + 1));
  }
  throw new Error("Unclosed object literal: " + declaration);
}
const sourceVerifiedRecords = extractFrozenObject(html, "const ALFAIZ_SOURCE_VERIFIED_RECORDS=Object.freeze(");
const sourceReviewHolds = extractFrozenObject(html, "const ALFAIZ_SOURCE_REVIEW_HOLDS=Object.freeze(");
const sourceManifestPath = new URL("../docs/alfaiz_94_visual_spotcheck_manifest.csv", import.meta.url);
function parseCsvRows(source) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (quoted) {
      if (char === '"' && source[index + 1] === '"') { field += '"'; index++; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') { row.push(field); field = ""; }
    else if (char === '\n') {
      row.push(field);
      if (row.some(value => value.length)) rows.push(row);
      row = []; field = "";
    } else if (char !== '\r') field += char;
  }
  if (quoted) throw new Error("Unclosed quoted field in source-verification CSV.");
  if (field.length || row.length) {
    row.push(field);
    if (row.some(value => value.length)) rows.push(row);
  }
  return rows;
}
let sourceManifestRecords = new Map();
try {
  const csvRows = parseCsvRows(fs.readFileSync(sourceManifestPath, "utf8"));
  const headers = csvRows.shift() || [];
  const requiredHeaders = [
    "id", "section", "correct_index", "correct_letter", "question_pdf_pages",
    "explanation_pdf_pages", "tkp_option_scores_A_to_E", "source_question_override",
    "source_explanation_override", "source_option_overrides_json", "source_question_number_override"
  ];
  if (!requiredHeaders.every(header => headers.includes(header))) {
    throw new Error("Required audit columns are missing.");
  }
  for (const [rowIndex, values] of csvRows.entries()) {
    if (values.length !== headers.length) throw new Error(`CSV row ${rowIndex + 2} has ${values.length} fields; expected ${headers.length}.`);
    const record = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
    if (!record.id) continue;
    if (sourceManifestRecords.has(record.id)) throw new Error("Duplicate manifest ID: " + record.id);
    sourceManifestRecords.set(record.id, record);
  }
} catch (error) {
  errors.push("Unable to validate source-verification manifest: " + error.message);
}
function parsePageRange(value) {
  const match = /^(\d+)(?:-(\d+))?$/.exec(String(value ?? "").trim());
  return match ? [Number(match[1]), Number(match[2] ?? match[1])] : null;
}
function matchesPageLocator(value, pages) {
  const range = parsePageRange(value);
  if (!range || !Array.isArray(pages) || pages.length < 1 || pages.length > 2) return false;
  if (range[0] === range[1]) return pages.every(page => page === range[0]);
  return pages.length === 2 && pages[0] === range[0] && pages[1] === range[1];
}
function stableObject(value) {
  return JSON.stringify(Object.fromEntries(Object.entries(value ?? {}).sort(([a], [b]) => a.localeCompare(b))));
}
const sourceVerifiedIds = new Set(Object.keys(sourceVerifiedRecords));
check(sourceManifestRecords.size === sourceVerifiedIds.size,
  `The source-verification manifest must contain exactly ${sourceVerifiedIds.size} unique IDs; found ${sourceManifestRecords.size}.`);
check([...sourceVerifiedIds].every(sourceId => sourceManifestRecords.has(sourceId)),
  "Every active source-verified ID must exist in the current visual-verification manifest.");
check([...sourceManifestRecords.keys()].every(sourceId => sourceVerifiedIds.has(sourceId)),
  "The visual-verification manifest contains an ID that is not active in the source allowlist.");
if (sourceVerifiedIds.size !== 94) throw new Error("Expected 94 source-verified Al Faiz records.");
if (Object.keys(sourceReviewHolds).length !== 2) throw new Error("Expected two explicit academic/source review holds.");
if ([...sourceVerifiedIds].some(id => Object.hasOwn(sourceReviewHolds, id))) throw new Error("A held Al Faiz ID must not also be source-verified.");
if ([...sourceVerifiedIds].some(id => knownDefectIds.has(id))) throw new Error("Source-verified IDs overlap the known-defect quarantine.");
let pendingCount = 0;

const ids = new Set();
let figureCount = 0;

check(payload.schemaVersion === 1, "Unexpected Al Faiz schemaVersion.");
check(extractedQuestions.length === 440, `Expected 440 extracted source questions; received ${extractedQuestions.length}.`);
check(reconstructedQuestions.length === 22 && reconstructedQuestions.every(q => q.sourceRecordType === "reconstructed-from-pdf-queue"), `Expected twenty-two separately reconstructed source records; received ${reconstructedQuestions.length}.`);
check(knownDefectIds.size === 91 && Object.keys(quarantineReasons).length === 91, "The 91 known extraction defects must remain documented separately.");
check(quarantinedIds.size === 91, `Expected 91 source records in the explicit defect manifest; received ${quarantinedIds.size}.`);

for (const [index, q] of questions.entries()) {
  const label = q?.id || `row ${index + 1}`;
  check(q && typeof q.id === "string" && /^ALF-[A-Z0-9-]+$/.test(q.id), `${label}: invalid ID.`);
  if (q?.id) {
    check(!ids.has(q.id), `${label}: duplicate ID.`);
    ids.add(q.id);
  }
  check(["TWK", "TIU", "TKP"].includes(q?.section), `${label}: invalid section.`);
  if (q?.sourceRecordType === "reconstructed-from-pdf-queue") {
    if (reconstructedCounts[q?.section] !== undefined) reconstructedCounts[q.section]++;
  } else if (archiveCounts[q?.section] !== undefined) archiveCounts[q.section]++;
  check(typeof q?.question === "string" && q.question.trim().length > 0, `${label}: empty question stem.`);
  check(Array.isArray(q?.options) && q.options.length === 5 && q.options.every(v => typeof v === "string" && v.trim()), `${label}: five complete options required.`);
  check(Number.isInteger(q?.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 4, `${label}: invalid correctIndex.`);
  check(typeof q?.explanation === "string" && q.explanation.trim().length > 0, `${label}: missing explanation.`);
  if (quarantinedIds.has(q?.id)) {
    const reason = knownDefectIds.has(q.id) ? quarantineReasons[q.id] : "Known defect hold.";
    check(typeof reason === "string" && reason.length > 20, label + ": archive hold reason is undocumented.");
  } else if (sourceVerifiedIds.has(q?.id)) {
    const evidence = sourceVerifiedRecords[q.id];
    check(evidence && evidence.visualVerified === true &&
      evidence.verificationMethod === "visual-pdf-page-review" &&
      (evidence.originalExtractedCorrectIndex ?? evidence.correctIndex) === q.correctIndex &&
      Array.isArray(evidence.sourceQuestionPages) && evidence.sourceQuestionPages.length >= 1 && evidence.sourceQuestionPages.length <= 2 &&
      evidence.sourceQuestionPages.every(page => Number.isInteger(page) && page >= 1) &&
      Array.isArray(evidence.sourceExplanationPages) && evidence.sourceExplanationPages.length >= 1 && evidence.sourceExplanationPages.length <= 2 &&
      evidence.sourceExplanationPages.every(page => Number.isInteger(page) && page >= 1),
      label + ": source-verification evidence or PDF answer key mismatch.");
    const options = q.options.slice();
    if (evidence.stripOptionScoreSuffixes) {
      for (let i = 0; i < options.length; i++) options[i] = options[i].replace(/\s+\([1-5]\)\s*$/u, "");
    }
    if (evidence.optionOverrides) {
      for (const [index, value] of Object.entries(evidence.optionOverrides)) options[Number(index)] = value;
    }
    const normalized = options.map(value => String(value).normalize("NFKC").toLocaleLowerCase("id-ID").replace(/\s+/gu, " ").trim());
    check(new Set(normalized).size === 5, label + ": five source-reconciled options must be distinct.");
    if (evidence.optionScores) {
      check(Array.isArray(evidence.optionScores) && evidence.optionScores.length === 5 &&
        evidence.optionScores.every(value => Number.isInteger(value) && value >= 1 && value <= 5) &&
        evidence.optionScores[evidence.correctIndex] === 5,
        label + ": TKP source scoring rubric is invalid.");
    } else if (q.section === "TKP") {
      errors.push(label + ": source-verified TKP item has no optionScores.");
    }
    if (activeCounts[q.section] !== undefined) activeCounts[q.section]++;
  } else {
    pendingCount++;
  }
  if (q?.figureImageIndex !== undefined && q.figureImageIndex !== null) {
    figureCount++;
    check(Number.isInteger(q.figureImageIndex) && q.figureImageIndex >= 0 && q.figureImageIndex < 40, `${label}: figureImageIndex outside 5x8 atlas.`);
  }
}

for (const section of Object.keys(archiveExpected)) {
  check(archiveCounts[section] === archiveExpected[section], `${section}: extracted source expected ${archiveExpected[section]}, received ${archiveCounts[section]}.`);
  check(reconstructedCounts[section] === reconstructedExpected[section], `${section}: reconstructed source expected ${reconstructedExpected[section]}, received ${reconstructedCounts[section]}.`);
  check(activeCounts[section] === activeExpected[section], `${section}: active bank expected ${activeExpected[section]}, received ${activeCounts[section]}.`);
}
check(questions.filter(q => quarantinedIds.has(q.id)).length === 91,
  "All 91 quarantined IDs must exist in the Al Faiz source archive.");
check([...quarantinedIds].every(id => ids.has(id)),
  "Every quarantined ID must resolve to a source record.");
check(questions.filter(q => sourceVerifiedIds.has(q.id)).length === 94,
  "All 94 verified IDs must resolve to source archive or reconstruction records.");
check([...sourceVerifiedIds].every(id => ids.has(id)),
  "Every source-verified ID must resolve to a source record.");
check(extractedQuestions.length - quarantinedIds.size - (sourceVerifiedIds.size - reconstructedQuestions.length) === 277 && pendingCount === 277,
  "Exactly 277 extracted records must remain pending source verification.");
check(figureCount === 38, `Expected 38 questions linked to the source figural atlas; received ${figureCount}.`);

for (const [sourceId, evidence] of Object.entries(sourceVerifiedRecords)) {
  const record = sourceManifestRecords.get(sourceId);
  if (!record) continue;
  const archiveRecord = questions.find(question => question.id === sourceId);
  check(record.section === archiveRecord?.section, sourceId + ": manifest section differs from the archive.");
  check(Number(record.correct_index) === evidence.correctIndex &&
    record.correct_letter === "ABCDE"[evidence.correctIndex],
    sourceId + ": manifest answer key differs from the source-verification allowlist.");
  check(matchesPageLocator(record.question_pdf_pages, evidence.sourceQuestionPages),
    sourceId + ": manifest question-page locator differs from the source-verification allowlist.");
  check(matchesPageLocator(record.explanation_pdf_pages, evidence.sourceExplanationPages),
    sourceId + ": manifest explanation-page locator differs from the source-verification allowlist.");
  const manifestScores = record.tkp_option_scores_A_to_E
    ? record.tkp_option_scores_A_to_E.split("|").map(Number)
    : null;
  check(JSON.stringify(manifestScores) === JSON.stringify(evidence.optionScores ?? null),
    sourceId + ": manifest TKP scores differ from the source-verification allowlist.");
  check(record.source_question_override === (evidence.questionOverride ?? ""),
    sourceId + ": manifest question override differs from the source-verification allowlist.");
  check(record.source_explanation_override === (evidence.explanationOverride ?? ""),
    sourceId + ": manifest explanation override differs from the source-verification allowlist.");
  check(Number(record.source_question_number_override || 0) === Number(evidence.sourceQuestionNumber || 0),
    sourceId + ": manifest source-question-number override differs from the source-verification allowlist.");
  check(evidence.sourceQuestionNumber === undefined || (Number.isInteger(evidence.sourceQuestionNumber) && evidence.sourceQuestionNumber > 0 && evidence.sourceQuestionNumber <= 100),
    sourceId + ": source-question-number override is invalid.");
  let manifestOptionOverrides = {};
  try {
    manifestOptionOverrides = record.source_option_overrides_json
      ? JSON.parse(record.source_option_overrides_json)
      : {};
  } catch {
    check(false, sourceId + ": manifest option overrides contain invalid JSON.");
  }
  check(stableObject(manifestOptionOverrides) === stableObject(evidence.optionOverrides ?? {}),
    sourceId + ": manifest option overrides differ from the source-verification allowlist.");
}

try {
  const atlas = fs.readFileSync(atlasPath);
  check(atlas.subarray(0, 4).toString("ascii") === "RIFF" && atlas.subarray(8, 12).toString("ascii") === "WEBP", "Figural atlas is missing or is not a WebP file.");
  check(atlas.length > 1000, "Figural atlas file appears empty or truncated.");
} catch (error) {
  errors.push("Unable to read alfaiz_figural_atlas.webp: " + error.message);
}

for (const token of [
  "const ALFAIZ_QUARANTINE=Object.freeze({",
  "ALF-TIU-06-001",
  "ALF-TIU-06-004",
  "ALF-TIU-06-018",
  "ALF-TWK-01-008",
  "ALF-TIU-11-007",
  "ALFAIZ_ARCHIVE_COUNT=440",
  "ALFAIZ_ACTIVE_COUNT=94",
  "ALFAIZ_RECONSTRUCTED_COUNT=22",
  "alfaiz_reconstructed_items.json",
  "ALFAIZ_PENDING_VERIFICATION_COUNT=277",
  "ALFAIZ_SOURCE_VERIFIED_RECORDS",
  "const ALFAIZ_SOURCE_REVIEW_HOLDS=Object.freeze(",
  "sourceVerified:true",
  "ALFAIZ_KNOWN_DEFECT_COUNT=91",
  "accepted.length!==ALFAIZ_ACTIVE_COUNT",
  "quarantined.length!==ALFAIZ_KNOWN_DEFECT_COUNT",
  "pending.length!==ALFAIZ_PENDING_VERIFICATION_COUNT",
  "new Set(Object.keys(ALFAIZ_QUARANTINE))",
  "async function loadAlfaizBank",
  "function getAlfaizQuestionBank",
  "q.sourceVerified===true",
  'value="alfaiz"',
  "Sumber Al Faiz 2024",
  "databaseAlfaizCount",
  "figureImageIndex",
  "function getActiveQuestionBank",
  "function getActiveSectionCounts",
  "id=\"questionCountSelect\"",
  "value=\"simulation\"",
  "30,TIU:35,TKP:45",
  "100 menit",
  "130 menit",
  "ALFAIZ_BANK.splice(0,ALFAIZ_BANK.length)",
  "function getQuickStudyGuide"
]) {
  check(html.includes(token), `index.html is missing practice/simulation integration token: ${token}.`);
}
for (const id of knownDefectIds) {
  check(html.includes(`"${id}": "Ditahan:`), `${id}: specific known-defect reason missing from index.html.`);
}
check(!html.includes("id=\"levelSelect\""), "Difficulty selector should be removed; sessions mix levels automatically.");
check(!html.includes("id=\"durationSelect\""), "Simulation duration should be fixed at 100 minutes.");
check(!html.includes("class=\"quality-standards\""), "Structural audit panel should not be visible in the setup UI.");

if (errors.length) {
  console.error("AL FAIZ VALIDATION FAILED");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}

console.log("AL FAIZ VALIDATION PASSED");
console.log(`Al Faiz extracted archive: ${extractedQuestions.length}; reconstructed: ${reconstructedQuestions.length}; source-verified active: ${sourceVerifiedIds.size}; known-defect holds: ${quarantinedIds.size}; pending source verification: ${pendingCount}.`);
console.log(`Questions linked to source figural atlas: ${figureCount}`);
console.log("Gzip archive, source manifest-to-allowlist ID parity, per-item page/key/score/override parity, section counts, quarantine, atlas, WebP asset, and separate source-practice integration checked.");
