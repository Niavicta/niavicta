import React,{useEffect,useRef,useState} from 'react'
import marks from './marks.json'
import {nameArt,lineArt} from './EndMark'
import labelPaths from './system-labels.json'

const {pyramid,orbit}=marks,teal=pyramid[0][3],navy=pyramid[1][3],slate=pyramid[2][3]
const tau=Math.PI*2, X=300,Y=267.5, R=178, scale=1.12
const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>t*t*t*(10+t*(6*t-15))
const step=(t,a,b)=>smooth(clamp((t-a)/(b-a)))
const mix=(a,b,t)=>a+(b-a)*t
const q=x=>Math.round(x*1000)/1000
const tint=(a,b,t)=>{
 if(t<=0||a===b)return a
 if(t>=1)return b
 return '#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('')
}
function arc(x,y,r,start,span){
 const p=a=>q(x+Math.cos(a)*r)+' '+q(y+Math.sin(a)*r)
 return 'M'+p(start)+' A'+r+' '+r+' 0 '+(span>Math.PI?1:0)+' 1 '+p(start+span)
}
const anchors=pyramid.map(([cx,cy,r,fill],i)=>{
 const a=tau*(i/6-.25)
 return {x:X+(cx-196.5)*scale,y:Y+(cy-165)*scale,r:r*scale,fill,a,dx:R*Math.cos(a),dy:R*Math.sin(a)}
})
const edges=[[0,1],[0,5],[1,2],[5,4],[1,3],[5,3]]
const [ring,core,satellite]=orbit, k=4.48, orbitR=ring[2]*k
const systems=['QMS','ERP','PLM','HR','TICKETING','PROJECTS']
const readHold=1.65
export const duration=15.4+readHold
export const endHold=12.8+readHold
export function Frame({time}){
 // Leave the completed set of six systems in view before the first transformation.
 const t=time<1.3?time:Math.max(1.3,time-readHold)
 const fusion=step(t,5.63,6.54), split=step(t,14.17,15.36)
 const drawRing=step(t,6.72,7.88), closeRing=step(t,13.76,14.66)
 const sweep=drawRing-closeRing
 const dot=step(t,7.66,8.06)-step(t,13.65,14.05)
 const lock=step(t,8,9.08)-step(t,13.05,14.05)
 const word=step(t,8.59,9.2)-step(t,12.95,13.41)
 const line=step(t,8.96,9.54)-step(t,12.8,13.25)
 const zoom=mix(.82,2.2/k,lock)
 const offsetX=X+lock*(ring[0]-187/2)*2.2
 const offsetY=Y+lock*(ring[1]-64)*2.2
 const shift=drawRing*(1-split)
 const centerX=X+(core[0]-ring[0])*k*shift, centerY=Y+(core[1]-ring[1])*k*shift
 const nodes=anchors.map(({x,y,r,fill,a,dx,dy},i)=>{
   const appear=step(t,-1.34+.174*i,-.88+.174*i)
   const label=t>14?step(t,14.95,15.38):appear*(1-step(t,1.43+.218*i,1.81+.218*i))
   const morph=step(t,1.43+.218*i,2.38+.218*i)
   const halo=step(t,.12*i,.68+.12*i)*(1-step(t,1.42+.218*i,1.92+.218*i))
   const opacity=1-step(t,1.62+.218*i,1.98+.218*i)
   const dist=mix(.93,1,appear)
   let cx=mix(X+dx*dist,x,morph),cy=mix(Y+dy*dist,y,morph)
   let radius=mix(32.5*appear,r,morph), colour=tint(slate,fill,morph)
   if(t>=5.6){
     const gather=step(t,5.6,6.26)
     colour=tint(tint(fill,teal,gather),slate,split)
     cx=mix(mix(x,centerX,fusion),X+dx,split)
     cy=mix(mix(y,centerY,fusion),Y+dy,split)
     radius=mix(mix(r,core[2]*k,fusion),32.5,split)
   }
   return <g key={i}>
    {label>0&&<path data-system={systems[i]} fill={navy} opacity={q(label)}
      transform={'translate('+q(X+dx)+' '+q(Y+dy+(dy<0?-65:83))+')'} d={labelPaths[systems[i]]}/>}
    {halo>.00001&&<path d={arc(cx,cy,46,a-Math.PI*.75+(1-opacity)*Math.PI*1.5,Math.PI*1.5*halo)} fill="none" stroke={navy} strokeWidth="5.3" strokeLinecap="round" opacity={opacity}/>}
    <circle cx={q(cx)} cy={q(cy)} r={q(radius)} fill={colour}/>
   </g>
 })
 return <svg viewBox="0 0 600 535" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QMS, ERP, PLM, HR, Ticketing and Projects form the Niavicta pyramid, then merge into the nianav OS logo. Simple systems. Serious impact.">
  <g transform={'translate('+offsetX+' '+offsetY+') scale('+zoom+') translate(-300 -267.5)'}>
  {t>3.21&&t<5.77&&<g stroke={teal} strokeWidth={18*scale} opacity=".5">
   {edges.map(([a,b],i)=>{
     const offset=Math.floor(i/2)*.14
     const f=step(t,3.21+offset,3.86+offset)*(1-step(t,5.25-offset*.56,5.77-offset*.56))
     const A=anchors[a],B=anchors[b]
     return f>0?<line key={i} x1={A.x} y1={A.y} x2={q(mix(A.x,B.x,f))} y2={q(mix(A.y,B.y,f))}/>:null
   })}
  </g>}
  {sweep>.00001&&(sweep>=.99999?<circle cx={X} cy={Y} r={orbitR} stroke={teal} strokeWidth={3.4*k} fill="none"/>:
    <path d={arc(X,Y,orbitR,closeRing*tau,sweep*tau)} stroke={teal} strokeWidth={3.4*k} strokeLinecap="round" fill="none"/>)}
  {dot>0&&<circle cx={X+(satellite[0]-ring[0])*k} cy={Y+(satellite[1]-ring[1])*k} r={q(satellite[2]*k*dot)} fill={teal}/>}
  {fusion===1&&split===0?nodes[0]:nodes}
  {word>0&&<g transform={'translate('+X+' '+Y+') scale('+k+') translate(-37.5 -37.5)'}>
    <g opacity={word}>{nameArt}</g>
    {line>0&&<g opacity={line} transform={'translate(0 '+(3*(1-line))+')'}>{lineArt}</g>}
  </g>}
  </g>
 </svg>
}

export default function Diagram(){
 const [running,run]=useState(()=>typeof window!=='undefined'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
 const clock=useRef(running?-1.17:10+readHold)
 const [time,show]=useState(clock.current)
 const figure=useRef(null)
 useEffect(()=>{
   if(!running)return
   let id,prev,visible=true
   function tick(now){
     if(prev!=null)clock.current=(clock.current+Math.min(64,now-prev)/1000)%duration
     prev=now
     show(clock.current)
     id=requestAnimationFrame(tick)
   }
   function sync(){
     cancelAnimationFrame(id)
     prev=null
     if(visible&&!document.hidden)id=requestAnimationFrame(tick)
   }
   const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
     visible=entries[0].isIntersecting
     sync()
   })
   observer?.observe(figure.current)
   document.addEventListener('visibilitychange',sync)
   sync()
   return ()=>{observer?.disconnect();document.removeEventListener('visibilitychange',sync);cancelAnimationFrame(id)}
 },[running])
 const label=running?'Pause animation':'Play animation'
 return <figure className="diagram" ref={figure}>
  <Frame time={time}/>
  <button className="play" onClick={()=>run(!running)} aria-label={label} title={label}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">{running?<path d="M5 2v12M11 2v12" stroke="currentColor" strokeWidth="2"/>:<path d="M3 1L14 8L3 15Z" fill="currentColor"/>}</svg></button>
 </figure>
}
