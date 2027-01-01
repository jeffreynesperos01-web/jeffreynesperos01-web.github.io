import {initial,decide} from './rules.mjs'
import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'
const suite=JSON.parse(readFileSync(new URL('cases.json',import.meta.url)))
const names=['LeadFlow','LedgerFlow','SupportPilot','CutReview','SyncOps']
for(const [i,{inputs,expected}] of suite.entries()){
 const run=()=>{
  const s=initial()
  return inputs.map(row=>decide(i,row,s,100000))
 }
 const output=run()
 assert.equal(output.length,expected.length)
 for(const [j,e] of expected.entries()){
  for(const [key,val] of Object.entries(e))if(key!=='step')assert.equal(String(output[j][key]),val,names[i]+' step '+e.step+' '+key)
 }
 for(let n=0;n<200;n++)run()
 const times=[]
 for(let n=0;n<21;n++){
   const start=performance.now()
   for(let k=0;k<500;k++)run()
   times.push((performance.now()-start)/500)
 }
 console.log(names[i],output.length,'passed. Median ms per synthetic batch',times.sort((a,b)=>a-b)[10].toFixed(4))
}
