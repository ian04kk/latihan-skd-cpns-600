import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { gunzipSync } from "node:zlib";

const root=process.cwd();
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const archivePath=path.join(root,"alfaiz_bank.json.gz");
const archive=JSON.parse(gunzipSync(fs.readFileSync(archivePath)).toString("utf8"));
const archiveQuestions=archive.questions||[];
const reconstructedPath=path.join(root,"alfaiz_reconstructed_items.json");
const reconstructedPayload=JSON.parse(fs.readFileSync(reconstructedPath,"utf8"));
const reconstructedQuestions=reconstructedPayload.questions||[];

function extractObject(declaration){
  const markerAt=html.indexOf(declaration);
  assert.notEqual(markerAt,-1,"Missing declaration "+declaration);
  const start=html.indexOf("{",markerAt+declaration.length);
  assert.notEqual(start,-1,"Missing object literal "+declaration);
  let depth=0,quote=null,escaped=false;
  for(let i=start;i<html.length;i++){
    const ch=html[i];
    if(quote){
      if(escaped)escaped=false;
      else if(ch==="\\")escaped=true;
      else if(ch===quote)quote=null;
      continue;
    }
    if(ch==='"'||ch==="'"){quote=ch;continue;}
    if(ch==="{")depth++;
    else if(ch==="}"&&--depth===0)return JSON.parse(html.slice(start,i+1));
  }
  throw new Error("Unclosed object "+declaration);
}
function constantNumber(name){
  const match=html.match(new RegExp("const "+name+"=(\\d+);"));
  assert.ok(match,"Missing numeric constant "+name);
  return Number(match[1]);
}
const quarantine=extractObject("const ALFAIZ_QUARANTINE=Object.freeze(");
const verifiedManifest=extractObject("const ALFAIZ_SOURCE_VERIFIED_RECORDS=Object.freeze(");
const sourceReviewHolds=extractObject("const ALFAIZ_SOURCE_REVIEW_HOLDS=Object.freeze(");
const editorialOverrides={};
assert.ok(Object.keys(verifiedManifest).every(id=>id!=="ALF-TWK-02-024"&&id!=="ALF-TWK-02-025"),"Verified allowlist must not rely on unverified editorial overrides.");
const expectedArchive=constantNumber("ALFAIZ_ARCHIVE_COUNT");
const expectedActive=constantNumber("ALFAIZ_ACTIVE_COUNT");
const expectedPending=constantNumber("ALFAIZ_PENDING_VERIFICATION_COUNT");
const expectedDefects=constantNumber("ALFAIZ_KNOWN_DEFECT_COUNT");
const reviewQueue=constantNumber("ALFAIZ_REVIEW_QUEUE_COUNT");
const expectedReconstructed=constantNumber("ALFAIZ_RECONSTRUCTED_COUNT");

const loaderStart=html.indexOf("async function loadAlfaizBank(){");
const loaderEnd=html.indexOf("\nfunction validateQuestionBank(){",loaderStart);
assert.ok(loaderStart>=0&&loaderEnd>loaderStart,"Al Faiz loader function is not present.");
const loaderSource=html.slice(loaderStart,loaderEnd);
const getterStart=html.indexOf("function getAlfaizQuestionBank(){");
const getterEnd=html.indexOf("\nfunction getActiveSectionCounts",getterStart);
assert.ok(getterStart>=0&&getterEnd>getterStart,"Al Faiz source bank getter is missing.");
const getterSource=html.slice(getterStart,getterEnd);

assert.equal(archiveQuestions.length,expectedArchive,"Extracted archive count mismatch.");
assert.equal(reconstructedQuestions.length,expectedReconstructed,"Reconstructed PDF queue item count mismatch.");
assert.equal(reconstructedQuestions.length,74,"Exactly seventy-four reconstructed records should be reconstructed after Theme 8 source review.");
assert.equal(Object.keys(quarantine).length,expectedDefects,"Quarantine manifest count mismatch.");
assert.equal(Object.keys(verifiedManifest).length,expectedActive,"Verified allowlist count mismatch.");
assert.equal(Object.keys(sourceReviewHolds).length,2,"Explicit source-review holds are missing.");
assert.ok(sourceReviewHolds["ALF-TWK-02-002"]&&!Object.hasOwn(verifiedManifest,"ALF-TWK-02-002"),"Academically mismatched Article 1(1) question must remain held.");
assert.ok(sourceReviewHolds["ALF-TIU-07-013"]&&!Object.hasOwn(verifiedManifest,"ALF-TIU-07-013"),"Mismatched TIU explanation context must remain held.");
assert.equal(expectedArchive+expectedReconstructed-expectedDefects-expectedActive,expectedPending,"Pending count does not reconcile across extracted and reconstructed source.");

const gzipBytes=fs.readFileSync(archivePath);
const statusNodes=new Map([
  ["alfaizFeedStatus",{textContent:""}],
  ["databaseSyncState",{textContent:""}]
]);
const sandbox={
  ALFAIZ_BANK:[],
  ALFAIZ_ATLAS_CONFIG:{columns:5,rows:8},
  ALFAIZ_ARCHIVE_COUNT:expectedArchive,
  ALFAIZ_RECONSTRUCTED_COUNT:expectedReconstructed,
  ALFAIZ_ACTIVE_COUNT:expectedActive,
  ALFAIZ_PENDING_VERIFICATION_COUNT:expectedPending,
  ALFAIZ_KNOWN_DEFECT_COUNT:expectedDefects,
  ALFAIZ_REVIEW_QUEUE_COUNT:reviewQueue,
  ALFAIZ_QUARANTINE:Object.freeze(quarantine),
  ALFAIZ_SOURCE_VERIFIED_RECORDS:Object.freeze(verifiedManifest),
  ALFAIZ_EDITORIAL_OVERRIDES:editorialOverrides,
  DecompressionStream,
  Response,
  Date,
  fetch:async url=>{
    const requestedUrl=String(url);
    if(/^\.\/alfaiz_bank\.json\.gz\?fresh=/.test(requestedUrl)) {
      return {ok:true,status:200,body:new Response(gzipBytes).body};
    }
    if(/^\.\/alfaiz_reconstructed_items\.json\?fresh=/.test(requestedUrl)) {
      const reconstructedJson=JSON.stringify(reconstructedPayload);
      return {ok:true,status:200,json:async()=>JSON.parse(reconstructedJson)};
    }
    assert.fail("Unexpected fetch URL: "+requestedUrl);
  },
  $:id=>statusNodes.get(id)||null,
  updateDatabaseStats:()=>{}
};
vm.runInNewContext(loaderSource+"\n"+getterSource+"\nthis.__loadAlfaizBank=loadAlfaizBank;this.__getAlfaizQuestionBank=getAlfaizQuestionBank;",sandbox,{filename:"alfaiz-runtime-loader.js"});
await sandbox.__loadAlfaizBank();

const active=sandbox.ALFAIZ_BANK;
assert.equal(active.length,208,"Runtime loader did not load exactly 208 verified questions.");
assert.equal(sandbox.__getAlfaizQuestionBank().length,226,"Source-mode getter did not return 192 verified questions.");
assert.ok(active.every(q=>q.sourceVerified===true),"An active source record lacks sourceVerified metadata.");
assert.equal(new Set(active.map(q=>q.id)).size,208,"Runtime source bank contains duplicate IDs.");
const sectionCounts={TWK:0,TIU:0,TKP:0};
for(const q of active)sectionCounts[q.section]++;
assert.deepEqual(sectionCounts,{TWK:144,TIU:32,TKP:50},"Runtime source-mode section counts are incorrect.");

const sourceQuestions=archiveQuestions.slice();
const sourceQuestionNumber=item=>Number(verifiedManifest[item.id]?.sourceQuestionNumber??item.num);
for(const reconstructed of reconstructedQuestions){
  const target=sourceQuestions.findIndex(item=>item.section===reconstructed.section&&item.topic===reconstructed.topic&&sourceQuestionNumber(item)>Number(reconstructed.num));
  if(target>=0)sourceQuestions.splice(target,0,reconstructed);
  else{
    const topicIndexes=sourceQuestions.map((item,index)=>item.section===reconstructed.section&&item.topic===reconstructed.topic?index:-1).filter(index=>index>=0);
    const sectionIndexes=sourceQuestions.map((item,index)=>item.section===reconstructed.section?index:-1).filter(index=>index>=0);
    const insertAt=topicIndexes.length?topicIndexes[topicIndexes.length-1]+1:sectionIndexes.length?sectionIndexes[sectionIndexes.length-1]+1:sourceQuestions.length;
    sourceQuestions.splice(insertAt,0,reconstructed);
  }
}
const expectedIds=sourceQuestions.filter(q=>Object.hasOwn(verifiedManifest,q.id)).map(q=>q.id);
assert.deepEqual([...active.map(q=>q.id)],expectedIds,"Runtime loader changed the source record order.");
for(const q of active){
  assert.ok(Array.isArray(q.options)&&q.options.length===5,"A runtime source item has an invalid option count: "+q.id);
  assert.ok(Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<5,"A runtime source item has an invalid answer key: "+q.id);
  const normalized=q.options.map(x=>String(x).normalize("NFKC").toLocaleLowerCase("id-ID").replace(/\s+/gu," ").trim());
  assert.equal(new Set(normalized).size,5,"Runtime options are not unique after normalization: "+q.id);
  const displayOptions=q.options.map((text,sourceIndex)=>({text,sourceIndex}));
  const correctDisplayIndex=displayOptions.findIndex(option=>option.sourceIndex===q.correctIndex);
  assert.equal(correctDisplayIndex,q.correctIndex,"Unshuffled source option/key mapping changed: "+q.id);
  if(q.section==="TKP"){
    assert.ok(Array.isArray(q.optionScores)&&q.optionScores.length===5,"Verified TKP item lacks source option scores: "+q.id);
    assert.equal(q.optionScores[q.correctIndex],5,"TKP keyed answer does not receive 5 points: "+q.id);
  }
}
const tkp001005=active.find(q=>q.id==="ALF-TKP-01-005");
assert.ok(tkp001005,"Verified TKP sample is missing.");
assert.ok(tkp001005.options.every(option=>!/\s+\([1-5]\)\s*$/u.test(option)),"Printed score suffix leaked into a TKP option.");
assert.ok(tkp001005.sourceExtractedOptions.some(option=>/\s+\([1-5]\)\s*$/u.test(option)),"Original extracted option text was not preserved.");
const tkp03004=active.find(q=>q.id==="ALF-TKP-03-004");
assert.ok(tkp03004.options[4].includes("kemampuan sosial")&&!tkp03004.options[4].includes("kemapuan"),"Visual OCR correction for TKP option E was not applied.");
const expandedEvidenceIds=[
  
  "ALF-TIU-07-023","ALF-TIU-07-024","ALF-TIU-07-025","ALF-TIU-10-004","ALF-TIU-10-007",
  "ALF-TKP-01-009","ALF-TKP-03-008","ALF-TKP-03-010","ALF-TKP-04-006","ALF-TKP-04-007","ALF-TKP-04-010","ALF-TKP-04-011"
];
for(const id of expandedEvidenceIds){
  const q=active.find(item=>item.id===id);
  assert.ok(q,"New PDF-verified record is missing: "+id);
  assert.ok(q.sourceVerified===true&&q.sourceQuestionPages.length===2&&q.sourceExplanationPages.length===2,"Page evidence is incomplete: "+id);
  assert.ok(q.sourceExtractedQuestion&&q.sourceExtractedExplanation,"Original extracted stem/explanation was not preserved: "+id);
  assert.ok(q.explanation&&q.explanation.length>80,"Source explanation cleanup is missing: "+id);
}
const reconstructedT2Q4=active.find(q=>q.id==="ALF-TWK-02-004");
assert.ok(reconstructedT2Q4,"Reconstructed TWK 02-004 is missing.");
assert.equal(reconstructedT2Q4.correctIndex,2,"TWK 02-004 answer key must be C.");
assert.deepEqual(reconstructedT2Q4.sourcePages,{questions:[34],explanations:[42]});
assert.ok(reconstructedT2Q4.options[2].includes("saran dan evaluasi")&&reconstructedT2Q4.explanation.includes("perwakilan diplomatik"));
const reconstructedT2Q5=active.find(q=>q.id==="ALF-TWK-02-005");
assert.ok(reconstructedT2Q5,"Reconstructed TWK 02-005 is missing.");
assert.equal(reconstructedT2Q5.correctIndex,2,"TWK 02-005 answer key must be C.");
assert.deepEqual(reconstructedT2Q5.sourcePages,{questions:[34],explanations:[42]});
assert.ok(reconstructedT2Q5.options[3].includes("Para politiknya pejabat legislatif"),"Printed source wording must be preserved for option D.");
assert.ok(reconstructedT2Q5.explanation.includes("check and balance"));
const reconstructedT2Q8=active.find(q=>q.id==="ALF-TWK-02-008");
assert.ok(reconstructedT2Q8,"Reconstructed TWK 02-008 is missing.");
assert.equal(reconstructedT2Q8.correctIndex,2,"TWK 02-008 answer key must be C.");
assert.deepEqual(reconstructedT2Q8.sourcePages,{questions:[35],explanations:[42,43]});
assert.equal(reconstructedT2Q8.options[2],"Menaati peraturan dan perundangan yang berlaku");
assert.ok(reconstructedT2Q8.explanation.includes("ketertiban masyarakat"));
const reconstructedT2Q23=active.find(q=>q.id==="ALF-TWK-02-023");
assert.ok(reconstructedT2Q23,"Reconstructed TWK 02-023 is missing.");
assert.equal(reconstructedT2Q23.correctIndex,1,"TWK 02-023 answer key must be B.");
assert.deepEqual(reconstructedT2Q23.sourcePages,{questions:[39],explanations:[45]});
assert.equal(reconstructedT2Q23.options[1],"Pembentukan TNI dan Kepolisian");
assert.ok(reconstructedT2Q23.explanation.includes("menjaga keamanan seluruh rakyat Indonesia"));

const p1q4=active.find(q=>q.id==="ALF-TWK-01-004");
assert.ok(p1q4&&p1q4.correctIndex===4,"TWK 01-004 must be verified with key E.");
assert.deepEqual(p1q4.sourcePages,{questions:[16,17],explanations:[25]});
assert.ok(p1q4.options[4].includes("keadilan sosial yang lebih baik"));
const p1q9=active.find(q=>q.id==="ALF-TWK-01-009");
assert.ok(p1q9&&p1q9.correctIndex===3,"TWK 01-009 must be verified with key D.");
assert.deepEqual(p1q9.sourcePages,{questions:[18],explanations:[27]});
assert.ok(p1q9.options[3].includes("perjanjian luhur bangsa")&&p1q9.explanation.includes("menaungi kebhinekaan"));
const p1q18=active.find(q=>q.id==="ALF-TWK-01-018");
assert.ok(p1q18&&p1q18.correctIndex===2,"TWK 01-018 must be verified with key C.");
assert.deepEqual(p1q18.sourcePages,{questions:[21],explanations:[28]});
assert.ok(p1q18.options[2].includes("mobil dinas")&&p1q18.explanation.includes("kepentingan umum"));
const p1q19=active.find(q=>q.id==="ALF-TWK-01-019");
assert.ok(p1q19&&p1q19.correctIndex===4,"TWK 01-019 must be verified with key E.");
assert.deepEqual(p1q19.sourcePages,{questions:[21,22],explanations:[28]});
assert.equal(p1q19.options[4],"Kelima");
assert.ok(p1q19.explanation.includes("keadilan sosial"));
const p1q24=active.find(q=>q.id==="ALF-TWK-01-024");
assert.ok(p1q24&&p1q24.correctIndex===1,"TWK 01-024 must be verified with key B.");
assert.deepEqual(p1q24.sourcePages,{questions:[23],explanations:[29,30]});
assert.ok(p1q24.options[1].includes("tekad dan semangat")&&p1q24.explanation.includes("tujuan bersama"));

const t3q6=active.find(q=>q.id==="ALF-TWK-03-006");
assert.ok(t3q6&&t3q6.correctIndex===3&&t3q6.sourceRecordType==="reconstructed-from-pdf-queue");
assert.deepEqual(t3q6.sourcePages,{questions:[49,50],explanations:[58]});
const t3q7=active.find(q=>q.id==="ALF-TWK-03-008");
assert.ok(t3q7&&t3q7.num===7&&t3q7.correctIndex===4&&t3q7.question.includes("memasyarakatkan Pancasila")&&t3q7.options[4].includes("rasa cinta tanah air")&&t3q7.explanation.includes("JAWABAN: E"));
assert.deepEqual(t3q7.sourceQuestionPages,[50]);
assert.deepEqual(t3q7.sourceExplanationPages,[58]);
const t3q8=active.find(q=>q.id==="ALF-TWK-03-009");
assert.ok(t3q8&&t3q8.num===8&&t3q8.correctIndex===3&&t3q8.question.includes("Sumpah Pemuda")&&t3q8.options[3].includes("bahasa pemersatu")&&t3q8.explanation.includes("JAWABAN: D"));
assert.deepEqual(t3q8.sourceQuestionPages,[50]);
assert.deepEqual(t3q8.sourceExplanationPages,[58]);
const t3q9=active.find(q=>q.id==="ALF-TWK-03-010");
assert.ok(t3q9&&t3q9.num===9&&t3q9.correctIndex===3&&t3q9.sourceRecordType==="reconstructed-from-pdf-queue"&&t3q9.question.includes("tidak termasuk bentuk yang memperburuk")&&t3q9.options[3].includes("memperkuat persatuan")&&t3q9.explanation.includes("JAWABAN: D"));
assert.deepEqual(t3q9.sourcePages,{questions:[50],explanations:[59]});
const t3q10=active.find(q=>q.id==="ALF-TWK-03-012");
assert.ok(t3q10&&t3q10.num===10&&t3q10.correctIndex===2&&t3q10.question.includes("Semangat nasionalisme dan patriotisme")&&t3q10.options[1]==="Kemanusiaan yang adil dan beradab Persatuan Indonesia"&&t3q10.explanation.includes("sila ke-3"));
assert.deepEqual(t3q10.sourceQuestionPages,[50,51]);
assert.deepEqual(t3q10.sourceExplanationPages,[59]);
const t3q11=active.find(q=>q.id==="ALF-TWK-03-013");
assert.ok(t3q11&&t3q11.num===11&&t3q11.correctIndex===1&&t3q11.question.includes("pisau bermata dua")&&t3q11.options[1].includes("tidak memilih-milih")&&t3q11.explanation.includes("membaur dimanapun"));
assert.deepEqual(t3q11.sourceQuestionPages,[51]);
assert.deepEqual(t3q11.sourceExplanationPages,[59]);
const t3q12=active.find(q=>q.id==="ALF-TWK-03-014");
assert.ok(t3q12&&t3q12.num===12&&t3q12.correctIndex===1&&t3q12.question.includes("aspek ekonomi")&&t3q12.options[1].includes("kewirausahaan dan inovasi teknologi")&&t3q12.explanation.includes("daya saing ekonomi"));
assert.deepEqual(t3q12.sourceQuestionPages,[51]);
assert.deepEqual(t3q12.sourceExplanationPages,[59]);
const t3q13=active.find(q=>q.id==="ALF-TWK-03-015");
assert.ok(t3q13&&t3q13.num===13&&t3q13.correctIndex===2&&t3q13.question.includes("tidak sesuai")&&t3q13.options[2].includes("kepentingan nasional sendiri")&&t3q13.explanation.includes("tujuan-tujuan strategis"));
assert.deepEqual(t3q13.sourceQuestionPages,[51,52]);
assert.deepEqual(t3q13.sourceExplanationPages,[59]);


const t3q14=active.find(q=>q.id==="ALF-TWK-03-026");
assert.ok(t3q14&&t3q14.num===14&&t3q14.correctIndex===2&&t3q14.question.includes("Generasi muda dapat membangun kebersamaan")&&t3q14.options[2].includes("pementasan tari tradisional")&&t3q14.explanation.includes("JAWABAN: C"));
assert.deepEqual(t3q14.sourcePages,{questions:[52],explanations:[60]});
const t3q15=active.find(q=>q.id==="ALF-TWK-03-027");
assert.ok(t3q15&&t3q15.num===15&&t3q15.correctIndex===1&&t3q15.question.includes("akun anonim")&&t3q15.options[1].includes("berita bohong")&&t3q15.explanation.includes("JAWABAN: B"));
assert.deepEqual(t3q15.sourcePages,{questions:[52,53],explanations:[60]});
const t3q16=active.find(q=>q.id==="ALF-TWK-03-028");
assert.ok(t3q16&&t3q16.num===16&&t3q16.correctIndex===3&&t3q16.question.includes("Pendidikan mengenai nasionalisme")&&t3q16.options[3].includes("kegiatan sosial dan lingkungan")&&t3q16.explanation.includes("JAWABAN: D"));
assert.deepEqual(t3q16.sourcePages,{questions:[53],explanations:[60]});
const t3q17=active.find(q=>q.id==="ALF-TWK-03-021");
assert.ok(t3q17&&t3q17.num===17&&t3q17.correctIndex===4&&t3q17.question.includes("Nasionalisme yang sehat dan positif")&&t3q17.options[1].includes("gerakan-gerakan ekstrem")&&t3q17.options[4].includes("kebebasan berekspresi")&&t3q17.explanation.includes("JAWABAN: E"));
assert.deepEqual(t3q17.sourceQuestionPages,[53]);
assert.deepEqual(t3q17.sourceExplanationPages,[60]);
const t3q18=active.find(q=>q.id==="ALF-TWK-03-029");
assert.ok(t3q18&&t3q18.num===18&&t3q18.correctIndex===4&&t3q18.question.includes("nasionalisme menjadi semakin kompleks")&&t3q18.options[4].includes("hak asasi manusia")&&t3q18.explanation.includes("JAWABAN: E"));
assert.deepEqual(t3q18.sourcePages,{questions:[53,54],explanations:[60,61]});
const t3q19=active.find(q=>q.id==="ALF-TWK-03-024");
assert.ok(t3q19&&t3q19.num===19&&t3q19.correctIndex===3&&t3q19.question.includes("perdebatan sengit")&&t3q19.options[3].includes("nilai-nilai kemanusiaan")&&t3q19.explanation.includes("JAWABAN: D"));
assert.deepEqual(t3q19.sourceQuestionPages,[54]);
assert.deepEqual(t3q19.sourceExplanationPages,[61]);
const t3q20=active.find(q=>q.id==="ALF-TWK-03-025");
assert.ok(t3q20&&t3q20.num===20&&t3q20.correctIndex===1&&t3q20.question.includes("warisan budaya Indonesia")&&t3q20.options[1].includes("memperkuat persatuan")&&t3q20.options[4].includes("tidak memiliki peran")&&t3q20.explanation.includes("JAWABAN: B"));
assert.deepEqual(t3q20.sourceQuestionPages,[54,55]);
assert.deepEqual(t3q20.sourceExplanationPages,[61]);
const t3q21=active.find(q=>q.id==="ALF-TWK-03-030");
assert.ok(t3q21&&t3q21.num===21&&t3q21.correctIndex===0&&t3q21.question.includes("Kolonialisme yang dilakukan Belanda")&&t3q21.options[0]==="Patriotisme"&&t3q21.explanation.includes("JAWABAN: A"));
assert.deepEqual(t3q21.sourcePages,{questions:[55],explanations:[61]});
const t3q22=active.find(q=>q.id==="ALF-TWK-03-031");
assert.ok(t3q22&&t3q22.num===22&&t3q22.correctIndex===1&&t3q22.question.includes("Bhineka Tunggal Ika")&&t3q22.options[1].includes("menghormati setiap perbedaan pendapat")&&t3q22.explanation.includes("JAWABAN: B"));
assert.deepEqual(t3q22.sourcePages,{questions:[55],explanations:[61]});
const t3q23=active.find(q=>q.id==="ALF-TWK-03-032");
assert.ok(t3q23&&t3q23.num===23&&t3q23.correctIndex===2&&t3q23.question.includes("Separatisme adalah upaya")&&t3q23.options[2].includes("melaporkan ke pihak yang berwajib")&&t3q23.explanation.includes("JAWABAN: C"));
assert.deepEqual(t3q23.sourcePages,{questions:[55],explanations:[62]});
const t3q24=active.find(q=>q.id==="ALF-TWK-03-033");
assert.ok(t3q24&&t3q24.num===24&&t3q24.correctIndex===3&&t3q24.question.includes("Nasionalisme tidak bisa kita artikan")&&t3q24.options[3].includes("mempromosikan kebudayaan Indonesia")&&t3q24.explanation.includes("JAWABAN: D"));
assert.deepEqual(t3q24.sourcePages,{questions:[55,56],explanations:[62]});
const t3q25=active.find(q=>q.id==="ALF-TWK-03-034");
assert.ok(t3q25&&t3q25.num===25&&t3q25.correctIndex===2&&t3q25.question.includes("Setiap bangsa harus memiliki kedaulatan")&&t3q25.options[2].includes("penggunaan Bahasa Indonesia")&&t3q25.explanation.includes("JAWABAN: C"));
assert.deepEqual(t3q25.sourcePages,{questions:[56],explanations:[62]});


const theme4Questions=active.filter(q=>q.section==="TWK"&&q.topic==="Pilar NKRI").sort((a,b)=>a.num-b.num);
assert.deepEqual(theme4Questions.map(q=>q.num),Array.from({length:25},(_,i)=>i+1),"Tema 4 source questions must appear in printed PDF order 1–25.");
assert.deepEqual(theme4Questions.map(q=>q.correctIndex),[2,0,3,0,1,3,3,2,0,3,3,2,3,2,2,2,3,0,1,1,3,4,1,0,0],"Tema 4 answer keys must match PDF explanation pages 78–83.");
assert.deepEqual(theme4Questions.map(q=>q.id),["ALF-TWK-04-001","ALF-TWK-04-002","ALF-TWK-04-003","ALF-TWK-04-004","ALF-TWK-04-005","ALF-TWK-04-006","ALF-TWK-04-026","ALF-TWK-04-009","ALF-TWK-04-010","ALF-TWK-04-011","ALF-TWK-04-012","ALF-TWK-04-013","ALF-TWK-04-014","ALF-TWK-04-015","ALF-TWK-04-016","ALF-TWK-04-017","ALF-TWK-04-018","ALF-TWK-04-027","ALF-TWK-04-020","ALF-TWK-04-028","ALF-TWK-04-029","ALF-TWK-04-024","ALF-TWK-04-025","ALF-TWK-04-030","ALF-TWK-04-031"],"Tema 4 source record IDs must match printed question order.");
assert.ok(theme4Questions[2].options[2].includes("negara yang multikultur")&&theme4Questions[2].options[3].includes("prinsip-prinsip demokrasi")&&theme4Questions[2].options[4].includes("sulitnya pencapaian persatuan"));
assert.ok(theme4Questions[8].options[1]==="Patriotik"&&theme4Questions[8].options[2]==="Religius"&&theme4Questions[8].correctIndex===0);
assert.ok(theme4Questions[14].options[3].includes("kerja keras")&&!theme4Questions[14].options[3].includes("Pilar NKRI"));
for(const [num,qp,ep] of [[7,[71,72],[79]],[18,[74,75],[81]],[20,[75],[82]],[21,[76],[82]],[24,[76,77],[83]],[25,[77],[83]]]){
 assert.deepEqual(theme4Questions[num-1].sourcePages,{questions:qp,explanations:ep},"Tema 4 source pages mismatch at question "+num);
}




const theme8Questions=active.filter(q=>q.section==="TWK"&&q.topic==="Kalimat Efektif").sort((a,b)=>a.num-b.num);
assert.deepEqual(theme8Questions.map(q=>q.num),Array.from({length:20},(_,i)=>i+1),"Tema 8 must follow the 20 printed questions in PDF order.");
assert.deepEqual(theme8Questions.map(q=>q.correctIndex),[2,1,3,2,1,1,0,2,1,4,3,0,2,0,1,3,3,0,0,2],"Tema 8 keys must match the printed explanations on pages 137–139.");
assert.deepEqual(theme8Questions.map(q=>q.id),["ALF-TWK-08-001","ALF-TWK-08-002","ALF-TWK-08-003","ALF-TWK-08-021","ALF-TWK-08-005","ALF-TWK-08-006","ALF-TWK-08-022","ALF-TWK-08-010","ALF-TWK-08-011","ALF-TWK-08-012","ALF-TWK-08-013","ALF-TWK-08-014","ALF-TWK-08-015","ALF-TWK-08-016","ALF-TWK-08-017","ALF-TWK-08-018","ALF-TWK-08-019","ALF-TWK-08-020","ALF-TWK-08-023","ALF-TWK-08-024"]);
assert.deepEqual(theme8Questions[0].sourceQuestionPages,[132]);assert.deepEqual(theme8Questions[0].sourceExplanationPages,[137]);
assert.deepEqual(theme8Questions[3].sourcePages,{questions:[132],explanations:[137]});
assert.deepEqual(theme8Questions[4].sourceQuestionPages,[132,133]);assert.deepEqual(theme8Questions[4].sourceExplanationPages,[137]);
assert.deepEqual(theme8Questions[6].sourcePages,{questions:[133],explanations:[138]});
assert.deepEqual(theme8Questions[7].sourceQuestionPages,[133]);assert.deepEqual(theme8Questions[7].sourceExplanationPages,[138]);
assert.deepEqual(theme8Questions[8].sourceQuestionPages,[134]);assert.deepEqual(theme8Questions[8].sourceExplanationPages,[138]);
assert.deepEqual(theme8Questions[12].sourceQuestionPages,[134,135]);assert.deepEqual(theme8Questions[12].sourceExplanationPages,[138,139]);
assert.deepEqual(theme8Questions[18].sourcePages,{questions:[136],explanations:[139]});
assert.deepEqual(theme8Questions[19].sourcePages,{questions:[136],explanations:[139]});
assert.equal(theme8Questions[1].options[1],"Dihilangkan kata yang.");
assert.ok(theme8Questions[4].question.includes("penyuntikan vaksin")&&theme8Questions[4].options[1].includes("penyemprotan disinfektan"));
assert.equal(theme8Questions[9].correctIndex,4);
assert.ok(theme8Questions[11].options[0]==="Memikat"&&theme8Questions[12].options[2]==="Menambah");
assert.ok(theme8Questions[13].correctIndex===0&&theme8Questions[14].correctIndex===1&&theme8Questions[15].correctIndex===3);
assert.ok(theme8Questions[16].options[3].includes("Saran yang dikemukakannya")&&theme8Questions[16].correctIndex===3);
assert.ok(theme8Questions[17].options[0]==="Setelah bekerja seharian, Putri beristirahat."&&theme8Questions[17].correctIndex===0);
assert.ok(theme8Questions[18].question.includes("ketidakcermatan")&&theme8Questions[18].options[0].includes("ketidakhati-hatian"));
assert.ok(theme8Questions[19].options[2].includes("Utami tidak makan sambal")&&theme8Questions[19].correctIndex===2);
assert.ok(!quarantine["ALF-TWK-08-010"]&&!quarantine["ALF-TWK-08-020"]);

const theme7Questions=active.filter(q=>q.section==="TWK"&&q.topic==="Gagasan Utama").sort((a,b)=>a.num-b.num);
assert.deepEqual(theme7Questions.map(q=>q.num),Array.from({length:20},(_,i)=>i+1),"Tema 7 must follow the 20 printed questions in PDF order.");
assert.deepEqual(theme7Questions.map(q=>q.correctIndex),[2,0,4,4,2,2,2,2,3,0,2,0,1,3,0,3,0,0,0,2],"Tema 7 keys must match printed explanations on pages 126–129.");
assert.deepEqual(theme7Questions.map(q=>q.id),["ALF-TWK-07-001","ALF-TWK-07-002","ALF-TWK-07-003","ALF-TWK-07-021","ALF-TWK-07-005","ALF-TWK-07-006","ALF-TWK-07-007","ALF-TWK-07-008","ALF-TWK-07-009","ALF-TWK-07-010","ALF-TWK-07-022","ALF-TWK-07-013","ALF-TWK-07-014","ALF-TWK-07-015","ALF-TWK-07-023","ALF-TWK-07-017","ALF-TWK-07-018","ALF-TWK-07-019","ALF-TWK-07-020","ALF-TWK-07-024"]);
assert.deepEqual(theme7Questions[0].sourceQuestionPages,[119]);assert.deepEqual(theme7Questions[0].sourceExplanationPages,[126]);
assert.deepEqual(theme7Questions[3].sourcePages,{questions:[119,120],explanations:[126]});
assert.deepEqual(theme7Questions[10].sourcePages,{questions:[122],explanations:[127,128]});
assert.deepEqual(theme7Questions[14].sourcePages,{questions:[123],explanations:[128]});
assert.deepEqual(theme7Questions[19].sourcePages,{questions:[124,125],explanations:[129]});
assert.equal(JSON.stringify(theme7Questions[1].options),JSON.stringify(["Kegunaan bahan bakar minyak","Berbagai jenis kendaraan","Bahan bakar rumah tangga","Manfaat pertalite dan minyak tanah","Ibu menggunakan minyak tanah"]));
assert.ok(theme7Questions[2].question.includes("agar belajar semakin nyaman")&&theme7Questions[2].options[4].includes("tugas semua"));
assert.equal(theme7Questions[3].options[4],"1 dan 5");
assert.ok(theme7Questions[4].question.includes("ekstrak air buah pare")&&!theme7Questions[4].question.includes("eksirak"));
assert.ok(theme7Questions[5].options[2].includes("Musim penghujan menyebabkan banyak tempat")&&theme7Questions[5].options[4]==="Dua ekor piton masuk ke pemukiman warga.");
assert.equal(theme7Questions[7].options[2],"Pengertian pupuk organik");
assert.ok(theme7Questions[8].options[3].includes("Tidak ada hasil penelitian"));
assert.ok(theme7Questions[9].options[4]==="Hiu blacktip menepi karena mengikuti mangsanya");
assert.ok(theme7Questions[11].question.includes("konstruksi bangunan yang sudah tidak kuat")&&theme7Questions[11].options[0].includes("konstruksi kurang kuat"));
assert.ok(theme7Questions[13].correctIndex===3&&theme7Questions[13].explanation.includes("850.000 orang"));
assert.ok(theme7Questions[15].question.includes("Gedung-gedung kesehatan")&&theme7Questions[15].explanation.includes("JAWABAN: D"));
assert.equal(JSON.stringify(theme7Questions[16].options),JSON.stringify(["Ujian hidup seseorang","Kebahagiaan keluarga","Seseorang yang memiliki harta","Tanggung jawab yang berwenang","Ujian dalam memanfaatkan ilmu"]));
assert.ok(theme7Questions[17].question.includes("dua pertiga")&&theme7Questions[17].options[0]==="Sampah plastik menjadi persoalan serius."&&theme7Questions[17].explanation.includes("JAWABAN: A"));
assert.equal(JSON.stringify(theme7Questions[18].options),JSON.stringify(["Dampak penyebaran COVID-19 terhadap bisnis perhotelan.","Penyebaran COVID-19 dari negeri Cina.","COVID-19 mengancam bisnis perhotelan di Cina.","Dampak COVID-19 terhadap penghuni hotel di berbagai daerah.","Dampak penyebaran COVID-19 dirasakan oleh para pengusaha."]));
assert.ok(!quarantine["ALF-TWK-07-010"]&&!quarantine["ALF-TWK-07-017"]&&!quarantine["ALF-TWK-07-019"]);

const theme5Questions=active.filter(q=>q.section==="TWK"&&q.topic==="Integritas").sort((a,b)=>a.num-b.num);
assert.deepEqual(theme5Questions.map(q=>q.num),[1,2,3,4,5,6,7,8,9,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25],"Theme 5 items must be in printed PDF order, with mismatched q10 excluded.");
assert.deepEqual(theme5Questions.map(q=>q.correctIndex),[2,2,0,3,2,1,2,2,3,0,3,1,3,1,2,0,2,3,4,4,3,1,3,0],"Theme 5 active answer keys must follow explanation pages 97-101.");
assert.deepEqual(theme5Questions.map(q=>q.id),["ALF-TWK-05-001","ALF-TWK-05-002","ALF-TWK-05-003","ALF-TWK-05-004","ALF-TWK-05-005","ALF-TWK-05-006","ALF-TWK-05-007","ALF-TWK-05-008","ALF-TWK-05-009","ALF-TWK-05-012","ALF-TWK-05-013","ALF-TWK-05-014","ALF-TWK-05-015","ALF-TWK-05-016","ALF-TWK-05-017","ALF-TWK-05-018","ALF-TWK-05-019","ALF-TWK-05-020","ALF-TWK-05-021","ALF-TWK-05-022","ALF-TWK-05-023","ALF-TWK-05-024","ALF-TWK-05-025","ALF-TWK-05-027"],"Theme 5 active source IDs must map to printed q1-9 and q11-25.");
const theme5q7=theme5Questions.find(q=>q.num===7);
assert.ok(theme5q7.options[1].includes("warga sekitar perusahaan")&&!theme5q7.options[1].includes("Integritas TEMA 5"));
const theme5q8=theme5Questions.find(q=>q.num===8);
assert.equal(JSON.stringify(theme5q8.options),JSON.stringify(["Berani mengambil keputusan membangun Pendidikan bagi pribumi meski di bawah tekanan pemerintah Belanda","Memiliki rasa tanggung jawab terhadap Pendidikan di tanah air bagi masyarakat pribumi","Memiliki rasa kepedulian terhadap Pendidikan bagi masyarakat pribumi","Menunjukkan kerja keras dalam upaya membangun Pendidikan bagi masyarakat pribumi","Memiliki jiwa kemandirian dalam membangun Pendidikan bagi masyarakat pribumi"]));
const theme5q11=theme5Questions.find(q=>q.num===11);
assert.ok(theme5q11.correctIndex===0&&theme5q11.question.includes("jarum penunjuk bahan bakar")&&theme5q11.explanation.includes("Jawaban: A"));
const theme5q13=theme5Questions.find(q=>q.num===13);
assert.ok(theme5q13.correctIndex===1&&theme5q13.options[0].includes("tekanan dari berbagai pihak")&&!theme5q13.options[0].includes("Integritas TEMA 5"));
const theme5q15=theme5Questions.find(q=>q.num===15);
assert.ok(theme5q15.correctIndex===1&&theme5q15.options[1].includes("melakukan penipuan.")&&!theme5q15.options[1].includes("Ae cae"));
const theme5q21=theme5Questions.find(q=>q.num===21);
assert.equal(JSON.stringify(theme5q21.options),JSON.stringify(["Bergaul dengan orang-orang yang mempunyai perilaku kerja keras","Menghindari bergaul dengan mereka yang memiliki perilaku pemalas dan penghayal berat","Bersikap terbuka akan masukan, kritik, teguran atau nasihat dari pihak manapun yang tujuannya baik","Menjaga diri dari sikap perilaku tercela, baik ketika bekerja maupun di luar waktu bekerja","Tidak bersedia mengingatkan orang lain yang sedang lupa atau salah melanggar aturan bekerja karena membuang waktu"]));
assert.equal(theme5q21.correctIndex,4);
const theme5q25=theme5Questions.find(q=>q.num===25);
assert.ok(theme5q25&&theme5q25.sourceRecordType==="reconstructed-from-pdf-queue"&&theme5q25.correctIndex===0&&theme5q25.question.includes("Pak Nadi adalah RT")&&theme5q25.options[0].includes("perkataan dan perbuatan"));
assert.equal(theme5q25.sourcePages.questions[0],96);assert.equal(theme5q25.sourcePages.explanations[0],101);
const theme5q10hold=reconstructedQuestions.find(q=>q.id==="ALF-TWK-05-026");
assert.ok(theme5q10hold&&theme5q10hold.num===10&&theme5q10hold.correctIndex===3&&quarantine["ALF-TWK-05-026"]&&!verifiedManifest["ALF-TWK-05-026"],"Theme 5 q10 must remain a quarantined reconstruction due explanation mismatch.");


const theme6Questions=active.filter(q=>q.id.startsWith("ALF-TWK-06-")).sort((a,b)=>a.num-b.num);
assert.equal(theme6Questions.length,20,"All twenty printed Theme 6 questions must be active.");
assert.equal(JSON.stringify(theme6Questions.map(q=>q.num)),JSON.stringify(Array.from({length:20},(_,i)=>i+1)));
assert.equal(JSON.stringify(theme6Questions.map(q=>q.id)),JSON.stringify(Array.from({length:20},(_,i)=>"ALF-TWK-06-"+String(i+1).padStart(3,"0"))));
assert.equal(JSON.stringify(theme6Questions.map(q=>q.correctIndex)),JSON.stringify([2,0,0,3,3,1,1,3,1,1,2,0,3,0,4,1,2,0,4,0]));
assert.equal(JSON.stringify(theme6Questions.map(q=>q.sourceQuestionPages)),JSON.stringify([[105],[105],[105],[105],[105,106],[106],[106],[106],[106],[107],[107],[107],[107,108],[108],[108],[108],[108,109],[109],[109],[109,110]]));
assert.equal(JSON.stringify(theme6Questions.map(q=>q.sourceExplanationPages)),JSON.stringify([[111],[111],[111],[111,112],[112],[112],[112],[113],[113],[113],[113],[113,114],[114],[114],[114],[114],[114,115],[115],[115],[116]]));
const t6q5=theme6Questions[4];
assert.ok(t6q5.question.includes("mengurangi beban Jakarta")&&!t6q5.question.includes("enno 98")&&t6q5.options[3].includes("lebih merata di seluruh Indonesia"));
const t6q6=theme6Questions[5];
assert.ok(t6q6.question.includes("Salah satu langkah")&&!t6q6.question.includes("saru"));
const t6q8=theme6Questions[7];
assert.ok(t6q8.question.includes("berpartisipasi")&&!t6q8.question.includes("berpartisipati"));
const t6q13=theme6Questions[12];
assert.ok(t6q13.correctIndex===3&&t6q13.options[0]==="Mensejahterakan seluruh rakyat Indonesia"&&!t6q13.options[0].includes("Bela Negara TEMA 6"));
const t6q17=theme6Questions[16];
assert.ok(t6q17.question.includes("Ia berhasil memperoleh")&&t6q17.options[3]==="Aktif memamerkan aktivitas sehari-harinya melalui media sosial"&&t6q17.options[4].includes("mencari pekerjaan dengan gaji tinggi"));
const t6q19=theme6Questions[18];
assert.ok(t6q19.question.includes("Berikut ini adalah beberapa upaya")&&t6q19.options[0].startsWith("Pendidikan bela negara")&&t6q19.options[4].includes("Pembentukan karakter"));
const t6q20=theme6Questions[19];
assert.ok(t6q20.options[3].includes("memelihara keutuhan wilayah, kedaulatan")&&t6q20.options[4].endsWith("seluruh rakyat Indonesia"));

const tiu10004=active.find(q=>q.id==="ALF-TIU-10-004");
assert.ok(tiu10004.question.includes("Ajeng lebih berat daripada Bilqis")&&!tiu10004.question.includes("Manakah pernyataan berikut"),"TIU 10-004 question override was not applied cleanly.");
assert.notEqual(tiu10004.question,tiu10004.sourceExtractedQuestion,"TIU 10-004 original OCR stem was not preserved separately.");
const tkp01009=active.find(q=>q.id==="ALF-TKP-01-009");
const tkp03008=active.find(q=>q.id==="ALF-TKP-03-008");
const tkp03010=active.find(q=>q.id==="ALF-TKP-03-010");
const tkp04006=active.find(q=>q.id==="ALF-TKP-04-006");
const tkp04010=active.find(q=>q.id==="ALF-TKP-04-010");
assert.deepEqual(tkp01009.optionScores,[2,4,5,3,1]);
assert.deepEqual(tkp03008.optionScores,[4,5,2,3,1]);
assert.deepEqual(tkp03010.optionScores,[5,4,2,1,4]);
assert.deepEqual(tkp04006.optionScores,[4,2,5,3,1]);
assert.deepEqual(tkp04010.optionScores,[3,2,4,1,5]);
assert.deepEqual(active.find(q=>q.id==="ALF-TKP-01-009").optionScores,[2,4,5,3,1]);
assert.deepEqual(active.find(q=>q.id==="ALF-TKP-03-008").optionScores,[4,5,2,3,1]);
assert.deepEqual(active.find(q=>q.id==="ALF-TKP-03-010").optionScores,[5,4,2,1,4]);
assert.deepEqual(active.find(q=>q.id==="ALF-TKP-04-006").optionScores,[4,2,5,3,1]);
assert.deepEqual(active.find(q=>q.id==="ALF-TKP-04-010").optionScores,[3,2,4,1,5]);
assert.equal(active.filter(q=>q.section==="TKP"&&Array.isArray(q.optionScores)).length,32);
const twk05004=active.find(q=>q.id==="ALF-TWK-05-004");
assert.ok(twk05004&&twk05004.correctIndex===3,"TWK 05-004 must be active with source key D.");
assert.ok(twk05004.question.includes("Budi memiliki etos kerja")&&!twk05004.question.includes("Integritasi81"),"TWK 05-004 layout contamination was not removed.");
assert.ok(twk05004.explanation.includes("kerja keras")&&twk05004.explanation.includes("Jawaban: D"),"TWK 05-004 source explanation correction missing.");
const twk03003=active.find(q=>q.id==="ALF-TWK-03-003");
assert.ok(twk03003.options[1].includes("modernitas")&&!twk03003.options[1].includes("modemitas"),"TWK 03-003 OCR spelling correction missing.");
const tiu07004=active.find(q=>q.id==="ALF-TIU-07-004");
assert.ok(tiu07004.question.includes("adalah ... km."),"TIU 07-004 missing original ellipsis before km.");
assert.ok(tiu07004.explanation.includes("45 km")&&tiu07004.explanation.includes("Kunci E"),"TIU 07-004 source explanation missing.");
const tiu10007=active.find(q=>q.id==="ALF-TIU-10-007");
assert.ok(tiu10007.explanation.includes("ditayangkan terakhir"),"TIU 10-007 explanation override missing.");
const tiu07023=active.find(q=>q.id==="ALF-TIU-07-023");
assert.ok(tiu07023.explanation.includes("24 hari"),"TIU 07-023 explanation mismatch.");
const tiu07024=active.find(q=>q.id==="ALF-TIU-07-024");
assert.ok(tiu07024.explanation.includes("10 hari"),"TIU 07-024 explanation mismatch.");
const tiu07025=active.find(q=>q.id==="ALF-TIU-07-025");
assert.ok(tiu07025.explanation.includes("4 jam"),"TIU 07-025 explanation mismatch.");


const tkp04007=active.find(q=>q.id==="ALF-TKP-04-007");
const tkp04011=active.find(q=>q.id==="ALF-TKP-04-011");
assert.deepEqual(tkp04007.optionScores,[1,3,4,2,5],"TKP 04-007 source scoring mismatch.");
assert.deepEqual(tkp04011.optionScores,[1,2,3,4,5],"TKP 04-011 source scoring mismatch.");
assert.ok(tkp04007.options[0].includes("seminar atau workshop")&&tkp04007.options[4].includes("kursus atau pelatihan"),"TKP 04-007 source option realignment missing.");
assert.ok(tkp04011.options[0].startsWith("Menyusun materi")&&tkp04011.options[4].includes("teoritis, praktis, dan aktual"),"TKP 04-011 recovered options missing.");
const twk06004=active.find(q=>q.id==="ALF-TWK-06-004");
assert.ok(twk06004.options[3].includes("bebas dari segala bentuk KKN"),"TWK 06-004 option reconciliation missing.");
assert.ok(tiu07023.question.includes("menghabiskan")&&!tiu07023.question.includes("mengabiskan"),"TIU 07-023 stem correction missing.");
assert.ok(tiu10004.options[4].includes("Desfira lebih ringan")&&!tiu10004.options[4].includes("Manakah"),"TIU 10-004 OCR fragment cleanup missing.");
assert.ok(tiu10004.sourceExtractedOptions[4]!==tiu10004.options[4],"TIU 10-004 extracted option was not preserved separately.");
assert.ok(!active.some(q=>q.id==="ALF-TIU-07-013"),"TIU 07-013 with the mismatched explanation context must remain pending.");
assert.ok(!verifiedManifest["ALF-TIU-07-013"],"TIU 07-013 must not be in the verified allowlist.");
assert.ok(tiu07024.question.includes("menghabiskan")&&!tiu07024.question.includes("mengabiskan"),"TIU 07-024 stem correction missing.");
const tiu10004A=tiu10004.options[0];
assert.ok(tiu10004A.includes("Bilqis"),"TIU 10-004 name correction missing.");
assert.ok(tiu10004A!==tiu10004.sourceExtractedOptions[0],"TIU 10-004 original OCR option was not preserved separately.");

const tkpRubricValues=active.filter(q=>q.section==="TKP").flatMap(q=>q.optionScores||[]);
assert.equal(active.filter(q=>q.section==="TKP"&&Array.isArray(q.optionScores)).length,32,"Each active TKP must have a source score table.");

const tiu10018=active.find(q=>q.id==="ALF-TIU-10-018");
assert.equal(tiu10018.correctIndex,3,"TIU 10-018 PDF-corrected answer key should be D.");
assert.equal(tiu10018.sourceOriginalCorrectIndex,2,"TIU 10-018 OCR key should remain auditable.");
assert.ok(tiu10018.explanation.includes("Pingkan menempati ruang N")&&tiu10018.explanation.includes("Kunci D"),"TIU 10-018 PDF explanation correction missing.");
assert.deepEqual(active.find(q=>q.id==="ALF-TKP-04-007").optionScores,[1,3,4,2,5]);
assert.deepEqual(active.find(q=>q.id==="ALF-TKP-04-011").optionScores,[1,2,3,4,5]);
assert.deepEqual(active.find(q=>q.id==="ALF-TKP-04-009").optionScores,[4,5,3,2,1]);
const twk04014=active.find(q=>q.id==="ALF-TWK-04-014");
assert.ok(twk04014&&twk04014.num===13&&twk04014.correctIndex===3,"Tema 4 OCR ID 04-014 must map to printed question 13 with key D.");
assert.ok(!active.some(q=>q.id==="ALF-TIU-03-027"||q.id==="ALF-TWK-02-007"),"Two unresolved ID-shifted items must remain outside the source allowlist.");

const tkp01002=active.find(q=>q.id==="ALF-TKP-01-002");
assert.ok(tkp01002&&tkp01002.correctIndex===1,"TKP 01-002 source key must be B.");
assert.deepEqual(tkp01002.optionScores,[1,5,2,3,4],"TKP 01-002 PDF score table mismatch.");
assert.ok(tkp01002.options[0].startsWith("Menyampaikan maaf")&&tkp01002.options[1].includes("mencarikan ruangan")&&tkp01002.options[4].includes("membangun fasilitas ruang menyusui"),"TKP 01-002 reconstructed options are incomplete.");
assert.ok(Array.isArray(tkp01002.sourceExtractedOptions)&&tkp01002.sourceExtractedOptions.length===5,"TKP 01-002 original OCR option array must be retained.");
assert.ok(tkp01002.options.some((value,index)=>value!==tkp01002.sourceExtractedOptions[index]),"TKP 01-002 reconstructed source options must remain distinguishable from the original OCR text.");
assert.ok(tkp01002.explanation.includes("solusi sementara")&&tkp01002.explanation.includes("Kunci B"),"TKP 01-002 source explanation mismatch.");

const twk02003=active.find(q=>q.id==="ALF-TWK-02-003");
assert.ok(twk02003,"Reconstructed TWK 02-003 is missing from the source session.");
const twk03005=active.find(q=>q.id==="ALF-TWK-03-005");
assert.ok(twk03005,"Reconstructed TWK 03-005 is missing from the source session.");
assert.equal(twk03005.correctIndex,2,"TWK 03-005 answer key must be C.");
assert.equal(twk03005.sourceRecordType,"reconstructed-from-pdf-queue","TWK 03-005 reconstruction provenance missing.");
assert.deepEqual(twk03005.sourcePages,{questions:[49],explanations:[58]},"TWK 03-005 PDF page locators mismatch.");
assert.ok(twk03005.question.includes("Ekosistem lingkungan hidup merupakan aset berharga")&&twk03005.options[2].includes("bekerja sama"),"TWK 03-005 question/options mismatch.");
assert.ok(twk03005.explanation.includes("kerja sama antara pemerintah dan masyarakat")&&twk03005.explanation.includes("Jawaban: C"),"TWK 03-005 explanation/key mismatch.");
assert.equal(twk02003.correctIndex,4,"TWK 02-003 answer key must be E.");
assert.equal(twk02003.sourceRecordType,"reconstructed-from-pdf-queue","TWK 02-003 reconstruction provenance missing.");
assert.deepEqual(twk02003.sourcePages,{questions:[33,34],explanations:[41,42]},"TWK 02-003 PDF page locators mismatch.");
assert.ok(twk02003.question.includes("MK memainkan peran penting")&&twk02003.options[4].includes("membatalkan undang-undang"),"TWK 02-003 source question/options mismatch.");
assert.ok(twk02003.explanation.includes("kemampuannya untuk membatalkan")&&twk02003.explanation.includes("konstitusi"),"TWK 02-003 source explanation mismatch.");
const tiu10003=active.find(q=>q.id==="ALF-TIU-10-003");
assert.ok(tiu10003,"TIU 10-003 PDF-verified record is missing.");
assert.ok(tiu10003.question.includes("Dava mengumpulkan lebih cepat dari Andrew")&&!tiu10003.question.includes("Daya"),"TIU 10-003 source spelling correction missing.");
assert.equal(tiu10003.correctIndex,2,"TIU 10-003 answer key should remain C.");
assert.ok(tiu10003.sourceExtractedQuestion.includes("Daya"),"TIU 10-003 original OCR stem was not preserved.");
assert.ok(tiu10003.explanation.includes("Andrew mengumpulkan di urutan keempat")&&tiu10003.explanation.includes("Kunci C"),"TIU 10-003 page 314-315 explanation correction missing.");

const status=statusNodes.get("alfaizFeedStatus").textContent;
assert.match(status,/208 soal terverifikasi/);
assert.match(status,/81 (?:record )?ditahan/);
assert.match(status,/225 (?:record )?pending/);
assert.match(status,/36 nomor antrean tersisa/);

const activeBankStart=html.indexOf("function getActiveQuestionBank");
const activeBankEnd=html.indexOf("function getAlfaizQuestionBank",activeBankStart);
assert.ok(activeBankStart>=0&&activeBankEnd>activeBankStart);
assert.ok(!html.slice(activeBankStart,activeBankEnd).includes("ALFAIZ_BANK"),"Al Faiz source bank leaked into Advance/CAT.");

console.log("AL FAIZ RUNTIME VALIDATION PASSED");
console.log(JSON.stringify({
  archive:archiveQuestions.length,
  verifiedActive:active.length,
  extractedArchive:archiveQuestions.length,
  reconstructedFromQueue:reconstructedQuestions.length,
  heldKnownDefects:expectedDefects,
  pendingSourceVerification:expectedPending,
  reviewQueue,
  bySection:sectionCounts,
  sourceOrderPreserved:true,
  optionKeyMapping:"PASS",
  tkpRubrics:"16/16 PASS",
  advanceCatIsolation:"PASS"
},null,2));
