import React,{useEffect,useState} from 'react'
import Testimonials from './Testimonials'
import Diagram from './Diagram'
import articles from './articles.json'


const services=[
 ['ISO 13485 internal audit','€1,200 per auditor day','We agree the audit plan with you, interview the people doing the work and review the records. The report grades each finding and links the evidence to the relevant clause, ready for your CAPA process.','Usually 2 to 3 days','Audits'],
 ['MDR and ISO 13485 gap assessment','€4,950 fixed','We review your quality system against the MDR and ISO 13485. You receive a register of gaps by clause, a risk ranking and a 90-day plan for addressing them.','One week from kickoff to review','Quality systems'],
 ['Fractional QA/RA lead','From €3,000 per month','A senior lead joins your team to run management reviews, oversee suppliers and corrective actions, prepare for audits and coach the people who will take over.','From 2 days a month','Quality systems'],
 ['Supplier audit','€1,200 per auditor day','We audit a supplier or contract manufacturer against ISO 13485 and provide a risk rating and a report for your supplier file.','Usually 1 to 2 days','Audits'],
 ['Internal auditor course','€5,950 per group','Train your team to plan and conduct an ISO 13485 or ISO 9001 audit. Participants practise on your own procedures in English or Dutch.','2 days, up to 8 people','Training'],
 ['Quality system workshop','€1,450 per group','Bring your questions about ISO 13485 and the MDR. We work through what applies to your product, what to build first and what can wait.','Half a day','Training'],
 ['Operations assessment and process mapping','From €2,950 per phase','We document how work moves through the company, map key processes with the people responsible and agree on the first changes.','Fixed price for each phase','Operations'],
 ['Workflow automation and document control','From €3,500 per build','We work with your team to automate recurring tasks and document reviews in Microsoft 365 and Power Automate.','Includes handover to your team','Operations'],
 ['Regulatory and quality due diligence','From €4,950 per company','We review the regulatory pathway, certificates, technical file and supporting records. Your investment committee receives the gaps and the likely cost of closing them.','Scheduled around your investment decision','Investment'],
 ['Portfolio readiness assessment','From €950 per company','We assess each company, identify its next steps and give the fund or programme a comparative overview of readiness.','For a cohort or fund','Investment']
]
export const routes={home:'index.html',services:'services.html',nianav:'nianav-os.html',resources:'resources.html',journal:'follow-the-journey.html',tool:'medtech-qms-plm-vendor-evaluation.html',about:'about.html',testimonials:'testimonials.html',book:'book.html'}
const anchors=['internal-audit','gap-assessment','fractional','supplier-audit','internal-auditor-course','qms-workshop','operations-assessment','workflow-automation','due-diligence','portfolio-readiness']
const nav=[['services','Services'],['nianav','nianav OS'],['resources','Resources'],['about','About']]
function Brand({colour=false}){return <a className="brand" href="/" aria-label="Niavicta home"><img src={colour?'brand/niavicta-colour.svg':'brand/niavicta.svg'} alt="Niavicta"/></a>}
export function Header({page}){
 return <header><div className="wrap nav">
 <Brand/><nav id="links">{nav.map(([key,title])=><a key={key} href={routes[key]} aria-current={key===page?'page':undefined}>{title}</a>)}</nav>
 <a href="book.html" className="book">Book a call</a><button type="button" className="menu" aria-label="Toggle menu" aria-controls="links" aria-expanded={false}><span/><span/></button>
 </div></header>
}
export function Footer(){return <footer><div className="wrap foot"><div><div className="co"><Brand colour/><img src="brand/nianav.svg" alt="nianav OS"/></div><div className="tag">Win with intent.<br/>Keep winning <span>by design</span>.</div></div>
 <div>{nav.map(([key,title])=><a key={key} href={routes[key]}>{title}</a>)}<a href={routes.testimonials}>Testimonials</a></div><div><a href="book.html">Book a call</a><a href={routes.testimonials+'#leave'}>Leave a testimonial</a><a href="mailto:hello@niavicta.com">hello@niavicta.com</a><span>Utrecht, Netherlands</span></div></div>
 <div className="wrap end"><span>© 2026 Niavicta</span><a target="_blank" rel="noreferrer" href="privacy.html">Privacy &amp; cookies</a></div></footer>}
function Link({to,children,alt=false}){return <a className={'button'+(alt?' outline':'')} href={to==='book/partner'?'book.html?topic=partner':routes[to]}>{children}</a>}
function Accordion({list,compact=false}){
 const [current,select]=useState(-1)
 useEffect(()=>{
   if(compact)return
   const onHash=()=>{
     const key=location.hash.slice(1)
     const alias={'path-audit':0,'path-build':5,'path-ops':6,'path-invest':8}
     const i=alias[key]??anchors.indexOf(key)
     if(i>=0&&list.includes(services[i])){select(i);requestAnimationFrame(()=>document.getElementById(anchors[i])?.scrollIntoView())}
   }
   onHash();addEventListener('hashchange',onHash)
   return ()=>removeEventListener('hashchange',onHash)
 },[compact])
 return <div className="rows">{list.map(s=>{let i=services.indexOf(s),active=current===i
 return <section className={'row'+(active?' active':'')} key={i} id={anchors[i]}>
 <h3><button onClick={()=>select(active?-1:i)} aria-controls={'s'+i} aria-expanded={active}><span>{s[0]}</span>{!compact&&<small>{s[1]}</small>}<i aria-hidden="true"/></button></h3>
 <div className="answer" id={'s'+i} inert={active?undefined:''}><div><p>{s[2]}</p><div className="meta">{compact&&s[1]+' · '}{s[3]}</div><a className="textlink" href={'book.html?topic='+i}>Discuss this service</a></div></div>
 </section>})}</div>
}
function Home(){return <>
 <section className="wrap hero">
 <div className="herotext">
 <h1>Quality systems<br/><b>for medtech.</b></h1>
 <p>We help medical device companies build their first quality system, prepare for audits and manage change as they grow.</p>
 <div className="actions"><Link to="services">Explore services</Link><Link alt to="nianav">Discover nianav OS</Link></div>
 </div><Diagram/>
 </section>
 <section className="wrap split border">
 <div><h2>Our <b>services.</b></h2><p>Work directly with two certified ISO 13485 lead auditors, in English or Dutch.</p><a className="textlink desktop" href="services.html">All services and prices</a></div>
 <div><Accordion compact list={services.slice(0,3)}/><a className="textlink mobile" href="services.html">All services and prices</a></div>
 </section>
 <section className="slate"><div className="wrap split"><h2>One decision.<br/><b>One record.</b></h2><div><p>When a supplier changes a component, engineering needs the new specification and quality needs the approval history. We’re building nianav OS so both teams can work from the same record.</p><Link to="nianav" alt>See how it works</Link></div></div></section>
 <section className="wrap split"><div><h2>Meet the <b>founders.</b></h2><p>Chani Galgut and Jasmine Beukema founded Niavicta after building quality systems inside regulated companies.</p><a className="textlink" href="about.html">Our story</a></div><Portraits/></section>
 <section className="wrap split border"><div><h2>Founder <b>notes.</b></h2><a className="textlink" href="resources.html">Read the journal</a></div><PostList posts={articles.slice(0,3)}/></section>
 </>}
function Portraits(){return <div className="portraits">{['Chani Galgut','Jasmine Beukema'].map((name,i)=><figure key={name}><img src={i?'dirs/img/team/jasmine-bw.png':'dirs/img/team/chani-bw.png'} alt={name}/><figcaption><b>{name}</b><br/>{i?'Co-founder and COO':'Co-founder and CEO'}</figcaption></figure>)}</div>}
function Intro({title,children,note}){return <section className="wrap intro"><h1>{title}</h1><div className="lead">{children}</div><aside>{note}</aside></section>}
function Filters({options,active,change}){return <div className="filters">{options.map(v=><button key={v} aria-pressed={active===v} onClick={()=>change(v)}>{v}</button>)}</div>}
function Services(){
 const [category,set]=useState('All services')
 return <><Intro title={<>Services <b>and prices.</b></>} note={<>Prices exclude VAT. We agree the scope, dates and price in writing before work starts.</>}>Choose the support you need, from a single audit to a quality and regulatory lead who works alongside your team.</Intro>
 <section className="wrap library" id="services"><Filters options={['All services',...new Set(services.map(s=>s[4]))]} active={category} change={set}/><Accordion key={category} list={services.filter(s=>category==='All services'||s[4]===category)}/></section><Contact/></>
}
function Contact(){return <div className="slate"><div className="wrap call"><h2>Where should <b>you start?</b></h2><Link to="book" alt>Book a 20-minute call</Link></div></div>}
function Product(){
 const steps=[['Request','A supplier proposes a new component.','The supplier sends a revised specification. The engineer links it to the affected product and records the reason for the change.','Change request','Proposed'],['Review','Engineering checks the impact.','The engineer compares both specifications and attaches the test results. Quality reviews the risk assessment alongside the proposed change.','Test report and risk assessment','In review'],['Approval','Quality records the decision.','The reviewer approves the component for the specified product. The decision, date and supporting records stay linked to the original request.','Signed decision','Approved']]
 const [step,set]=useState(0),s=steps[step]
 return <><Intro title={<>One change. <b>One record.</b></>} note={<>nianav OS is in development with design partners. This example illustrates the intended workflow.</>}>We’re building nianav OS to connect the work, the people responsible and the evidence they produce. Follow a supplier change through the system.</Intro>
 <section className="wrap demo" id="how-it-works"><Filters options={steps.map(z=>z[0])} active={s[0]} change={value=>set(steps.findIndex(z=>z[0]===value))}/>
 <div className="split"><div key={s[0]} className="enter"><h2>{s[1]}</h2><p>{s[2]}</p><button className="textlink" onClick={()=>set((step+1)%3)}>{step===2?'Replay example':'Continue to '+steps[step+1][0].toLowerCase()}</button></div>
 <div><svg viewBox="0 0 400 112" className="route" aria-hidden="true"><path d="M25 67H200V35H375" stroke="#D5DDE5" fill="none" strokeWidth="2"/><path d="M25 67H200V35H375" pathLength="2" stroke="#60748D" strokeWidth="3" fill="none" strokeDasharray="2" style={{strokeDashoffset:2-step,transition:'stroke-dashoffset .6s'}}/>{steps.map((s,i)=><circle key={i} cx={25+175*i} cy={i===0?67:35} r={i===step?12:7} fill={i===step?'var(--teal)':i<step?'#203B60':'#D5DDE5'}/>)}</svg>
 <dl>{[['Change','Supplier component'],['Evidence',s[3]],['Status',s[4]]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div></div></section>
 <div className="slate"><div className="wrap split"><h2>Build <b>with us.</b></h2><div><p>We’re working with medical device teams preparing to scale. Bring a process you already run and help shape how it works in nianav OS.</p><Link to="book/partner" alt>Discuss a design partnership</Link></div></div></div></>
}
function PostList({posts}){return <div className="postlist">{posts.map(p=><a key={p.slug} href={p.slug+'.html'}><span>{p.title}</span><small>{p.date}</small></a>)}</div>}
function Resources(){
 const [filter,set]=useState('All'),[query,search]=useState('')
 const show=articles.filter(a=>(filter==='All'||a.kind===filter)&&[a.title,a.lead].join(' ').toLowerCase().includes(query.toLowerCase()))
 return <><Intro title={<>Tools and <b>founder notes.</b></>} note={<>From the founders of Niavicta, Utrecht, the Netherlands.</>}>A workbook for choosing quality software and a journal about building a regulated business.</Intro>
 <div id="templates" className="wrap resource border"><div><h2>Choosing a <b>QMS or PLM.</b></h2><p>Compare up to 10 vendors against 38 criteria in one Excel workbook.</p></div><Link to="tool">View the workbook</Link></div>
 <section className="wrap library"><div className="search"><Filters options={['All',...new Set(articles.map(a=>a.kind))]} active={filter} change={set}/><input aria-label="Search articles" type="search" value={query} onChange={e=>search(e.target.value)} placeholder="Search articles"/></div>{show.length?<PostList posts={show}/>:<p>No articles match your search. <button className="textlink" onClick={()=>{search('');set('All')}}>Clear filters</button></p>}</section></>
}
function Article({article}){
 const next=articles[(articles.indexOf(article)+1)%articles.length]
 return <article className="wrap reading"><a className="textlink" href="resources.html">All resources</a><h1>{article.title}</h1><div className="reader"><div><p className="summary">{article.lead}</p><div className="body prose article" dangerouslySetInnerHTML={{__html:article.body}}/></div><aside>{article.kind}<br/>{article.author}<br/>{article.date}</aside></div><PostList posts={[next]}/></article>
}
function Tool(){return <><Intro title={<>Compare <b>QMS and PLM vendors.</b></>} note={<>Free Excel workbook<br/>Includes a worked example</>}>Compare functionality, evidence and cost of ownership on the same basis for every provider.</Intro><section className="wrap split border"><div><h2>Start with <b>your requirements.</b></h2></div><div><p>Identify the criteria your quality team considers essential. Score each supplier against the same questions, record the supporting evidence and compare the total cost before you decide.</p><a className="button" href="files/medtech-qms-plm-vendor-evaluation-niavicta.xlsx">Download Excel workbook</a></div></section><Contact/></>}
function About(){return <><section className="wrap split story" id="origin"><div><h1>Why we started <b>Niavicta.</b></h1><p>A few years ago, one of us was asked to move every process in a medtech company into a digital quality system. Half of those processes had never been written down.</p></div><Portraits/></section>
 <div className="slate"><div className="wrap split"><h2>The company grew faster than <b>its own memory.</b></h2><div><p>People knew how to do the work. But when someone needed to retrace a decision, the answer was often spread across inboxes, spreadsheets and conversations.</p><p>That experience shaped both sides of Niavicta. We help teams put their processes into practice and we’re building nianav OS to keep the evidence connected to the work.</p></div></div></div>
 <section className="wrap split"><h2>Two founders.<br/><b>Two lead auditors.</b></h2><div><p>We work directly with medical device companies across the Netherlands and the EU, remotely or on site. We deliver audits, gap assessments and ongoing quality and regulatory support in English or Dutch.</p><Link to="services">Services and prices</Link></div></section></>}
function Book({id}){
 const options=['Help me choose',...services.map(s=>s[0]),'Design partnership']
 const [choice,choose]=useState(id==='partner'?options.at(-1):services[id]?.[0]||options[0]),[message,type]=useState('')
 const subject='20-minute call with Niavicta | '+choice
 const url='mailto:hello@niavicta.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent('Hello Chani and Jasmine,\n\nI would like to arrange a 20-minute call.\nTopic: '+choice+'\n'+message+'\n\nThank you.')
 return <section className="wrap split booking"><div><h1>Book <b>a call.</b></h1><p>Tell us what you’re working on. We’ll arrange a free 20-minute Teams call with one of our lead auditors.</p><div className="actions"><a href="#book" className="button">Pick a time</a><a href="#quiz" className="textlink">Find my auditor</a></div><p><a className="textlink" href="mailto:hello@niavicta.com">hello@niavicta.com</a></p></div>
 <div><label>What would you like to discuss?<select value={choice} onChange={e=>choose(e.target.value)}>{options.map(t=><option key={t}>{t}</option>)}</select></label><label>Anything we should know? (optional)<textarea value={message} maxLength="800" onChange={e=>type(e.target.value)} placeholder="Your question or preferred time" rows="4"/></label><a className="button" href={url}>Prepare email</a><small>Opens a draft in your email app. You choose when to send it.</small></div></section>
}

export function View({page,id}){
 const article=articles.find(a=>a.slug===page)
 if(article)return <Article article={article}/>
 const Screen={home:Home,services:Services,book:Book,nianav:Product,resources:Resources,journal:Resources,about:About,testimonials:Testimonials,tool:Tool}[page]
 if(!Screen)throw Error('Missing template for '+page)
 return <Screen id={id}/>
}
