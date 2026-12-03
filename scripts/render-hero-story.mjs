import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile, mkdir, writeFile, rename, stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, extname, resolve, sep, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { reelCards } from './hero-story/reel-data.js'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const output=join(root,'public','hero-video')
const preview=process.argv.includes('--preview')
const previewDir=join(tmpdir(),'shreesarv-story-preview')
const mime={'.html':'text/html','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2'}
const server=createServer(async(req,res)=>{
  try {
    const url=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const base=url.startsWith('/services/')||url.startsWith('/hero-video/')||url==='/Shree-Logo.png'?join(root,'public'):root
    const path=resolve(base,'.'+url)
    if(!path.startsWith(base+sep)){res.writeHead(403);res.end();return}
    res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream')
    res.end(await readFile(path))
  }catch {res.writeHead(404);res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const port=server.address().port
await mkdir(output,{recursive:true});await mkdir(previewDir,{recursive:true})
let browser
try {
  const executablePath=process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
  browser=await chromium.launch({executablePath,headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
  for(const mobile of [false,true]) {
    const variant=mobile?'mobile':'desktop'
    const page=await browser.newPage({viewport:{width:mobile?720:1920,height:mobile?1280:1080}})
    page.on('pageerror',error=>console.error(error))
    await page.goto(`http://127.0.0.1:${port}/scripts/hero-story/index.html${mobile?'?mobile':''}`)
    await page.waitForFunction(()=>window.storyReady,{},{timeout:60000})
    if(preview) {
      for(const t of [0,4,5.8,6.3,8,12,16,20,24,28,32,35,38.2,39.99]) {
        const data=await page.evaluate(t=>window.renderFrame(t),t)
        await writeFile(join(previewDir,`${variant}-${t}.jpg`),Buffer.from(data,'base64'))
      }
      console.log(`${variant} previews: ${previewDir}`,{serviceCount:reelCards.length})
    } else {
      const ffmpeg=process.env.FFMPEG_PATH || execFileSync('python',['-c','import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'],{encoding:'utf8'}).trim()
      const name=`shreesarv-reel-${variant}`
      const partial=join(output,`${name}.partial.mp4`)
      const encoder=spawn(ffmpeg,['-y','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',partial],{windowsHide:true})
      let errors='';encoder.stderr.on('data',chunk=>{errors=(errors+chunk).slice(-4000)})
      const completed=new Promise((resolve,reject)=>{encoder.on('error',reject);encoder.on('close',code=>code===0?resolve():reject(new Error(errors)))})
      for(let frame=0;frame<1200;frame++) {
        const data=Buffer.from(await page.evaluate(t=>window.renderFrame(t),frame/30),'base64')
        if(frame===0)await writeFile(join(output,`${name}-poster.jpg`),data)
        if(!encoder.stdin.write(data))await once(encoder.stdin,'drain')
        if(frame%150===0)console.log(`${variant}: ${frame/30}/40s`)
      }
      encoder.stdin.end();await completed
      await rename(partial,join(output,`${name}.mp4`))
      console.log(`${variant} complete: ${((await stat(join(output,`${name}.mp4`))).size/1048576).toFixed(2)} MB`)
    }
    await page.close()
  }
} finally {await browser?.close();server.close()}
