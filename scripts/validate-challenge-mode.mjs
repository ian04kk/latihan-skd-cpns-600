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
const online=(updates.questions||[]).filter(q=>!(updates.retiredQuestionIds||[]).includes(q.id));
const alfaizArchive=alfaiz.questions||[];
const ALFAIZ_QUARANTINED_IDS=new Set(["ALF-TIU-06-001","ALF-TIU-06-004","ALF-TIU-06-018","ALF-TWK-01-008","ALF-TWK-01-012","ALF-TWK-02-009","ALF-TWK-02-013","ALF-TWK-02-014","ALF-TWK-02-015","ALF-TWK-02-016","ALF-TWK-02-019","ALF-TWK-02-020","ALF-TWK-02-021","ALF-TWK-02-022","ALF-TWK-03-007","ALF-TWK-03-011","ALF-TWK-03-012","ALF-TWK-03-015","ALF-TWK-04-003","ALF-TWK-04-010","ALF-TWK-04-013","ALF-TWK-04-016","ALF-TWK-05-007","ALF-TWK-07-019","ALF-TWK-08-010","ALF-TWK-08-020","ALF-TIU-01-008","ALF-TIU-01-014","ALF-TIU-01-022","ALF-TIU-01-023","ALF-TIU-01-026","ALF-TIU-01-028","ALF-TIU-01-029","ALF-TIU-01-030","ALF-TIU-02-003","ALF-TIU-02-004","ALF-TIU-02-026","ALF-TIU-02-027","ALF-TIU-03-006","ALF-TIU-03-007","ALF-TIU-03-008","ALF-TIU-03-009","ALF-TIU-03-010","ALF-TIU-03-011","ALF-TIU-05-001","ALF-TIU-05-010","ALF-TIU-05-020","ALF-TIU-06-005","ALF-TIU-06-006","ALF-TIU-06-007","ALF-TIU-06-008","ALF-TIU-06-009","ALF-TIU-06-010","ALF-TIU-06-011","ALF-TIU-06-014","ALF-TIU-06-016","ALF-TIU-06-017","ALF-TIU-06-019","ALF-TIU-07-009","ALF-TIU-07-017","ALF-TIU-10-021","ALF-TIU-10-023","ALF-TIU-11-003","ALF-TIU-11-007","ALF-TKP-01-004","ALF-TKP-01-010","ALF-TKP-02-010","ALF-TKP-02-014","ALF-TKP-03-007","ALF-TKP-03-009","ALF-TKP-03-011","ALF-TKP-04-005","ALF-TKP-04-008","ALF-TKP-04-012","ALF-TKP-05-004","ALF-TKP-05-007","ALF-TKP-06-004","ALF-TKP-06-009","ALF-TWK-05-014","ALF-TWK-06-013","ALF-TWK-06-017","ALF-TWK-06-020","ALF-TWK-07-010","ALF-TWK-07-017","ALF-TIU-02-008","ALF-TIU-02-017","ALF-TIU-03-018","ALF-TIU-04-010","ALF-TIU-04-014","ALF-TIU-05-022","ALF-TIU-07-005","ALF-TIU-07-012","ALF-TIU-07-022"]);
const quarantinedAlfaiz=alfaizArchive.filter(q=>ALFAIZ_QUARANTINED_IDS.has(q.id));
const alfaizItems=alfaizArchive.filter(q=>!ALFAIZ_QUARANTINED_IDS.has(q.id)).map(q=>({...q,...(ALFAIZ_EDITORIAL_OVERRIDES[q.id]||{}),sourceOriginalCorrectIndex:q.correctIndex,level:'Al Faiz 2024',difficultyLabel:'Al Faiz 2024'}));
if(alfaizArchive.length!==440||quarantinedAlfaiz.length!==93||ALFAIZ_QUARANTINED_IDS.size!==93)throw new Error('Arsip/karantina Al Faiz tidak sesuai manifest.');
const all=[...BANK,...ENRICHMENT_BANK,...TWK_ENRICHMENT_BANK,...online,...alfaizItems];

const inventory={
  core:BANK.length,
  tiuEnrichment:ENRICHMENT_BANK.length,
  twkEnrichment:TWK_ENRICHMENT_BANK.length,
  online:online.length,
  alfaiz:alfaizItems.length,
  alfaizArchive:alfaizArchive.length,
  alfaizQuarantined:quarantinedAlfaiz.length,
  total:all.length
};
const expected={core:600,tiuEnrichment:24,twkEnrichment:40,online:21,alfaiz:347,alfaizArchive:440,alfaizQuarantined:93,total:1032};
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
const engineEnd=html.indexOf('function getActiveQuestionBank',engineStart);
if(engineStart<0||engineEnd<0)throw new Error('Engine Sangat Sulit tidak ditemukan.');
const sandbox={shuffle:items=>items.slice()};
vm.runInNewContext(html.slice(engineStart,engineEnd)+';this.__api={createVeryHardVersion,getChallengeQuestionBank,getVeryHardDistractorAnalysisIndex,buildCatSimulationSession,isValidCatSimulationSequence,CAT_SECTION_COUNTS,CAT_TOTAL_QUESTIONS,CAT_DURATION_MINUTES,CAT_DURATION_NETRA_MINUTES,CAT_PASSING_THRESHOLDS,getCatPassingSummary};',sandbox);
const api=sandbox.__api;
const hard=all.map(q=>api.createVeryHardVersion(q));
if(hard.length!==1032)throw new Error('Jumlah versi Advance harus sama dengan jumlah seluruh soal aktif setelah 93 butir Al Faiz dikarantina.');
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
  const supported=new Set(['TIU-FRACTION','TIU-XY','TIU-SERIES','TIU-RATIO','TIU-FIGURAL','TIU-ANALYTIC','TIU-TABLE','TIU-CAPACITY','TIU-MATRIX','TIU-SILOGISME','TIU-INDUCTIVE','TIU-FIGURAL-ANALOGY','TIU-FIGURAL-SERIAL','TIU-FIGURAL-ODD','TIU-SILOGISME-NARRATIVE','TIU-ANALYTIC-SCHEDULE','TIU-ANALYTIC-ROUTE','TIU-ARITHMETIC-SOCIAL','TIU-DATA-SUFFICIENCY','TIU-SERIES-FIBONACCI','TIU-SERIES-MATRIX','TIU-RATIO-RATE','TIU-TABLE-OPTIMAL']);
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
  }else if(q.veryHardType==='TIU-FIGURAL'){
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
    const x=(d.sum+d.difference)/2,y=(d.sum-d.difference)/2;
    if(x!==d.x||y!==d.y||!correct.startsWith('Pernyataan (1) dan (2) bersama-sama cukup, tetapi masing-masing tidak cukup.'))throw new Error(q.id+': kecukupan data tidak terverifikasi secara aljabar.');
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
if(sections.TWK!==363||sections.TIU!==421||sections.TKP!==248)throw new Error('Distribusi subtes versi sulit berubah.');
if(sections.TWK<30||sections.TIU<35||sections.TKP<45)throw new Error('Kapasitas tidak cukup untuk simulasi 30/35/45.');
if(tkpCount!==sections.TKP)throw new Error('Sebagian soal TKP tidak memiliki rubrik skor.');
if(hard.some(q=>String(q.veryHardType).endsWith('GENERAL')))throw new Error('Ada butir yang masih memakai generator umum dan belum memiliki jalur materi khusus.');
for(const requiredType of ['TIU-CAPACITY','TIU-MATRIX','TIU-INDUCTIVE','TIU-FIGURAL-ANALOGY','TIU-FIGURAL-SERIAL','TIU-FIGURAL-ODD','TIU-SILOGISME-NARRATIVE','TIU-ANALYTIC-SCHEDULE','TIU-ANALYTIC-ROUTE','TIU-ARITHMETIC-SOCIAL','TIU-DATA-SUFFICIENCY','TIU-SERIES-FIBONACCI','TIU-SERIES-MATRIX','TIU-RATIO-RATE','TIU-TABLE-OPTIMAL','TKP-TECH-ADAPTATION','TKP-ANTI-RADIKALISME'])if(!typeCounts[requiredType])throw new Error('Jenis soal variasi 2024–2025 belum terbentuk: '+requiredType+'.');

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
const archivedFigureCount=hard.filter(q=>q.sourceFigureImageIndex!==null||q.sourceFigureChoices||q.sourceFigureData||q.sourceFigureAnalogy).length;
if(archivedFigureCount<38)throw new Error('Arsip visual sumber tidak mencakup seluruh butir bergambar.');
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
