import fs from "node:fs";
import { execFileSync } from "node:child_process";

const file = new URL("../updates.json", import.meta.url);
const feed = JSON.parse(fs.readFileSync(file, "utf8"));
const questions = Array.isArray(feed.questions) ? feed.questions : [];
const ids = new Set();
const stems = new Set();
const errors = [];
const allowedSections = new Set(["TWK", "TIU", "TKP"]);
const allowedLevels = new Set(["Dasar", "Advance"]);
const allowedRights = new Set(["original", "permission", "open-license"]);

let sourceUrl;
try {
  sourceUrl = new URL(feed.sourceUrl);
  if (sourceUrl.protocol !== "https:") errors.push("Default sourceUrl must use HTTPS.");
} catch {
  errors.push("Default sourceUrl is missing or invalid.");
}
if (!feed.sourceName || typeof feed.sourceName !== "string") errors.push("Default sourceName is required.");
if (feed.reviewed !== true) errors.push("The feed must be reviewed before publication.");
if (!allowedRights.has(feed.rightsStatus)) errors.push("rightsStatus must be original, permission, or open-license.");

for (const [index, q] of questions.entries()) {
  const label = q?.id || `question at index ${index}`;
  if (!q || typeof q !== "object") { errors.push(`${label}: not an object.`); continue; }
  if (typeof q.id !== "string" || !/^ONL-[A-Z0-9-]+$/.test(q.id)) errors.push(`${label}: invalid ONL id.`);
  if (ids.has(q.id)) errors.push(`${label}: duplicate id.`);
  ids.add(q.id);
  if (!allowedSections.has(q.section)) errors.push(`${label}: invalid section.`);
  if (!allowedLevels.has(q.level)) errors.push(`${label}: invalid level.`);
  if (typeof q.question !== "string" || q.question.trim().length < 20) errors.push(`${label}: question is empty or too short.`);
  if (!Array.isArray(q.options) || q.options.length !== 5 || q.options.some(x => typeof x !== "string" || !x.trim())) errors.push(`${label}: exactly five non-empty options are required.`);
  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 4) errors.push(`${label}: correctIndex must be 0..4.`);
  if (typeof q.explanation !== "string" || q.explanation.trim().length < 20) errors.push(`${label}: explanation is empty or too short.`);
  if (q.reviewed !== true && feed.reviewed !== true) errors.push(`${label}: question has not been reviewed.`);
  if (!allowedRights.has(q.rightsStatus || feed.rightsStatus)) errors.push(`${label}: rights status is not accepted.`);
  const urlText = q.sourceUrl || feed.sourceUrl;
  try { const u = new URL(urlText); if (u.protocol !== "https:") errors.push(`${label}: source URL must use HTTPS.`); }
  catch { errors.push(`${label}: source URL missing or invalid.`); }
  if (!(q.sourceName || feed.sourceName)) errors.push(`${label}: source attribution is required.`);
  const stem = String(q.question || "").toLocaleLowerCase("id-ID").replace(/[^a-z0-9]+/g, "");
  if (stem && stems.has(stem)) errors.push(`${label}: duplicate question text.`);
  stems.add(stem);
}

let previousFeed = null;
try {
  const previousText = execFileSync("git", ["show", "HEAD^:updates.json"], { encoding: "utf8" });
  previousFeed = JSON.parse(previousText);
} catch {
  // The first feed commit has no previous updates.json; subsequent runs do.
}
if (previousFeed && Array.isArray(previousFeed.questions)) {
  const currentById = new Map(questions.map(q => [q.id, q]));
  for (const oldQuestion of previousFeed.questions) {
    const currentQuestion = currentById.get(oldQuestion.id);
    if (!currentQuestion) errors.push(`${oldQuestion.id}: previously published item was removed.`);
    else if (JSON.stringify(currentQuestion) !== JSON.stringify(oldQuestion)) {
      errors.push(`${oldQuestion.id}: previously published item was modified; append a new version instead.`);
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Validated ${questions.length} additive online questions; no duplicate IDs or malformed items.`);
}
