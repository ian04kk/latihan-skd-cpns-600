import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { gunzipSync } from 'node:zlib';

const root=process.cwd();
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const updates=JSON.parse(fs.readFileSync(path.join(root,'updates.json'),'utf8'));
const alfaiz=JSON.parse(gunzipSync(fs.readFileSync(path.join(root,'alfaiz_bank.json.gz'))).toString('utf8'));

function extractLiteral(name,openChar,closeChar,parseJson=true){
  const marker='const '+name+'=';
  const start=html.indexOf(marker);
  if(start<0)throw new Error('Deklarasi '+name+' tidak ditemukan.');
  const open=html.indexOf(openChar,start+marker.length);
  if(open<0)throw new Error('Literal '+name+' tidak ditemukan.');
  let depth=0,quote=null,escaped=false;
  for(let i=open;i<html.length;i++){
    const ch=html[i];
    if(quote){
      if(escaped)escaped=false;
      else if(ch.charCodeAt(0)===92)escaped=true;
      else if(ch===quote)quote=null;
      continue;
    }
    if(ch==='"'||ch==="'"||ch.charCodeAt(0)===96){quote=ch;continue;}
    if(ch===openChar)depth++;
    else if(ch===closeChar&&--depth===0){
      const source=html.slice(open,i+1);
      return parseJson?JSON.parse(source):vm.runInNewContext('('+source+')');
    }
  }
  throw new Error('Literal '+name+' tidak tertutup.');
}
const BANK=extractLiteral('BANK','[',']');
const ENRICHMENT_BANK=extractLiteral('ENRICHMENT_BANK','[',']');
const TWK_ENRICHMENT_BANK=extractLiteral('TWK_ENRICHMENT_BANK','[',']');
const ALFAIZ_EDITORIAL_OVERRIDES=extractLiteral('ALFAIZ_EDITORIAL_OVERRIDES','{','}',false);
const ALFAIZ_QUARANTINE=extractLiteral('ALFAIZ_QUARANTINE','{','}',true);
const ALFAIZ_SOURCE_VERIFIED_RECORDS=extractLiteral('ALFAIZ_SOURCE_VERIFIED_RECORDS','{','}',true);
const ALFAIZ_SOURCE_REVIEW_HOLDS=extractLiteral('ALFAIZ_SOURCE_REVIEW_HOLDS','{','}',true);
const online=(updates.questions||[]).filter(q=>!(updates.retiredQuestionIds||[]).includes(q.id));
const alfaizExtractedArchive=alfaiz.questions||[];
const reconstructedPayload=JSON.parse(fs.readFileSync(path.join(root,'alfaiz_reconstructed_items.json'),'utf8'));
const alfaizReconstructed=reconstructedPayload.questions||[];
const alfaizArchive=[...alfaizExtractedArchive,...alfaizReconstructed];
const ALFAIZ_QUARANTINED_IDS=new Set(Object.keys(ALFAIZ_QUARANTINE));
const ALFAIZ_VERIFIED_IDS=new Set(Object.keys(ALFAIZ_SOURCE_VERIFIED_RECORDS));
const quarantinedAlfaiz=alfaizArchive.filter(q=>ALFAIZ_QUARANTINED_IDS.has(q.id));
const pendingAlfaiz=alfaizArchive.filter(q=>!ALFAIZ_QUARANTINED_IDS.has(q.id)&&!ALFAIZ_VERIFIED_IDS.has(q.id));
const alfaizItems=alfaizArchive.filter(q=>ALFAIZ_VERIFIED_IDS.has(q.id)).map(q=>{
  const evidence=ALFAIZ_SOURCE_VERIFIED_RECORDS[q.id];
  const options=q.options.slice();
  if(evidence.stripOptionScoreSuffixes)for(let i=0;i<options.length;i++)options[i]=options[i].replace(/\s+\([1-5]\)\s*$/u,'');
  if(evidence.optionOverrides)for(const [index,value] of Object.entries(evidence.optionOverrides))options[Number(index)]=value;
  return {...q,...(ALFAIZ_EDITORIAL_OVERRIDES[q.id]||{}),question:evidence.questionOverride||q.question,explanation:evidence.explanationOverride||q.explanation,sourceExtractedQuestion:q.question,sourceExtractedExplanation:q.explanation,sourceOriginalCorrectIndex:q.correctIndex,options,correctIndex:evidence.correctIndex,sourceVerified:true,sourceQuestionPages:evidence.sourceQuestionPages.slice(),sourceExplanationPages:evidence.sourceExplanationPages.slice(),...(evidence.optionScores?{optionScores:evidence.optionScores.slice()}:{}),level:'Al Faiz 2024',difficultyLabel:'Al Faiz 2024'};
});
if(alfaizExtractedArchive.length!==440||alfaizReconstructed.length!==109||!['ALF-TWK-02-003','ALF-TWK-03-005','ALF-TWK-02-004','ALF-TWK-02-005','ALF-TWK-02-008','ALF-TWK-02-023','ALF-TWK-01-004','ALF-TWK-01-009','ALF-TWK-01-018','ALF-TWK-01-019','ALF-TWK-01-024','ALF-TWK-03-006','ALF-TWK-03-010','ALF-TWK-03-026','ALF-TWK-03-027','ALF-TWK-03-028','ALF-TWK-03-029','ALF-TWK-03-030','ALF-TWK-03-031','ALF-TWK-03-032','ALF-TWK-03-033','ALF-TWK-03-034','ALF-TWK-04-026','ALF-TWK-04-027','ALF-TWK-04-028','ALF-TWK-04-029','ALF-TWK-04-030','ALF-TWK-04-031','ALF-TWK-05-026','ALF-TWK-05-027','ALF-TWK-07-021','ALF-TWK-07-022','ALF-TWK-07-023','ALF-TWK-07-024','ALF-TWK-08-021','ALF-TWK-08-022','ALF-TWK-08-023','ALF-TWK-08-024','ALF-TIU-01-001','ALF-TIU-01-003','ALF-TIU-01-005','ALF-TIU-02-002','ALF-TIU-02-011','ALF-TIU-02-014','ALF-TKP-01-006','ALF-TKP-01-007','ALF-TKP-01-008','ALF-TKP-01-011','ALF-TKP-01-012','ALF-TKP-01-013','ALF-TKP-01-014','ALF-TKP-01-015','ALF-TKP-02-001','ALF-TKP-02-002','ALF-TKP-02-004','ALF-TKP-02-005','ALF-TKP-02-015','ALF-TKP-03-001','ALF-TKP-03-003','ALF-TKP-03-015'].every(id=>alfaizReconstructed.some(q=>q.id===id))||quarantinedAlfaiz.length!==81||ALFAIZ_QUARANTINED_IDS.size!==81||alfaizItems.length!==296||pendingAlfaiz.length!==172||ALFAIZ_VERIFIED_IDS.size!==296)throw new Error('Inventaris Al Faiz harus memuat 440 hasil ekstraksi, 108 rekonstruksi PDF, 296 verified, 81 quarantined, dan 172 pending.');
if([...ALFAIZ_VERIFIED_IDS].some(id=>ALFAIZ_QUARANTINED_IDS.has(id)))throw new Error('ID Al Faiz tidak boleh sekaligus verified dan quarantined.');
if(Object.keys(ALFAIZ_SOURCE_REVIEW_HOLDS).length!==2||['ALF-TWK-02-002','ALF-TIU-07-013'].some(id=>!ALFAIZ_SOURCE_REVIEW_HOLDS[id]||ALFAIZ_VERIFIED_IDS.has(id)))throw new Error('Academic/source review holds must stay outside the verified allowlist.');
const alfaizCounts={TWK:0,TIU:0,TKP:0};
let tkpRubricCount=0;
const activeSourceStems=new Set();
for(const q of alfaizItems){
  const evidence=ALFAIZ_SOURCE_VERIFIED_RECORDS[q.id];
  if(!alfaizCounts.hasOwnProperty(q.section))throw new Error(q.id+': subtes Al Faiz tidak dikenal.');
  alfaizCounts[q.section]++;
  if(!Array.isArray(q.options)||q.options.length!==5||new Set(q.options.map(value=>String(value).normalize('NFKC').toLocaleLowerCase('id-ID').replace(/\s+/gu,' ').trim())).size!==5)throw new Error(q.id+': lima opsi sumber tidak valid atau duplikat.');
  if(!Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>4||!q.question?.trim()||!q.explanation?.trim())throw new Error(q.id+': stem, kunci, atau pembahasan kosong/tidak valid.');
  if(q.sourceVerified!==true||evidence.visualVerified!==true||evidence.verificationMethod!=='visual-pdf-page-review'||evidence.correctIndex!==q.correctIndex||!Array.isArray(q.sourceQuestionPages)||!Array.isArray(q.sourceExplanationPages))throw new Error(q.id+': bukti rekonsiliasi PDF tidak lengkap.');
  const stem=String(q.question).normalize('NFKC').toLocaleLowerCase('id-ID').replace(/\s+/gu,' ').trim();
  const stemIdentity=q.figureImageIndex===undefined?stem:stem+'::figure-'+q.figureImageIndex;
  if(activeSourceStems.has(stemIdentity))throw new Error(q.id+': duplikasi stem pada soal sumber yang aktif.');
  activeSourceStems.add(stemIdentity);
  if(q.optionScores){
    tkpRubricCount++;
    if(q.section!=='TKP'||q.optionScores.length!==5||q.optionScores.some(value=>!Number.isInteger(value)||value<1||value>5)||q.optionScores[q.correctIndex]!==5)throw new Error(q.id+': rubrik skor TKP sumber tidak valid.');
  }else if(q.section==='TKP')throw new Error(q.id+': tabel skor TKP dari PDF belum dimasukkan.');
}
if(alfaizCounts.TWK!==144||alfaizCounts.TIU!==86||alfaizCounts.TKP!==66||tkpRubricCount!==66)throw new Error('Distribusi mode Al Faiz atau rubrik TKP salah: '+JSON.stringify({alfaizCounts,tkpRubricCount}));
if([...ALFAIZ_QUARANTINED_IDS,...ALFAIZ_VERIFIED_IDS].some(id=>!alfaizArchive.some(q=>q.id===id)))throw new Error('ID Al Faiz terverifikasi/karantina tidak ditemukan pada arsip.');
if(!html.includes('function getAlfaizQuestionBank')||!html.includes('value="alfaiz"')||!html.slice(html.indexOf('function getActiveQuestionBank'),html.indexOf('function getAlfaizQuestionBank')).includes('const sources=[BANK,ENRICHMENT_BANK,TWK_ENRICHMENT_BANK,ONLINE_UPDATE_BANK]')||!html.includes('q.sourceVerified===true'))throw new Error('Mode Al Faiz harus berdiri terpisah dari Advance/CAT dan memfilter verified saja.');

const all=[...BANK,...ENRICHMENT_BANK,...TWK_ENRICHMENT_BANK,...online];
const removedTiuAnalogy=BANK.filter(q=>q.section==='TIU'&&q.topic==='Analogi Kata dan Kalimat');
const removedTiuAnalogyIds=new Set(removedTiuAnalogy.map(q=>q.id));
if(removedTiuAnalogy.length!==17||removedTiuAnalogyIds.size!==17)throw new Error('Jumlah soal Analogi Kata dan Kalimat yang dicoret dari kurikulum harus tepat 17 record.');


const inventory={
  core:BANK.length,
  tiuEnrichment:ENRICHMENT_BANK.length,
  twkEnrichment:TWK_ENRICHMENT_BANK.length,
  online:online.length,
  alfaiz:alfaizItems.length,
  alfaizArchive:alfaizArchive.length,
  alfaizExtracted:alfaizExtractedArchive.length,
  alfaizReconstructed:alfaizReconstructed.length,
  alfaizQuarantined:quarantinedAlfaiz.length,
  alfaizPending:pendingAlfaiz.length,
  total:all.length
};
const expected={core:600,tiuEnrichment:24,twkEnrichment:40,online:21,alfaiz:296,alfaizArchive:549,alfaizExtracted:440,alfaizReconstructed:109,alfaizQuarantined:81,alfaizPending:172,total:685};
for(const k of Object.keys(expected))if(inventory[k]!==expected[k])throw new Error('Inventaris '+k+' berubah: '+inventory[k]+' bukan '+expected[k]);

const sourceIds=new Set();
function normalizedOption(value){
  return String(value||'').normalize('NFKC').toLocaleLowerCase('id-ID')
    .replace(/\s+/gu,' ').trim();
}
for(const q of all){
  if(!q||typeof q.id!=='string'||sourceIds.has(q.id))throw new Error('ID sumber kosong/duplikat: '+(q?.id||'(kosong)'));
  sourceIds.add(q.id);
  if(!['TWK','TIU','TKP'].includes(q.section))throw new Error(q.id+': subtes tidak valid.');
  if(!Array.isArray(q.options)||q.options.length!==5||q.options.some(x=>typeof x!=='string'||!x.trim()))throw new Error(q.id+': struktur opsi sumber tidak valid.');
  if(new Set(q.options.map(normalizedOption)).size!==5)throw new Error(q.id+': opsi sumber duplikat setelah normalisasi: '+JSON.stringify({question:q.question,options:q.options,correctIndex:q.correctIndex,explanation:q.explanation}));
  if(!Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>4)throw new Error(q.id+': indeks kunci sumber tidak valid.');
  if(typeof q.question!=='string'||!q.question.trim()||typeof q.explanation!=='string'||!q.explanation.trim())throw new Error(q.id+': stem/pembahasan sumber kosong.');
}

const engineStart=html.indexOf('function veryHardHash');
const engineEnd=html.indexOf('const SKD_2026_REMOVED_TIU_SYLLABUS_IDS',engineStart);
if(engineStart<0||engineEnd<0)throw new Error('Engine Sangat Sulit tidak ditemukan.');
const sandbox={shuffle:items=>items.slice()};
vm.runInNewContext(html.slice(engineStart,engineEnd)+';this.__api={createVeryHardVersion,getChallengeQuestionBank,getVeryHardDistractorAnalysisIndex,buildCatSimulationSession,isValidCatSimulationSequence,CAT_SECTION_COUNTS,CAT_TOTAL_QUESTIONS,CAT_DURATION_MINUTES,CAT_DURATION_NETRA_MINUTES,CAT_PASSING_THRESHOLDS,getCatPassingSummary};',sandbox);
const api=sandbox.__api;
const removedFiguralOdd=BANK.filter(q=>q.section==='TIU'&&api.createVeryHardVersion(q).veryHardType==='TIU-FIGURAL-ODD');
if(removedFiguralOdd.length!==1)throw new Error('Harus ada tepat satu record tipe Ketidaksamaan figural lama yang dicoret.');
const removedSyllabusIds=new Set([...removedTiuAnalogyIds,...removedFiguralOdd.map(q=>q.id)]);
if(removedSyllabusIds.size!==18)throw new Error('Jumlah butir submateri yang dicoret tidak sesuai inventaris.');
const activeAll=all.filter(q=>!removedSyllabusIds.has(q.id));
const hard=activeAll.map(q=>api.createVeryHardVersion(q));
if(hard.length!==667||activeAll.some(q=>removedSyllabusIds.has(q.id)))throw new Error('Jumlah pool aktif SKD 2026 harus 667; 17 soal analogi verbal dan satu soal ketidaksamaan figural yang dicoret tidak boleh masuk latihan atau CAT.');
if(api.CAT_SECTION_COUNTS.TWK!==30||api.CAT_SECTION_COUNTS.TIU!==35||api.CAT_SECTION_COUNTS.TKP!==45||api.CAT_TOTAL_QUESTIONS!==110)throw new Error('Konfigurasi CAT 2026 tidak sama dengan komposisi 30/35/45 atau total 110.');
if(api.CAT_DURATION_MINUTES!==100||api.CAT_DURATION_NETRA_MINUTES!==130)throw new Error('Durasi CAT umum/netra tidak sesuai ketentuan 2026.');
if(api.CAT_PASSING_THRESHOLDS.general.TWK!==65||api.CAT_PASSING_THRESHOLDS.general.TIU!==80||api.CAT_PASSING_THRESHOLDS.general.TKP!==166||api.CAT_PASSING_THRESHOLDS['cumlaude-diaspora'].total!==311||api.CAT_PASSING_THRESHOLDS['cumlaude-diaspora'].TIU!==85||api.CAT_PASSING_THRESHOLDS['disability-papua'].total!==286||api.CAT_PASSING_THRESHOLDS['disability-papua'].TIU!==60)throw new Error('Acuan ambang batas kebutuhan umum/khusus SKD 2026 tidak sesuai.');
const thresholdFixtures=[
  {type:'general',scores:{TWK:65,TIU:80,TKP:166},expected:true},
  {type:'general',scores:{TWK:64,TIU:175,TKP:225},expected:false},
  {type:'cumlaude-diaspora',scores:{TWK:100,TIU:85,TKP:126},expected:true},
  {type:'cumlaude-diaspora',scores:{TWK:150,TIU:84,TKP:225},expected:false},
  {type:'disability-papua',scores:{TWK:100,TIU:60,TKP:126},expected:true},
  {type:'disability-papua',scores:{TWK:150,TIU:59,TKP:225},expected:false}
];
for(const fixture of thresholdFixtures){const result=api.getCatPassingSummary(fixture.scores,fixture.type);if(result.passed!==fixture.expected)throw new Error('Evaluasi ambang batas '+fixture.type+' gagal untuk '+JSON.stringify(fixture.scores));}
if(api.getCatPassingSummary({TWK:150,TIU:175,TKP:225},'athlete').passed!==null)throw new Error('Ambang olahragawan harus ditandai dinamis, bukan dibuat angka tetap.');
for(const contract of ['Simpan dan Lanjutkan','Lewatkan soal ini','cat-navgroup-grid','id="totalQuestionStat"','function saveAndContinue()','function skipOrFlag()','id="needTypeSelect"','id="timeAccommodationSelect"','CAT_DURATION_NETRA_MINUTES','getCatPassingSummary','deadline:lastConfig.mode===\'simulation\'?deadline:null'])if(!html.includes(contract))throw new Error('Kontrak antarmuka CAT tidak ditemukan: '+contract);
const catFixture=[
  ...Array.from({length:33},(_,i)=>({id:'CAT-TWK-'+i,section:'TWK'})),
  ...Array.from({length:37},(_,i)=>({id:'CAT-TIU-'+i,section:'TIU'})),
  ...Array.from({length:47},(_,i)=>({id:'CAT-TKP-'+i,section:'TKP'}))
];
const catBuild=api.buildCatSimulationSession(catFixture);
if(catBuild.shortages.length||catBuild.questions.length!==110||!api.isValidCatSimulationSequence(catBuild.questions))throw new Error('Pembentukan sesi CAT tidak menghasilkan 30 TWK, 35 TIU, 45 TKP dalam urutan berkelompok.');
if(new Set(catBuild.questions.map(q=>q.id)).size!==110)throw new Error('Sesi CAT mengandung soal duplikat.');
const shortageBuild=api.buildCatSimulationSession(catFixture.filter(q=>q.id!=='CAT-TWK-0'&&q.id!=='CAT-TWK-1'&&q.id!=='CAT-TWK-2'&&q.id!=='CAT-TWK-3'&&q.id!=='CAT-TWK-4'));
if(!shortageBuild.shortages.some(x=>x.section==='TWK'&&x.required===30&&x.available===28))throw new Error('Validasi kapasitas minimum CAT tidak mendeteksi kekurangan soal TWK.');
function gcdBig(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){const t=a%b;a=b;b=t;}return a||1n;}
function parseExactFraction(text){
  const token=String(text).trim().split(/\s+/)[0];
  const parts=token.split('/');
  let n=BigInt(parts[0]),d=parts.length>1?BigInt(parts[1]):1n;
  const g=gcdBig(n,d);n/=g;d/=g;
  return {n,d};
}
function addFraction(a,b){return {n:a.n*b.d+b.n*a.d,d:a.d*b.d};}
function subFraction(a,b){return {n:a.n*b.d-b.n*a.d,d:a.d*b.d};}
function mulFraction(a,b){return {n:a.n*b.n,d:a.d*b.d};}
function equalFraction(a,b){const x=mulFraction(a,{n:b.d,d:b.n});return x.n===x.d*a.n/a.n&&a.n*b.d===b.n*a.d;}
function fractionString(a){
  const g=gcdBig(a.n,a.d),n=a.n/g,d=a.d/g;
  return d===1n?String(n):String(n)+'/'+String(d);
}
function verifyTiuProof(q){
  const supported=new Set(['TIU-FRACTION','TIU-XY','TIU-SERIES','TIU-RATIO','TIU-FIGURAL','TIU-ANALYTIC','TIU-TABLE','TIU-CAPACITY','TIU-MATRIX','TIU-SILOGISME','TIU-INDUCTIVE','TIU-FIGURAL-ANALOGY','TIU-FIGURAL-SERIAL','TIU-SILOGISME-NARRATIVE','TIU-ANALYTIC-SCHEDULE','TIU-ANALYTIC-ROUTE','TIU-ARITHMETIC-SOCIAL','TIU-DATA-SUFFICIENCY','TIU-SERIES-FIBONACCI','TIU-SERIES-MATRIX','TIU-RATIO-RATE','TIU-TABLE-OPTIMAL','TIU-FIGURAL-MATRIX','TIU-SILOGISME-NARRATIVE-3','TIU-ANALYTIC-ARGUMENT','TIU-ANALYTIC-DISTRIBUTION','TIU-SERIES-TOWER-1','TIU-SERIES-TOWER-2','TIU-SERIES-TOWER-3','TIU-SERIES-MIXED','TIU-RATIO-MULTIPLICATION','TIU-RATIO-DIVISION','TIU-TABLE-STATEMENT','TIU-ANALYTIC-STATEMENT-LOGIC']);
  if(!supported.has(q.veryHardType))return;
  const d=q.answerProof?.details;
  if(!d)throw new Error(q.id+': jejak perhitungan independen TIU tidak tersedia.');
  const correct=String(q.options[q.correctIndex]);
  if(q.veryHardType==='TIU-FRACTION'){
    const f1={n:BigInt(d.a),d:BigInt(d.b)},f2={n:BigInt(d.c),d:BigInt(d.d)};
    const f3={n:BigInt(d.p),d:BigInt(d.r)},f4={n:1n,d:BigInt(d.s)};
    const scaled=mulFraction(addFraction(f1,f2),{n:BigInt(d.m),d:1n});
    const expected=subFraction(scaled,addFraction(f3,f4));
    if(fractionString(expected)!==d.value||!correct.startsWith(d.value))throw new Error(q.id+': hasil pecahan tidak cocok dengan pembuktian ulang.');
  }else if(q.veryHardType==='TIU-XY'){
    const a=BigInt(d.a),b=BigInt(d.b),X=(a*a-b*b)/(a-b)+2n*b,Y=2n*a+b;
    const relation=X>Y?'X > Y':X<Y?'X < Y':'X = Y';
    if(X!==BigInt(d.X)||Y!==BigInt(d.Y)||relation!==d.relation||!correct.startsWith(relation))throw new Error(q.id+': pembuktian hubungan X-Y tidak konsisten.');
  }else if(q.veryHardType==='TIU-SERIES'){
    const a=d.oddSequence.map(Number),diff=[a[1]-a[0],a[2]-a[1],a[3]-a[2]];
    if(diff[1]-diff[0]!==d.secondDifference||diff[2]-diff[1]!==d.secondDifference||Number(correct.split(' ')[0])!==d.nextOdd)throw new Error(q.id+': pola deret gagal dihitung ulang.');
  }else if(q.veryHardType==='TIU-RATIO'){
    const remaining=d.total-d.completed,capacity=d.hours*d.rate*d.days,need=Math.ceil(remaining/capacity);
    if(remaining!==d.remaining||capacity!==d.capacity||need!==d.need||!correct.startsWith(String(need)+' pekerja'))throw new Error(q.id+': produktivitas/rasio pekerja tidak konsisten.');
  }else if(q.veryHardType==='TIU-FIGURAL'||q.veryHardType==='TIU-FIGURAL-MATRIX'){
    if(!correct.startsWith(d.expectedCell))throw new Error(q.id+': sel figural tidak cocok dengan jawaban yang dibuktikan.');
  }else if(q.veryHardType==='TIU-ANALYTIC'){
    if(d.uniqueSolutionCount!==1||!correct.startsWith(d.solution.join(' – ')))throw new Error(q.id+': teka-teki analitis tidak memiliki tepat satu solusi.');
  }else if(q.veryHardType==='TIU-TABLE'){
    const rows=d.rows.map(x=>({...x,rate:x.good/x.hours})).sort((a,b)=>b.rate-a.rate);
    if(new Set(rows.map(x=>x.rate.toFixed(10))).size!==rows.length)throw new Error(q.id+': produktivitas tabel memiliki nilai seri sehingga jawaban tidak tunggal.');
    if(rows[0].name!==d.winner||Math.abs(rows[0].rate-d.winnerRate)>1e-9||Math.abs(rows[0].rate-rows[1].rate)<1e-10||!correct.startsWith(d.winner+' ('))throw new Error(q.id+': produktivitas tabel tidak cocok dengan perhitungan ulang atau pemenang tidak tunggal.');
  }else if(q.veryHardType==='TIU-CAPACITY'){
    const firstRate=d.crewM*d.rateM+d.crewN*d.rateN;
    const firstOutput=firstRate*d.firstHours;
    const secondM=(d.crewM-d.moved)*d.rateM;
    const secondN=(d.crewN+d.moved)*d.effectiveN;
    const secondOutput=(secondM+secondN)*d.laterHours;
    const total=firstOutput+secondOutput;
    if(firstRate!==d.firstRate||firstOutput!==d.firstOutput||secondM!==d.secondM||secondN!==d.secondN||secondOutput!==d.secondOutput||total!==d.answer||!correct.startsWith(String(total)+' berkas'))throw new Error(q.id+': perhitungan kapasitas dua fase tidak konsisten.');
    if(d.crewM<=d.moved||d.laterHours<=0||d.firstHours<=0||d.firstHours+d.laterHours!==d.hours)throw new Error(q.id+': parameter kapasitas berada di luar batas yang dinyatakan.');
  }else if(q.veryHardType==='TIU-SILOGISME'){
    const x=String(d.x),y=String(d.y),w=String(d.w),z=String(d.z);
    let expected='';
    if(d.schema==='A')expected='Sebagian '+w+' tidak boleh '+z+'.';
    else if(d.schema==='B')expected='Sebagian '+w+' termasuk '+y+'.';
    else if(d.schema==='C')expected='Sebagian '+w+' termasuk '+z+'.';
    else if(d.schema==='D')expected='Sebagian '+z+' bukan '+y+'.';
    else if(d.schema==='E')expected='Sebagian '+x+' bukan '+w+'.';
    else throw new Error(q.id+': skema silogisme tidak dikenal.');
    const expectedPremises={
      A:['Semua '+x+' termasuk '+y,'Tidak satu pun '+y+' boleh '+z,'Sebagian '+w+' termasuk '+x],
      B:['Semua '+x+' termasuk '+y,'Sebagian '+x+' termasuk '+z,'Semua '+z+' termasuk '+w],
      C:['Semua '+x+' termasuk '+y,'Sebagian '+w+' termasuk '+x,'Semua '+y+' termasuk '+z],
      D:['Tidak satu pun '+x+' termasuk '+y,'Sebagian '+z+' termasuk '+x],
      E:['Sebagian '+x+' termasuk '+y,'Semua '+y+' termasuk '+z,'Tidak satu pun '+z+' termasuk '+w]
    }[d.schema];
    if(!expectedPremises||d.conclusion!==expected||q.options[q.correctIndex]!==expected)throw new Error(q.id+': kesimpulan silogisme tidak cocok dengan pembuktian independen.');
    if(!Array.isArray(d.premises)||d.premises.length!==expectedPremises.length||d.premises.some((p,i)=>p!==expectedPremises[i]))throw new Error(q.id+': daftar premis tidak cocok dengan skema logika.');
    const stem=q.question;
    const premiseCount=(stem.match(/Premis \d+:/g)||[]).length;
    if(premiseCount!==expectedPremises.length||expectedPremises.some((p,i)=>!stem.includes('Premis '+(i+1)+': '+p+'.')))throw new Error(q.id+': redaksi premis yang tampil tidak cocok dengan premis pembuktian.');
  }else if(q.veryHardType==='TIU-MATRIX'){
    const count=d.baseCount+2*d.rightIncrement+2*d.downIncrement;
    const direction=(d.baseDirection+2*d.rightRotation+2*d.downRotation)%4;
    const arrows=['↑','→','↓','←'];
    const expected=count+' titik '+arrows[direction];
    if(count!==d.expectedCount||direction!==d.expectedDirection||expected!==d.answer||!correct.startsWith(expected))throw new Error(q.id+': aturan matriks dua sumbu tidak menghasilkan kunci yang dinyatakan.');
  }else if(q.veryHardType==='TIU-ANALYTIC-STATEMENT-LOGIC'){
    const variables=d.variables||{};
    if(!['P','Q','R','S'].every(k=>typeof variables[k]==='string'&&variables[k].trim().length>8)){
      throw new Error(q.id+': definisi variabel logika tidak lengkap.');
    }
    const states=[];
    for(let mask=0;mask<16;mask++){
      const state={P:!!(mask&1),Q:!!(mask&2),R:!!(mask&4),S:!!(mask&8)};
      const premises=[state.P||state.Q,!state.P||state.R,!state.Q||state.S,!state.R];
      if(premises.every(Boolean))states.push(state);
    }
    const expectedForms=[
      ['P','Q'],['P','notS'],['Q','S'],['R','S'],['Q','notS']
    ];
    const atom=(value,state)=>value==='notS'?!state.S:state[value];
    const alwaysTrue=expectedForms.map(([left,right])=>states.every(state=>atom(left,state)&&atom(right,state)));
    if(states.length!==1||alwaysTrue.filter(Boolean).length!==1||alwaysTrue[2]!==true||
      JSON.stringify(d.satisfyingAssignments)!==JSON.stringify(states)||
      !correct.includes(variables.Q)||!correct.includes(variables.S)){
      throw new Error(q.id+': simpulan logika pernyataan gagal dihitung ulang melalui tabel kebenaran.');
    }
    if(!q.question.includes(variables.P)||!q.question.includes(variables.Q)||
      !q.question.includes(variables.R)||!q.question.includes(variables.S)){
      throw new Error(q.id+': konteks variabel tidak konsisten dengan redaksi soal.');
    }
  }else if(q.veryHardType==='TIU-INDUCTIVE'){
    if(!['memperkuat','melemahkan'].includes(d.mode)||![d.pilotBefore,d.pilotAfter,d.controlBefore,d.controlAfter].every(Number.isFinite))throw new Error(q.id+': bukti induktif tidak lengkap.');
    if(d.mode==='memperkuat'&&!correct.includes('relatif sama'))throw new Error(q.id+': penguat argumen tidak mengendalikan faktor perancu.');
    if(d.mode==='melemahkan'&&(!correct.includes('tambahan petugas')||!correct.includes('penurunan permohonan')))throw new Error(q.id+': pelemah argumen tidak menunjukkan faktor perancu.');
  }else if(q.veryHardType==='TIU-FIGURAL-ANALOGY'){
    const tokens=d.figureData?.tokens||[];
    if(d.figureData?.type!=='analogy'||tokens.length!==4||!Array.isArray(d.figureChoiceTokens)||d.figureChoiceTokens.length!==5)throw new Error(q.id+': data analogi figural tidak lengkap.');
    const source=tokens[0].split('|'),mapped=tokens[1].split('|'),target=tokens[2].split('|'),expected=d.expectedToken.split('|');
    if(source[1]!==mapped[1]||source[2]===mapped[2]||target[1]!==expected[1]||expected[2]!==mapped[2]||d.figureChoiceTokens[0]!==d.expectedToken||q.figureChoices[q.correctIndex]!==d.expectedToken)throw new Error(q.id+': transformasi analogi figural tidak konsisten.');
  }else if(q.veryHardType==='TIU-FIGURAL-SERIAL'){
    const items=d.figureData?.items||[];
    if(d.figureData?.type!=='sequence'||items.length!==4||!Array.isArray(d.figureChoiceTokens)||d.figureChoiceTokens.length!==5||d.figureChoiceTokens[0]!==d.expected||q.figureChoices[q.correctIndex]!==d.expected)throw new Error(q.id+': serial figural tidak memiliki opsi lanjutan yang sesuai.');
    const parts=items.map(x=>x.split('|')),shapes=['triangle','polygon-5','polygon-7','polygon-9','polygon-11','polygon-13','polygon-15','polygon-17','polygon-19','polygon-21','trapezoid-outline','star-outline','star-fill'];
    if(!Number.isInteger(d.base)||d.base<0||d.base>=shapes.length||!Number.isInteger(d.shapeStep)||d.shapeStep<1||d.shapeStep>=shapes.length||![45,90,135,180,225,270,315].includes(d.rotationStep)||![-1,1].includes(d.rotationDirection)||parts.some((x,i)=>x.length!==3||x[1]!==shapes[(d.base+i*d.shapeStep)%shapes.length]||Number(x[2])!==(((i*d.rotationStep*d.rotationDirection)%360)+360)%360))throw new Error(q.id+': perubahan bentuk dan orientasi serial figural tidak konsisten.');
    const expectedToken='rotate|'+shapes[(d.base+4*d.shapeStep)%shapes.length]+'|'+((((4*d.rotationStep*d.rotationDirection)%360)+360)%360);
    if(d.expected!==expectedToken||q.figureChoices[q.correctIndex]!==expectedToken)throw new Error(q.id+': bentuk/rotasi berikutnya tidak cocok dengan aturan serial.');
  }else if(q.veryHardType==='TIU-FIGURAL-ODD'){
    const items=d.figureData?.items||[];
    const oddParts=String(d.oddToken||'').split('|'),oddShape=oddParts[1]||d.oddToken;
    const validShapeToken=(token,allowed)=>{const parts=String(token||'').split('|');return parts.length===3&&parts[0]==='rotate'&&allowed.includes(parts[1])&&['0','90','180','270'].includes(parts[2]);};
    const regularTokens=items.filter((x,i)=>i!==d.oddIndex);
    if(d.figureData?.type!=='sequence'||items.length!==5||d.items?.length!==5||d.items.some((x,i)=>x!==items[i])||!Number.isInteger(d.oddIndex)||d.oddIndex<0||d.oddIndex>4||!['trapezoid-outline','circle-outline'].includes(oddShape)||items[d.oddIndex]!==d.oddToken||!validShapeToken(d.oddToken,['trapezoid-outline','circle-outline'])||!correct.startsWith('Posisi ke-'+(d.oddIndex+1)))throw new Error(q.id+': ketidaksamaan figural tidak menunjuk bentuk pengecualian.');
    if(regularTokens.some(token=>!validShapeToken(token,['triangle','square-outline','polygon-5','polygon-6','diamond-outline'])))throw new Error(q.id+': empat bentuk pembanding ketidaksamaan bukan poligon beraturan yang didukung.');
  }else if(q.veryHardType==='TIU-SILOGISME-NARRATIVE'){
    if(!Array.isArray(d.premises)||d.premises.length!==2||d.premiseCount!==2||!q.options[q.correctIndex].startsWith(d.conclusion))throw new Error(q.id+': silogisme naratif tidak cocok dengan dua premis atau simpulan.');
    d.premises.forEach((premise,i)=>{if(!q.question.includes('Premis '+(i+1)+': '+premise+'.'))throw new Error(q.id+': premis naratif '+(i+1)+' tidak sesuai dengan pembuktian.');});
  }else if(q.veryHardType==='TIU-SILOGISME-NARRATIVE-3'){
    const cap=s=>String(s||'').charAt(0).toUpperCase()+String(s||'').slice(1);
    let expectedPremises=[],expectedConclusion='';
    if(d.caseIndex===0){
      expectedPremises=['Semua '+d.b+' wajib melalui kajian risiko','Semua '+d.c+' harus dicatat dalam register pengendalian',cap(d.a)+' memengaruhi keselamatan'];
      expectedConclusion=cap(d.a)+' harus dicatat dalam register pengendalian.';
    }else if(d.caseIndex===1){
      expectedPremises=['Semua '+d.b+' wajib diverifikasi ulang','Semua '+d.c+' hanya dapat disahkan setelah verifikasi',cap(d.a)+' mengalami perubahan setelah evaluasi'];
      expectedConclusion=cap(d.a)+' hanya dapat disahkan setelah verifikasi.';
    }else if(d.caseIndex===2){
      expectedPremises=['Semua '+d.b+' wajib diperiksa secara manual','Semua '+d.c+' harus ditunda penetapannya sampai pemeriksaan selesai',cap(d.a)+' memiliki ketidaksesuaian identitas'];
      expectedConclusion='Penetapan '+d.a+' harus ditunda sampai pemeriksaan selesai.';
    }
    if(d.schema!=='A-to-B-to-C'||d.premiseCount!==3||!Array.isArray(d.premises)||d.premises.length!==3||d.premises.some((p,i)=>p!==expectedPremises[i])||d.conclusion!==expectedConclusion||!correct.startsWith(expectedConclusion))throw new Error(q.id+': silogisme naratif tiga premis tidak sesuai rantai implikasi yang dibuktikan.');
    d.premises.forEach((premise,i)=>{if(!q.question.includes('Premis '+(i+1)+': '+premise+'.'))throw new Error(q.id+': redaksi premis naratif tiga premis '+(i+1)+' tidak sesuai bukti.');});
  }else if(q.veryHardType==='TIU-ANALYTIC-SCHEDULE'){
    const [P,R,Q,S]=d.solution||[];
    if(d.uniqueSolutionCount!==1||!Array.isArray(d.solution)||d.solution.length!==4||!correct.startsWith(d.solution.join(' → '))||d.constraints?.[0]!==R+' tepat sebelum '+Q||d.constraints?.[1]!==P+' sebelum '+Q||d.constraints?.[2]!==S+' setelah '+Q)throw new Error(q.id+': penjadwalan analitis tidak memiliki urutan tunggal yang konsisten.');
    const perms=[];function permute(prefix,rest){if(!rest.length){perms.push(prefix);return;}for(let i=0;i<rest.length;i++)permute(prefix.concat(rest[i]),rest.slice(0,i).concat(rest.slice(i+1)));}permute([],d.solution);
    const valid=perms.filter(x=>x.indexOf(R)===x.indexOf(Q)-1&&x.indexOf(P)<x.indexOf(Q)&&x.indexOf(S)>x.indexOf(Q));
    if(valid.length!==1||valid[0].join('|')!==d.solution.join('|'))throw new Error(q.id+': enumerasi urutan tidak membuktikan solusi jadwal yang unik.');
  }else if(q.veryHardType==='TIU-ANALYTIC-ROUTE'){
    const e=d.edges,expected={
      'A–B–E':e.ab+e.be,
      'A–C–E':e.ac+e.ce,
      'A–B–D–E':e.ab+e.bd+e.de,
      'A–C–D–E':e.ac+e.cd+e.de,
      'A–B–C–E':e.ab+e.bc+e.ce
    };
    if(!Array.isArray(d.paths)||d.paths.length!==5||d.paths.some(x=>expected[x.name]!==x.time)||new Set(d.paths.map(x=>x.time)).size!==5)throw new Error(q.id+': waktu salah satu jalur atau keunikan total rute tidak valid.');
    const best=d.paths.slice().sort((a,b)=>a.time-b.time)[0];
    if(best.name!==d.best||best.time!==d.bestTime||!correct.startsWith(best.name+' ('+best.time+' menit)'))throw new Error(q.id+': jalur tercepat tidak cocok dengan perhitungan ulang.');
  }else if(q.veryHardType==='TIU-ARITHMETIC-SOCIAL'){
    const discounted=d.base*(100-d.discount)/100,tax=discounted*d.tax/100,total=discounted+tax+d.shipping;
    const formatted='Rp '+String(Math.round(total)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
    if(discounted!==d.discounted||tax!==d.taxAmount||total!==d.total||!correct.startsWith(formatted))throw new Error(q.id+': harga akhir setelah diskon, pajak, dan pengiriman tidak konsisten.');
  }else if(q.veryHardType==='TIU-DATA-SUFFICIENCY'){
    const standard='Pernyataan (1) dan (2) bersama-sama cukup, tetapi masing-masing tidak cukup.';
    if(d.variant==='algebra'){
      const x=(d.sum+d.difference)/2,y=(d.sum-d.difference)/2;
      if(x!==d.x||y!==d.y||x<=0||y<=0||!correct.startsWith(standard)||!q.question.includes(d.statementOne)||!q.question.includes(d.statementTwo))throw new Error(q.id+': kecukupan data aljabar tidak terverifikasi.');
    }else if(d.variant==='number'){
      const factorOne=Number(d.factorOne),factorTwo=Number(d.factorTwo),divisor=Number(d.divisor);
      const expectedOne='Bilangan bulat positif n habis dibagi '+factorOne+'.';
      const expectedTwo='Bilangan bulat positif n habis dibagi '+factorTwo+'.';
      if(!Number.isInteger(factorOne)||!Number.isInteger(factorTwo)||factorOne<2||factorTwo<2||
        gcdBig(BigInt(factorOne),BigInt(factorTwo))!==1n||factorOne*factorTwo!==divisor||
        d.statementOne!==expectedOne||d.statementTwo!==expectedTwo||
        !correct.startsWith(standard)||!q.question.includes('habis dibagi '+divisor)||
        !q.question.includes(expectedOne)||!q.question.includes(expectedTwo)){
        throw new Error(q.id+': kecukupan data faktor relatif prima tidak lolos pembuktian independen.');
      }
    }else if(d.variant==='story'){
      if(d.rate<=0||d.hours<=0||d.total!==d.rate*d.hours||!correct.startsWith(standard)||!q.question.includes(d.statementOne)||!q.question.includes(d.statementTwo)||!q.question.includes('tanpa waktu henti'))throw new Error(q.id+': kecukupan data soal cerita laju-waktu tidak konsisten.');
    }else throw new Error(q.id+': varian kecukupan data tidak dikenal.');
  }else if(q.veryHardType==='TIU-ANALYTIC-STATEMENT-LOGIC'){
    const expectedPremises=['Setidaknya salah satu dari P atau Q benar.','Jika P benar, maka R benar.','Jika Q benar, maka S benar.','R tidak benar.'];
    const expectedVariables={P:'dokumen melewati verifikasi fisik',Q:'dokumen memiliki tanda tangan elektronik yang sah',R:'dokumen memperoleh otorisasi pembayaran',S:'dokumen masuk ke arsip final'};
    if(JSON.stringify(d.premises)!==JSON.stringify(expectedPremises)||JSON.stringify(d.variables)!==JSON.stringify(expectedVariables)||d.correctIndex!==2)throw new Error(q.id+': premis atau pemetaan variabel logika pernyataan berubah.');
    const satisfies=[];
    for(let mask=0;mask<16;mask++){
      const state={P:!!(mask&1),Q:!!(mask&2),R:!!(mask&4),S:!!(mask&8)};
      if((state.P||state.Q)&&(!state.P||state.R)&&(!state.Q||state.S)&&!state.R)satisfies.push(state);
    }
    const atom=(value,state)=>value==='notS'?!state.S:state[value];
    const formTruth=(form,state)=>atom(form.left,state)&&atom(form.right,state);
    const trueOptions=d.forms.map(form=>satisfies.every(state=>formTruth(form,state)));
    const correctOption=q.options[q.correctIndex];
    if(satisfies.length!==1||!satisfies[0]||satisfies[0].P||!satisfies[0].Q||satisfies[0].R||!satisfies[0].S||trueOptions.filter(Boolean).length!==1||trueOptions[2]!==true||correctOption!=='Q dan S benar.'||JSON.stringify(d.satisfyingAssignments)!==JSON.stringify(satisfies))throw new Error(q.id+': tabel kebenaran tidak membuktikan hanya satu simpulan yang benar.');
    if(expectedPremises.some((p,i)=>!q.question.includes('('+(i+1)+') '+p)))throw new Error(q.id+': premis logika pernyataan tidak tampil sesuai bukti.');
  }else if(q.veryHardType==='TIU-ANALYTIC-ARGUMENT'){
    const expected=d.mode==='memperkuat'
      ?'Jumlah petugas, beban permohonan, jam layanan, indikator, dan tren awal kedua kelompok setara; pembeda utamanya hanya penerapan prosedur baru.'
      :'Pada periode yang sama, kelompok uji mendapat tambahan petugas dan volume permohonan turun, sedangkan kelompok pembanding tidak mengalami kedua perubahan tersebut.';
    if(!['memperkuat','melemahkan'].includes(d.mode)||![d.pilotBefore,d.pilotAfter,d.controlBefore,d.controlAfter].every(Number.isFinite)||d.pilotAfter>=d.pilotBefore||correct!==expected)throw new Error(q.id+': uji kekuatan argumen tidak konsisten dengan mode atau data pembanding.');
    if(d.mode==='memperkuat'&&d.controlAfter<d.controlBefore)throw new Error(q.id+': data pembanding justru membaik pada varian memperkuat.');
    if(d.mode==='melemahkan'&&(!correct.includes('tambahan petugas')||!correct.includes('volume permohonan turun')))throw new Error(q.id+': varian melemahkan tidak menunjukkan faktor perancu.');
  }else if(q.veryHardType==='TIU-ANALYTIC-DISTRIBUTION'){
    const people=d.people,categories=d.categories,solution=d.solution,clues=d.clues;
    if(!Array.isArray(people)||people.length!==4||new Set(people).size!==4||!Array.isArray(categories)||categories.length!==4||new Set(categories).size!==4||!Array.isArray(solution)||solution.length!==4||new Set(solution).size!==4||!Array.isArray(clues)||!clues.length||d.uniqueSolutionCount!==1)throw new Error(q.id+': data distribusi kategori tidak lengkap.');
    const all=[];function permute(prefix,rest){if(!rest.length){all.push(prefix);return;}for(let i=0;i<rest.length;i++)permute(prefix.concat(rest[i]),rest.slice(0,i).concat(rest.slice(i+1)));}permute([],categories);
    const valid=all.filter(assignment=>clues.every(clue=>{const index=people.indexOf(clue.person);if(index<0||!categories.includes(clue.category))return false;const same=assignment[index]===clue.category;return clue.relation==='is'?same:clue.relation==='not'?!same:false;}));
    const expected=people.map((person,i)=>person+' — '+solution[i]).join('; ');
    if(valid.length!==1||valid[0].join('|')!==solution.join('|')||correct!==expected)throw new Error(q.id+': distribusi petugas dan kategori tidak memiliki solusi unik yang sama dengan kunci.');
  }else if(q.veryHardType==='TIU-SERIES-TOWER-1'){
    const terms=d.terms,diffs=Array.isArray(terms)?terms.slice(1).map((x,i)=>x-terms[i]):[];
    if(!Array.isArray(terms)||terms.length!==7||diffs.some((x,i)=>i>0&&x-diffs[i-1]!==d.secondDifference)||diffs[0]!==d.firstDifference||diffs[diffs.length-1]+d.secondDifference!==d.nextDifference||terms[6]+d.nextDifference!==d.answer||!correct.startsWith(String(d.answer)))throw new Error(q.id+': pola satu menara tidak konsisten dengan selisih tingkat kedua.');
  }else if(q.veryHardType==='TIU-SERIES-TOWER-2'){
    const a=d.towerA,b=d.towerB;
    const diffsA=Array.isArray(a)?a.slice(1).map((x,i)=>x-a[i]):[];
    const diffsB=Array.isArray(b)?b.slice(1).map((x,i)=>x-b[i]):[];
    if(!Array.isArray(a)||a.length!==5||!Array.isArray(b)||b.length!==5||diffsA[0]!==d.diffA||diffsB[0]!==d.diffB||diffsA.some((x,i)=>i>0&&x-diffsA[i-1]!==d.accelA)||diffsB.some((x,i)=>i>0&&x-diffsB[i-1]!==d.accelB)||diffsB[3]+d.accelB!==d.nextDifference||b[4]+d.nextDifference!==d.answer||!correct.startsWith(String(d.answer)))throw new Error(q.id+': pola dua menara dengan selisih bertingkat tidak konsisten.');
  }else if(q.veryHardType==='TIU-SERIES-TOWER-3'){
    const towers=d.towers,first=d.firstDifferences,acc=d.accelerations;
    if(!Array.isArray(towers)||towers.length!==3||towers.some(row=>!Array.isArray(row)||row.length!==5)||!Array.isArray(first)||first.length!==3||!Array.isArray(acc)||acc.length!==3||towers.some((row,i)=>{const diffs=row.slice(1).map((x,j)=>x-row[j]);return diffs[0]!==first[i]||diffs.some((x,j)=>j>0&&x-diffs[j-1]!==acc[i]);})||first[2]+4*acc[2]!==d.nextDifference||towers[2][4]+d.nextDifference!==d.answer||!correct.startsWith(String(d.answer)))throw new Error(q.id+': pola tiga menara dengan selisih bertingkat tidak konsisten.');
  }else if(q.veryHardType==='TIU-SERIES-MIXED'){
    const terms=d.terms;
    if(!Array.isArray(terms)||terms.length!==8||terms.some((x,i)=>i>0&&(i%2===1?x!==terms[i-1]*d.multiplier:x!==terms[i-1]+d.addition))||terms[7]+d.addition!==d.answer||!correct.startsWith(String(d.answer)))throw new Error(q.id+': pola operasi campuran tidak konsisten.');
  }else if(q.veryHardType==='TIU-RATIO-MULTIPLICATION'){
    if(d.first*d.factor!==d.answer||d.second*d.factor!==d.targetSecond||!correct.startsWith(String(d.answer)))throw new Error(q.id+': perkalian setara mengubah rasio secara tidak konsisten.');
  }else if(q.veryHardType==='TIU-RATIO-DIVISION'){
    if(d.sourceFirst/d.factor!==d.first||d.sourceSecond/d.factor!==d.second||d.second!==d.answer||!correct.startsWith(String(d.answer)))throw new Error(q.id+': pembagian setara mengubah rasio secara tidak konsisten.');
  }else if(q.veryHardType==='TIU-TABLE-STATEMENT'){
    const rows=d.rows;
    if(!Array.isArray(rows)||rows.length!==4||new Set(rows.map(x=>x.name)).size!==4||rows.some(x=>x.good!==x.gross*(100-x.defect)/100||x.hours<=0))throw new Error(q.id+': tabel pernyataan memiliki data dasar tidak valid.');
    const sorted=rows.map(x=>({...x,rate:x.good/x.hours})).sort((a,b)=>b.rate-a.rate);
    if(new Set(sorted.map(x=>x.rate.toFixed(10))).size!==4)throw new Error(q.id+': produktivitas pada tabel pernyataan tidak unik.');
    const highestGross=rows.slice().sort((a,b)=>b.gross-a.gross)[0],lowestDefect=rows.slice().sort((a,b)=>a.defect-b.defect)[0];
    const truth=[true,highestGross.name===lowestDefect.name,(rows[0].good+rows[2].good)>(rows[1].good+rows[3].good)];
    const mask=truth.reduce((out,value,index)=>out+(value?(1<<index):0),0);
    const labels=['Tidak ada pernyataan yang benar.','Hanya pernyataan (1) yang benar.','Hanya pernyataan (2) yang benar.','Pernyataan (1) dan (2) benar.','Hanya pernyataan (3) yang benar.','Pernyataan (1) dan (3) benar.','Pernyataan (2) dan (3) benar.','Pernyataan (1), (2), dan (3) benar.'];
    const expectedStatements=['Unit '+sorted[0].name+' memiliki produktivitas unit baik per jam tertinggi.','Unit dengan produksi bruto tertinggi juga memiliki persentase cacat terendah.','Jumlah unit baik Unit A dan C lebih besar daripada jumlah unit baik Unit B dan D.'];
    if(JSON.stringify(d.truth)!==JSON.stringify(truth)||d.correctMask!==mask||!Array.isArray(d.optionMasks)||d.optionMasks.length!==5||new Set(d.optionMasks).size!==5||!d.optionMasks.includes(mask)||correct!==labels[mask]||d.bestUnit!==sorted[0].name||d.highestGrossUnit!==highestGross.name||d.lowestDefectUnit!==lowestDefect.name||JSON.stringify(d.statements)!==JSON.stringify(expectedStatements))throw new Error(q.id+': kombinasi pernyataan tabel tidak cocok dengan perhitungan ulang.');
    const stemClaims=d.statements||[];
    if(stemClaims.length!==3||stemClaims.some((s,i)=>!q.question.includes('('+(i+1)+') '+s)))throw new Error(q.id+': redaksi pernyataan tabel tidak cocok dengan data bukti.');
  }else if(q.veryHardType==='TIU-SERIES-FIBONACCI'){
    const a=d.sequence;
    if(!Array.isArray(a)||a.length!==7)throw new Error(q.id+': deret Fibonacci tidak memiliki tujuh suku awal.');
    for(let i=2;i<a.length;i++)if(a[i]!==a[i-1]+a[i-2])throw new Error(q.id+': relasi rekurens Fibonacci tidak konsisten.');
    const next=a[a.length-1]+a[a.length-2];if(d.next!==next||!correct.startsWith(String(next)))throw new Error(q.id+': suku Fibonacci berikutnya tidak benar.');
  }else if(q.veryHardType==='TIU-SERIES-MATRIX'){
    const expected=d.base+2*d.right+2*d.down,rows=d.rows;
    if(d.answer!==expected||!correct.startsWith(String(expected))||!Array.isArray(rows)||rows.length!==3||rows.some(row=>row.length!==3)||rows.some(row=>row[1]-row[0]!==d.right||row[2]-row[1]!==d.right)||rows[1][0]-rows[0][0]!==d.down||rows[2][0]-rows[1][0]!==d.down)throw new Error(q.id+': pola matriks numerik tidak konsisten.');
  }else if(q.veryHardType==='TIU-RATIO-RATE'){
    if(d.mode==='speed'){
      const average=(d.v1*d.t1+d.v2*d.t2)/(d.t1+d.t2);
      if(average!==d.average||d.d1!==d.v1*d.t1||d.d2!==d.v2*d.t2||!correct.startsWith(String(average)+' km/jam'))throw new Error(q.id+': kecepatan rata-rata tidak dihitung dari total jarak dan waktu.');
    }else if(d.mode==='flow'){
      const net=d.inflow-d.outflow,time=d.volume/net;
      if(net!==d.net||time!==d.hours||!correct.startsWith(String(time)+' menit'))throw new Error(q.id+': debit bersih atau waktu pengisian tidak konsisten.');
    }else throw new Error(q.id+': mode perbandingan laju tidak dikenal.');
  }else if(q.veryHardType==='TIU-TABLE-OPTIMAL'){
    const best=d.pairs.filter(x=>x.feasible).sort((a,b)=>b.good-a.good)[0];
    for(const pair of d.pairs){const [leftName,rightName]=pair.name.split(' + '),left=d.plans.find(x=>x.name===leftName),right=d.plans.find(x=>x.name===rightName);if(!left||!right)throw new Error(q.id+': nama paket pada tabel tidak ditemukan.');const cost=left.cost+right.cost,good=left.output*(100-left.defect)/100+right.output*(100-right.defect)/100;if(cost!==pair.cost||Math.abs(good-pair.good)>1e-9||pair.feasible!==(cost<=d.budget))throw new Error(q.id+': biaya, output baik, atau kelayakan kombinasi tabel tidak konsisten.');}
    if(!best||best.name!==d.best||best.cost!==d.bestCost||Math.abs(best.good-d.bestGood)>1e-9||d.pairs.some(x=>x.feasible&&x.name!==best.name&&Math.abs(x.good-best.good)<1e-9)||!correct.startsWith(best.name+' ('))throw new Error(q.id+': pasangan tabel tidak menghasilkan solusi optimal tunggal.');
    d.plans.forEach(plan=>{const pair=d.pairs.find(x=>x.name.split(' + ').includes(plan.name));if(!pair)throw new Error(q.id+': pasangan tabel tidak terarsip lengkap.');});
  }
}
function allOptionPermutations(){
  const out=[];
  function build(prefix,remaining){
    if(!remaining.length){out.push(prefix);return;}
    for(let i=0;i<remaining.length;i++)build(prefix.concat(remaining[i]),remaining.slice(0,i).concat(remaining.slice(i+1)));
  }
  build([], [0,1,2,3,4]);
  return out;
}
const optionPermutations=allOptionPermutations();
const ids=new Set(),stems=new Set(),stemOwners=new Map(),contentOwners=new Map(),sections={TWK:0,TIU:0,TKP:0};
let duplicateStems=0,minStem=Infinity,minExplanation=Infinity,minQuick=Infinity;
let maxOptionCv=0,optionCvOverLimit=0,tkpCount=0;
const typeCounts={},optionStatsByType={},optionLengthErrors=[];
for(const q of hard){
  if(!q||!q.veryHardVersion||q.level!=='Sangat Sulit'||q.difficultyLabel!=='Sangat Sulit')throw new Error(q?.id+': label/flag versi Sangat Sulit hilang.');
  if(!q.id||ids.has(q.id))throw new Error('ID hasil duplikat: '+q.id);
  ids.add(q.id);
  if(!['TWK','TIU','TKP'].includes(q.section))throw new Error(q.id+': subtes hasil tidak valid.');
  sections[q.section]++;
  if(!q.question||q.question.trim()===q.sourceQuestion?.trim())throw new Error(q.id+': stem baru tidak dibuat atau kosong.');
  if(!Array.isArray(q.options)||q.options.length!==5||q.options.some(x=>typeof x!=='string'||!x.trim()))throw new Error(q.id+': lima opsi hasil tidak lengkap.');
  if(q.hasDuplicateOptions)throw new Error(q.id+': generator menghasilkan dua opsi dengan isi yang sama sebelum penanda diagnostik.');
  if(q.hasDuplicateOptions===true)throw new Error(q.id+': generator menghasilkan opsi duplikat sebelum penanda koreksi; perbaiki sumber distraktornya.');
  if(new Set(q.options.map(x=>x.trim().toLowerCase())).size!==5)throw new Error(q.id+': ada opsi hasil yang duplikat.');
  if(!Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>4)throw new Error(q.id+': indeks kunci hasil tidak valid.');
  if(q.answerProof?.correctOption!==q.options[q.correctIndex])throw new Error(q.id+': bukti kunci tidak menunjuk opsi yang benar.');
  if(!q.explanation||q.explanation.length<100)throw new Error(q.id+': pembahasan kurang lengkap.');
  if(!q.quickMethod||q.quickMethod.length<45)throw new Error(q.id+': cara cepat tidak spesifik/cukup lengkap.');
  const textToAudit=[q.question,...q.options,q.explanation,q.quickMethod,...(q.distractorAnalysis||[]),...(q.optionScoringAnalysis||[]).map(item=>item.reason)].join('\n');
  const typoRules=[
    [/\baktifitas\b/iu,'aktivitas'],[/\bresiko\b/iu,'risiko'],[/\bpraktek\b/iu,'praktik'],
    [/\bsekedar\b/iu,'sekadar'],[/\bsilahkan\b/iu,'silakan'],[/\bijin\b/iu,'izin'],
    [/\bobyek\b/iu,'objek'],[/\bsubyek\b/iu,'subjek'],[/\btehnik\b/iu,'teknik'],
    [/\bkwalitas\b/iu,'kualitas'],[/\bkwantitas\b/iu,'kuantitas'],[/\bprosentase\b/iu,'persentase'],
    [/\befektifitas\b/iu,'efektivitas'],[/\bproduktifitas\b/iu,'produktivitas'],
    [/\bkordinasi\b/iu,'koordinasi'],[/\bmerubah\b/iu,'mengubah'],[/\bmerespon\b/iu,'merespons'],
    [/\bmempengaruhi\b/iu,'memengaruhi'],
    [/\bdi\s+(?:lakukan|gunakan|nyatakan|ukur|tetapkan|verifikasi|evaluasi|bandingkan|periksa|hitung|susun|tulis|pilih|ubah|catat|sampaikan)\b/iu,'gabungkan imbuhan di- dengan kata kerja'],
    [/\b([\p{L}]{2,})[ \t]+\1\b/iu,'hapus pengulangan kata yang tidak disengaja'],
    [/ {2,}/u,'hapus spasi ganda'],[/(?<![.|])\s+[,;:?!](?!\.)/u,'hapus spasi sebelum tanda baca'],
    [/[,;:](?=\p{L})/u,'tambahkan spasi sesudah tanda baca']
  ];
  for(const [pattern,correction] of typoRules){
    const match=textToAudit.match(pattern);
    if(match){
      const at=textToAudit.indexOf(match[0]);
      const context=textToAudit.slice(Math.max(0,at-100),Math.min(textToAudit.length,at+match[0].length+100));
      throw new Error(q.id+': kemungkinan salah eja/format "'+match[0]+'"; perbaikan: '+correction+'. Konteks: '+context);
    }
  }
  if(!Array.isArray(q.distractorAnalysis)||q.distractorAnalysis.length!==4)throw new Error(q.id+': analisis pengecoh tidak lengkap.');
  if(q.veryHardVersion){
    for(let correctIndex=0;correctIndex<5;correctIndex++){
      const probe={correctIndex};
      const mapped=[];
      for(let sourceIndex=0;sourceIndex<5;sourceIndex++){
        if(sourceIndex===correctIndex)continue;
        const reasonIndex=api.getVeryHardDistractorAnalysisIndex(probe,sourceIndex);
        if(reasonIndex<0||reasonIndex>=4)throw new Error(q.id+': pemetaan alasan pengecoh di luar rentang.');
        mapped.push(reasonIndex);
      }
      if(mapped.slice().sort((a,b)=>a-b).some((value,index)=>value!==index))throw new Error(q.id+': pemetaan alasan pengecoh tidak bijektif.');
      for(const order of optionPermutations){
        const shown=order.map(sourceIndex=>({sourceIndex}));
        const reasonOrder=shown.filter(option=>option.sourceIndex!==correctIndex)
          .map(option=>api.getVeryHardDistractorAnalysisIndex(probe,option.sourceIndex));
        if(new Set(reasonOrder).size!==4||reasonOrder.some(value=>value<0||value>3))throw new Error(q.id+': urutan alasan pengecoh rusak setelah pengacakan opsi.');
      }
    }
  }
  const original=all.find(x=>x.id===q.id);
  if(q.sourceQuestion!==original.question)throw new Error(q.id+': arsip stem sumber tidak dipertahankan.');
  if(!Array.isArray(q.sourceOptions)||q.sourceOptions.length!==5||q.sourceCorrectIndex!==(Number.isInteger(original.sourceOriginalCorrectIndex)?original.sourceOriginalCorrectIndex:original.correctIndex))throw new Error(q.id+': arsip kunci/opsi sumber tidak dipertahankan.');
  if(!q.sourceExplanation)throw new Error(q.id+': arsip pembahasan sumber tidak dipertahankan.');
  const originalFigureIndex=Number.isInteger(original.figureImageIndex)?original.figureImageIndex:null;
  if(q.sourceFigureImageIndex!==originalFigureIndex)throw new Error(q.id+': arsip indeks gambar sumber tidak dipertahankan.');
  const originalFigureChoices=Array.isArray(original.figureChoices)?original.figureChoices:null;
  if(JSON.stringify(q.sourceFigureChoices)!==JSON.stringify(originalFigureChoices))throw new Error(q.id+': arsip pilihan visual sumber tidak dipertahankan.');
  if(JSON.stringify(q.sourceFigureData||null)!==JSON.stringify(original.figureData||null))throw new Error(q.id+': arsip data diagram sumber tidak dipertahankan.');
  if(JSON.stringify(q.sourceFigureAnalogy||null)!==JSON.stringify(original.figureAnalogy||null))throw new Error(q.id+': arsip analogi visual sumber tidak dipertahankan.');
  if(q.figureImageIndex!==null||q.figureAnalogy!==null)throw new Error(q.id+': indeks gambar atau analogi sumber masih menempel pada stem hasil tulis ulang.');
  if(String(q.veryHardType).startsWith('TIU-FIGURAL')){
    if(!q.figureData)throw new Error(q.id+': data visual figural baru belum lengkap.');
    if(q.veryHardType==='TIU-FIGURAL-ODD'){
      if(q.figureData.type!=='sequence'||!Array.isArray(q.figureData.items)||q.figureData.items.length!==5||!Array.isArray(q.figureChoices)||q.figureChoices.length!==0)throw new Error(q.id+': struktur ketidaksamaan figural tidak valid.');
    }else if(!Array.isArray(q.figureChoices)||q.figureChoices.length!==5||q.figureChoices.some(token=>typeof token!=='string'||!token.startsWith('rotate|')))throw new Error(q.id+': lima pilihan visual figural belum lengkap.');
  }else if(!Array.isArray(q.figureChoices)||q.figureChoices.length!==0||q.figureData!==null)throw new Error(q.id+': visual sumber masih menempel pada soal hasil tulis ulang.');
  minStem=Math.min(minStem,q.question.length);
  minExplanation=Math.min(minExplanation,q.explanation.length);
  minQuick=Math.min(minQuick,q.quickMethod.length);
  const stemIdentity=String(q.veryHardType).startsWith('TIU-FIGURAL')
    ?q.question+'\\n'+JSON.stringify(q.figureData)+'\\n'+JSON.stringify(q.figureChoices)
    :q.question;
  if(stems.has(stemIdentity))duplicateStems++;stems.add(stemIdentity);
  if(!stemOwners.has(stemIdentity))stemOwners.set(stemIdentity,[]);
  stemOwners.get(stemIdentity).push({id:q.id,section:q.section,kind:q.veryHardType,sourceTopic:q.topic});
  const lens=q.options.map(x=>x.length),mean=lens.reduce((a,b)=>a+b,0)/5;
  const cv=Math.sqrt(lens.reduce((sum,x)=>sum+(x-mean)**2,0)/5)/mean;
  const correctLength=lens[q.correctIndex]||0;
  const distractorMean=lens.filter((_,i)=>i!==q.correctIndex).reduce((a,b)=>a+b,0)/4;
  const correctRatio=correctLength/Math.max(1,distractorMean);
  maxOptionCv=Math.max(maxOptionCv,cv);if(cv>0.75)optionCvOverLimit++;
  if(cv>0.75||correctRatio>1.6)optionLengthErrors.push({id:q.id,section:q.section,type:q.veryHardType,cv:Number(cv.toFixed(3)),correctRatio:Number(correctRatio.toFixed(2)),keyLength:correctLength,distractorMean:Number(distractorMean.toFixed(1)),options:q.options,stem:q.question.slice(0,260)});
  if(!optionStatsByType[q.veryHardType])optionStatsByType[q.veryHardType]={count:0,maxCv:0,cvOver075:0,maxCorrectRatio:0,keyLongerThan16:0,examples:[]};
  const os=optionStatsByType[q.veryHardType];os.count++;os.maxCv=Math.max(os.maxCv,cv);if(cv>0.75)os.cvOver075++;os.maxCorrectRatio=Math.max(os.maxCorrectRatio,correctRatio);if(correctRatio>1.6){os.keyLongerThan16++;if(os.examples.length<20)os.examples.push({id:q.id,keyLength:correctLength,distractorMean:Number(distractorMean.toFixed(1)),ratio:Number(correctRatio.toFixed(2)),options:q.options});}
  typeCounts[q.veryHardType]=(typeCounts[q.veryHardType]||0)+1;
  const contentFingerprint=JSON.stringify([
    q.section,q.veryHardType,q.options.map(x=>String(x).trim().toLocaleLowerCase('id-ID')).sort(),
    String(q.explanation).trim().toLocaleLowerCase('id-ID'),
    String(q.quickMethod).trim().toLocaleLowerCase('id-ID'),
    q.optionScores||null
  ]);
  if(!contentOwners.has(contentFingerprint))contentOwners.set(contentFingerprint,[]);
  contentOwners.get(contentFingerprint).push(q.id);
  if(q.section==='TIU')verifyTiuProof(q);
  if(q.section==='TKP'){
    tkpCount++;
    if(!Array.isArray(q.optionScores)||q.optionScores.length!==5||new Set(q.optionScores).size!==5||!q.optionScores.every(x=>Number.isInteger(x)&&x>=1&&x<=5))throw new Error(q.id+': rubrik TKP lima tingkat tidak valid.');
    if(q.optionScores[q.correctIndex]!==5)throw new Error(q.id+': opsi TKP paling optimal tidak memperoleh skor 5.');
    if(!Array.isArray(q.optionScoringAnalysis)||q.optionScoringAnalysis.length!==5)throw new Error(q.id+': alasan skor TKP harus mencakup kelima opsi.');
    q.optionScoringAnalysis.forEach((item,i)=>{
      if(item.score!==q.optionScores[i]||typeof item.reason!=='string'||item.reason.length<45)throw new Error(q.id+': pemetaan skor atau alasan opsi TKP tidak konsisten pada opsi '+(i+1)+'.');
    });
  }else if(q.optionScores!==undefined)throw new Error(q.id+': rubrik TKP muncul pada TWK/TIU.');
}

if(optionLengthErrors.length)throw new Error('Keseimbangan opsi gagal pada '+optionLengthErrors.length+' butir: '+JSON.stringify(optionLengthErrors));
const selected=api.getChallengeQuestionBank(hard);
if(selected.length!==hard.length)throw new Error('Mode semua Sangat Sulit tidak menyertakan seluruh bank.');
if(selected.some(q=>!q.veryHardVersion||q.level!=='Sangat Sulit'))throw new Error('Ada soal non-Sangat-Sulit dalam bank aktif.');
if(sections.TWK!==245||sections.TIU!==216||sections.TKP!==206)throw new Error('Distribusi pool aktif SKD 2026 berubah setelah pengecualian submateri yang dicoret.');
if(sections.TWK<30||sections.TIU<35||sections.TKP<45)throw new Error('Kapasitas tidak cukup untuk simulasi 30/35/45.');
if(tkpCount!==sections.TKP)throw new Error('Sebagian soal TKP tidak memiliki rubrik skor.');
if(hard.some(q=>String(q.veryHardType).endsWith('GENERAL')))throw new Error('Ada butir yang masih memakai generator umum dan belum memiliki jalur materi khusus.');
for(const requiredType of ['TIU-CAPACITY','TIU-MATRIX','TIU-INDUCTIVE','TIU-FIGURAL-ANALOGY','TIU-FIGURAL-SERIAL','TIU-SILOGISME-NARRATIVE','TIU-ANALYTIC-SCHEDULE','TIU-ANALYTIC-ROUTE','TIU-ARITHMETIC-SOCIAL','TIU-DATA-SUFFICIENCY','TIU-SERIES-FIBONACCI','TIU-SERIES-MATRIX','TIU-RATIO-RATE','TIU-TABLE-OPTIMAL','TKP-TECH-ADAPTATION','TKP-ANTI-RADIKALISME'])if(!typeCounts[requiredType])throw new Error('Jenis soal variasi 2024–2025 belum terbentuk: '+requiredType+'.');

const sampleByType={};
for(const kind of Object.keys(typeCounts)){
  const q=hard.find(x=>x.veryHardType===kind);
  if(q)sampleByType[kind]={id:q.id,section:q.section,options:q.options.length,correctIndex:q.correctIndex,quickMethod:q.quickMethod.length,explanation:q.explanation.length};
}
const duplicateContent=[...contentOwners.entries()].filter(([,owners])=>owners.length>1);
const duplicateContentCount=duplicateContent.reduce((sum,[,owners])=>sum+owners.length-1,0);
const duplicateContentByType={};
for(const [fingerprint,owners] of duplicateContent){
  const owner=hard.find(q=>q.id===owners[0]);
  const type=owner?.veryHardType||'UNKNOWN';
  if(!duplicateContentByType[type])duplicateContentByType[type]={groups:0,excess:0,samples:[]};
  duplicateContentByType[type].groups++;
  duplicateContentByType[type].excess+=owners.length-1;
  if(duplicateContentByType[type].samples.length<4)duplicateContentByType[type].samples.push({
    ids:owners,
    items:owners.slice(0,2).map(id=>{
      const q=hard.find(item=>item.id===id);
      return {id:q.id,stem:q.question.slice(0,500),options:q.options,correctIndex:q.correctIndex,explanation:q.explanation,quickMethod:q.quickMethod};
    })
  });
}
if(duplicateContentCount>0)throw new Error('Isi opsi, pembahasan, dan cara cepat masih berulang pada '+duplicateContentCount+' butir. Rincian per jenis: '+JSON.stringify(duplicateContentByType));
const duplicateByType={};
for(const [stem,owners] of stemOwners.entries()){
  if(owners.length<=1)continue;
  const kind=owners[0].kind;
  if(!duplicateByType[kind])duplicateByType[kind]={groups:0,excess:0,examples:[]};
  duplicateByType[kind].groups++;
  duplicateByType[kind].excess+=owners.length-1;
  if(duplicateByType[kind].examples.length<5)duplicateByType[kind].examples.push({stem:stem.slice(0,180),ids:owners.map(x=>x.id)});
}
const duplicateDetails=[...stemOwners.entries()]
  .filter(([,owners])=>owners.length>1)
  .map(([stem,owners])=>({stem:stem.slice(0,160),ids:owners.map(item=>item.id)}));
if(duplicateStems!==0)throw new Error('Stem hasil tidak unik ('+duplicateStems+' duplikasi): '+JSON.stringify(duplicateDetails));
if(!html.includes("visualToken:(q.figureChoices||[])[index]||(!q.veryHardVersion?((CHOICE_VISUALS[q.id]||[])[index]||null):null)"))throw new Error('Renderer belum membatasi visual atlas lama hanya untuk soal sumber dan memakai visual khusus pada soal hasil tulis ulang.');
if(!html.includes("host.classList.toggle('hidden',!shown);")||!html.includes("host.dataset.renderState=shown?'rendered':'empty';"))throw new Error('Renderer belum menyembunyikan panel visual ketika soal hasil tulis ulang tidak memiliki ilustrasi.');
if(!html.includes("version:4,session,answers:"))throw new Error('Penyimpanan progres belum memakai skema versi 4.');
if(!html.includes("saved.version!==4")||!html.includes("saved.version===3&&saved.lastConfig?.mode!=='simulation'"))throw new Error('Pemulihan progres belum membedakan sesi CAT campuran lama dari sesi latihan yang masih kompatibel.');
const archivedFigureCount=alfaizArchive.filter(q=>q.figureImageIndex!==undefined&&q.figureImageIndex!==null).length;
if(archivedFigureCount!==39)throw new Error('Arsip visual sumber harus mencakup tepat 39 butir bergambar.');
const activeSourceStemMap=new Map();
for(const q of alfaizItems){
  if(q.section==='TKP'||q.figureImageIndex!==undefined&&q.figureImageIndex!==null)continue;
  const stem=String(q.question||'').toLocaleLowerCase('id-ID').replace(/\s+/gu,' ').trim();
  if(activeSourceStemMap.has(stem))activeSourceStemMap.get(stem).push(q.id);
  else activeSourceStemMap.set(stem,[q.id]);
}
const activeDuplicateSourceStemGroups=[...activeSourceStemMap.values()].filter(ids=>ids.length>1).length;
if(activeDuplicateSourceStemGroups!==0)throw new Error('Mode aktif Al Faiz tidak boleh memiliki duplikasi stem; ditemukan '+activeDuplicateSourceStemGroups+' kelompok.');
const pendingSourceStemMap=new Map();
for(const q of pendingAlfaiz){
  if(q.section==='TKP'||q.figureImageIndex!==undefined&&q.figureImageIndex!==null)continue;
  const stem=String(q.question||'').toLocaleLowerCase('id-ID').replace(/\s+/gu,' ').trim();
  if(pendingSourceStemMap.has(stem))pendingSourceStemMap.get(stem).push(q.id);
  else pendingSourceStemMap.set(stem,[q.id]);
}
const duplicateSourceStemGroups=[...pendingSourceStemMap.values()].filter(ids=>ids.length>1).length;
if(duplicateSourceStemGroups!==17)throw new Error('Audit harus mempertahankan 17 kelompok stem duplikat pada item pending; temukan '+duplicateSourceStemGroups+'.');

const figuralItems=hard.filter(q=>String(q.veryHardType).startsWith('TIU-FIGURAL'));
for(const q of figuralItems){
  const d=q.answerProof?.details;
  if(!q.figureData||!d?.figureData)throw new Error(q.id+': data visual figural tidak tersimpan pada soal dan bukti.');
  if(q.veryHardType==='TIU-FIGURAL-ANALOGY'){
    if(q.figureData.type!=='analogy'||!Array.isArray(q.figureData.tokens)||q.figureData.tokens.length!==4||!Array.isArray(q.figureChoices)||q.figureChoices.length!==5||q.figureChoices.some(token=>!token.startsWith('rotate|')))throw new Error(q.id+': analogi figural tidak memiliki empat stimulus dan lima opsi visual.');
  }else if(q.veryHardType==='TIU-FIGURAL-SERIAL'){
    if(q.figureData.type!=='sequence'||!Array.isArray(q.figureData.items)||q.figureData.items.length!==4||!Array.isArray(q.figureChoices)||q.figureChoices.length!==5||q.figureChoices.some(token=>!token.startsWith('rotate|')))throw new Error(q.id+': serial figural tidak memiliki empat stimulus dan lima opsi visual.');
  }else if(q.veryHardType==='TIU-FIGURAL-ODD'){
    if(q.figureData.type!=='sequence'||!Array.isArray(q.figureData.items)||q.figureData.items.length!==5||!Array.isArray(q.figureChoices)||q.figureChoices.length!==0)throw new Error(q.id+': ketidaksamaan figural tidak memiliki lima stimulus yang valid.');
  }else{
    if(q.figureData.type!=='matrix'||!Array.isArray(q.figureData.rows)||q.figureData.rows.length!==3||q.figureData.rows.some(row=>!Array.isArray(row)||row.length!==3)||q.figureData.rows[2][2]!=='?')throw new Error(q.id+': matriks figural tidak valid.');
    if(!Array.isArray(q.figureChoices)||q.figureChoices.length!==5||q.figureChoices.some(token=>!token.startsWith('rotate|')))throw new Error(q.id+': matriks figural tidak memiliki lima opsi visual.');
  }
  if(q.figureChoices.length===5&&new Set(q.figureChoices).size!==5)throw new Error(q.id+': lima opsi visual figural mengandung duplikasi.');
  if(q.figureChoices.length===5&&(!Array.isArray(d.figureChoiceTokens)||d.figureChoiceTokens.length!==5))throw new Error(q.id+': arsip opsi visual figural tidak lengkap.');
}
const textQualityErrors=[];
const nonstandardForms=[
  [/\baktifitas\b/iu,'aktivitas'],
  [/\banalisa\b/iu,'analisis'],
  [/\bdiagnosa\b/iu,'diagnosis'],
  [/\befektifitas\b/iu,'efektivitas'],
  [/\bkreatifitas\b/iu,'kreativitas'],
  [/\bproduktifitas\b/iu,'produktivitas'],
  [/\bhipotesa\b/iu,'hipotesis'],
  [/\bijin\b/iu,'izin'],
  [/\bperijinan\b/iu,'perizinan'],
  [/\bjadual\b/iu,'jadwal'],
  [/\bkwalitas\b/iu,'kualitas'],
  [/\bkwantitas\b/iu,'kuantitas'],
  [/\bkwitansi\b/iu,'kuitansi'],
  [/\bpraktek\b/iu,'praktik'],
  [/\bmempraktekkan\b/iu,'mempraktikkan'],
  [/\bresiko\b/iu,'risiko'],
  [/\bsekedar\b/iu,'sekadar'],
  [/\bsilahkan\b/iu,'silakan'],
  [/\bhakekat\b/iu,'hakikat'],
  [/\bobyek\b/iu,'objek'],
  [/\bsubyek\b/iu,'subjek'],
  [/\bsistim\b/iu,'sistem'],
  [/\bnafas\b/iu,'napas'],
  [/\bnasehat\b/iu,'nasihat'],
  [/\btehnik\b/iu,'teknik'],
  [/\bapotik\b/iu,'apotek'],
  [/\bantri\b/iu,'antre'],
  [/\bmengantri\b/iu,'mengantre'],
  [/\bkarir\b/iu,'karier'],
  [/\bprosentase\b/iu,'persentase'],
  [/\bmerubah\b/iu,'mengubah'],
  [/\bdiijinkan\b/iu,'diizinkan'],
  [/\bdianalisa\b/iu,'dianalisis'],
  [/\bmenganalisa\b/iu,'menganalisis'],

  [/\bdimana\b/iu,'di mana'],
  [/\bterimakasih\b/iu,'terima kasih'],
  [/\bdetil\b/iu,'detail'],
  [/\bhutang\b/iu,'utang'],
  [/\bfikir\b/iu,'pikir'],
  [/\bfaham\b/iu,'paham'],
  [/\bhimbau\b/iu,'imbau'],
  [/\btehnologi\b/iu,'teknologi'],
  [/\bmilyar\b/iu,'miliar'],
  [/\btrilyun\b/iu,'triliun']
];
for(const q of hard){
  const fields=[
    ['stem',q.question],
    ...q.options.map((value,i)=>['opsi '+String(i+1),value]),
    ['pembahasan',q.explanation],
    ['cara cepat',q.quickMethod],
    ...(q.distractorAnalysis||[]).map((value,i)=>['analisis pengecoh '+String(i+1),value]),
    ...(q.optionScoringAnalysis||[]).map((value,i)=>['alasan penilaian opsi '+String(i+1),value.reason]),
    ['rujukan',q.sourceReference||'']
  ];
  for(const [field,value] of fields){
    const t=String(value||'');
    const findings=[];
    if(/(?<!\.)\.{2}(?!\.)|\.{4,}/.test(t))findings.push('titik ganda atau elipsis tidak valid');
    if(/[!?]{2,}/.test(t))findings.push('tanda tanya/seru berulang');
    const punctuationAudit=t.replace(/(\|\s*)\?(?=\s*(?:\r?\n|\\n|$))/g,'$1__BLANK__');
    if(/[ \t]+[,.!?;:](?!\.)/.test(punctuationAudit))findings.push('spasi sebelum tanda baca tunggal');
    if(/\b\d+\.\d{1,2}\b/.test(t))findings.push('desimal memakai titik, bukan koma');
    if(/ {2,}/.test(t))findings.push('spasi ganda');
    if(/\\n/.test(t))findings.push('karakter escape baris literal; gunakan baris baru nyata');
    if(/(?<=\d)[×÷−+=≤≥≠](?=\d)/u.test(t))findings.push('operator matematika di antara angka belum diberi spasi');
    if(/\d\s+%/u.test(t))findings.push('tidak boleh ada spasi sebelum simbol persen');
    for(const [pattern,replacement] of nonstandardForms){
      if(pattern.test(t))findings.push('bentuk tidak baku; gunakan “'+replacement+'”');
    }
    if(findings.length)textQualityErrors.push({id:q.id,field,findings,text:t.slice(0,320)});
  }
}
if(textQualityErrors.length)throw new Error('Pemeriksaan ejaan KBBI, numerik, dan tanda baca menemukan '+textQualityErrors.length+' temuan: '+JSON.stringify(textQualityErrors.slice(0,60)));

const requiredAdvanceTypes=[
  'TIU-SILOGISME-NARRATIVE-3','TIU-ANALYTIC-ARGUMENT','TIU-ANALYTIC-DISTRIBUTION',
  'TIU-DATA-SUFFICIENCY','TIU-RATIO-MULTIPLICATION','TIU-RATIO-DIVISION',
  'TIU-TABLE-STATEMENT','TIU-ANALYTIC-STATEMENT-LOGIC','TIU-SERIES-TOWER-1','TIU-SERIES-TOWER-2',
  'TIU-SERIES-TOWER-3','TIU-SERIES-MIXED','TIU-FIGURAL-MATRIX'
];
const missingAdvanceTypes=requiredAdvanceTypes.filter(type=>!typeCounts[type]);
if(missingAdvanceTypes.length)throw new Error('Cakupan subtipe Advance SKD 2026 belum lengkap: '+missingAdvanceTypes.join(', '));
console.log('SKD 2026 subtype coverage PASS — '+requiredAdvanceTypes.map(type=>type+': '+typeCounts[type]).join('; '));
const spellText=hard.flatMap(q=>[
  q.question,...q.options,q.explanation,q.quickMethod,
  ...(q.distractorAnalysis||[]),
  ...(q.optionScoringAnalysis||[]).map(x=>x.reason),
  q.sourceReference||''
]).join(String.fromCharCode(10));
const spellPath=path.join(root,'skd-active-questions-spellcheck.txt');
fs.writeFileSync(spellPath,spellText,'utf8');
console.log(JSON.stringify({
  inventory,
  remodeled:{total:hard.length,bySection:sections,distinctStems:stems.size,duplicateStems,minStem,minExplanation,minQuick,maxOptionCoefficientOfVariation:Number(maxOptionCv.toFixed(3)),optionsOverCv075:optionCvOverLimit,tkpWeighted:tkpCount,archivedFigureCount,types:typeCounts},
  optionStatsByType,
  duplicateByType,
  unmappedTopicSamples:hard.filter(q=>String(q.veryHardType).endsWith('GENERAL')).map(q=>({id:q.id,section:q.section,topic:q.topic,sourceQuestion:q.sourceQuestion})),
  simulationCapacity:'PASS',
  catSimulationFlow:'PASS — 30 TWK, 35 TIU, 45 TKP; urutan berkelompok; jumlah dan kekurangan bank teruji',
  answerAndArchiveIntegrity:'PASS',
  sampleByType
},null,2));
