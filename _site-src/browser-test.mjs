import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {extname} from 'node:path'

const files={'.css':'text/css','.html':'text/html','.js':'text/javascript','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg'}
const server=createServer(async (req,res)=>{
  let path=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html'
  try{
    if(!/^[a-z0-9._/-]+$/i.test(path)||path.includes('..')||!files[extname(path)])throw Error()
    const bytes=await readFile(path)
    res.writeHead(200,{'Content-Type':files[extname(path)]}).end(bytes)
  }catch{res.writeHead(404).end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const baseURL='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({channel:'chrome'})
const errors=[]
try{
  for(const width of [1440,390]){
    const page=await browser.newPage({baseURL,viewport:{width,height:900},reducedMotion:'no-preference'})
    page.setDefaultTimeout(10000)
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.url())})
    async function check(path){
      await page.goto('/'+path)
      await page.evaluate(()=>document.fonts.ready)
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Overflow on '+path+' at '+width)
      assert.equal(await page.locator('.tag').evaluate(el=>getComputedStyle(el).fontWeight),'700')
      assert.equal(await page.locator('.tag span').evaluate(el=>getComputedStyle(el).color),'rgb(74, 188, 172)')
      assert(await page.locator('header .brand img').evaluate(el=>el.naturalWidth>0))
      assert(await page.locator('footer .co > img').evaluate(el=>el.naturalWidth>0))
      console.log(path||'Home',width,'OK')
    }
    await check('')
    await page.waitForFunction(()=>document.querySelectorAll('[data-system]').length===6)
    await page.getByLabel('Pause animation').click()
    await page.getByLabel('Play animation').click()
    if(width===390)await page.getByLabel('Toggle menu').click()
    const service=page.locator('header nav a').first()
    await service.hover()
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('header nav a')).color==='rgb(74, 188, 172)')
    await service.click()
    await page.waitForURL('**/services.html')
    await check('services.html')
    await page.locator('.row button').first().click()
    await page.locator('.row .answer a').first().click()
    await page.waitForURL('**/book.html?topic=0')
    assert.match(await page.locator('select').inputValue(),/13485/)
    await check('book.html')
    assert.equal(await page.locator('#booking-slot a[href^="https://bookings.cloud.microsoft/"]').count(),2)
    await page.locator('.mq-start').click()
    await page.locator('.mq-opt').first().waitFor()
    await check('resources.html')
    await page.locator('input[type=search]').fill('zzzzzzz')
    await page.getByText('No articles match',{exact:false}).first().waitFor()
    await check('nianav-os.html')
    await page.locator('.demo .filters button').nth(1).click()
    await page.waitForFunction(()=>document.querySelectorAll('.demo [aria-pressed=true]')[0]?.textContent==='Review')
    await check('about.html')
    await check('privacy.html')
    await check('testimonials.html')
    assert.equal(await page.locator('iframe').count(),0)
    await page.locator('.voices-info summary').first().press('Enter')
    assert.equal(await page.locator('.voices-info details[open]').count(),1)
    if(await page.locator('button#leave').count()){
      await page.locator('button#leave').click()
      await page.locator('.voice-form textarea').first().fill('Test text only. Never submitted.')
      await page.locator('.voice-form button[type=submit]').click()
      assert.equal(await page.locator('.voice-form input[type=radio]:checked').count(),1)
      await page.locator('.voice-form button[type=submit]').click()
      assert.match(await page.locator('.voice-form blockquote').textContent(),/Test text only/)
      assert.equal(await page.locator('[name=permission]').isChecked(),false)
    }
    await page.emulateMedia({reducedMotion:'reduce'})
    await check('')
    await page.getByLabel('Play animation').waitFor()
    await page.close()
  }
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
  server.close()
}
