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
    if(ch==='"'||ch==="'"||ch==='`'){quote=ch;continue;}
    if(ch===openChar)depth++;
    else if(ch===closeChar&&--depth===0){
      const source=html.slice(open,i+1);\n      return parseJson?JSON.parse(source):vm.runInNewContext('('+source+')');
    }
  }
  throw new Error('Literal '+name+' tidak tertutup.');
}
const BANK=extractLiteral('BANK','[',']');
const ENRICHMENT_BANK=extractLiteral('ENRICHMENT_BANK','[',']');
const TWK_ENRICHMENT_BANK=extractLiteral('TWK_ENRICHMENT_BANK','[',']');
const ALFAIZ_EDITORIAL_OVERRIDES=extractLiteral('ALFAIZ_EDITORIAL_OVERRIDES','{','}',false);

const flagsMarker='const QUALITY_FLAGS=';
const flagsStart=html.indexOf(flagsMarker);
if(flagsStart<0)throw new Error('QUALITY_FLAGS tidak ditemukan.');
const flagOpen=html.indexOf('{',flagsStart);
let depth=0,quote=null,escaped=false,flagText='';
for(let i=flagOpen;i<html.length;i++){
  const ch=html[i];
  if(quote){
    if(escaped)escaped=false;
    else if(ch.charCodeAt(0)===92)escaped=true;
    else if(ch===quote)quote=null;
    continue;
  }
  if(ch==='"'||ch==="'"||ch==='`'){quote=ch;continue;}
  if(ch==='{')depth++;
  else if(ch==='}'&&--depth===0){flagText=html.slice(flagOpen,i+1);break;}
}
if(!flagText)throw new Error('Objek QUALITY_FLAGS tidak tertutup.');
const QUALITY_FLAGS=JSON.parse(flagText);

const functionStart=html.indexOf('function getAlfaizExplanationWarning(q){');
const functionEnd=html.indexOf('function getActiveQuestionBank()',functionStart);
if(functionStart<0||functionEnd<0)throw new Error('Fungsi pemilihan tantangan tidak ditemukan.');
const functionsSource=html.slice(functionStart,functionEnd);
const sandbox={QUALITY_FLAGS};
vm.runInNewContext(functionsSource+';this.__api={getQuestionQualityWarning,shouldSuppressBankExplanation,getChallengeQuestionBank};',sandbox);
const api=sandbox.__api;

const online=(updates.questions||[]).filter(q=>!(updates.retiredQuestionIds||[]).includes(q.id));
const alfaizItems=(alfaiz.questions||[]).map(q=>({...q,...(ALFAIZ_EDITORIAL_OVERRIDES[q.id]||{}),level:'Al Faiz 2024',difficultyLabel:'Al Faiz 2024'}));
if(alfaizItems.find(q=>q.id==='ALF-TWK-02-024')?.correctIndex!==0||alfaizItems.find(q=>q.id==='ALF-TWK-02-025')?.correctIndex!==2)throw new Error('Koreksi editorial kunci TWK tidak diterapkan.');
const all=[...BANK,...ENRICHMENT_BANK,...TWK_ENRICHMENT_BANK,...online,...alfaizItems];
const ids=new Set();
for(const q of all){
  if(!q||!q.id||ids.has(q.id))throw new Error('ID soal kosong atau duplikat: '+(q?.id||'(kosong)'));
  ids.add(q.id);
  if(!['TWK','TIU','TKP'].includes(q.section))throw new Error(q.id+': subtes tidak valid.');
  if(!Array.isArray(q.options)||q.options.length!==5||q.options.some(o=>typeof o!=='string'||!o.trim()))throw new Error(q.id+': opsi tidak lengkap.');
  if(!Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>4)throw new Error(q.id+': indeks kunci tidak valid.');
  if(typeof q.question!=='string'||!q.question.trim()||typeof q.explanation!=='string'||!q.explanation.trim())throw new Error(q.id+': stem/pembahasan kosong.');
}
if(BANK.length!==600||ENRICHMENT_BANK.length!==24||TWK_ENRICHMENT_BANK.length!==40||online.length!==21||alfaizItems.length!==440||all.length!==1125){
  throw new Error('Inventaris berubah: core='+BANK.length+', enrichment='+ENRICHMENT_BANK.length+', TWK enrichment='+TWK_ENRICHMENT_BANK.length+', online='+online.length+', Al Faiz='+alfaizItems.length+', total='+all.length);
}

const challenge=api.getChallengeQuestionBank(all);
const counts=Object.fromEntries(['TWK','TIU','TKP'].map(section=>[section,challenge.filter(q=>q.section===section).length]));
const minimums={TWK:30,TIU:35,TKP:45};
for(const section of Object.keys(minimums)){
  if(counts[section]<minimums[section])throw new Error('Mode tantangan tidak cukup untuk simulasi '+section+': '+counts[section]);
}
if(new Set(challenge.map(q=>q.id)).size!==challenge.length)throw new Error('Mode tantangan menghasilkan ID ganda.');
if(challenge.some(q=>q.level==='Dasar'))throw new Error('Mode tantangan memasukkan soal berlevel Dasar.');
const unverified=alfaizItems.filter(q=>api.shouldSuppressBankExplanation(q));
if(challenge.some(q=>unverified.some(u=>u.id===q.id)))throw new Error('Soal Al Faiz dengan pembahasan terindikasi tidak selaras masuk mode tantangan.');

console.log(JSON.stringify({
  inventory:{core:BANK.length,tiuEnrichment:ENRICHMENT_BANK.length,twkEnrichment:TWK_ENRICHMENT_BANK.length,online:online.length,alfaiz:alfaizItems.length,total:all.length},
  challenge:{total:challenge.length,bySection:counts},
  alfaizExplanationFlags:unverified.length,
  simulationCapacity:'PASS',
  integrity:'PASS'
},null,2));
