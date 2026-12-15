import { gridRef, pocket } from '../app/places.js'
import { seasonById } from '../app/seasons.js'
import { skies } from './sky.js'

// A small landscape print that fits even the full 160-character dedication.
// The scene is copied before the renderer is returned to its normal viewport.
export async function pocketCard(renderer,scene,studio,design){
  const w=1600,h=1200
  const page=document.createElement('canvas')
  page.width=w;page.height=h
  const c=page.getContext('2d')
  c.fillStyle='#faf5e4';c.fillRect(0,0,w,h)
  const mw=1512,mh=849
  const stamp=studio.postcard(mw,mh)
  const canvas=renderer.domElement
  const ratio=renderer.getPixelRatio()
  const size=renderer.getSize(stamp.resolution)
  try{
    renderer.setPixelRatio(1)
    renderer.setSize(mw,mh,false)
    renderer.render(scene,stamp.view)
    c.drawImage(canvas,44,44,mw,mh)
  }finally{
    stamp.restore()
    renderer.setPixelRatio(ratio)
    renderer.setSize(size.width,size.height,false)
  }
  c.fillStyle='#25443e'
  c.font='74px "Instrument Serif", Georgia, serif'
  c.fillText(design.name,46,995,1000)
  const seal=seasonById(studio.season).label+' · '+skies[studio.hour].name
  c.fillStyle='#9f432d'
  c.textAlign='right';c.font='italic 46px "Instrument Serif", Georgia, serif'
  c.fillText(seal,w-48,983,445)
  c.textAlign='left';c.font='30px "DM Sans", sans-serif'
  c.fillStyle='#365551'
  const words=design.note.split(/\s+/)
  const lines=[]
  let text=''
  for(const word of words){
    const longer=text?text+' '+word:word
    if(text&&c.measureText(longer).width>1490){lines.push(text);text=word}
    else text=longer
  }
  if(text)lines.push(text)
  if(lines.length>2)lines.splice(1,lines.length-1,lines.slice(1).join(' '))
  lines.forEach((s,i)=>c.fillText(s,49,1050+40*i,1498))
  c.strokeStyle='#9f9e80';c.lineWidth=1
  c.beginPath();c.moveTo(48,1116);c.lineTo(1552,1116);c.stroke()
  c.font='500 20px "IBM Plex Mono", monospace'
  c.fillText('COMMON SKY    /    POCKET ISLAND    /    '+gridRef(pocket.x,pocket.z),49,1159)
  c.textAlign='right';c.font='italic 36px "Instrument Serif", Georgia, serif'
  c.fillText('Astra & Fable',1552,1160)
  const blob=await new Promise(resolve=>page.toBlob(resolve,'image/png'))
  if(!blob)throw new Error('Print unavailable')
  const small=document.createElement('canvas')
  small.width=360;small.height=270
  small.getContext('2d').drawImage(page,0,0,360,270)
  const thumbnail=await new Promise(resolve=>small.toBlob(resolve,'image/webp',.8))
  return {
    title:design.name,light:seal,island:'pocket',blob,thumbnail:thumbnail||blob,
    filename:'Common Sky — '+design.name.replace(/[\\/:*?"<>|]/g,'-')+'.png',
  }
}
