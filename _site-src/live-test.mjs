import {readFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
const files=['index.html','services.html','book.html','resources.html','design.css','site.js','brand/nianav.svg']
const normalize=s=>s.replace(/\r\n/g,'\n').trim()
const revision=process.env.GITHUB_SHA||Date.now()
async function check(file){
  const url='https://niavicta.com/'+(file==='index.html'?'':file)+'?release='+revision
  const response=await fetch(url,{signal:AbortSignal.timeout(15000)})
  assert(response.ok,url+' '+response.status)
  const data=await response.text()
  assert(normalize(data)===normalize(readFileSync(file,'utf8')),file+' has not reached the live site yet')
  console.log(file+' matches the release')
}
for(let n=0;n<20;n++){
  try{
    await check(files[0])
    await Promise.all(files.slice(1).map(check))
    console.log('Verified https://niavicta.com/ at '+revision)
    break
  }catch(e){
    console.log(e.message)
    if(n===19)throw e
    await wait(12000)
  }
}
