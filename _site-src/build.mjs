import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
import {validateEntry} from './testimonials.mjs'
const sample={id:'test-0001',credit:'anonymous',quote:'Example for validation only.',rating:4}
validateEntry(sample)
for(const extra of [{private:'hidden'},{credit:'named'},{rating:6},{name:'hidden'},{work:'hidden'},{email:'hidden'},{quote:'https://example.org'}]){
  assert.throws(()=>validateEntry({...sample,...extra}))
}
const check=process.argv.includes('--check'),src='_site-src/'
const read=p=>readFileSync(p,'utf8').replace(/\r\n/g,'\n')
const changed=[]
function emit(path,data){
  const text=data.trimEnd()+'\n'
  if(existsSync(path)&&read(path)===text)return
  changed.push(path)
  if(!check)writeFileSync(path,text)
}
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,12)
const bundle=async (name,platform)=>(await build({
  absWorkingDir:process.cwd(),entryPoints:[src+name+'.jsx'],bundle:true,write:false,platform,minify:true,
  legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}
})).outputFiles[0].text
const server={}
new Function('module','require',await bundle('render','node'))(server,createRequire(import.meta.url))
const {routes,header,footer,view,articles}=server.exports
const client=await bundle('browser','browser')
const styles=read(src+'style.css')+'\n'+read(src+'calendar.css')
const legacy=read(src+'style.css').replace(/(@font-face[^\n]*\n)/,'$1@scope (:root) to (.existing){\n')+'\n}\n'+read(src+'secondary.css')
emit('site.js',client)
emit('design.css',styles)
emit('detail.css',legacy)
const stylesheet=(path,data)=>'<link rel="stylesheet" href="'+path+'?v='+hash(data)+'">'
const script=path=>'<script defer src="'+path+'"></script>'
const root='https://niavicta.com/'
const esc=t=>t.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const pages=new Map(Object.entries(routes).map(([k,v])=>[v,k]))
const output=new Map()
let sitemap=read('sitemap.xml'),guide=read('llms.txt')
function articleHead(a,url){
  const date=new Date(a.date+' 00:00:00 UTC').toISOString().slice(0,10)
  const title=esc(a.title),lead=esc(a.lead),author=esc(a.author)
  const image=root+(a.image||'og-image.png')
  assert(!a.image||(/^dirs\/img\/[\w./-]+$/.test(a.image)&&!a.image.includes('..')&&existsSync(a.image)))
  const data={'@context':'https://schema.org','@type':'BlogPosting',headline:a.title,description:a.lead,
    url,mainEntityOfPage:url,datePublished:date,dateModified:a.updated||date,articleSection:a.kind,
    image,author:{'@type':'Person',name:a.author},publisher:{'@type':'Organization',name:'Niavicta',url:root}}
  return ['<!doctype html>','<html lang="en"><head>','<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>'+title+' | Niavicta</title>','<meta name="description" content="'+lead+'">',
    '<link rel="canonical" href="'+url+'">','<meta property="og:type" content="article">',
    '<meta property="og:site_name" content="Niavicta">','<meta property="og:url" content="'+url+'">',
    '<meta property="og:title" content="'+title+'">','<meta property="og:description" content="'+lead+'">',
    '<meta property="og:image" content="'+image+'">','<meta property="article:author" content="'+author+'">',
    '<meta property="article:published_time" content="'+date+'">','<meta property="article:section" content="'+a.kind+'">',
    '<meta name="twitter:card" content="summary_large_image">','<meta name="twitter:image" content="'+image+'">',
    '<meta name="twitter:title" content="'+title+'">','<meta name="twitter:description" content="'+lead+'">',
    '<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>','<!--/SEO-->'].join('\n')
}
const secondary=JSON.parse(read(src+'detail-pages.json'))
const guideLines=[]
for(const a of articles){
  const file=a.slug+'.html',url=root+file
  assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug)&&!pages.has(file)&&!secondary.includes(file),file)
  assert(['Founder Insights','Founder Diaries','As We Grow'].includes(a.kind)&&a.title&&a.lead&&a.author&&a.body.includes('<p>'),file)
  assert(!a.body.replace(/<\/?(?:p|em|strong|ul|ol|li|h2|a)>|<a href="(?:https:\/\/[^\s"<>]+|[\w-]+\.html(?:#[\w-]+)?)">/g,'').includes('<'),'Use the article template elements only: '+file)
  pages.set(file,a.slug)
  if(!sitemap.includes('<loc>'+url+'</loc>'))sitemap=sitemap.replace('</urlset>','  <url><loc>'+url+'</loc><lastmod>'+new Date(a.date+' 00:00:00 UTC').toISOString().slice(0,10)+'</lastmod></url>\n</urlset>')
  guideLines.push('- ['+a.title+']('+url+'): '+a.lead)
}
assert(guide.includes('## Follow the journey')&&guide.includes('## Resources and downloads'))
guide=guide.replace(/## Follow the journey[\s\S]*?## Resources and downloads/,()=> '## Follow the journey\n'+guideLines.join('\n')+'\n\n## Resources and downloads')
emit('llms.txt',guide)
emit('sitemap.xml',sitemap)
for(const [file,page] of pages){
  const post=articles.find(a=>a.slug===page)
  const meta=post?articleHead(post,root+file):read(file).split('<!--/SEO-->')[0]+'<!--/SEO-->'
  const book=page==='book'
  const interactive=['home','book','nianav','services','resources','journal','testimonials'].includes(page)
  const active=post||page==='tool'||page==='journal'?'resources':page
  const result=[meta,'<link rel="icon" href="brand/mark.svg" type="image/svg+xml">',
    '<link rel="preload" href="dirs/fonts/dm-sans-latin.woff2" as="font" type="font/woff2" crossorigin>',
    book?stylesheet('auditor-quiz.css',read('auditor-quiz.css')):'',stylesheet('design.css',styles),
    '</head><body>',header(active),'<main><div id="view" data-page="'+page+'" class="enter">',
    view(page),'</div>',book?read(src+'appointments.html'):'','</main>',footer,
    script('menu.js'),interactive?script('site.js?v='+hash(client)):'',
    book?['booking.js','auditor-quiz.js','appointments.js'].map(script).join('\n'):'','</body></html>'].filter(Boolean).join('\n')
  output.set(file,result)
}
// Keep the specialist guides and interactive tools at their existing addresses.
// Only their shared outer layout is generated. Their main content stays editable.
for(const file of secondary){
  const original=read(file)
  const body=original.match(/<body[^>]*>/)[0]
  const head=original.slice(0,original.indexOf('</head>')).replace(/<link rel="stylesheet" href="detail\.css[^"]*">\s*/g,'').trimEnd()
  const main=original.match(/<main[^>]*>([\s\S]*?)<footer\b/)[1]
  const tail=original.split('</footer>')[1].replace(/<script defer src="menu\.js"><\/script>/g,'').trim()
  output.set(file,[head,stylesheet('detail.css',legacy),'</head>',body,header(''),'<main class="existing">'+main.trimEnd(),footer,script('menu.js'),tail].join('\n'))
}
for(const file of readdirSync('.').filter(p=>p.endsWith('.html')))assert(output.has(file),'Unregistered standalone page: '+file)
for(const [file,h] of output){
  assert(h.includes('rel="canonical" href="'+root+(file==='index.html'?'':file)+'"'),file+' canonical')
  assert((file==="visual-model.html"||!/noindex/i.test(h))&&h.includes(footer)&&h.includes('brand/niavicta.svg'),file+' layout')
  assert(!/#(?:50b2a1|4fb3a2|22756a|2a8576|2e9e8b)\b/i.test(h),'Use the shared teal on '+file)
  if(pages.has(file)){
    assert(h.includes('<h1>')&&h.includes('design.css?v=')&&!h.includes('NaN'),file)
    assert(sitemap.includes('<loc>'+root+(file==='index.html'?'':file)+'</loc>'),file+' sitemap')
    for(const [,v] of h.matchAll(/(?:src|href)="([^"]+)"/g)){
      const path=v.split(/[?#]/)[0]
      if(path&&!path.includes(':')&&path!=='/')assert(output.has(path)||existsSync(path)||['site.js','design.css'].includes(path),file+' missing '+path)
    }
  }
  emit(file,h)
}
assert(read(src+'style.css').includes('font-family:"DM Sans"'))
assert(read(src+'Diagram.jsx').includes('prefers-reduced-motion'))
assert(Object.keys(JSON.parse(read(src+'system-labels.json'))).sort().join(',')==='ERP,HR,PLM,PROJECTS,QMS,TICKETING')
assert(read('CNAME').trim()==='niavicta.com')
assert(styles.includes('--teal:#4ABCAC')&&/\.tag\{[^}]*font-weight:700/.test(styles)&&/\.tag span\{color:var\(--teal\)/.test(styles))
assert(!/22756a|50b2a1|4fb3a2/i.test(styles+read('brand/niavicta-colour.svg')+read('brand/nianav.svg')))
assert(!/M 69\.486 41\.260/.test(read(src+'EndMark.jsx')+read('brand/nianav.svg')))
assert(read('booking.js').match(/bookings\.cloud\.microsoft/g)?.length===2)
for(let i=0;i<10;i++)assert(view('book',String(i)).includes('<option selected="">')&&!view('book',String(i)).includes('<option selected="">Help me choose'))
assert(view('book','partner').includes('<option selected="">Design partnership'))
assert(output.get('resources.html').includes(articles[0].slug+'.html'))
if(check&&changed.length)throw Error('Rebuild before publishing: '+changed.join(', '))
console.log(output.size+' pages, '+articles.length+' articles. '+changed.length+' files updated.')
