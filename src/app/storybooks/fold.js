import { picture } from './illustrations.js'
import { sheetOrder } from './stories.js'

// One sheet, one slit, no staples. All measurements within a page are
// in a 420-unit-wide space, just like the illustrations.
async function illustration(book,index) {
  const img=new Image()
  // Give the SVG enough natural pixels on browsers which rasterize at decode.
  const art=picture(book,index).replace('width="420" height="360"','width="1260" height="1080"')
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art)
  await img.decode()
  return img
}

function wrap(ctx,text,maxWidth) {
  const lines=[]
  let line=''
  for(const word of text.split(' ')){
    const next=line ? line+' '+word : word
    if(line && ctx.measureText(next).width>maxWidth){lines.push(line);line=word}
    else line=next
  }
  if(line)lines.push(line)
  return lines
}

function page(ctx,book,index,height,art) {
  const cover=index===0
  ctx.fillStyle='#fffbef'
  ctx.fillRect(0,0,420,height)
  ctx.textAlign='center'
  ctx.fillStyle=book.ink
  ctx.font='600 11px "DM Sans", sans-serif'
  ctx.fillText('R A I N   A R C H I V E    /    0'+(book.number+1),210,33)
  ctx.drawImage(art,26,49,368,315)
  const maxHeight=height-443
  let size=cover?40:28, lines
  do {
    ctx.font='400 '+size+'px "Instrument Serif", Georgia, serif'
    lines=wrap(ctx,book.pages[index].text,346)
    if(lines.length*size*1.12<=maxHeight)break
    size--
  } while(size>16)
  const mid=(height+332)/2
  ctx.textBaseline='middle'
  lines.forEach((line,i)=>ctx.fillText(line,210,mid+(i-(lines.length-1)*.5)*size*1.12))
  ctx.textBaseline='alphabetic'
  if(book.id==='snail'){
    ctx.strokeStyle='#d9854a';ctx.lineWidth=1.5
    ctx.beginPath()
    ctx.moveTo(0,height-34)
    ctx.bezierCurveTo(58,height-57,91,height-8,143,height-35)
    ctx.bezierCurveTo(188,height-66,264,height-66,282,height-34)
    ctx.bezierCurveTo(331,height-4,372,height-15,420,height-34)
    ctx.stroke()
  }
  ctx.font='600 11px "DM Sans", sans-serif'
  ctx.fillText(cover ? 'A story by Fable' : index===7 ? 'Common Sky   ·   Astra & Fable' : String(index+1),210,height-27)
}

export async function foldSheet(book,canvas,paper) {
  const art=await Promise.all(book.pages.map((_,i)=>illustration(book,i)))
  await Promise.allSettled(['400 32px "Instrument Serif"','600 12px "DM Sans"'].map(s=>document.fonts?.load(s)))
  const [width,height]=paper==='letter'?[3300,2550]:[3508,2480]
  canvas.width=width
  canvas.height=height
  const ctx=canvas.getContext('2d')
  const w=width/4,h=height/2,scale=w/420
  for (const [slot,number] of sheetOrder.entries()) {
    ctx.save()
    ctx.translate((slot%4)*w,h)
    if(slot<4){ctx.translate(w,0);ctx.rotate(Math.PI)}
    ctx.scale(scale,scale)
    page(ctx,book,number-1,h/scale,art[number-1])
    ctx.restore()
  }

  ctx.strokeStyle='#a19b85'
  ctx.lineWidth=2
  ctx.setLineDash([6,11])
  ctx.beginPath()
  for(let i=1;i<4;i++){ctx.moveTo(i*w,0);ctx.lineTo(i*w,height)}
  ctx.moveTo(0,h);ctx.lineTo(width,h)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.strokeStyle='#b9472b'
  ctx.lineWidth=3
  ctx.beginPath()
  ctx.moveTo(w,h);ctx.lineTo(3*w,h)
  ctx.stroke()
  ctx.fillStyle=ctx.strokeStyle
  for(const x of [w,3*w]){ctx.beginPath();ctx.arc(x,h,7,0,2*Math.PI);ctx.fill()}
}

export function downloadSheet(book,canvas) {
  return new Promise((resolve,reject)=>{
    canvas.toBlob(blob=>{
      if(!blob){reject(new Error('Sheet could not be encoded'));return}
      const a=document.createElement('a')
      a.href=URL.createObjectURL(blob)
      a.download=book.title+' — foldbook.png'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),60000)
      resolve()
    },'image/png')
  })
}
