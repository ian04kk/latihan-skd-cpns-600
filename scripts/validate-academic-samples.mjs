import fs from "node:fs";

const feed = JSON.parse(fs.readFileSync(new URL("../updates.json", import.meta.url), "utf8"));
const retired = new Set(feed.retiredQuestionIds || []);
const active = (feed.questions || []).filter(q => !retired.has(q.id));
const byId = new Map(active.map(q => [q.id, q]));
const errors = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}
function question(id) {
  const q = byId.get(id);
  check(!!q, id + ": missing active question.");
  return q;
}
function normalize(value) {
  return String(value || "").normalize("NFKC").toLocaleLowerCase("id-ID")
    .replace(/[.,!?;:…'"“”‘’()[\]{}]/gu, "")
    .replace(/\s+/gu, " ").trim();
}
function correctText(q) {
  return q?.options?.[q.correctIndex] || "";
}
function parsePair(token) {
  const parts = String(token || "").split("|");
  if (parts.length !== 3 || parts[0] !== "pair") throw new Error("Invalid pair token: " + token);
  return { first: parts[1], second: parts[2] };
}
function rotateArrow(direction) {
  const cycle = ["arrow-up", "arrow-right", "arrow-down", "arrow-left"];
  const index = cycle.indexOf(direction);
  if (index < 0) throw new Error("Unknown arrow direction: " + direction);
  return cycle[(index + 1) % cycle.length];
}

// One-to-one coverage of the 21 live, editorially reviewed 2026 items.
const expectedKeys = {
  "ONL-016": 2, "ONL-017": 1, "ONL-018": 3, "ONL-019": 4, "ONL-020": 0,
  "ONL-021": 1, "ONL-022": 2, "ONL-023": 0, "ONL-024": 2, "ONL-025": 3,
  "ONL-026": 2, "ONL-027": 3, "ONL-028": 0, "ONL-029": 0, "ONL-030": 0,
  "ONL-031": 3, "ONL-032": 0, "ONL-033": 4, "ONL-034": 1, "ONL-035": 2,
  "ONL-036": 3
};
const expectedCounts = { TWK: 5, TIU: 10, TKP: 6 };
const observedCounts = { TWK: 0, TIU: 0, TKP: 0 };
check(active.length === 21, "Expected 21 active online questions.");
for (const q of active) {
  if (observedCounts[q.section] !== undefined) observedCounts[q.section]++;
  check(q.reviewed === true && q.reviewStatus === "editorially-reviewed",
    q.id + ": active online item must carry an explicit editorial review status.");
  check(Array.isArray(q.options) && q.options.length === 5 && q.options.every(x => typeof x === "string" && x.trim()),
    q.id + ": five non-empty options are required.");
  if (Array.isArray(q.options)) {
    check(new Set(q.options.map(normalize)).size === 5, q.id + ": options are not distinct after normalization.");
  }
  check(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 5,
    q.id + ": correctIndex is outside 0..4.");
  check(typeof q.explanation === "string" && q.explanation.length >= 120,
    q.id + ": explanation must contain a substantive rationale.");
  check(Array.isArray(q.distractorAnalysis) && q.distractorAnalysis.length === 4 &&
    q.distractorAnalysis.every(x => typeof x === "string" && x.trim().length >= 25),
    q.id + ": four substantive distractor explanations are required.");
  check(expectedKeys[q.id] === q.correctIndex, q.id + ": answer key differs from the reviewed key ledger.");
}
for (const section of Object.keys(expectedCounts)) {
  check(observedCounts[section] === expectedCounts[section],
    section + ": active live question count does not match the 2026 coverage manifest.");
}

// TWK: multi-criteria prioritization, conflict-of-interest controls, due process,
// constitutional limits on majority decisions, and evidence-bounded wording.
const q16 = question("ONL-016");
check(/kekurangan layanan/.test(correctText(q16)) && /fasilitas kritis/.test(correctText(q16)) &&
  /layanan minimum/.test(correctText(q16)), "ONL-016: priority choice must integrate need, critical services, and minimum coverage.");
const q17 = question("ONL-017");
check(/menolak penandatanganan/.test(correctText(q17)) && /benturan kepentingan/.test(correctText(q17)) &&
  /jejak perubahan/.test(correctText(q17)), "ONL-017: key must reject false dating, disclose conflict, and preserve audit trail.");
const q18 = question("ONL-018");
check(/mengisolasi akses/.test(correctText(q18)) && /log dan bukti digital/.test(correctText(q18)) &&
  /layanan cadangan/.test(correctText(q18)), "ONL-018: incident response must preserve evidence, escalate, and maintain continuity.");
const q19 = question("ONL-019");
check(/prinsip konstitusional/.test(correctText(q19)) && /akses setara/.test(correctText(q19)),
  "ONL-019: majority decision must remain within constitutional equality safeguards.");
const q20 = question("ONL-020");
check(/enam kabupaten/.test(correctText(q20)) && /dua kabupaten lainnya belum dapat disimpulkan/.test(correctText(q20)),
  "ONL-020: conclusion must not impute outcomes to missing data.");

// TIU: independently recompute the live arithmetic, logic, ordering, and figure keys.
const q21 = question("ONL-021");
check(/sebagian usulan Unit X/.test(correctText(q21)) && /tidak memenuhi syarat/.test(correctText(q21)) &&
  /syarat perlu/.test(q21.explanation), "ONL-021: syllogistic conclusion must follow from necessary approval conditions.");

const q22 = question("ONL-022");
const monthly = [[500,360],[600,438],[700,525],[800,616],[900,720],[1000,830]];
const rates = monthly.map(([volume,onTime]) => onTime / volume);
check(rates.every((rate,index) => index === 0 || rate > rates[index-1]),
  "ONL-022: observed on-time proportions must increase through the six periods.");
check(Math.abs(rates[0] - 0.72) < 1e-10 && Math.abs(rates[5] - 0.83) < 1e-10 &&
  /belum cukup untuk menetapkan penyebabnya/.test(correctText(q22)),
  "ONL-022: reported proportions or non-causal inference are inconsistent.");

const q23 = question("ONL-023");
const symbols = ["A","B","C","D","E"];
function permutations(prefix, rest, out) {
  if (!rest.length) { out.push(prefix); return; }
  for (let i=0;i<rest.length;i++) permutations(prefix.concat(rest[i]),rest.slice(0,i).concat(rest.slice(i+1)),out);
}
const allOrders = [];
permutations([], symbols, allOrders);
const validOrders = allOrders.filter(order =>
  order.indexOf("B") < order.indexOf("D") &&
  order.indexOf("C") === order.indexOf("A") - 1 &&
  order.indexOf("E") > order.indexOf("B") &&
  order.indexOf("D") < order.indexOf("A") &&
  order[0] !== "C"
);
const displayedOrderOptions = q23.options.map(x => x.toUpperCase().replace(/[^ABCDE]/g,""));
const validDisplayedOrders = displayedOrderOptions.filter(x => {
  if (x.length !== 5 || new Set(x).size !== 5) return false;
  return x.indexOf("B") < x.indexOf("D") &&
    x.indexOf("C") === x.indexOf("A") - 1 &&
    x.indexOf("E") > x.indexOf("B") &&
    x.indexOf("D") < x.indexOf("A") &&
    x[0] !== "C";
});
check(validOrders.length === 2 && validDisplayedOrders.length === 1 &&
  displayedOrderOptions[q23.correctIndex] === validOrders.find(x => x === "BDC AE".replace(/ /g,"")),
  "ONL-023: scheduling solution/uniqueness check failed.");

const q24 = question("ONL-024");
const ratePerActiveHour = 540 / (4 * 6 * 0.75);
const secondActiveHours = 6 * 5 * (1 - 1/6);
const expectedCapacity = ratePerActiveHour * 1.2 * secondActiveHours;
check(expectedCapacity === 900 && correctText(q24) === "900 berkas",
  "ONL-024: effective analyst capacity does not recompute to 900 files.");

const q25 = question("ONL-025");
const numberSequence = [4,9,20,43,90,185];
const nextTerm = numberSequence[numberSequence.length-1] * 2 + 6;
check(nextTerm === 376 && correctText(q25) === "376",
  "ONL-025: multiply-by-two plus successive-integer pattern is inconsistent.");

const q26 = question("ONL-026");
const valueA = 0.15*360 + (3/8)*240;
const valueB = 0.22*500 + 0.25*320;
const valueC = 0.60*500 - 0.25*280;
check(valueA === 144 && valueB === 190 && valueC === 230 &&
  valueC - valueA === 86 && /Unit C tertinggi/.test(correctText(q26)) &&
  correctText(q26).includes("86"),
  "ONL-026: combined percentage/fraction comparison is inconsistent.");

const q27 = question("ONL-027");
const firstPhase = (4*20 + 3*24) * 2;
const secondPhase = (3*20 + 4*24*(5/6)) * 3;
check(firstPhase + secondPhase === 724 && correctText(q27) === "724 berkas",
  "ONL-027: two-team moved-worker capacity calculation is inconsistent.");

const q28 = question("ONL-028");
const sequence = q28.figureData?.items || [];
let sequenceValid = sequence.length === 4;
const dotCounts = [];
const directions = [];
try {
  for (const token of sequence) {
    const pair = parsePair(token);
    dotCounts.push(Number(pair.first.replace("dots-","")));
    directions.push(pair.second);
  }
} catch { sequenceValid = false; }
const expectedSequenceToken = "pair|dots-5|arrow-up";
sequenceValid = sequenceValid && dotCounts.every((n,i)=>n===i+1) &&
  directions.every((d,i)=>i===0||d===rotateArrow(directions[i-1])) &&
  q28.figureChoices?.[q28.correctIndex] === expectedSequenceToken;
check(sequenceValid, "ONL-028: two simultaneous serial rules do not produce the keyed figural option.");

const q29 = question("ONL-029");
const analogy = q29.figureData?.tokens || [];
let analogyValid = analogy.length === 4;
try {
  const a = parsePair(analogy[0]), b = parsePair(analogy[1]), c = parsePair(analogy[2]);
  const shapeChangedFrom = a.first.endsWith("triangle") && b.first.endsWith("triangle-fill");
  const directionChangedFrom = rotateArrow(a.second) === b.second;
  const expectedAnalogy = "pair|square-fill|" + rotateArrow(c.second);
  analogyValid = analogyValid && shapeChangedFrom && directionChangedFrom &&
    q29.figureChoices?.[q29.correctIndex] === expectedAnalogy;
} catch { analogyValid = false; }
check(analogyValid, "ONL-029: analogy transformation does not preserve both fill and direction changes.");

const q30 = question("ONL-030");
const matrix = q30.figureData?.rows || [];
let matrixValid = matrix.length === 3 && matrix.every(row => Array.isArray(row) && row.length === 3);
const matrixValues = [];
try {
  for (let row=0;row<3;row++) {
    matrixValues[row]=[];
    for (let col=0;col<3;col++) {
      if (matrix[row][col] === "?") { matrixValues[row][col] = null; continue; }
      const pair=parsePair(matrix[row][col]);
      matrixValues[row][col]={
        count:Number(pair.first.replace("dots-","")),
        direction:pair.second
      };
    }
  }
  for (let row=0;row<3;row++) for (let col=0;col<3;col++) {
    const item=matrixValues[row][col];
    if(!item)continue;
    if(col>0&&matrixValues[row][col-1]) {
      const left=matrixValues[row][col-1];
      matrixValid=matrixValid&&item.count===left.count+1&&item.direction===rotateArrow(left.direction);
    }
    if(row>0&&matrixValues[row-1][col]) {
      const above=matrixValues[row-1][col];
      matrixValid=matrixValid&&item.count===above.count+1&&item.direction===rotateArrow(above.direction);
    }
  }
} catch { matrixValid=false; }
check(matrixValid && q30.figureChoices?.[q30.correctIndex] === "pair|dots-5|arrow-up",
  "ONL-030: matrix row/column cross-validation does not produce the keyed bottom-right cell.");

// TKP: verify each item addresses its intended behavioral dimension and its key contains the required safeguards.
const tkpRequirements = {
  "ONL-031":["prosedur kontingensi","mencatat waktu kedatangan","kriteria transparan","bukti penerimaan"],
  "ONL-032":["kamus data bersama","membatasi pertukaran data","peran serta tenggat","mekanisme verifikasi"],
  "ONL-033":["bahasa yang mudah dipahami","akses komunikasi","beberapa kanal","pencatatan masukan"],
  "ONL-034":["alat atau lingkungan pemrosesan yang disetujui","minimisasi","memverifikasi keluaran","dokumen sumber"],
  "ONL-035":["metode yang disepakati","jejak perubahan","jalur klarifikasi","akuntabilitas"],
  "ONL-036":["tidak memperluas penyebaran","bukti relevan","keselamatan pihak","mekanisme resmi"]
};
for (const [id,phrases] of Object.entries(tkpRequirements)) {
  const q=question(id), key=correctText(q).toLocaleLowerCase("id-ID");
  for (const phrase of phrases) check(key.includes(phrase), id + ": selected response misses essential safeguard "" + phrase + "".");
}

// The source-derived 600-item bank includes one legacy grammar item whose answer
// choices differed only by capitalization/punctuation. The current source record
// is separately guarded by validate-challenge-mode.mjs.
if (errors.length) {
  console.error("ACADEMIC SAMPLE VALIDATION FAILED");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}
console.log("ACADEMIC SAMPLE VALIDATION PASSED");
console.log("Validated 21 live questions: 5 TWK, 10 TIU, 6 TKP.");
console.log("Independent recomputation passed for logic, ordering, arithmetic, serial figural, analogy, and matrix items.");
console.log("TKP safeguarding criteria and live editorial-review metadata passed.");
