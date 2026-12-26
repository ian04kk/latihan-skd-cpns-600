import fs from "node:fs";

const matrixPath = new URL("../docs/alfaiz_550_master_review_matrix.csv", import.meta.url);
const reconstructedPath = new URL("../alfaiz_reconstructed_items.json", import.meta.url);
const htmlPath = new URL("../index.html", import.meta.url);
const errors = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}

function parseCsv(source) {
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
      row = [];
      field = "";
    } else if (char !== '\r') field += char;
  }
  if (quoted) throw new Error("Unclosed quoted field in source matrix.");
  if (field.length || row.length) {
    row.push(field);
    if (row.some(value => value.length)) rows.push(row);
  }
  const headers = rows.shift() || [];
  if (!headers.length) throw new Error("Source matrix is empty.");
  return rows.map((values, index) => {
    if (values.length !== headers.length) {
      throw new Error("Source matrix row " + (index + 2) + " has " + values.length + " fields; expected " + headers.length + ".");
    }
    return Object.fromEntries(headers.map((header, column) => [header, values[column] ?? ""]));
  });
}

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

function pageRangeContains(locator, pages) {
  const match = /^(\d+)(?:-(\d+))?$/.exec(String(locator ?? "").trim());
  if (!match || !Array.isArray(pages) || pages.length < 1 || pages.length > 2) return false;
  const first = Number(match[1]);
  const last = Number(match[2] ?? match[1]);
  return pages.every(page => Number.isInteger(page) && page >= first && page <= last);
}

function parsePages(value, label) {
  check(Array.isArray(value) && value.length >= 1 && value.length <= 2 &&
    value.every(page => Number.isInteger(page) && page >= 1),
    label + ": expected one or two positive integer source pages.");
}

let rows, reconstructed, sourceVerifiedRecords;
try {
  rows = parseCsv(fs.readFileSync(matrixPath, "utf8"));
  const payload = JSON.parse(fs.readFileSync(reconstructedPath, "utf8"));
  reconstructed = Array.isArray(payload.questions) ? payload.questions : [];
  const html = fs.readFileSync(htmlPath, "utf8");
  sourceVerifiedRecords = extractFrozenObject(html, "const ALFAIZ_SOURCE_VERIFIED_RECORDS=Object.freeze(");
} catch (error) {
  console.error("Unable to load the 550-source-item validation inputs: " + error.message);
  process.exit(1);
}

const expected = {
  ACTIVE_VISUAL_VERIFIED: { TWK: 144, TIU: 86, TKP: 66 },
  KNOWN_DEFECT_QUARANTINE: { TWK: 12, TIU: 53, TKP: 14 },
  PENDING_OCR_VERIFICATION: { TWK: 29, TIU: 134, TKP: 10 },
  RECONSTRUCTION_QUEUE: { TWK: 0, TIU: 2, TKP: 0 }
};
const sections = ["TWK", "TIU", "TKP"];
const sourceIds = new Set();
const activeRuntimeIds = new Set();
const heldRuntimeIds = new Set();
const activeRowsByRuntimeId = new Map();
const heldRowsByRuntimeId = new Map();
const actual = {};

check(rows.length === 550, "Expected exactly 550 unique printed source questions; found " + rows.length + ".");
for (const [status, bySection] of Object.entries(expected)) {
  actual[status] = {};
  for (const section of sections) {
    const count = rows.filter(row => row.source_status === status && row.section === section).length;
    actual[status][section] = count;
    check(count === bySection[section], status + " " + section + " count " + count + "; expected " + bySection[section] + ".");
  }
}

for (const row of rows) {
  const id = row.source_id;
  check(/^ALF-(TWK|TIU|TKP)-\d{2}-\d{3}$/.test(id), "Invalid source ID: " + id);
  check(!sourceIds.has(id), "Duplicate source ID: " + id);
  sourceIds.add(id);
  check(sections.includes(row.section), id + ": invalid section.");
  check(/^(\d+)(?:-(\d+))?$/.test(row.source_question_pages), id + ": invalid question-page locator.");
  check(/^(\d+)(?:-(\d+))?$/.test(row.source_explanation_pages), id + ": invalid explanation-page locator.");

  if (row.source_status === "ACTIVE_VISUAL_VERIFIED") {
    const runtimeId = row.active_runtime_record_id;
    check(Boolean(runtimeId), id + ": active row has no runtime record ID.");
    check(!activeRuntimeIds.has(runtimeId), "Duplicate active runtime ID: " + runtimeId);
    activeRuntimeIds.add(runtimeId);
    activeRowsByRuntimeId.set(runtimeId, row);
    check(Number.isInteger(Number(row.active_correct_index)) && Number(row.active_correct_index) >= 0 && Number(row.active_correct_index) <= 4,
      id + ": invalid verified answer index.");
    check(row.active_verification_method === "visual-pdf-page-review", id + ": missing visual PDF verification method.");
  } else {
    check(!row.active_runtime_record_id, id + ": non-active source row has an active runtime ID.");
  }

  const aliases = String(row.known_hold_runtime_record_ids ?? "").split(";").map(value => value.trim()).filter(Boolean);
  for (const alias of aliases) {
    check(!heldRuntimeIds.has(alias), "Duplicate quarantined runtime alias: " + alias);
    heldRuntimeIds.add(alias);
    heldRowsByRuntimeId.set(alias, row);
    check(Boolean(row.known_hold_reasons), id + ": quarantine alias has no documented hold reason.");
  }
  if (row.source_status === "KNOWN_DEFECT_QUARANTINE") {
    check(aliases.length > 0, id + ": quarantined source row has no runtime hold ID.");
  }
}

check(sourceIds.size === 550, "Source ID uniqueness check did not resolve to 550 items.");
check(activeRuntimeIds.size === 296, "Expected 296 unique active runtime IDs; found " + activeRuntimeIds.size + ".");
check(heldRuntimeIds.size === 81, "Expected 81 unique quarantined runtime IDs (including superseded aliases); found " + heldRuntimeIds.size + ".");
check(Object.keys(sourceVerifiedRecords).length === 296, "Expected 296 source-verification allowlist records.");
for (const id of activeRuntimeIds) {
  check(Object.hasOwn(sourceVerifiedRecords, id), "Active matrix ID missing from source-verification allowlist: " + id);
}
for (const id of Object.keys(sourceVerifiedRecords)) {
  check(activeRuntimeIds.has(id), "Source-verification allowlist ID missing from active matrix: " + id);
}
for (const id of heldRuntimeIds) {
  check(!activeRuntimeIds.has(id), "Runtime ID is both active and quarantined: " + id);
}

const reconstructedIds = new Set();
let reconstructedActive = 0;
let reconstructedHeld = 0;
for (const question of reconstructed) {
  const id = question?.id || "unnamed reconstructed record";
  check(typeof question?.id === "string" && !reconstructedIds.has(id), id + ": missing or duplicate reconstructed ID.");
  reconstructedIds.add(id);
  check(question?.sourceRecordType === "reconstructed-from-pdf-queue", id + ": invalid reconstruction provenance.");
  check(["TWK", "TIU", "TKP"].includes(question?.section), id + ": invalid reconstructed section.");
  check(typeof question?.question === "string" && question.question.trim().length > 0, id + ": missing question stem.");
  check(Array.isArray(question?.options) && question.options.length === 5 &&
    question.options.every(option => typeof option === "string" && option.trim().length > 0),
    id + ": exactly five complete options required.");
  check(Number.isInteger(question?.correctIndex) && question.correctIndex >= 0 && question.correctIndex <= 4, id + ": invalid answer index.");
  check(typeof question?.explanation === "string" && question.explanation.trim().length > 0, id + ": missing explanation.");
  parsePages(question?.sourcePages?.questions, id + " question pages");
  parsePages(question?.sourcePages?.explanations, id + " explanation pages");

  const activeRow = activeRowsByRuntimeId.get(id);
  const heldRow = heldRowsByRuntimeId.get(id);
  check(!(activeRow && heldRow), id + ": reconstructed ID is both active and held.");
  const mappedRow = activeRow || heldRow;
  check(Boolean(mappedRow), id + ": reconstructed record is not mapped to a unique printed source question.");
  if (!mappedRow) continue;

  check(mappedRow.section === question.section, id + ": reconstructed section differs from source matrix.");
  check(Number(mappedRow.source_question_number) === Number(question.num), id + ": printed question number differs from source matrix.");
  check(pageRangeContains(mappedRow.source_question_pages, question.sourcePages.questions),
    id + ": question source pages fall outside the matrix locator.");
  check(pageRangeContains(mappedRow.source_explanation_pages, question.sourcePages.explanations),
    id + ": explanation source pages fall outside the matrix locator.");

  if (activeRow) {
    reconstructedActive++;
    check(Number(activeRow.active_correct_index) === question.correctIndex, id + ": reconstructed answer differs from active source matrix key.");
  } else {
    reconstructedHeld++;
    check(mappedRow.source_status === "KNOWN_DEFECT_QUARANTINE", id + ": held reconstruction is not marked as a known-defect source hold.");
  }
}

check(reconstructed.length === 109, "Expected 109 separately reconstructed source records; found " + reconstructed.length + ".");
check(reconstructedActive === 105, "Expected 105 reconstructed active IDs; found " + reconstructedActive + ".");
check(reconstructedHeld === 4, "Expected four reconstructed holds; found " + reconstructedHeld + ".");

if (errors.length) {
  console.error("AL FAIZ SOURCE MATRIX VALIDATION FAILED");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}

console.log("AL FAIZ SOURCE MATRIX VALIDATION PASSED");
console.log("Unique source questions: 550; active: 296; unique holds: 79; pending OCR/source review: 173; reconstruction queue: 2.");
console.log("Runtime control IDs: 81 quarantine aliases; source allowlist and matrix active IDs are in exact parity.");
console.log("Reconstructed records: 109 mapped to unique printed questions (105 active, 4 held); all stems, five options, keys, explanations, and page locators are structurally valid.");
console.log("Section/status reconciliation: " + JSON.stringify(actual));
