import React,{useEffect,useRef,useState} from 'react'
import {Questionnaire,Quote} from './Questionnaire'
import {validateEntry} from './testimonials.mjs'

// A public address only. The site bundle must never contain a repository token.
const endpoint=''
const service={
 async read(){
   if(!endpoint)return []
   const r=await fetch(endpoint,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(12000)})
   if(!r.ok)throw Error()
   return (await r.json()).map(validateEntry)
 },
 async send(payload){
   if(!endpoint)throw Error('Submissions are currently closed.')
   let r
   try{
    r=await fetch(endpoint,{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)})
   }catch{throw Error('We couldn’t confirm delivery. Your text is still here. Please try again.')}
   if(r.status===429)throw Error('The review inbox is busy. Please try again later.')
   if(r.status===400)throw Error('Please check your wording for links, email addresses or repeated characters.')
   if(!r.ok)throw Error('We couldn’t confirm delivery. Please try again later.')
 }
}
export default function Testimonials({adapter=service}){
 const [entries,update]=useState([]),[index,select]=useState(0),[failed,fail]=useState(false)
 const [open,toggle]=useState(()=>typeof window!=='undefined'&&window.location.hash==='#leave'),[reload,refresh]=useState(0)
 const leave=useRef(null)
 useEffect(()=>{
   let active=true
   adapter.read().then(items=>{if(active){update(items);fail(false)}}).catch(()=>{if(active)fail(true)})
   return ()=>{active=false}
 },[adapter,reload])
 const current=entries[index]
 function done(){toggle(false);select(0);refresh(x=>x+1);leave.current?.focus()}
 return <section className="wrap voices">
  <div className="voices-heading">
   <h1>{current?<>In their <b>words.</b></>:<>What was it like <b>working with us?</b></>}</h1>
   <button id="leave" ref={leave} className="button" aria-expanded={open} aria-controls="questionnaire" onClick={()=>toggle(!open)}>{open?'Close questionnaire':'Leave a testimonial'}</button>
  </div>
  {!endpoint&&adapter===service&&<p role="status">Preview only. Submissions are closed. Please use fictional details.</p>}
  <div id="questionnaire" hidden={!open}>{open&&<Questionnaire closed={!endpoint&&adapter===service} submit={adapter.send} done={done}/>}</div>
  {!open&&current&&<div className="voices-grid">
   <div aria-live="polite" aria-atomic="true"><Quote item={current}/></div>
   {entries.length>1&&<div className="voices-list" role="group" aria-label="Select a testimonial">{entries.map((item,i)=>
    <button type="button" aria-current={index===i} key={item.id} onClick={()=>{
     select(i)
     if(matchMedia('(max-width: 760px)').matches)document.querySelector('.voices-grid').scrollIntoView()
    }}><span>{item.work||item.role||item.name||'Anonymous'}<small>{[item.work&&item.role,item.industry].filter(Boolean).join(' · ')||'Testimonial '+(i+1)}</small></span>{i!==index&&<span aria-hidden="true">→</span>}</button>)}</div>}
  </div>}
  {failed&&<p role="status">Testimonials are temporarily unavailable. Please try again later.</p>}
  <div className="voices-leave">
   <div><h2>Before you <b>share.</b></h2>
    <p>We’d love to know what we did that made a difference and what you’d change. A few sentences in your own words are enough.</p>
    <noscript>Enable JavaScript to see the questionnaire and testimonials.</noscript>
   </div>
   <div className="voices-info">
    <details><summary>What happens when I submit?</summary><p>We screen responses for spam. Your testimonial and any private feedback go into a private GitHub repository for Niavicta to review. A person checks every quote we publish, regardless of rating. Approval makes only the previewed wording and details visible here. We keep private comments off the website.</p></details>
    <details><summary>Can I stay anonymous?</summary><p>Yes. Choose “Quote only”. There’s no need to sign in or provide an email address. Your words could still identify you. Our hosting services may process connection details such as IP addresses. We don’t put those in the review record.</p></details>
    <details><summary>Can I change my mind?</summary><p>Email <a href="mailto:hello@niavicta.com?subject=Remove%20a%20testimonial">hello@niavicta.com</a> with a few words from your quote. We can take it down and review deletion of the private record. Earlier copies may remain in backups, search results or pages other people saved.</p></details>
   </div>
  </div>
 </section>
}
