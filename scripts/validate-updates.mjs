import fs from "node:fs";
import { execFileSync } from "node:child_process";

const feed = JSON.parse(fs.readFileSync(new URL("../updates.json", import.meta.url), "utf8"));
const questions = Array.isArray(feed.questions) ? feed.questions : [];
const retired = new Set(Array.isArray(feed.retiredQuestionIds) ? feed.retiredQuestionIds : []);
const errors = [];
const ids = new Set();
const stems = new Set();

const competencies = {
  TWK: new Set([
    "TWK.NASIONALISME","TWK.INTEGRITAS","TWK.BELA_NEGARA",
    "TWK.EMPAT_KONSENSUS","TWK.BAHASA_INDONESIA"
  ]),
  TIU: new Set([
    "TIU.VERBAL.SILOGISME","TIU.VERBAL.INDUKTIF","TIU.VERBAL.ANALITIS",
    "TIU.NUMERIK.BERHITUNG","TIU.NUMERIK.DERET_ANGKA",
    "TIU.NUMERIK.PERBANDINGAN_KUANTITATIF","TIU.NUMERIK.SOAL_CERITA",
    "TIU.FIGURAL.SERIAL","TIU.FIGURAL.ANALOGI","TIU.FIGURAL.MATRIKS"
  ]),
  TKP: new Set([
    "TKP.PELAYANAN_PUBLIK","TKP.JEJARING_KERJA","TKP.SOSIAL_BUDAYA",
    "TKP.ADAPTASI_TIK","TKP.PROFESIONALISME","TKP.ANTI_RADIKALISME"
  ])
};
const rightsStatuses = new Set(["original","permission","open-license"]);
const cognitiveDemands = new Set([
  "multi-step-analysis","evaluation-multicriteria","ethical-decision-analysis","scenario-analysis",
  "constitutional-application","evidence-evaluation","formal-deduction",
  "trend-inference","constraint-satisfaction","multi-stage-calculation",
  "pattern-abstraction","multi-source-quantitative","multi-stage-word-problem",
  "visual-pattern-synthesis","relational-transfer","matrix-cross-validation",
  "service-triage","cross-agency-governance","inclusive-participation",
  "technology-risk-evaluation","professional-accountability","ethical-safety-response"
]);
const tokenNames = new Set([
  "?","circle-outline","circle-fill","square-outline","square-fill","square-mixed",
  "triangle","triangle-fill","triangle-shade","diamond-outline","diamond-fill",
  "star-fill","star-outline","line-vertical","line-horizontal","line-slash",
  "line-backslash","arrow-up","arrow-down","arrow-left","arrow-right",
  "arrow-north-east","arrow-north-west","arrow-south-east","arrow-south-west"
]);
function validToken(value) {
  if (typeof value !== "string") return false;
  if (tokenNames.has(value)) return true;
  if (/^(?:dots|circles)-\d+$/.test(value)) return true;
  if (/^polygon-\d+$/.test(value)) return true;
  if (/^(?:squares|triangles)-(?:\d+)-(?:fill|outline)$/.test(value)) return true;
  if (/^pair\|/.test(value)) {
    const parts=value.split("|");
    return parts.length===3 && validToken(parts[1]) && validToken(parts[2]);
  }
  if (/^triplet\|/.test(value)) {
    const parts=value.split("|");
    return parts.length===4 && parts.slice(1).every(validToken);
  }
  return false;
}
function validDate(value) {
  if (typeof value!=="string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value+"T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0,10)===value;
}
function normalizedStem(value) {
  return String(value||"").toLocaleLowerCase("id-ID").replace(/[^a-z0-9]+/g,"");
}

if (feed.schemaVersion < 2) errors.push("schemaVersion must be at least 2.");
if (feed.curriculumVersion !== "CPNS-SKD-2026-KM674-LAMPIRAN-I-F") errors.push("The feed is not locked to the official 2026 SKD syllabus.");
if (feed.activeDifficulty !== "Sangat Advance") errors.push("activeDifficulty must be Sangat Advance.");
if (!feed.reviewed) errors.push("Feed-level editorial review is required.");
if (!rightsStatuses.has(feed.rightsStatus)) errors.push("Feed-level rights status is invalid.");
if (!feed.policy || !Array.isArray(feed.retiredQuestionIds)) errors.push("Feed policy or retired question archive is missing.");

for (const [index,q] of questions.entries()) {
  const label=q?.id||`question at index ${index}`;
  if (!q || typeof q!=="object") { errors.push(`${label}: not an object.`); continue; }
  if (typeof q.id!=="string" || !/^ONL-[A-Z0-9-]+$/.test(q.id)) errors.push(`${label}: invalid ONL ID.`);
  if (ids.has(q.id)) errors.push(`${label}: duplicate ID.`);
  ids.add(q.id);
  const stem=normalizedStem(q.question);
  if (stem && stems.has(stem)) errors.push(`${label}: duplicate question stem.`);
  stems.add(stem);
  if (!["TWK","TIU","TKP"].includes(q.section)) errors.push(`${label}: invalid section.`);
  if (retired.has(q.id)) continue; // archived items stay immutable but are not part of the active pack
  if (!competencies[q.section]?.has(q.competencyCode)) errors.push(`${label}: competency code is outside the 2026 ${q.section} syllabus.`);
  if (q.curriculumVersion!==feed.curriculumVersion) errors.push(`${label}: curriculum version mismatch.`);
  if (q.level!=="Advance" || q.difficultyLabel!=="Sangat Advance") errors.push(`${label}: active questions must be Sangat Advance.`);
  if (!cognitiveDemands.has(q.cognitiveDemand)) errors.push(`${label}: missing or unsupported cognitive demand.`);
  if (typeof q.difficultyRationale!=="string" || q.difficultyRationale.trim().length<60) errors.push(`${label}: difficulty rationale must explain the multi-step challenge.`);
  if (typeof q.relevanceBasis!=="string" || q.relevanceBasis.trim().length<50) errors.push(`${label}: explicit 2026 syllabus relevance is required.`);
  if (typeof q.question!=="string" || q.question.trim().length<180) errors.push(`${label}: stem must be at least 180 characters.`);
  if (!Array.isArray(q.options) || q.options.length!==5 || q.options.some(x=>typeof x!=="string"||!x.trim())) errors.push(`${label}: exactly five non-empty options are required.`);
  if (Array.isArray(q.options) && new Set(q.options.map(normalizedStem)).size!==5) errors.push(`${label}: options must be distinct.`);
  if (!Number.isInteger(q.correctIndex) || q.correctIndex<0 || q.correctIndex>4) errors.push(`${label}: correctIndex must be 0..4.`);
  if (typeof q.explanation!=="string" || q.explanation.trim().length<120) errors.push(`${label}: answer explanation must be at least 120 characters.`);
  if (!Array.isArray(q.distractorAnalysis) || q.distractorAnalysis.length!==4 || q.distractorAnalysis.some(x=>typeof x!=="string"||x.trim().length<25)) errors.push(`${label}: four substantive distractor analyses are required.`);
  if (q.reviewed!==true || !["editorially-reviewed","automated-verified"].includes(q.reviewStatus)) errors.push(`${label}: valid review status is required.`);
  if (q.reviewStatus==="automated-verified" && (q.reviewMethod!=="independent-model-review" || typeof q.reviewEvidence!=="string" || q.reviewEvidence.trim().length<40)) errors.push(`${label}: independent automated review evidence is required.`);
  if (!rightsStatuses.has(q.rightsStatus)) errors.push(`${label}: rights status is invalid.`);
  if (q.rightsStatus==="permission" && (!q.rightsEvidence || typeof q.rightsEvidence!=="string")) errors.push(`${label}: written permission evidence is required.`);
  if (q.rightsStatus==="open-license" && (!q.licenseName || typeof q.licenseName!=="string")) errors.push(`${label}: open-license name is required.`);
  if (!["official-current","open-license","permissioned-external"].includes(q.sourceType)) errors.push(`${label}: unsupported source type.`);
  if (typeof q.sourceName!=="string" || !q.sourceName.trim()) errors.push(`${label}: source name is required.`);
  let sourceUrl;
  try {
    sourceUrl=new URL(q.sourceUrl);
    if (sourceUrl.protocol!=="https:") errors.push(`${label}: source URL must use HTTPS.`);
    if (q.sourceType==="official-current" && !(sourceUrl.hostname.endsWith(".go.id") || sourceUrl.hostname==="bkn.go.id")) errors.push(`${label}: official-current source must be an official government domain.`);
  } catch { errors.push(`${label}: source URL missing or invalid.`); }
  if (q.sourceType==="open-license" && (q.rightsStatus!=="open-license" || !q.licenseName)) errors.push(`${label}: open-license source requires an explicit license name.`);
  if (q.sourceType==="permissioned-external" && (q.rightsStatus!=="permission" || typeof q.rightsEvidence!=="string" || q.rightsEvidence.trim().length<20)) errors.push(`${label}: permissioned external source requires written permission evidence.`);
  if (!validDate(q.sourceDate) || !validDate(q.verifiedAt) || !validDate(q.revalidateBy)) errors.push(`${label}: source, verification, and revalidation dates are mandatory.`);
  else {
    const today=new Date();today.setUTCHours(0,0,0,0);
    const verified=new Date(q.verifiedAt+"T00:00:00Z");
    const revalidate=new Date(q.revalidateBy+"T23:59:59Z");
    if (verified>today) errors.push(`${label}: verifiedAt is in the future.`);
    if (today-verified>45*86400000) errors.push(`${label}: source review is older than 45 days.`);
    if (revalidate<today) errors.push(`${label}: item is past its revalidation date.`);
    if (revalidate-today>90*86400000) errors.push(`${label}: revalidation date is too far in the future.`);
  }
  if (q.figureData) {
    const f=q.figureData;
    if (f.type==="sequence" && (!Array.isArray(f.items)||f.items.length<3||!f.items.every(validToken))) errors.push(`${label}: malformed figural sequence.`);
    else if (f.type==="analogy" && (!Array.isArray(f.tokens)||f.tokens.length!==4||!f.tokens.every(validToken))) errors.push(`${label}: malformed figural analogy.`);
    else if (f.type==="matrix" && (!Array.isArray(f.rows)||f.rows.length!==3||f.rows.some(row=>!Array.isArray(row)||row.length!==3||!row.every(validToken)))) errors.push(`${label}: malformed 3x3 figural matrix.`);
    else if (!["sequence","analogy","matrix"].includes(f.type)) errors.push(`${label}: unsupported figure type.`);
    if (!Array.isArray(q.figureChoices)||q.figureChoices.length!==5||!q.figureChoices.every(validToken)) errors.push(`${label}: figural choices must contain five valid tokens.`);
  }
}

for (const retiredId of retired) {
  if (!ids.has(retiredId)) errors.push(`${retiredId}: retired archive item was deleted.`);
}
const counts={TWK:0,TIU:0,TKP:0};
for (const q of questions) if (!retired.has(q.id)) counts[q.section]++;
if (counts.TWK!==5 || counts.TIU!==10 || counts.TKP!==6) errors.push("Active pack must map all 5 TWK, 10 TIU, and 6 TKP 2026 subcompetencies.");

let previousFeed=null;
try {
  const previousText=execFileSync("git",["show","HEAD^:updates.json"],{encoding:"utf8"});
  previousFeed=JSON.parse(previousText);
} catch {}
if (previousFeed) {
  const currentById=new Map(questions.map(q=>[q.id,q]));
  for (const oldQuestion of previousFeed.questions||[]) {
    const currentQuestion=currentById.get(oldQuestion.id);
    if (!currentQuestion) errors.push(`${oldQuestion.id}: previously published item was removed.`);
    else {
      const stableRecord = item => {
        const copy = { ...item };
        delete copy.verifiedAt;
        delete copy.revalidateBy;
        return copy;
      };
      if (JSON.stringify(stableRecord(currentQuestion))!==JSON.stringify(stableRecord(oldQuestion))) {
        errors.push(`${oldQuestion.id}: published question content was modified; only source-verification dates may be refreshed.`);
      }
    }
  }
  for (const priorRetiredId of previousFeed.retiredQuestionIds||[]) {
    if (!retired.has(priorRetiredId)) errors.push(`${priorRetiredId}: retirement cannot be reversed silently.`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode=1;
} else {
  console.log(`Validated ${questions.length-retired.size} active very-advanced questions; ${retired.size} historical items are preserved but not served.`);
}
