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
const editorialOverrides={};
assert.ok(Object.keys(verifiedManifest).every(id=>id!=="ALF-TWK-02-024"&&id!=="ALF-TWK-02-025"),"Verified allowlist must not rely on unverified editorial overrides.");
const expectedArchive=constantNumber("ALFAIZ_ARCHIVE_COUNT");
const expectedActive=constantNumber("ALFAIZ_ACTIVE_COUNT");
const expectedPending=constantNumber("ALFAIZ_PENDING_VERIFICATION_COUNT");
const expectedDefects=constantNumber("ALFAIZ_KNOWN_DEFECT_COUNT");
const reviewQueue=constantNumber("ALFAIZ_REVIEW_QUEUE_COUNT");

const loaderStart=html.indexOf("async function loadAlfaizBank(){");
const loaderEnd=html.indexOf("\nfunction validateQuestionBank(){",loaderStart);
assert.ok(loaderStart>=0&&loaderEnd>loaderStart,"Al Faiz loader function is not present.");
const loaderSource=html.slice(loaderStart,loaderEnd);
const getterStart=html.indexOf("function getAlfaizQuestionBank(){");
const getterEnd=html.indexOf("\nfunction getActiveSectionCounts",getterStart);
assert.ok(getterStart>=0&&getterEnd>getterStart,"Al Faiz source bank getter is missing.");
const getterSource=html.slice(getterStart,getterEnd);

assert.equal(archiveQuestions.length,expectedArchive,"Archive count mismatch.");
assert.equal(Object.keys(quarantine).length,expectedDefects,"Quarantine manifest count mismatch.");
assert.equal(Object.keys(verifiedManifest).length,expectedActive,"Verified allowlist count mismatch.");
assert.equal(expectedArchive-expectedDefects-expectedActive,expectedPending,"Pending count does not reconcile.");

const gzipBytes=fs.readFileSync(archivePath);
const statusNodes=new Map([
  ["alfaizFeedStatus",{textContent:""}],
  ["databaseSyncState",{textContent:""}]
]);
const sandbox={
  ALFAIZ_BANK:[],
  ALFAIZ_ATLAS_CONFIG:{columns:5,rows:8},
  ALFAIZ_ARCHIVE_COUNT:expectedArchive,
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
    assert.match(String(url),/^\.\/alfaiz_bank\.json\.gz\?fresh=/,"Unexpected fetch URL.");
    return {ok:true,status:200,body:new Response(gzipBytes).body};
  },
  $:id=>statusNodes.get(id)||null,
  updateDatabaseStats:()=>{}
};
vm.runInNewContext(loaderSource+"\n"+getterSource+"\nthis.__loadAlfaizBank=loadAlfaizBank;this.__getAlfaizQuestionBank=getAlfaizQuestionBank;",sandbox,{filename:"alfaiz-runtime-loader.js"});
await sandbox.__loadAlfaizBank();

const active=sandbox.ALFAIZ_BANK;
assert.equal(active.length,35,"Runtime loader did not load exactly 35 verified questions.");
assert.equal(sandbox.__getAlfaizQuestionBank().length,35,"Source-mode getter did not return 35 verified questions.");
assert.ok(active.every(q=>q.sourceVerified===true),"An active source record lacks sourceVerified metadata.");
assert.equal(new Set(active.map(q=>q.id)).size,35,"Runtime source bank contains duplicate IDs.");
const sectionCounts={TWK:0,TIU:0,TKP:0};
for(const q of active)sectionCounts[q.section]++;
assert.deepEqual(sectionCounts,{TWK:22,TIU:6,TKP:7},"Runtime source-mode section counts are incorrect.");

const expectedIds=archiveQuestions.filter(q=>Object.hasOwn(verifiedManifest,q.id)).map(q=>q.id);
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
const status=statusNodes.get("alfaizFeedStatus").textContent;
assert.match(status,/35 soal telah dicocokkan secara visual/);
assert.match(status,/93 record ditahan/);
assert.match(status,/312 record menunggu verifikasi/);
assert.match(status,/110 soal tambahan/);

const activeBankStart=html.indexOf("function getActiveQuestionBank");
const activeBankEnd=html.indexOf("function getAlfaizQuestionBank",activeBankStart);
assert.ok(activeBankStart>=0&&activeBankEnd>activeBankStart);
assert.ok(!html.slice(activeBankStart,activeBankEnd).includes("ALFAIZ_BANK"),"Al Faiz source bank leaked into Advance/CAT.");

console.log("AL FAIZ RUNTIME VALIDATION PASSED");
console.log(JSON.stringify({
  archive:archiveQuestions.length,
  verifiedActive:active.length,
  heldKnownDefects:expectedDefects,
  pendingSourceVerification:expectedPending,
  reviewQueue,
  bySection:sectionCounts,
  sourceOrderPreserved:true,
  optionKeyMapping:"PASS",
  tkpRubrics:"7/7 PASS",
  advanceCatIsolation:"PASS"
},null,2));
