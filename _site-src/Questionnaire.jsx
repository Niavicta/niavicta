import React,{useEffect,useRef,useState} from 'react'

const blank={quote:'',note:'',credit:'anonymous',name:'',role:'',industry:'',work:'',rating:0,companyUrl:''}
export function Quote({item}){
 const context=[item.role,item.industry].filter(Boolean).join(' · ')
 const detail=[item.name&&context,item.work].filter(Boolean).join(' · ')
 return <div className="voice-quote"><blockquote>“{item.quote}”</blockquote>
  <p><b>{item.name||context||'Anonymous'}</b></p>
  {detail&&<div className="voices-context">{detail}</div>}
  {item.rating>0&&<p className="voices-stars" role="img" aria-label={item.rating+' out of 5 stars'}>{'★'.repeat(item.rating)}{'☆'.repeat(5-item.rating)}</p>}
 </div>
}
function publicFields(d){
 const q={quote:d.quote.trim(),rating:d.rating,credit:d.credit}
 if(d.credit==='named')q.name=d.name.trim()
 if(d.credit!=='anonymous')for(const k of ['role','industry','work'])if(d[k].trim())q[k]=d[k].trim()
 return q
}
export function Questionnaire({submit,done,closed}){
 const [step,stage]=useState(0),[data,set]=useState(blank),[sending,busy]=useState(false),[error,notice]=useState('')
 const [id]=useState(()=>crypto.randomUUID())
 const ref=useRef(null)
 useEffect(()=>{ref.current.focus({preventScroll:true});ref.current.scrollIntoView({block:'start'})},[step])
 function change(k,v){notice('');set(d=>({...d,[k]:v}))}
 function input(k,label,required=false){
  return <label className="voice-field">{label}<input type="text" maxLength="70" required={required} value={data[k]} onChange={e=>change(k,e.target.value)}/></label>
 }
 async function next(ev){
   ev.preventDefault()
   if(sending)return
   const entry=publicFields(data)
   if(step===0&&entry.quote.length<5)return notice('Please write a few words about your experience.')
   if(step===1&&data.credit==='named'&&!entry.name)return notice('Enter your display name or choose another option.')
   if(step===1&&data.credit==='context'&&!entry.role&&!entry.industry&&!entry.work)return notice('Add at least one work detail or choose “Quote only”.')
   if(Object.values(entry).some(v=>typeof v==='string'&&/(https?:|www\.|@)/i.test(v)))return notice('Please remove email addresses and links from the public text.')
   if(step<2){notice('');stage(step+1);return}
   if(!ev.currentTarget.elements.permission.checked)return
   busy(true);notice('')
   try{
     await submit({id,entry,note:data.note.trim(),consent:true,version:1,companyUrl:data.companyUrl})
     set(blank);stage(3)
   }catch(e){notice(e.message||'We couldn’t send this. Your text is still here. Please try again later.')}
   finally{busy(false)}
 }
 return <div className="voice-form" tabIndex="-1" ref={ref}>
  <div>
   <h2>{[<>How was <b>your experience?</b></>,<>What can <b>we share?</b></>,<>Does this <b>look right?</b></>,<>Thank you for <b>sharing.</b></>][step]}</h2>
   {step<3&&<p className="voices-context">Step {step+1} of 3</p>}
  </div>
  {step===3?<div role="status"><p>We’ve received your testimonial. We’ll review it before anything appears here. Your private comments stay with Niavicta.</p><button className="button" onClick={done}>Back to testimonials</button></div>:
  <form onSubmit={next} autoComplete="off">
   {step===0&&<>
    <label className="voice-field">What was it like working with Niavicta?
     <textarea rows="6" required maxLength="650" placeholder="What did we help you with? What did you like? What changed for you or your team?" value={data.quote} onChange={e=>change('quote',e.target.value)}/>
     <small>{data.quote.length}/650 characters. Leave out confidential information, client names and patient details.</small>
    </label>
    <fieldset><legend>How would you rate the experience? (Optional)</legend>
     <div className="voice-rating">{[1,2,3,4,5].map(i=><button type="button" key={i} aria-label={i+' out of 5 stars'} aria-pressed={data.rating===i} onClick={()=>change('rating',i)}>{data.rating>=i?'★':'☆'}</button>)}{data.rating>0&&<button type="button" onClick={()=>change('rating',0)}>Clear</button>}</div>
    </fieldset>
    <label className="voice-field">Anything else for us? (Private, optional)
     <textarea rows="3" maxLength="400" value={data.note} placeholder="What could we have done better?" onChange={e=>change('note',e.target.value)}/>
     <small>Only Niavicta reviewers see this comment.</small></label>
    <label className="voice-trap" aria-hidden="true">Leave this blank<input name="website" tabIndex="-1" value={data.companyUrl} onChange={e=>change('companyUrl',e.target.value)}/></label>
   </>}
   {step===1&&<>
    <fieldset><legend>How should we credit you?</legend>
    {[['anonymous','Quote only','Show “Anonymous” and your rating if you chose one.'],['context','My work, without my name','Choose which work details appear.'],['named','Include my name','Add your name and any work details you’d like to share.']].map(([value,label,hint])=>
     <label key={value} className="voice-option"><input type="radio" name="credit" checked={data.credit===value} onChange={()=>change('credit',value)}/><span><b>{label}</b><small>{hint}</small></span></label>)}
    </fieldset>
    {data.credit==='named'&&input('name','Display name',true)}
    {data.credit!=='anonymous'&&<>{input('role','Your role')}{input('industry','Your industry')}{input('work','What did we work on together?')}</>}
    <small>Your words or a combination of work details may identify you, even without your name.</small>
   </>}
   {step===2&&<>
    <Quote item={publicFields(data)}/>
    <p>Only the preview above can appear on niavicta.com. We review your response privately in GitHub. To withdraw it, email hello@niavicta.com with a few words from your quote.</p>
    <label className="voice-option"><input type="checkbox" name="permission" required/><span>I worked with Niavicta and agree to publication exactly as shown above.</span></label>
   </>}
   {error&&<p role="alert">{error}</p>}
   <div className="actions">
    <button className="button" type="submit" disabled={sending||(closed&&step===2)}>{closed&&step===2?'Submissions closed':sending?'Sending…':['Choose what to show','Preview testimonial','Send for review'][step]}</button>
    {step>0&&<button type="button" disabled={sending} onClick={()=>{notice('');stage(step-1)}}>Back</button>}
   </div>
  </form>}
 </div>
}
