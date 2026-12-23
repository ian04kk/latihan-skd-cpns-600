import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const scriptBlocks = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1])
  .filter(source => source.trim());

if (scriptBlocks.length === 0) throw new Error("No inline JavaScript found.");
for (const [index, source] of scriptBlocks.entries()) {
  new vm.Script(source, { filename: "index.inline-" + (index + 1) + ".js" });
}

const markupOnly = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
const ids = [...markupOnly.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) throw new Error("Duplicate HTML ids: " + [...new Set(duplicates)].join(", "));

const requiredIds = ["homeExamBtn", "homeResultsBtn", "resumeBtn", "elapsedText", "timerText"];
for (const id of requiredIds) {
  if (!ids.includes(id)) throw new Error("Missing required control: " + id);
}
for (const feature of ["function goHome(", "function resumeSession(", "function formatDuration(", "function pauseClock("]) {
  if (!html.includes(feature)) throw new Error("Missing timer/navigation function: " + feature);
}


const requiredQualityGates = [
  "id=\"questionCountSelect\"",
  "value=\"simulation\"",
  "30,TIU:35,TKP:45",
  "100 menit",
  "function getActiveQuestionBank",
  "function getQuickStudyGuide",
  "Sangat Advance",
  "competencyCode",
  "distractorAnalysis",
  "revalidateBy",
  "retiredQuestionIds",
  "figureData",
  "permissioned-external",
  "official-current"
];
for (const marker of requiredQualityGates) {
  if (!html.includes(marker)) throw new Error("Missing quality gate in website: " + marker);
}

console.log("HTML checks passed: " + scriptBlocks.length + " inline script block(s), " + ids.length + " unique IDs, navigation and timer controls present.");
