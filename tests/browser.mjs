import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dep=createRequire(resolve(process.env.QA_DIR||'.','package.json'))
const {chromium}=dep('playwright')
let options={channel:'chrome'}
if(process.env.QA_DIR){
 const c=(await import(pathToFileURL(dep.resolve('@sparticuz/chromium')))).default
 options={args:c.args.filter(a=>a!=='--disable-web-security'),executablePath:await c.executablePath()}
}
const browser=await chromium.launch(options)
try{
 const page=await browser.newPage({viewport:{width:1280,height:990},offline:true,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
 page.setDefaultTimeout(40000)
 await page.goto(pathToFileURL(resolve('game/index.html')).href)
 const click=a=>page.locator('[data-act="'+a+'"]').first().click()
 const snap=async name=>{
   await page.evaluate(()=>window.scrollTo(0,0))
   for(const quality of [90,86,80,75]){
    const b=await page.screenshot({type:'jpeg',quality})
    if(b.length<=262144){writeFileSync('screenshots/'+name+'.jpg',b);console.log(name,b.length);return}
   }
   throw Error('Image too large')
 }
 await page.waitForSelector('.arena')
 await snap('01-arena')
 assert.equal(await page.locator('.chart > g > path[stroke]').count(),2)
 await click('help')
 await page.click('dialog [data-act="guide"]')
 assert.equal(await page.locator('dialog .decision').count(),9)
 await page.keyboard.press('Escape')
 for(const [i,name,selector] of [[1,'02-replay','main .decision'],[2,'03-league','.matrix'],[3,'04-evolution','.changes']]){
   await page.evaluate(i=>document.querySelectorAll('nav button')[i].click(),i)
   if(!await page.locator(selector).count()){
     console.error('Navigation failure',name,await page.innerText('#toast'))
     errors.push(name+' navigation')
     await page.evaluate(i=>act('page:'+i),i)
   }
   await page.waitForSelector(selector)
   await page.evaluate(()=>document.activeElement.blur());await snap(name)
 }
 await click('page:2')
 assert.ok(await page.locator('.matches button').evaluateAll(bs=>bs.length===36&&bs.every(b=>b.scrollWidth<=b.clientWidth+1)))
 await click('page:3')
 await click('change:1');await click('inspect:1');await click('what')
 assert.match(await page.innerText('#whatResult'),/Hypothetical/)
 await click('verify');await page.waitForSelector('#toast:not(:empty)')
 await click('page:2');await click('sort:total');await click('pair:0,1');await page.locator('.matches button').first().click()
 await click('page:0');await click('dice');await click('start');await click('play')
 await click('reset');await click('next');await click('prev')
 await page.selectOption('#speed','4×')
 await click('play')
 await page.waitForFunction(()=>Number(document.querySelector('#scrub').value)>0)
 await click('play');await click('reset')
 assert.equal(await page.inputValue('#scrub'),'0')
 await page.locator('#scrub').press('End');await page.waitForSelector('.victory')
 await click('page:1');await click('turn:33');assert.equal(await page.inputValue('#scrub'),'33')
 await click('page:4');await click('stress')
 const [download]=await Promise.all([page.waitForEvent('download'),click('export')])
 await page.setInputFiles('#file',await download.path())
 await page.waitForSelector('.timeline:not(.stress)')
 await click('page:4')
 await page.setInputFiles('#file',{name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')})
 await page.waitForFunction(()=>document.querySelector('#toast').textContent.includes('Incompatible'))
 await page.setViewportSize({width:390,height:844})
 await click('page:0')
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
 await click('play')
 await page.fill('#seed','EDITED')
 assert.equal(await page.textContent('.status'),'Paused')
 await click('next')
 assert.equal(await page.inputValue('#seed'),'EDITED')
 await click('page:1')
 await click('turn:56')
 assert.equal(await page.inputValue('#scrub'),'56')
 await click('page:0')
 await click('help');await click('quiz:10')
 assert.match(await page.innerText('#answer'),/Correct/)
 await page.keyboard.press('Escape')
 await click('page:3')
 await page.click('#lab summary')
 await page.selectOption('#y','Nexus I')
 await page.locator('#risk1').press('End')
 assert.equal(await page.inputValue('#risk1'),'100')
 await click('save:1')
 await click('defaults:1')
 assert.equal(await page.inputValue('#risk1'),'50')
 await page.selectOption('#load1',{index:1})
 assert.equal(await page.inputValue('#risk1'),'100')
 for(const item of ['metrics','tune:1']){
  const [d]=await Promise.all([page.waitForEvent('download'),click(item)])
  const json=JSON.parse(readFileSync(await d.path(),'utf8'))
  assert.equal((json.ty||json.t).risk,100)
 }
 await page.selectOption('#opponent','Titan');await click('trial:1');await click('reset');assert.equal(await page.inputValue('#b'),'Titan');await click('page:3')
 await click('inspect:1')
 await click('verify')
 await page.waitForFunction(()=>document.querySelector('.stamp button').innerText.includes('5/5'))
 await click('curve')
 await click('page:2')
 await page.selectOption('#count','10')
 await click('league')
 await page.waitForFunction(()=>document.querySelector('.matches').childElementCount===360)
 const [results]=await Promise.all([page.waitForEvent('download'),click('standings')])
 assert.equal(JSON.parse(readFileSync(await results.path(),'utf8')).matches.length,360)
 console.log('PASS tutorial, version storage, paired and league exports, custom replay verification')
 for(const [width,height] of [[360,800],[390,844],[844,390]]){
  await page.setViewportSize({width,height})
  for(let n=0;n<5;n++){
   await click('page:'+n)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'layout '+width+' page '+n)
  }
  console.log('PASS layout',width,height)
 }
 assert.deepEqual(errors,[])
 console.log('PASS offline file UI',browser.version())
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close()}
