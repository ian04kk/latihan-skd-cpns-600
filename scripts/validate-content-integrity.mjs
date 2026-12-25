import fs from "node:fs";
import { gunzipSync } from "node:zlib";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const errors = [];
function check(condition, message) {
  if (!condition) errors.push(message);
}
function extractLiteral(source, name, opening, closing) {
  const marker = `const ${name}=`;
  const markerAt = source.indexOf(marker);
  if (markerAt < 0) throw new Error(`Missing declaration: ${name}`);
  const start = source.indexOf(opening, markerAt + marker.length);
  if (start < 0) throw new Error(`Missing opening delimiter for ${name}`);
  let depth = 0, quote = null, escaped = false;
  for (let index = start; index < source.length; index++) {
    const char = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") { quote = char; continue; }
    if (char === opening) depth++;
    else if (char === closing) {
      depth--;
      if (depth === 0) return JSON.parse(source.slice(start, index + 1));
    }
  }
  throw new Error(`Unclosed literal: ${name}`);
}
const BANK = extractLiteral(html, "BANK", "[", "]");
const ENRICHMENT_BANK = extractLiteral(html, "ENRICHMENT_BANK", "[", "]");
const TWK_ENRICHMENT_BANK = extractLiteral(html, "TWK_ENRICHMENT_BANK", "[", "]");
const quarantineStart = html.indexOf("const ALFAIZ_QUARANTINE=Object.freeze(");
if (quarantineStart < 0) throw new Error("Missing Al Faiz quarantine manifest.");
const quarantineOpening = html.indexOf("{", quarantineStart);
let objectDepth = 0, objectQuote = null, objectEscape = false, quarantineEnd = -1;
for (let index = quarantineOpening; index < html.length; index++) {
  const char = html[index];
  if (objectQuote) {
    if (objectEscape) objectEscape = false;
    else if (char === "\\") objectEscape = true;
    else if (char === objectQuote) objectQuote = null;
    continue;
  }
  if (char === '"' || char === "'" || char === "`") { objectQuote = char; continue; }
  if (char === "{") objectDepth++;
  else if (char === "}" && --objectDepth === 0) { quarantineEnd = index + 1; break; }
}
if (quarantineEnd < 0) throw new Error("Unclosed Al Faiz quarantine manifest.");
const quarantine = JSON.parse(html.slice(quarantineOpening, quarantineEnd));
const activeCore = [...BANK, ...ENRICHMENT_BANK, ...TWK_ENRICHMENT_BANK];
const sourceIds = new Set();
function normalize(value) {
  return String(value).normalize("NFKC").toLocaleLowerCase("id-ID").replace(/\s+/gu, " ").trim();
}
for (const q of activeCore) {
  check(q && typeof q.id === "string" && !sourceIds.has(q.id), `Missing/duplicate ID: ${q?.id || "(empty)"}`);
  if (q?.id) sourceIds.add(q.id);
  check(typeof q?.question === "string" && q.question.trim().length > 0, `${q?.id}: empty stem.`);
  check(Array.isArray(q?.options) && q.options.length === 5 && q.options.every(x => typeof x === "string" && x.trim()), `${q?.id}: five non-empty options required.`);
  if (Array.isArray(q?.options)) check(new Set(q.options.map(normalize)).size === 5, `${q?.id}: duplicate options.`);
  check(Number.isInteger(q?.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 5, `${q?.id}: invalid answer key index.`);
  check(typeof q?.explanation === "string" && q.explanation.trim().length >= 10, `${q?.id}: explanation missing/too short.`);
}
check(BANK.length === 600 && ENRICHMENT_BANK.length === 24 && TWK_ENRICHMENT_BANK.length === 40,
  "Core/enrichment inventory must remain 600/24/40.");

const requiredParagraphIds = [
  "TWK-091","TWK-092","TWK-093","TWK-094","TWK-095",
  "TWK-177","TWK-178","TWK-179","TWK-180","TWK-181","TWK-182",
  "TWK-183","TWK-184","TWK-185","TWK-186","TWK-187","TWK-188"
];
for (const id of requiredParagraphIds) {
  const q = activeCore.find(item => item.id === id);
  check(Boolean(q), `${id}: repaired paragraph question is missing.`);
  if (!q) continue;
  const parts = q.question.split(/\n\s*\n/);
  const passage = parts[0] || "";
  const prompt = parts.slice(1).join(" ").trim();
  const sentenceCount = (passage.match(/[.!?](?=\s|$)/g) || []).length;
  check(passage.trim().length >= 150 && sentenceCount >= 2 && prompt.length >= 20,
    `${id}: context paragraph is incomplete or not separated from the question prompt.`);
}
const paragraphReferences = activeCore.filter(q => /paragraf tersebut|paragraf di atas|bacaan tersebut|teks tersebut/i.test(q.question));
for (const q of paragraphReferences) {
  const passage = q.question.split(/\n\s*\n/)[0] || "";
  check(passage.trim().length >= 150,
    `${q.id}: context-dependent paragraph reference has no self-contained passage.`);
}
const stems = new Map();
for (const q of activeCore) {
  const canonical = normalize(q.question).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  if (stems.has(canonical)) errors.push(`Duplicate active stem: ${stems.get(canonical)} / ${q.id}`);
  else stems.set(canonical, q.id);
}

const archivePath = new URL("../alfaiz_bank.json.gz", import.meta.url);
const archive = JSON.parse(gunzipSync(fs.readFileSync(archivePath)).toString("utf8"));
const archived = archive.questions || [];
const knownDefectIds = new Set(Object.keys(quarantine));
const quarantineIds = knownDefectIds;
const expectedArchive = 440;
const expectedKnownDefects = 93;
check(archived.length === expectedArchive, `Expected ${expectedArchive} Al Faiz records in the source archive, got ${archived.length}.`);
check(quarantineIds.size === expectedKnownDefects, `Expected ${expectedKnownDefects} explicit quarantine records, got ${quarantineIds.size}.`);
for (const [id, reason] of Object.entries(quarantine)) {
  check(typeof reason === "string" && reason.length >= 35, `${id}: known-defect reason is missing or too short.`);
  check(quarantineIds.has(id), `${id}: known-defect ID is absent from the source archive.`);
}
const sectionCounts = { TWK: 0, TIU: 0, TKP: 0 };
const activeAlfaiz = archived.filter(q => !quarantineIds.has(q.id));
for (const q of activeAlfaiz) sectionCounts[q.section]++;
check(activeAlfaiz.length === 347, `Expected 347 structurally eligible Al Faiz records for the separate source mode, got ${activeAlfaiz.length}.`);
check(sectionCounts.TWK === 118 && sectionCounts.TIU === 187 && sectionCounts.TKP === 42,
  `Al Faiz separate-mode section counts mismatch: ${JSON.stringify(sectionCounts)}`);
check(html.includes("ALFAIZ_ARCHIVE_COUNT=440") && html.includes("ALFAIZ_ACTIVE_COUNT=347") && html.includes("ALFAIZ_KNOWN_DEFECT_COUNT=93") &&
  html.includes("accepted.length!==ALFAIZ_ACTIVE_COUNT") && html.includes("quarantined.length!==ALFAIZ_KNOWN_DEFECT_COUNT") &&
  html.includes("new Set(Object.keys(ALFAIZ_QUARANTINE))") &&
  html.includes("function getAlfaizQuestionBank") && html.includes('value="alfaiz"') &&
  html.includes("Sumber Al Faiz 2024"),
  "Application loader or isolated Al Faiz source-practice mode is incomplete.");
const activeBankStart = html.indexOf("function getActiveQuestionBank");
const activeBankEnd = html.indexOf("function getAlfaizQuestionBank", activeBankStart);
check(activeBankStart >= 0 && activeBankEnd > activeBankStart &&
  !html.slice(activeBankStart, activeBankEnd).includes("ALFAIZ_BANK"),
  "Al Faiz source records must not leak into the Advance/CAT bank.");

if (errors.length) {
  console.error("Content integrity validation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}
console.log(`Content integrity passed: ${activeCore.length} core/enrichment items; ${requiredParagraphIds.length} paragraph prompts restored; Al Faiz archive ${archived.length}, separate-mode eligible ${activeAlfaiz.length}, held ${quarantineIds.size}; ${knownDefectIds.size} known extraction defects documented.`);
