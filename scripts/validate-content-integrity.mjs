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
const verifiedMarker = "const ALFAIZ_SOURCE_VERIFIED_RECORDS=Object.freeze(";
const verifiedMarkerAt = html.indexOf(verifiedMarker);
if (verifiedMarkerAt < 0) throw new Error("Missing Al Faiz source-verification manifest.");
const verifiedOpening = html.indexOf("{", verifiedMarkerAt + verifiedMarker.length);
let verifiedDepth = 0, verifiedQuote = null, verifiedEscape = false, verifiedEnd = -1;
for (let index = verifiedOpening; index < html.length; index++) {
  const char = html[index];
  if (verifiedQuote) {
    if (verifiedEscape) verifiedEscape = false;
    else if (char === "\\") verifiedEscape = true;
    else if (char === verifiedQuote) verifiedQuote = null;
    continue;
  }
  if (char === '"' || char === "'") { verifiedQuote = char; continue; }
  if (char === "{") verifiedDepth++;
  else if (char === "}" && --verifiedDepth === 0) { verifiedEnd = index + 1; break; }
}
if (verifiedEnd < 0) throw new Error("Unclosed Al Faiz source-verification manifest.");
const sourceVerifiedRecords = JSON.parse(html.slice(verifiedOpening, verifiedEnd));
const reviewHoldMarker = "const ALFAIZ_SOURCE_REVIEW_HOLDS=Object.freeze(";
const reviewHoldMarkerAt = html.indexOf(reviewHoldMarker);
if (reviewHoldMarkerAt < 0) throw new Error("Missing explicit Al Faiz review-hold manifest.");
const reviewHoldOpening = html.indexOf("{", reviewHoldMarkerAt + reviewHoldMarker.length);
let reviewHoldDepth = 0, reviewHoldQuote = null, reviewHoldEscape = false, reviewHoldEnd = -1;
for (let index = reviewHoldOpening; index < html.length; index++) {
  const char = html[index];
  if (reviewHoldQuote) {
    if (reviewHoldEscape) reviewHoldEscape = false;
    else if (char === "\\\\") reviewHoldEscape = true;
    else if (char === reviewHoldQuote) reviewHoldQuote = null;
    continue;
  }
  if (char === '"' || char === "'") { reviewHoldQuote = char; continue; }
  if (char === "{") reviewHoldDepth++;
  else if (char === "}" && --reviewHoldDepth === 0) { reviewHoldEnd = index + 1; break; }
}
if (reviewHoldEnd < 0) throw new Error("Unclosed Al Faiz review-hold manifest.");
const sourceReviewHolds = JSON.parse(html.slice(reviewHoldOpening, reviewHoldEnd));
const expectedReviewHolds = ["ALF-TWK-02-002","ALF-TIU-07-013"];
for (const id of expectedReviewHolds) check(typeof sourceReviewHolds[id] === "string" && sourceReviewHolds[id].length > 40, id + ": academic/source hold reason missing.");
check(expectedReviewHolds.every(id => !Object.hasOwn(sourceVerifiedRecords,id)), "Held Al Faiz IDs must not appear in source-verified allowlist.");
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
const extractedArchived = archive.questions || [];
const reconstructedPayload = JSON.parse(fs.readFileSync(new URL("../alfaiz_reconstructed_items.json", import.meta.url), "utf8"));
const reconstructedArchived = reconstructedPayload.questions || [];
const archived = [...extractedArchived, ...reconstructedArchived];
const knownDefectIds = new Set(Object.keys(quarantine));
const verifiedIds = new Set(Object.keys(sourceVerifiedRecords));
const expectedArchive = 440;
const expectedReconstructed = 109;
const expectedKnownDefects = 81;
const expectedVerified = 280;
const pendingAlfaiz = archived.filter(q => !knownDefectIds.has(q.id) && !verifiedIds.has(q.id));
const activeAlfaiz = archived.filter(q => verifiedIds.has(q.id));
check(extractedArchived.length === expectedArchive, "Expected 440 extracted Al Faiz records, got " + extractedArchived.length + ".");
check(reconstructedArchived.length === expectedReconstructed && reconstructedArchived.every(q => q.sourceRecordType === "reconstructed-from-pdf-queue"), "Expected exactly one hundred eight separately reconstructed Al Faiz queue records.");
check(knownDefectIds.size === expectedKnownDefects, "Expected 81 explicit quarantine records, got " + knownDefectIds.size + ".");
check(verifiedIds.size === expectedVerified, "Expected 242 visually source-verified Al Faiz records, got " + verifiedIds.size + ".");
check(pendingAlfaiz.length === 188, "Expected 225 pending Al Faiz records, got " + pendingAlfaiz.length + ".");
check(![...verifiedIds].some(id => knownDefectIds.has(id)), "A source-verified record overlaps the known-defect quarantine.");
const archiveById = new Map(archived.map(q => [q.id, q]));
for (const [id, reason] of Object.entries(quarantine)) {
  check(typeof reason === "string" && reason.length >= 35, id + ": known-defect reason is missing or too short.");
  check(archiveById.has(id), id + ": known-defect ID is absent from the source archive.");
}
const sectionCounts = { TWK: 0, TIU: 0, TKP: 0 };
const activeStems = new Set();
let tkpRubricCount = 0;
for (const q of activeAlfaiz) {
  const evidence = sourceVerifiedRecords[q.id];
  check(Boolean(archiveById.has(q.id)), q.id + ": verified ID is absent from source archive.");
  check(evidence?.visualVerified === true && evidence?.verificationMethod === "visual-pdf-page-review",
    q.id + ": visual source-verification evidence is missing.");
  check((evidence?.originalExtractedCorrectIndex ?? evidence?.correctIndex) === q.correctIndex, q.id + ": verified PDF key differs from extracted source key.");
  const validPageLocator = pages => Array.isArray(pages) && pages.length >= 1 && pages.length <= 2 &&
    pages.every(page => Number.isInteger(page) && page >= 1);
  check(validPageLocator(evidence?.sourceQuestionPages) && validPageLocator(evidence?.sourceExplanationPages),
    q.id + ": question/explanation page locators must contain one or two valid PDF page numbers.");
  if (sectionCounts[q.section] !== undefined) sectionCounts[q.section]++;
  const options = q.options.slice();
  if (evidence.stripOptionScoreSuffixes) {
    for (let i = 0; i < options.length; i++) options[i] = options[i].replace(/\s+\([1-5]\)\s*$/u, "");
  }
  if (evidence.optionOverrides) {
    for (const [index, value] of Object.entries(evidence.optionOverrides)) options[Number(index)] = value;
  }
  const normalizedOptions = options.map(value => String(value).normalize("NFKC").toLocaleLowerCase("id-ID").replace(/\s+/gu, " ").trim());
  check(options.length === 5 && options.every(value => value.trim()) && new Set(normalizedOptions).size === 5,
    q.id + ": five source-reconciled options must be complete and distinct.");
  const resolvedQuestion = evidence.questionOverride || q.question;
  if (evidence.questionOverride) {
    check(typeof evidence.questionOverride === "string" && evidence.questionOverride.trim().length > 20,
      q.id + ": invalid source-reconstructed question override.");
    check(q.question !== evidence.questionOverride,
      q.id + ": original OCR stem must remain separate from the corrected source stem.");
  }
  if (evidence.explanationOverride) {
    check(typeof evidence.explanationOverride === "string" && evidence.explanationOverride.trim().length > 80,
      q.id + ": invalid source-reconstructed explanation override.");
  }
  const stem = String(resolvedQuestion).normalize("NFKC").toLocaleLowerCase("id-ID").replace(/\s+/gu, " ").trim();
  const stemIdentity = q.figureImageIndex === undefined ? stem : `${stem}::figure-${q.figureImageIndex}`;
  check(!activeStems.has(stemIdentity), q.id + ": duplicate active source stem.");
  activeStems.add(stemIdentity);
  if (evidence.optionScores) {
    tkpRubricCount++;
    check(q.section === "TKP" && Array.isArray(evidence.optionScores) && evidence.optionScores.length === 5 &&
      evidence.optionScores.every(value => Number.isInteger(value) && value >= 1 && value <= 5) &&
      evidence.optionScores[evidence.correctIndex] === 5,
      q.id + ": TKP score table is malformed or the keyed option does not score 5.");
  }
}
check(activeAlfaiz.length === 280, "Exactly 280 Al Faiz records must be active in the source-practice mode.");
check(sectionCounts.TWK === 144 && sectionCounts.TIU === 86 && sectionCounts.TKP === 50,
  "Al Faiz source-mode counts must be TWK 144, TIU 48, TKP 50; got " + JSON.stringify(sectionCounts) + ".");
check(tkpRubricCount === 50, "All 50 verified TKP records must include PDF-derived option-score tables.");
check(html.includes("ALFAIZ_ARCHIVE_COUNT=440") && html.includes("ALFAIZ_RECONSTRUCTED_COUNT=109") && html.includes("ALFAIZ_ACTIVE_COUNT=280") &&
  html.includes("ALFAIZ_PENDING_VERIFICATION_COUNT=188") && html.includes("ALFAIZ_REVIEW_QUEUE_COUNT=2") && html.includes("ALFAIZ_KNOWN_DEFECT_COUNT=81") &&
  html.includes("accepted.length!==ALFAIZ_ACTIVE_COUNT") && html.includes("quarantined.length!==ALFAIZ_KNOWN_DEFECT_COUNT") &&
  html.includes("pending.length!==ALFAIZ_PENDING_VERIFICATION_COUNT") &&
  html.includes("const ALFAIZ_SOURCE_VERIFIED_RECORDS=Object.freeze(") &&
  html.includes("function getAlfaizQuestionBank") && html.includes("q.sourceVerified===true") &&
  html.includes('value="alfaiz"') && html.includes("Sumber Al Faiz 2024"),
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
console.log(`Content integrity passed: ${activeCore.length} core/enrichment items; ${requiredParagraphIds.length} paragraph prompts restored; Al Faiz extracted ${extractedArchived.length}, reconstructed ${reconstructedArchived.length}, visually verified active ${activeAlfaiz.length}, pending ${pendingAlfaiz.length}, known-defect holds ${knownDefectIds.size}.`);
