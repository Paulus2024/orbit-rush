const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { createServer } = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const allowed = new Set(['playtest.html','index.html','style.css','game.js','arena.js','engine.js'])
const server = createServer((req,res)=>{
  const file = req.url.split('?')[0].slice(1)
  if(!allowed.has(file)){res.writeHead(404).end();return}
  res.setHeader('Content-Type',({'js':'text/javascript','html':'text/html','css':'text/css'})[file.split('.')[1]]+'; charset=utf-8')
  res.end(fs.readFileSync(path.join(__dirname,file)))
})
async function test(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined})
  try{
    const url='http://127.0.0.1:'+server.address().port+'/playtest.html'
    const page=await browser.newPage({viewport:{width:375,height:667}})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    page.setDefaultTimeout(6000)
    await page.clock.install({time:new Date('2026-12-26T10:00:00')})
    await page.clock.pauseAt(new Date('2026-12-26T10:00:02'))
    await page.goto(url)
    await page.evaluate(()=>localStorage.setItem('orbit-rush-27-v1','[]'))
    for(const attempt of [true,false]){
      await page.reload()
      await page.click('#go')
      await page.waitForSelector('#game:visible')
      const game=page.frameLocator('#game')
      if(attempt){
        await page.clock.fastForward(1000)
        await page.keyboard.press('Space')
        await game.locator('#hud').waitFor({state:'visible'})
        await page.clock.fastForward(1400)
        await page.keyboard.press('Space')
        await page.clock.fastForward(28700)
      }else{
        await page.clock.fastForward(15010)
        await page.click('#stop')
      }
      await page.fill('#answer','Synthetic test only')
      await page.selectOption('#help','Tidak')
      await page.selectOption('#issue','Tidak ada')
      await page.click('#questions button')
      const record=JSON.parse(await page.inputValue('#result'))
      assert.equal(record.hits,attempt?1:null)
      assert.equal(record.device,attempt?'Space':'Tidak memulai')
      assert.equal(await page.evaluate(()=>localStorage.getItem('orbit-rush-27-v1')),'[]')
      assert.equal(await page.evaluate(()=>localStorage.length),1)
      await page.click('#edit')
      assert.equal(await page.inputValue('#answer'),'Synthetic test only')
    }
    assert.deepEqual(errors,[])
    console.log('PASS: trial, keyboard focus, non-start, editing and score isolation')
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
