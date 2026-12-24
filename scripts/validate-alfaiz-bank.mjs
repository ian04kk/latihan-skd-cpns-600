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
const activeExpected = { TWK: 147, TIU: 234, TKP: 56 };
const archiveCounts = { TWK: 0, TIU: 0, TKP: 0 };
const activeCounts = { TWK: 0, TIU: 0, TKP: 0 };
const quarantinedIds = new Set(["ALF-TIU-06-001","ALF-TIU-06-004","ALF-TIU-06-018"]);
const quarantineReasons = {
  "ALF-TIU-06-001":"Stem/pembahasan ekstraksi tidak utuh dan opsi numerik berulang.",
  "ALF-TIU-06-004":"Opsi sumber berulang setelah normalisasi huruf besar-kecil/spasi.",
  "ALF-TIU-06-018":"Opsi sumber berulang setelah normalisasi huruf besar-kecil/spasi."
};
const ids = new Set();
let figureCount = 0;

check(payload.schemaVersion === 1, "Unexpected Al Faiz schemaVersion.");
check(questions.length === 440, `Expected 440 archived source questions; received ${questions.length}.`);
check(quarantinedIds.size === 3 && Object.keys(quarantineReasons).length === 3, "The explicit source quarantine manifest must contain three documented items.");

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
    const normalized = q.options.map(value => String(value).normalize("NFKC").toLocaleLowerCase("id-ID").replace(/\\s+/gu," ").trim());
    check(new Set(normalized).size < 5, `${label}: quarantined item no longer exhibits the duplicate-option defect.`);
    check(typeof quarantineReasons[q.id] === "string" && quarantineReasons[q.id].length > 20,
      `${label}: quarantine reason is undocumented.`);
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
check(quarantinedIds.size === 3 && questions.filter(q => quarantinedIds.has(q.id)).length === 3,
  "Exactly three source items must be preserved in the quarantine archive.");
check(questions.length - quarantinedIds.size === 437, "Expected 437 active Al Faiz questions after quarantine.");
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
  "ALFAIZ_QUARANTINE",
  "async function loadAlfaizBank",
  "databaseAlfaizCount",
  "figureImageIndex",
  "function getActiveQuestionBank",
  "function getActiveSectionCounts",
  "id=\"questionCountSelect\"",
  "value=\"simulation\"",
  "30,TIU:35,TKP:45",
  "100 menit",
  "130 menit",
  "ALFAIZ_BANK.splice(0,ALFAIZ_BANK.length,...accepted)",
  "function getQuickStudyGuide"
]) {
  check(html.includes(token), `index.html is missing practice/simulation integration token: ${token}.`);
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
console.log(`Archived source: ${questions.length}; active: ${questions.length-quarantinedIds.size} (TWK ${activeCounts.TWK}, TIU ${activeCounts.TIU}, TKP ${activeCounts.TKP}); quarantined: ${quarantinedIds.size}`);
console.log(`Questions linked to source figural atlas: ${figureCount}`);
console.log("Gzip payload, active option uniqueness, answer-key indices, explanations, quarantine manifest, atlas indices, WebP asset, and page integration checked.");
