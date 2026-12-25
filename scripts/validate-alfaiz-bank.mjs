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

const questions = Array.isArray(payload.questions) ? payload.questions : [];
const archiveExpected = { TWK: 147, TIU: 237, TKP: 56 };
const activeExpected = { TWK: 118, TIU: 187, TKP: 42 };
const archiveCounts = { TWK: 0, TIU: 0, TKP: 0 };
const activeCounts = { TWK: 0, TIU: 0, TKP: 0 };
const knownDefectIds = new Set(["ALF-TIU-06-001","ALF-TIU-06-004","ALF-TIU-06-018","ALF-TWK-01-008","ALF-TWK-01-012","ALF-TWK-02-009","ALF-TWK-02-013","ALF-TWK-02-014","ALF-TWK-02-015","ALF-TWK-02-016","ALF-TWK-02-019","ALF-TWK-02-020","ALF-TWK-02-021","ALF-TWK-02-022","ALF-TWK-03-007","ALF-TWK-03-011","ALF-TWK-03-012","ALF-TWK-03-015","ALF-TWK-04-003","ALF-TWK-04-010","ALF-TWK-04-013","ALF-TWK-04-016","ALF-TWK-05-007","ALF-TWK-07-019","ALF-TWK-08-010","ALF-TWK-08-020","ALF-TIU-01-008","ALF-TIU-01-014","ALF-TIU-01-022","ALF-TIU-01-023","ALF-TIU-01-026","ALF-TIU-01-028","ALF-TIU-01-029","ALF-TIU-01-030","ALF-TIU-02-003","ALF-TIU-02-004","ALF-TIU-02-026","ALF-TIU-02-027","ALF-TIU-03-006","ALF-TIU-03-007","ALF-TIU-03-008","ALF-TIU-03-009","ALF-TIU-03-010","ALF-TIU-03-011","ALF-TIU-05-001","ALF-TIU-05-010","ALF-TIU-05-020","ALF-TIU-06-005","ALF-TIU-06-006","ALF-TIU-06-007","ALF-TIU-06-008","ALF-TIU-06-009","ALF-TIU-06-010","ALF-TIU-06-011","ALF-TIU-06-014","ALF-TIU-06-016","ALF-TIU-06-017","ALF-TIU-06-019","ALF-TIU-07-009","ALF-TIU-07-017","ALF-TIU-10-021","ALF-TIU-10-023","ALF-TIU-11-003","ALF-TIU-11-007","ALF-TKP-01-004","ALF-TKP-01-010","ALF-TKP-02-010","ALF-TKP-02-014","ALF-TKP-03-007","ALF-TKP-03-009","ALF-TKP-03-011","ALF-TKP-04-005","ALF-TKP-04-008","ALF-TKP-04-012","ALF-TKP-05-004","ALF-TKP-05-007","ALF-TKP-06-004","ALF-TKP-06-009","ALF-TWK-05-014","ALF-TWK-06-013","ALF-TWK-06-017","ALF-TWK-06-020","ALF-TWK-07-010","ALF-TWK-07-017","ALF-TIU-02-008","ALF-TIU-02-017","ALF-TIU-03-018","ALF-TIU-04-010","ALF-TIU-04-014","ALF-TIU-05-022","ALF-TIU-07-005","ALF-TIU-07-012","ALF-TIU-07-022"]);
const quarantinedIds = knownDefectIds;
const quarantineReasons = Object.fromEntries([...knownDefectIds].map(id => [
  id,
  "Stem, opsi, data visual/angka, atau pembahasan tidak dapat dipertanggungjawabkan akibat OCR/cross-contamination; lihat index.html untuk alasan spesifik."
]));

const ids = new Set();
let figureCount = 0;

check(payload.schemaVersion === 1, "Unexpected Al Faiz schemaVersion.");
check(questions.length === 440, `Expected 440 archived source questions; received ${questions.length}.`);
check(knownDefectIds.size === 93 && Object.keys(quarantineReasons).length === 93, "The 93 known extraction defects must remain documented separately.");
check(quarantinedIds.size === 93, `Expected 93 source records in the explicit defect manifest; received ${quarantinedIds.size}.`);

for (const [index, q] of questions.entries()) {
  const label = q?.id || `row ${index + 1}`;
  check(q && typeof q.id === "string" && /^ALF-[A-Z0-9-]+$/.test(q.id), `${label}: invalid ID.`);
  if (q?.id) {
    check(!ids.has(q.id), `${label}: duplicate ID.`);
    ids.add(q.id);
  }
  check(["TWK", "TIU", "TKP"].includes(q?.section), `${label}: invalid section.`);
  if (archiveCounts[q?.section] !== undefined) archiveCounts[q.section]++;
  check(typeof q?.question === "string" && q.question.trim().length > 0, `${label}: empty question stem.`);
  check(Array.isArray(q?.options) && q.options.length === 5 && q.options.every(v => typeof v === "string" && v.trim()), `${label}: five complete options required.`);
  check(Number.isInteger(q?.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 4, `${label}: invalid correctIndex.`);
  check(typeof q?.explanation === "string" && q.explanation.trim().length > 0, `${label}: missing explanation.`);
  if (quarantinedIds.has(q?.id)) {
    const reason = knownDefectIds.has(q.id)
      ? quarantineReasons[q.id]
      : "Belum diverifikasi satu per satu terhadap PDF sumber asli.";
    check(typeof reason === "string" && reason.length > 20,
      `${label}: archive hold reason is undocumented.`);
  } else {
    const normalized = q.options.map(value => String(value).normalize("NFKC").toLocaleLowerCase("id-ID").replace(/\s+/gu," ").trim());
    check(new Set(normalized).size === 5, `${label}: active options are not distinct after case/space normalization.`);
    if (activeCounts[q.section] !== undefined) activeCounts[q.section]++;
  }
  if (q?.figureImageIndex !== undefined && q.figureImageIndex !== null) {
    figureCount++;
    check(Number.isInteger(q.figureImageIndex) && q.figureImageIndex >= 0 && q.figureImageIndex < 40, `${label}: figureImageIndex outside 5x8 atlas.`);
  }
}

for (const section of Object.keys(archiveExpected)) {
  check(archiveCounts[section] === archiveExpected[section], `${section}: archived source expected ${archiveExpected[section]}, received ${archiveCounts[section]}.`);
  check(activeCounts[section] === activeExpected[section], `${section}: active bank expected ${activeExpected[section]}, received ${activeCounts[section]}.`);
}
check(questions.filter(q => quarantinedIds.has(q.id)).length === 93,
  "All 93 quarantined IDs must exist in the Al Faiz source archive.");
check([...quarantinedIds].every(id => ids.has(id)),
  "Every quarantined ID must resolve to a source record.");
check(questions.length - quarantinedIds.size === 347,
  "Exactly 347 structurally eligible records must remain available to the separate Al Faiz practice mode.");
check(figureCount === 38, `Expected 38 questions linked to the source figural atlas; received ${figureCount}.`);

try {
  const atlas = fs.readFileSync(atlasPath);
  check(atlas.subarray(0, 4).toString("ascii") === "RIFF" && atlas.subarray(8, 12).toString("ascii") === "WEBP", "Figural atlas is missing or is not a WebP file.");
  check(atlas.length > 1000, "Figural atlas file appears empty or truncated.");
} catch (error) {
  errors.push("Unable to read alfaiz_figural_atlas.webp: " + error.message);
}

const html = fs.readFileSync(htmlPath, "utf8");
for (const token of [
  "const ALFAIZ_QUARANTINE=Object.freeze({",
  "ALF-TIU-06-001",
  "ALF-TIU-06-004",
  "ALF-TIU-06-018",
  "ALF-TWK-01-008",
  "ALF-TIU-11-007",
  "ALFAIZ_ARCHIVE_COUNT=440",
  "ALFAIZ_ACTIVE_COUNT=347",
  "ALFAIZ_KNOWN_DEFECT_COUNT=93",
  "accepted.length!==ALFAIZ_ACTIVE_COUNT",
  "quarantined.length!==ALFAIZ_KNOWN_DEFECT_COUNT",
  "new Set(Object.keys(ALFAIZ_QUARANTINE))",
  "async function loadAlfaizBank",
  "function getAlfaizQuestionBank",
  "value=\\\"alfaiz\\\"",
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
console.log(`Al Faiz source archive: ${questions.length}; separate-mode eligible: ${questions.length-quarantinedIds.size}; held by known-defect manifest: ${quarantinedIds.size}.`);
console.log(`Questions linked to source figural atlas: ${figureCount}`);
console.log("Gzip archive structure, IDs, section counts, active-vs-held counts, five unique options, answer-key bounds, explanations, quarantine manifest, atlas indices, WebP asset, and separate source-practice integration checked.");
