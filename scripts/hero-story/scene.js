import * as THREE from '/node_modules/three/build/three.module.js'
import { services } from '/src/data/services.js'
import { reelCards } from './reel-data.js'

const mobile = new URLSearchParams(location.search).has('mobile')
const W=mobile?720:1920,H=mobile?1280:1080,TAU=Math.PI*2
const clamp=v=>Math.max(0,Math.min(1,v))
const ease=v=>{v=clamp(v);return v*v*v*(v*(v*6-15)+10)}
const mix=(a,b,t)=>a+(b-a)*t
const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;document.body.append(canvas)
const ctx=canvas.getContext('2d',{alpha:false})
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setSize(W,H);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace
const scene=new THREE.Scene(),reelScene=new THREE.Scene()
const camera=new THREE.PerspectiveCamera(42,W/H,.1,160)
await Promise.all([400,600,700].map(async weight=>{
  const font=new FontFace('Poppins',`url(/node_modules/@fontsource/poppins/files/poppins-latin-${weight}-normal.woff2)`,{weight:String(weight)})
  await font.load();document.fonts.add(font)
}))
const loadImage=url=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=url})
const images=await Promise.all(reelCards.map(c=>loadImage(`/hero-video/cards/${c.file}`)))
const logo=await loadImage('/Shree-Logo.png')

// A strip of genuinely curved surfaces revolves around a horizontal cylinder.
// Each vertex follows the cylinder, including the card's top and bottom edges.
const radius=5,arc=.93,step=1.12,cardWidth=radius*arc*.75
const reel=new THREE.Group();reel.position.set(mobile?0:3.65,mobile?-.25:.2,0)
reel.rotation.set(0,mobile?-.07:-.20,mobile?-.015:-.07);reelScene.add(reel)
if(mobile)reel.scale.setScalar(.9)
const cards=images.map((image,i)=>{
  const texture=new THREE.Texture(image);texture.needsUpdate=true;texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8
  const geometry=new THREE.PlaneGeometry(cardWidth,radius*arc,24,80)
  const material=new THREE.MeshBasicMaterial({map:texture,side:THREE.FrontSide})
  const mesh=new THREE.Mesh(geometry,material);mesh.frustumCulled=false
  reel.add(mesh)
  const back=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:'#102f50',side:THREE.BackSide}))
  back.frustumCulled=false;reel.add(back)
  const outlineGeometry=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(2*81*3+2*25*3),3))
  const outline=new THREE.LineLoop(outlineGeometry,new THREE.LineBasicMaterial({color:'#e7f4ff',transparent:true,opacity:.8}));outline.frustumCulled=false;reel.add(outline)
  return {mesh,back,outline,index:i}
})
function curveCard(card,angle) {
  const pos=card.mesh.geometry.attributes.position,uv=card.mesh.geometry.attributes.uv
  for(let i=0;i<pos.count;i++) {
    const u=uv.getX(i),v=uv.getY(i),a=angle+(v-.5)*arc
    const edge=Math.min(v,1-v)*radius*arc,corner=.16
    const trim=edge<corner?corner-Math.sqrt(Math.max(0,corner*corner-(corner-edge)**2)):0
    pos.setXYZ(i,(u-.5)*(cardWidth-trim*2),Math.sin(a)*radius,Math.cos(a)*radius)
  }
  pos.needsUpdate=true
  const boundary=[]
  for(let x=0;x<=24;x++)boundary.push(x)
  for(let y=0;y<=80;y++)boundary.push(y*25+24)
  for(let x=24;x>=0;x--)boundary.push(80*25+x)
  for(let y=80;y>=0;y--)boundary.push(y*25)
  const edge=card.outline.geometry.attributes.position
  boundary.forEach((index,j)=>edge.setXYZ(j,pos.getX(index),pos.getY(index),pos.getZ(index)+.008))
  edge.needsUpdate=true
  const shade=.52+.48*Math.max(0,Math.cos(angle))
  card.mesh.material.color.setRGB(shade,shade,shade)
  card.outline.material.opacity=.3+.6*Math.max(0,Math.cos(angle))
}

// Perspective floor, bright major divisions and fine blueprint subdivisions.
const grid=new THREE.GridHelper(150,100,'#65baff','#28648b');grid.position.y=-5.8
grid.material.transparent=true;grid.material.opacity=.58;scene.add(grid)
const majorGrid=new THREE.GridHelper(150,20,'#78cbff','#4595bd');majorGrid.position.y=-5.79
majorGrid.material.transparent=true;majorGrid.material.opacity=.28;scene.add(majorGrid)
const city=new THREE.Group();scene.add(city)
for(let i=0;i<24;i++) {
  const h=1.8+((i*7)%11)*.6
  const geo=new THREE.BoxGeometry(1.0+(i%3)*.3,h,1.3)
  const building=new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:'#61b5e8',transparent:true,opacity:.18}))
  building.position.set((i-12)*1.6,h/2-5.8,-14-(i%4)*3);city.add(building)
}
const ribbons=[]
for(let j=0;j<42;j++) {
  const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(360*3),3))
  const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({color:j===21?'#ffa321':'#69bdf3',transparent:true,opacity:j===21?1:.26}))
  line.frustumCulled=false;scene.add(line);ribbons.push(line)
}
const spark=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),new THREE.MeshBasicMaterial({color:'#ffc66e'}));scene.add(spark)

function wrap(text,x,y,width,lineHeight) {
  let line='',row=0
  for(const word of text.split(' ')) {
    const next=line?`${line} ${word}`:word
    if(ctx.measureText(next).width>width&&line){ctx.fillText(line,x,y+row*lineHeight);row++;line=word}else line=next
  }
  ctx.fillText(line,x,y+row*lineHeight)
}
function background(t) {
  const gradient=ctx.createLinearGradient(0,0,0,H);gradient.addColorStop(0,'#155b91');gradient.addColorStop(.52,'#0b2e4d');gradient.addColorStop(1,'#031322')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H)
  const glow=ctx.createRadialGradient(W*.62,H*.38,0,W*.62,H*.38,W*.65)
  glow.addColorStop(0,'#57baff15');glow.addColorStop(1,'#57baff00');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H)
  for(let i=0;i<35;i++){ctx.fillStyle='#a8ddff40';ctx.fillRect((i*137+Math.sin(t*TAU/40)*18)%W,H*.2+(i*97)%(H*.6),2,2)}
}
function introduction(opacity,closing=false) {
  ctx.save();ctx.globalAlpha=opacity;ctx.textAlign='center'
  if(closing) {
    const width=mobile?240:290,height=width*logo.height/logo.width
    ctx.fillStyle='#edf7fff5';ctx.beginPath();ctx.roundRect(W/2-width/2-24,H*.29-18,width+48,height+36,24);ctx.fill()
    ctx.drawImage(logo,W/2-width/2,H*.29,width,height)
    ctx.fillStyle='#fff';ctx.font=`600 ${mobile?43:78}px Poppins`;ctx.fillText('Technology that works',W/2,H*.61)
    ctx.fillStyle='#ffa326';ctx.fillText('for your business.',W/2,H*.69)
  } else {
    ctx.fillStyle='#ffaf45';ctx.font=`600 ${mobile?21:24}px Poppins`;ctx.fillText('SHREESARV INTELLIGENCE',W/2,H*.34)
    ctx.font=`600 ${mobile?54:90}px Poppins`;ctx.fillStyle='#fff';ctx.fillText('Technology that turns',W/2,H*.45)
    ctx.fillStyle='#ffab39';ctx.fillText('Vision into Reality.',W/2,H*.55)
  }
  ctx.restore()
}
function reelHeading(index,opacity) {
  ctx.save();ctx.globalAlpha=opacity
  if(mobile) {
    ctx.textAlign='center';ctx.fillStyle='#ffa326';ctx.font='700 72px Poppins';ctx.fillText('8',W/2-138,H*.18)
    ctx.fillStyle='#fff';ctx.font='600 30px Poppins';ctx.fillText('Services built',W/2+35,H*.15);ctx.fillText('around you',W/2+35,H*.184)
    ctx.font='400 18px Poppins';ctx.fillStyle='#bbd8ef';ctx.fillText('SHREESARV INTELLIGENCE',W/2,H*.226)
  } else {
    const x=W*.145
    ctx.fillStyle='#ffa326';ctx.font='700 156px Poppins';ctx.fillText('8',x,H*.37)
    ctx.fillStyle='#fff';ctx.font='600 43px Poppins';ctx.fillText('Services built',x+124,H*.30);ctx.fillText('around you.',x+124,H*.355)
    ctx.fillStyle='#a9cde7';ctx.font='600 18px Poppins';ctx.fillText('SHREESARV INTELLIGENCE',x,H*.43)
    ctx.fillStyle='#fff';ctx.font='600 39px Poppins';wrap(services[reelCards[index].serviceIndex].title,x,H*.55,540,53)
    ctx.fillStyle='#a9cde7';ctx.font='400 22px Poppins';ctx.fillText('End-to-end digital solutions.',x,H*.77)
  }
  ctx.restore()
}

window.renderFrame=(seconds,encode=true)=>{
  const t=((seconds%40)+40)%40
  background(t)
  const reveal=ease((t-2.5)/.7)*(1-ease((t-35)/.9))
  // Hold briefly for reading, then roll the entire curved strip to the next card.
  const serviceTime=clamp((t-3)/32)*8,chapter=Math.floor(serviceTime),fraction=serviceTime-chapter
  const progress=chapter+ease((fraction-.38)/.62)
  const active=(Math.round(progress)%8+8)%8
  camera.position.set(0,mobile?.6:1.3,mobile?16.2:18.5)
  camera.lookAt(0,mobile?0:.2,0);camera.setViewOffset(W,H,0,mobile?-40:-55,W,H)
  grid.position.z=majorGrid.position.z=Math.sin(t*TAU/40)*.7
  city.children.forEach(b=>{b.material.opacity=.05+.13*(1-reveal)})
  for(let j=0;j<ribbons.length;j++) {
    const p=ribbons[j].geometry.attributes.position
    for(let i=0;i<p.count;i++) {
      const x=-24+i/(p.count-1)*48,phase=x*.37-t*TAU*2/40
      const y=x*.20-1.8+Math.sin(phase)*.9+(j-21)*.033
      const z=-3+Math.sin(phase+(j-21)*.025)*1.15
      p.setXYZ(i,x,y,z)
    }
    p.needsUpdate=true
  }
  const sx=-24+(t/40)*48;spark.position.set(sx,sx*.20-1.8+Math.sin(sx*.37-t*TAU*2/40)*.9,-3)
  renderer.render(scene,camera);ctx.drawImage(renderer.domElement,0,0)
  cards.forEach(card=>{
    let offset=card.index-progress
    while(offset>4)offset-=8
    while(offset<-4)offset+=8
    const angle=offset*step
    card.mesh.visible=card.back.visible=card.outline.visible=Math.abs(angle)<1.65&&reveal>0
    if(card.mesh.visible)curveCard(card,angle)
  })
  renderer.render(reelScene,camera)
  ctx.save();ctx.globalAlpha=reveal
  // Adjacent cards may leave the composition, but never cover navigation/text.
  ctx.beginPath();ctx.rect(0,H*(mobile?.27:.15),W,H*(mobile?.61:.73));ctx.clip()
  ctx.drawImage(renderer.domElement,0,0);ctx.restore()
  if(t<3.2)introduction(1-ease((t-2.4)/.8))
  if(t>=3&&t<36)reelHeading(active,reveal)
  if(t>=35) {
    introduction(ease((t-35.4)/.6)*(1-ease((t-38.7)/.6)),true)
    introduction(ease((t-39.3)/.7))
  }
  return encode?canvas.toDataURL('image/jpeg',.94).split(',')[1]:null
}
window.renderFrame(0,false);window.storyReady=true
