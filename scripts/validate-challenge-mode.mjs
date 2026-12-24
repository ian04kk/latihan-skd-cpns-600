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
const alfaizItems=(alfaiz.questions||[]).map(q=>({...q,...(ALFAIZ_EDITORIAL_OVERRIDES[q.id]||{}),sourceOriginalCorrectIndex:q.correctIndex,level:'Al Faiz 2024',difficultyLabel:'Al Faiz 2024'}));
const all=[...BANK,...ENRICHMENT_BANK,...TWK_ENRICHMENT_BANK,...online,...alfaizItems];

const inventory={
  core:BANK.length,
  tiuEnrichment:ENRICHMENT_BANK.length,
  twkEnrichment:TWK_ENRICHMENT_BANK.length,
  online:online.length,
  alfaiz:alfaizItems.length,
  total:all.length
};
const expected={core:600,tiuEnrichment:24,twkEnrichment:40,online:21,alfaiz:440,total:1125};
for(const k of Object.keys(expected))if(inventory[k]!==expected[k])throw new Error('Inventaris '+k+' berubah: '+inventory[k]+' bukan '+expected[k]);

const sourceIds=new Set();
for(const q of all){
  if(!q||typeof q.id!=='string'||sourceIds.has(q.id))throw new Error('ID sumber kosong/duplikat: '+(q?.id||'(kosong)'));
  sourceIds.add(q.id);
  if(!['TWK','TIU','TKP'].includes(q.section))throw new Error(q.id+': subtes tidak valid.');
  if(!Array.isArray(q.options)||q.options.length!==5||q.options.some(x=>typeof x!=='string'||!x.trim()))throw new Error(q.id+': struktur opsi sumber tidak valid.');
  if(!Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>4)throw new Error(q.id+': indeks kunci sumber tidak valid.');
  if(typeof q.question!=='string'||!q.question.trim()||typeof q.explanation!=='string'||!q.explanation.trim())throw new Error(q.id+': stem/pembahasan sumber kosong.');
}

const engineStart=html.indexOf('function veryHardHash');
const engineEnd=html.indexOf('function getActiveQuestionBank',engineStart);
if(engineStart<0||engineEnd<0)throw new Error('Engine Sangat Sulit tidak ditemukan.');
const sandbox={shuffle:items=>items.slice()};
vm.runInNewContext(html.slice(engineStart,engineEnd)+';this.__api={createVeryHardVersion,getChallengeQuestionBank,getVeryHardDistractorAnalysisIndex,buildCatSimulationSession,isValidCatSimulationSequence,CAT_SECTION_COUNTS,CAT_TOTAL_QUESTIONS,CAT_PASSING_THRESHOLDS};',sandbox);
const api=sandbox.__api;
const hard=all.map(q=>api.createVeryHardVersion(q));
if(hard.length!==1125)throw new Error('Jumlah versi Sangat Sulit tidak sama dengan jumlah sumber.');
if(api.CAT_SECTION_COUNTS.TWK!==30||api.CAT_SECTION_COUNTS.TIU!==35||api.CAT_SECTION_COUNTS.TKP!==45||api.CAT_TOTAL_QUESTIONS!==110)throw new Error('Konfigurasi CAT 2026 tidak sama dengan komposisi 30/35/45 atau total 110.');
if(api.CAT_PASSING_THRESHOLDS.TWK!==65||api.CAT_PASSING_THRESHOLDS.TIU!==80||api.CAT_PASSING_THRESHOLDS.TKP!==166)throw new Error('Acuan ambang batas kebutuhan umum SKD 2026 tidak sesuai.');
for(const contract of ['Simpan dan Lanjutkan','Lewatkan soal ini','cat-navgroup-grid','id="totalQuestionStat"','function saveAndContinue()','function skipOrFlag()','deadline:lastConfig.mode===\'simulation\'?deadline:null'])if(!html.includes(contract))throw new Error('Kontrak antarmuka CAT tidak ditemukan: '+contract);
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
  const supported=new Set(['TIU-FRACTION','TIU-XY','TIU-SERIES','TIU-RATIO','TIU-FIGURAL','TIU-ANALYTIC','TIU-TABLE','TIU-CAPACITY','TIU-MATRIX','TIU-SILOGISME']);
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
  if(q.veryHardType==='TIU-FIGURAL'){
    if(!q.figureData||q.figureData.type!=='matrix'||!Array.isArray(q.figureChoices)||q.figureChoices.length!==5)throw new Error(q.id+': visual figural baru belum lengkap.');
  }else if(!Array.isArray(q.figureChoices)||q.figureChoices.length!==0||q.figureData!==null)throw new Error(q.id+': visual sumber masih menempel pada soal hasil tulis ulang.');
  minStem=Math.min(minStem,q.question.length);
  minExplanation=Math.min(minExplanation,q.explanation.length);
  minQuick=Math.min(minQuick,q.quickMethod.length);
  const stemIdentity=q.veryHardType==='TIU-FIGURAL'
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
if(sections.TWK!==392||sections.TIU!==471||sections.TKP!==262)throw new Error('Distribusi subtes versi sulit berubah.');
if(sections.TWK<30||sections.TIU<35||sections.TKP<45)throw new Error('Kapasitas tidak cukup untuk simulasi 30/35/45.');
if(tkpCount!==sections.TKP)throw new Error('Sebagian soal TKP tidak memiliki rubrik skor.');
if(hard.some(q=>String(q.veryHardType).endsWith('GENERAL')))throw new Error('Ada butir yang masih memakai generator umum dan belum memiliki jalur materi khusus.');
if(!typeCounts['TIU-CAPACITY']||!typeCounts['TIU-MATRIX'])throw new Error('Generator kapasitas atau matriks TIU tidak digunakan oleh inventaris yang relevan.');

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
const figuralItems=hard.filter(q=>q.veryHardType==='TIU-FIGURAL');
for(const q of figuralItems){
  if(!q.figureData||q.figureData.type!=='matrix'||!Array.isArray(q.figureData.rows)||q.figureData.rows.length!==3||q.figureData.rows.some(row=>!Array.isArray(row)||row.length!==3))throw new Error(q.id+': matriks figural harus memiliki struktur 3 × 3 yang dapat dirender.');
  if(q.figureData.rows[2][2]!=='?')throw new Error(q.id+': sel matriks figural yang hilang tidak berada pada posisi kanan bawah.');
  if(!Array.isArray(q.figureChoices)||q.figureChoices.length!==5||q.figureChoices.some(token=>typeof token!=='string'||!token.startsWith('rotate|')))throw new Error(q.id+': lima pilihan figural belum memiliki token visual rotasi yang valid.');
  if(new Set(q.figureChoices).size!==5)throw new Error(q.id+': pilihan visual figural mengandung duplikasi.');
  if(!q.answerProof?.details?.figureData||!Array.isArray(q.answerProof.details.figureChoiceTokens))throw new Error(q.id+': bukti figural tidak mengarsipkan matriks dan pilihan visual.');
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
