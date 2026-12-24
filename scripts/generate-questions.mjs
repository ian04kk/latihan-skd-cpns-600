import fs from "node:fs";

const FEED_PATH = process.cwd() + "/updates.json";
const HTML_PATH = process.cwd() + "/index.html";
const API_KEY = process.env.OPENAI_API_KEY;
const GENERATION_MODEL = process.env.OPENAI_MODEL || "gpt-6.2-sol";
const REVIEW_MODEL = process.env.OPENAI_REVIEW_MODEL || "gpt-6.3-astra";
const CURRICULUM = "CPNS-SKD-2026-KM674-LAMPIRAN-I-F";
const OFFICIAL_PDF = "https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf";
const OFFICIAL_PAGE = "https://jdih.menpan.go.id/dokumen-hukum/keputusan-menteri-pendayagunaan-aparatur-negara-dan-reformasi-birokrasi-nomor-674-tahun-2026-tentang-2140";
const COMPETENCIES = {
  TWK: ["TWK.NASIONALISME","TWK.INTEGRITAS","TWK.BELA_NEGARA","TWK.EMPAT_KONSENSUS","TWK.BAHASA_INDONESIA"],
  TIU: ["TIU.VERBAL.SILOGISME","TIU.VERBAL.INDUKTIF","TIU.VERBAL.ANALITIS","TIU.NUMERIK.BERHITUNG","TIU.NUMERIK.DERET_ANGKA","TIU.NUMERIK.PERBANDINGAN_KUANTITATIF","TIU.NUMERIK.SOAL_CERITA"],
  TKP: ["TKP.PELAYANAN_PUBLIK","TKP.JEJARING_KERJA","TKP.SOSIAL_BUDAYA","TKP.ADAPTASI_TIK","TKP.PROFESIONALISME","TKP.ANTI_RADIKALISME"]
};
const COGNITIVE = new Set(["multi-step-analysis","evaluation-multicriteria","ethical-decision-analysis","scenario-analysis","constitutional-application","evidence-evaluation","formal-deduction","trend-inference","constraint-satisfaction","multi-stage-calculation","pattern-abstraction","multi-source-quantitative","multi-stage-word-problem","relational-transfer","service-triage","cross-agency-governance","inclusive-participation","technology-risk-evaluation","professional-accountability","ethical-safety-response"]);

function fail(message) { console.error("GENERATION STOPPED: " + message); process.exit(1); }
function dateOnly(date) { return date.toISOString().slice(0, 10); }
function normalize(value) { return String(value || "").toLocaleLowerCase("id-ID").replace(/[^a-z0-9]+/g, ""); }

function responseText(payload) {
  if (typeof payload.output_text === "string" && payload.output_text.trim()) return payload.output_text;
  const parts = [];
  for (const item of payload.output || []) for (const part of item.content || []) {
    if (part.type === "output_text" && typeof part.text === "string") parts.push(part.text);
  }
  return parts.join("\n");
}

async function askModel(model, systemText, userText, maxTokens) {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: model,
      input: [
        { role: "system", content: [{ type: "input_text", text: systemText }] },
        { role: "user", content: [{ type: "input_text", text: userText }] }
      ],
      text: { format: { type: "json_object" } },
      max_output_tokens: maxTokens
    })
  });
  const body = await response.text();
  if (!response.ok) fail(model + " returned HTTP " + response.status + ": " + body.slice(0, 1000));
  const envelope = JSON.parse(body);
  const text = responseText(envelope);
  if (!text) fail(model + " returned no completed JSON output.");
  try { return JSON.parse(text.trim()); }
  catch (error) { fail(model + " returned invalid JSON: " + error.message); }
}

async function verifyOfficialSource() {
  const pageResponse = await fetch(OFFICIAL_PAGE, {
    headers: { "User-Agent": "SKD-Practice-Syllabus-Monitor/1.0" }
  });
  if (!pageResponse.ok) fail("Official JDIH page unavailable: HTTP " + pageResponse.status);
  const page = await pageResponse.text();
  const visible = page
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ");
  if (!/674\s*Tahun\s*2026/i.test(visible) || !/\bBerlaku\b/i.test(visible)) {
    fail("JDIH does not confirm KepmenPANRB No. 674 Tahun 2026 as Berlaku. No question will be added.");
  }
  const pdfResponse = await fetch(OFFICIAL_PDF, { method: "HEAD" });
  if (!pdfResponse.ok || !String(pdfResponse.headers.get("content-type") || "").toLowerCase().includes("pdf")) {
    fail("Official syllabus PDF could not be verified.");
  }
}

function extractConstArray(source, name) {
  const marker = "const " + name + "=";
  const start = source.indexOf(marker);
  if (start < 0) return [];
  const open = source.indexOf("[", start + marker.length);
  if (open < 0) fail("Could not locate static bank array " + name + ".");
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let i = open; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === "[") depth++;
    if (ch === "]") {
      depth--;
      if (depth === 0) {
        try { return JSON.parse(source.slice(open, i + 1)); }
        catch (error) { fail("Static array " + name + " is not valid JSON: " + error.message); }
      }
    }
  }
  fail("Static array " + name + " has no closing bracket.");
}

function chooseTargets(active) {
  const counts = { TWK: {}, TIU: {}, TKP: {} };
  for (const section of Object.keys(counts)) {
    for (const code of COMPETENCIES[section]) counts[section][code] = 0;
  }
  for (const q of active) {
    if (counts[q.section] && Object.prototype.hasOwnProperty.call(counts[q.section], q.competencyCode)) {
      counts[q.section][q.competencyCode]++;
    }
  }
  function least(section, amount) {
    return COMPETENCIES[section]
      .map(code => ({ section: section, code: code, count: counts[section][code] }))
      .sort((a, b) => a.count - b.count || a.code.localeCompare(b.code))
      .slice(0, amount);
  }
  return [...least("TWK", 1), ...least("TIU", 2), ...least("TKP", 1)];
}

function validateCandidate(question, target, knownStems) {
  const errors = [];
  if (!question || typeof question !== "object") return ["not an object"];
  if (question.section !== target.section) errors.push("wrong section");
  if (question.competencyCode !== target.code) errors.push("wrong competency code");
  if (typeof question.topic !== "string" || question.topic.trim().length < 4) errors.push("topic missing");
  if (typeof question.question !== "string" || question.question.trim().length < 180) errors.push("stem shorter than 180 characters");
  const stem = normalize(question.question);
  if (!stem || knownStems.has(stem)) errors.push("duplicate or empty stem");
  if (!Array.isArray(question.options) || question.options.length !== 5 ||
      question.options.some(value => typeof value !== "string" || !value.trim())) {
    errors.push("exactly five non-empty options are required");
  } else if (new Set(question.options.map(normalize)).size !== 5) {
    errors.push("options are not distinct");
  }
  if (!Number.isInteger(question.correctIndex) || question.correctIndex < 0 || question.correctIndex > 4) errors.push("invalid answer key");
  if (typeof question.explanation !== "string" || question.explanation.trim().length < 120) errors.push("explanation shorter than 120 characters");
  if (!Array.isArray(question.distractorAnalysis) || question.distractorAnalysis.length !== 4 ||
      question.distractorAnalysis.some(value => typeof value !== "string" || value.trim().length < 25)) errors.push("four distractor analyses are required");
  if (typeof question.difficultyRationale !== "string" || question.difficultyRationale.trim().length < 60) errors.push("difficulty rationale too short");
  if (!COGNITIVE.has(question.cognitiveDemand)) errors.push("unsupported cognitive demand");
  if (typeof question.relevanceBasis !== "string" || question.relevanceBasis.trim().length < 50) errors.push("syllabus relevance basis too short");
  if (question.figureData || question.figureChoices) errors.push("figural questions are not in the automatic text-generation scope");
  return errors;
}

function nextIdNumber(questions) {
  let maximum = 0;
  for (const question of questions) {
    const match = String(question.id || "").match(/^ONL-(\d+)$/);
    if (match) maximum = Math.max(maximum, Number(match[1]));
  }
  return maximum + 1;
}

async function main() {
  if (!API_KEY) fail("Missing GitHub Actions secret OPENAI_API_KEY. Follow GENERATOR_SETUP.md.");
  if (!fs.existsSync(FEED_PATH) || !fs.existsSync(HTML_PATH)) fail("updates.json or index.html is missing.");
  await verifyOfficialSource();

  const feed = JSON.parse(fs.readFileSync(FEED_PATH, "utf8"));
  const html = fs.readFileSync(HTML_PATH, "utf8");
  if (feed.curriculumVersion !== CURRICULUM || feed.activeDifficulty !== "Sangat Advance") {
    fail("Feed policy does not match the official 2026 syllabus.");
  }

  const retired = new Set(feed.retiredQuestionIds || []);
  const active = (feed.questions || []).filter(question => !retired.has(question.id));
  const targets = chooseTargets(active);
  const today = new Date();
  const verifiedAt = dateOnly(today);
  const revalidateBy = dateOnly(new Date(today.getTime() + 30 * 86400000));

  const knownStems = new Set();
  for (const question of feed.questions || []) {
    knownStems.add(normalize(question.question));
    for (const option of question.options || []) knownStems.add(normalize(option));
  }
  for (const bankName of ["BANK", "ENRICHMENT_BANK", "TWK_ENRICHMENT_BANK"]) {
    for (const question of extractConstArray(html, bankName)) {
      knownStems.add(normalize(question.question));
      for (const option of question.options || []) knownStems.add(normalize(option));
    }
  }

  const recentQuestions = active.slice(-100).map(question => ({
    section: question.section,
    competencyCode: question.competencyCode,
    topic: question.topic,
    question: question.question
  }));

  const generationPrompt = [
    "Buat soal latihan SKD CPNS Indonesia yang orisinal, presisi, dan sangat sulit.",
    "Gunakan hanya kompetensi target berdasarkan KepmenPANRB Nomor 674 Tahun 2026, Lampiran I huruf F.",
    "Jangan mengaku sebagai BKN dan jangan menyebut soal sebagai bocoran atau soal resmi CAT.",
    "Satu soal wajib memiliki satu jawaban terbaik yang dapat dibuktikan dari premis lengkap.",
    "Stem minimal 180 karakter; gunakan analisis multi-langkah atau evaluasi beberapa kendala yang saling berinteraksi.",
    "Seluruh redaksi wajib menggunakan bahasa Indonesia baku sesuai KBBI Daring dan EYD Edisi V; periksa bentuk kata, imbuhan, kata depan, pilihan diksi, struktur kalimat, dan tanda baca.",
    "Hindari bentuk tidak baku, kalimat rancu, pleonasme, singkatan yang tidak dijelaskan, dan istilah asing jika tersedia padanan bahasa Indonesia yang tepat.",
    "Gunakan notasi matematika yang konsisten dan terbaca: ×, ÷, −, +, =, ≤, ≥, ≠; beri spasi di sekitar operator biner dan gunakan koma sebagai tanda desimal.",
    "Untuk daftar atau data bertingkat, pisahkan setiap butir dengan baris baru yang nyata; jangan menuliskan karakter escape \\n secara literal.",
    "Buat tepat lima opsi berbeda, sejajar, masuk akal, dan tidak boleh ada dua jawaban benar.",
    "Penjelasan minimal 120 karakter dan distractorAnalysis berisi empat alasan untuk masing-masing opsi salah.",
    "Untuk TIU, cantumkan semua angka, satuan, asumsi, dan batasan; hitung ulang jawaban sebelum mengunci kunci.",
    "Untuk TWK/TKP, jangan memakai asumsi tersembunyi atau absolutisme yang tidak didukung kondisi soal.",
    "Jangan membuat figural, karena gambar membutuhkan pemeriksaan visual tersendiri. Keluarkan hanya JSON."
  ].join(" ");

  const request = {
    task: "Buat tepat empat soal baru: satu TWK, dua TIU nonfigural, dan satu TKP. Urutkan sama persis dengan daftar targets.",
    targets: targets,
    curriculumVersion: CURRICULUM,
    difficultyLabel: "Sangat Advance",
    officialSource: {
      name: "KepmenPANRB No. 674 Tahun 2026, Lampiran I huruf F",
      url: OFFICIAL_PDF,
      sourceDate: "2026-11-19"
    },
    priorQuestionsForNovelty: recentQuestions,
    requiredOutput: {
      questions: [{
        section: "TWK | TIU | TKP",
        competencyCode: "must exactly match the corresponding target",
        topic: "short topic label",
        question: "complete Indonesian question stem of at least 180 characters",
        options: ["option A","option B","option C","option D","option E"],
        correctIndex: 0,
        explanation: "at least 120 characters",
        distractorAnalysis: ["explanation for first incorrect option","second incorrect option","third incorrect option","fourth incorrect option"],
        difficultyRationale: "at least 60 characters",
        cognitiveDemand: "one allowed code",
        relevanceBasis: "explicit connection to the exact 2026 competency, at least 50 characters"
      }]
    }
  };

  const generated = await askModel(GENERATION_MODEL, generationPrompt, JSON.stringify(request), 16000);
  if (!Array.isArray(generated.questions) || generated.questions.length !== targets.length) {
    fail("Generator did not return exactly four candidate questions.");
  }

  const candidates = generated.questions;
  const candidateStems = new Set(knownStems);
  for (let index = 0; index < candidates.length; index++) {
    const errors = validateCandidate(candidates[index], targets[index], candidateStems);
    if (errors.length) fail("Candidate " + index + " rejected: " + errors.join("; "));
    candidateStems.add(normalize(candidates[index].question));
  }

  const reviewPrompt = [
    "Anda penelaah independen kedua untuk soal latihan SKD CPNS. Jangan mempercayai kunci dari pembuat.",
    "Kerjakan setiap butir dari awal, uji kelima opsi, dan tentukan sendiri jawaban yang benar.",
    "Untuk TIU hitung ulang setiap hubungan, angka, satuan dan syarat; untuk TWK/TKP periksa hanya berdasarkan premis dan kompetensi yang disebut.",
    "Tolak butir bila ada opsi kedua yang masuk akal sebagai jawaban terbaik, premis kurang, kunci salah, analisis pengecoh keliru, tidak benar-benar Sangat Advance, atau di luar kisi-kisi 2026.",
    "Keluaran JSON harus memuat approved true/false dan items berisi index, approved, verifiedCorrectIndex, ambiguous, sourceAligned, difficultyVerified, originalityVerified, issues.",
    "Hanya setujui bila seluruh kriteria terpenuhi; jangan memperbaiki soal secara diam-diam. Jika salah, tolak."
  ].join(" ");

  const reviewed = await askModel(
    REVIEW_MODEL,
    reviewPrompt,
    JSON.stringify({ officialSource: OFFICIAL_PDF, targets: targets, questions: candidates }),
    10000
  );
  if (reviewed.approved !== true || !Array.isArray(reviewed.items) || reviewed.items.length !== candidates.length) {
    fail("Independent second-model review did not approve the full batch.");
  }
  for (let index = 0; index < candidates.length; index++) {
    const review = reviewed.items.find(item => item.index === index);
    if (!review || review.approved !== true ||
        review.verifiedCorrectIndex !== candidates[index].correctIndex ||
        review.ambiguous !== false || review.sourceAligned !== true ||
        review.difficultyVerified !== true || review.originalityVerified !== true ||
        (Array.isArray(review.issues) && review.issues.length > 0)) {
      fail("Second-model review rejected candidate " + index + ".");
    }
  }

  const titles = {
    TWK: "Tes Wawasan Kebangsaan",
    TIU: "Tes Intelegensia Umum",
    TKP: "Tes Karakteristik Pribadi"
  };
  const nextNumbers = {};
  for (const section of ["TWK","TIU","TKP"]) {
    nextNumbers[section] = Math.max(
      0,
      ...(feed.questions || []).filter(question => question.section === section)
        .map(question => Number(question.num) || 0)
    );
  }
  let idNumber = nextIdNumber(feed.questions || []);

  const additions = candidates.map(question => {
    nextNumbers[question.section]++;
    return {
      id: "ONL-" + String(idNumber++).padStart(3, "0"),
      section: question.section,
      sectionTitle: titles[question.section],
      num: nextNumbers[question.section],
      level: "Advance",
      difficultyLabel: "Sangat Advance",
      competencyCode: question.competencyCode,
      topic: question.topic.trim(),
      question: question.question.trim(),
      options: question.options.map(option => option.trim()),
      correctIndex: question.correctIndex,
      explanation: question.explanation.trim(),
      distractorAnalysis: question.distractorAnalysis.map(item => item.trim()),
      difficultyRationale: question.difficultyRationale.trim(),
      cognitiveDemand: question.cognitiveDemand,
      curriculumVersion: CURRICULUM,
      relevanceBasis: question.relevanceBasis.trim(),
      sourceType: "official-current",
      sourceName: "KepmenPANRB No. 674 Tahun 2026, Lampiran I huruf F",
      sourceUrl: OFFICIAL_PDF,
      sourceDate: "2026-11-19",
      verifiedAt: verifiedAt,
      revalidateBy: revalidateBy,
      rightsStatus: "original",
      reviewed: true,
      reviewStatus: "automated-verified",
      reviewMethod: "independent-model-review",
      reviewEvidence: "Generated by " + GENERATION_MODEL + " and independently evaluated by " + REVIEW_MODEL + "; answer key, five options, syllabus alignment, originality, and difficulty passed a second review."
    };
  });

  // Existing question text, options, explanations, keys and IDs remain untouched.
  // Only verification dates are refreshed after confirming the official source remains in force.
  for (const question of feed.questions || []) {
    if (retired.has(question.id)) continue;
    question.verifiedAt = verifiedAt;
    question.revalidateBy = revalidateBy;
  }
  feed.questions.push(...additions);
  feed.updatedAt = today.toISOString();
  feed.policy = feed.policy || {};
  feed.policy.verifiedAt = verifiedAt;
  feed.policy.revalidateBy = revalidateBy;
  feed.policy.lastAutomatedGenerationAt = today.toISOString();
  feed.policy.lastAutomatedGenerationModel = GENERATION_MODEL;
  feed.policy.lastIndependentReviewModel = REVIEW_MODEL;
  feed.policy.lastAutomatedGenerationCount = additions.length;
  feed.policy.lastAutomatedGenerationSource = OFFICIAL_PAGE;

  fs.writeFileSync(FEED_PATH, JSON.stringify(feed, null, 2) + "\n", "utf8");
  console.log("Official JDIH record confirmed as Berlaku.");
  console.log("Added four questions: " + additions.map(question => question.id + " " + question.competencyCode).join(", "));
  console.log("Published question content, options, explanations and keys were preserved.");
  console.log("Active online feed now contains " + (active.length + additions.length) + " questions.");
}

main().catch(error => {
  console.error(error && error.stack ? error.stack : String(error));
  process.exit(1);
});
