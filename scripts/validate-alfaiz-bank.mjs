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
const expected = { TWK: 147, TIU: 237, TKP: 56 };
const counts = { TWK: 0, TIU: 0, TKP: 0 };
const ids = new Set();
let figureCount = 0;

check(payload.schemaVersion === 1, "Unexpected Al Faiz schemaVersion.");
check(questions.length === 440, `Expected 440 active questions; received ${questions.length}.`);

for (const [index, q] of questions.entries()) {
  const label = q?.id || `row ${index + 1}`;
  check(q && typeof q.id === "string" && /^ALF-[A-Z0-9-]+$/.test(q.id), `${label}: invalid ID.`);
  if (q?.id) {
    check(!ids.has(q.id), `${label}: duplicate ID.`);
    ids.add(q.id);
  }
  check(["TWK", "TIU", "TKP"].includes(q?.section), `${label}: invalid section.`);
  if (counts[q?.section] !== undefined) counts[q.section]++;
  check(typeof q?.question === "string" && q.question.trim().length > 0, `${label}: empty question stem.`);
  check(Array.isArray(q?.options) && q.options.length === 5 && q.options.every(v => typeof v === "string" && v.trim()), `${label}: five complete options required.`);
  check(Number.isInteger(q?.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 4, `${label}: invalid correctIndex.`);
  check(typeof q?.explanation === "string" && q.explanation.trim().length > 0, `${label}: missing explanation.`);
  if (q?.figureImageIndex !== undefined && q.figureImageIndex !== null) {
    figureCount++;
    check(Number.isInteger(q.figureImageIndex) && q.figureImageIndex >= 0 && q.figureImageIndex < 40, `${label}: figureImageIndex outside 5x8 atlas.`);
  }
}

for (const section of Object.keys(expected)) {
  check(counts[section] === expected[section], `${section}: expected ${expected[section]}, received ${counts[section]}.`);
}
check(figureCount === 38, `Expected 38 questions linked to the figural atlas; received ${figureCount}.`);

try {
  const atlas = fs.readFileSync(atlasPath);
  check(atlas.subarray(0, 4).toString("ascii") === "RIFF" && atlas.subarray(8, 12).toString("ascii") === "WEBP", "Figural atlas is missing or is not a WebP file.");
  check(atlas.length > 1000, "Figural atlas file appears empty or truncated.");
} catch (error) {
  errors.push("Unable to read alfaiz_figural_atlas.webp: " + error.message);
}

const html = fs.readFileSync(htmlPath, "utf8");
for (const token of [
  "async function loadAlfaizBank",
  "databaseAlfaizCount",
  "figureImageIndex",
  "function getActiveQuestionBank",
  "function getActiveSectionCounts",
  "id=\"questionCountSelect\"",
  "value=\"simulation\"",
  "30,TIU:35,TKP:45",
  "100 menit",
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
console.log(`Active questions: ${questions.length} (TWK ${counts.TWK}, TIU ${counts.TIU}, TKP ${counts.TKP})`);
console.log(`Questions linked to figural atlas: ${figureCount}`);
console.log("Gzip payload, five-option structure, answer keys, explanations, atlas reference indices, WebP asset, and page integration checked.");
