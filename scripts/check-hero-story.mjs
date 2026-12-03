import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { services } from '../src/data/services.js'
import { reelCards } from './hero-story/reel-data.js'

const out=join(tmpdir(),'shreesarv-story-qa')
await mkdir(out,{recursive:true})
const indices=reelCards.map(card=>card.serviceIndex)
assert.equal(indices.length,8)
assert.equal(new Set(indices).size,8)
assert(indices.every(i=>services[i]))
const server=await createServer({server:{host:'127.0.0.1',port:0}})
await server.listen()
const url=server.resolvedUrls.local[0]
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
try {
  for(const [name,width,height] of [['desktop',1440,900],['mobile',375,812],['tablet',768,1024],['landscape',844,390]]) {
    const page=await browser.newPage({viewport:{width,height}})
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(url)
    await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2)
    const video=page.locator('.hero-story video')
    assert.equal(await video.evaluate(v=>v.duration),40)
    assert.match(await video.getAttribute('src'),new RegExp(name==='mobile'||name==='tablet'?'mobile':'desktop'))
    await page.getByRole('button',{name:'Pause hero video'}).click()
    assert.equal(await video.evaluate(v=>v.paused),true)
    await video.evaluate(v=>{v.currentTime=16})
    await page.waitForFunction(()=>!document.querySelector('video').seeking)
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
    await page.screenshot({path:join(out,`${name}.png`)})
    const heroBounds=await page.locator('.hero-story').boundingBox()
    assert(heroBounds.x>=0 && heroBounds.x+heroBounds.width<=width,`${name}: hero overflow`)
    const controls=await page.locator('.hero-story-actions').boundingBox()
    const pause=await page.locator('.hero-video-toggle').boundingBox()
    assert(controls.x+controls.width<pause.x,`${name}: control overlap`)
    await page.getByRole('button',{name:'Play hero video'}).click()
    await page.waitForFunction(()=>!document.querySelector('video').paused)
    await page.close()
    console.log(`${name}: playback, controls, layout passed`)
  }
  const reduced=await browser.newPage({viewport:{width:375,height:812},reducedMotion:'reduce'})
  let videoRequests=0
  reduced.on('request',request=>{if(request.url().endsWith('.mp4'))videoRequests++})
  await reduced.goto(url)
  await reduced.locator('.hero-story-poster').waitFor()
  assert.equal(await reduced.locator('.hero-story video').count(),0)
  assert.equal(videoRequests,0)
  await reduced.screenshot({path:join(out,'reduced-motion.png')})
  await reduced.close()
  console.log('Reduced motion: static poster, no video download passed')

  const failed=await browser.newPage()
  await failed.route('**/shreesarv-reel-*.mp4',route=>route.abort())
  await failed.goto(url)
  await failed.waitForFunction(()=>!document.querySelector('.hero-story video'))
  assert(await failed.locator('.hero-story-poster').isVisible())
  assert(await failed.getByRole('link',{name:'Explore services',exact:true}).isVisible())
  await failed.close()
  console.log('Unavailable video: poster and CTA fallback passed')

  const blocked=await browser.newPage()
  await blocked.goto(url)
  await blocked.waitForFunction(()=>document.querySelector('video')?.readyState>=2)
  await blocked.locator('video').evaluate(v=>{
    v.pause()
    v.play=()=>Promise.reject(new DOMException('Playback blocked','NotAllowedError'))
  })
  await blocked.getByRole('button',{name:'Play hero video'}).click()
  assert(await blocked.getByRole('button',{name:'Play hero video'}).isVisible())
  assert.equal(await blocked.locator('video').evaluate(v=>v.paused),true)
  await blocked.close()
  console.log('Rejected playback: truthful Play state passed')
  assert.deepEqual(errors,[])
  console.log(`All 8 selected hero cards covered; full catalogue unchanged. Screenshots: ${out}`)
}finally{await browser.close();await server.close()}
