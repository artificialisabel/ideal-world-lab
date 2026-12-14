import { places, byId } from './places.js'
import { icon } from './icons.js'

const calls = {
  haven: 'The harbor bell rings twice for a returning ship. The third ring is for whoever has never been here before.',
  orchard: 'Look for the little house in the Grandmother Tree. Its kitchen sends a basket down to every morning ferry.',
  archive: 'The reading room faces the landing. Borrow a book here and return it to any island on the route.',
  mill: 'Those sails power the ferry’s motors. The millers always leave enough wind for the kites.',
  observatory: 'The dome keeps a spare eyepiece for travelers. The last ferry stays long enough to see the moon rise.',
}
const passages = {
  haven: 'Along the western airways, paper birds carry torn pages back to the orchard for nesting.',
  orchard: 'The north passage climbs above the trees. Rain collected on these sailcloth cells goes straight into the ferry’s kettle.',
  archive: 'Readers sometimes take the long way home. By the eastern crossing there is usually a book being read aloud.',
  mill: 'Watch the millstones fall away below the stern. Wind from these islands carries the Wayfarer to the highest landing.',
  observatory: 'On the homeward passage the harbor light appears first. The roofs and landing stage follow.',
}
export function ferryCaption(state) {return (state.docked?calls:passages)[state.from]}

export function showTimetable({sheet,log,selected,board,download}) {
  function render(id) {
    const stations=places.map((p,i)=>{
      const punched=log.ferryStops.includes(p.id)
      return '<button class="ferry-station" data-port="'+p.id+'" aria-pressed="'+(p.id===id)+'"><span class="station-hole'+(punched?' punched':'')+'">'+(punched?icon('check',11):String(i+1))+'</span><span>'+p.name+'</span></button>'
    }).join('')
    sheet('ferry-book','The Wayfarer','<figure class="ferry-plate"><img src="'+import.meta.env.BASE_URL+'plates/wayfarer.webp" alt="The green-hulled sky ferry suspended beneath a golden airship envelope"></figure><p class="ticket-intro">The public sky ferry calls at all five islands. Choose a landing to board its next sailing.</p><div class="ferry-stations" aria-label="Choose a boarding station">'+stations+'</div><div class="ticket-stub"><span>'+icon('ferry',16)+' '+log.ferryStops.length+' of 5 ports punched</span><button class="quiet-link" id="save-ticket">Save passage ticket</button></div><div class="sheet-actions"><button class="primary" id="board-ferry">'+icon('ferry',17)+' Board at '+byId[id].name+'</button></div>','ferry-dialog')
    document.querySelectorAll('[data-port]').forEach(b=>b.onclick=()=>{render(b.dataset.port);document.querySelector('[data-port="'+b.dataset.port+'"]').focus({preventScroll:true})})
    document.querySelector('#board-ferry').onclick=()=>board(id)
    document.querySelector('#save-ticket').onclick=e=>download(e.currentTarget)
  }
  render(selected)
}

export async function saveTicket(log) {
  await document.fonts.ready
  const image=new Image()
  image.src=import.meta.env.BASE_URL+'plates/wayfarer.webp'
  await image.decode()
  const canvas=document.createElement('canvas')
  const w=1200,h=650
  canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d')
  c.fillStyle='#f3ecd5';c.fillRect(0,0,w,h)
  c.strokeStyle='#47746a';c.lineWidth=3;c.strokeRect(24,24,w-48,h-48)
  c.lineWidth=1;c.strokeRect(30,30,w-60,h-60)
  c.fillStyle='#285248';c.font='19px "IBM Plex Mono", monospace';c.fillText('COMMON SKY   /   PUBLIC PASSAGE',62,82)
  c.font='80px "Instrument Serif", Georgia, serif';c.fillText('The Wayfarer',60,173)
  c.fillStyle='#687363';c.font='23px "DM Sans", sans-serif';c.fillText('Five landings · Round trip · Fare free',64,220)
  const ax=567,ay=55,aw=550,ah=242
  c.save();c.beginPath();c.rect(ax,ay,aw,ah);c.clip()
  const scale=Math.max(aw/image.naturalWidth,ah/image.naturalHeight)
  c.drawImage(image,ax+(aw-image.naturalWidth*scale)/2,ay+(ah-image.naturalHeight*scale)/2,image.naturalWidth*scale,image.naturalHeight*scale);c.restore()
  c.setLineDash([6,7]);c.strokeStyle='#a9a98c';c.beginPath();c.moveTo(31,328);c.lineTo(w-31,328);c.stroke();c.setLineDash([])
  c.strokeStyle='#729886';c.lineWidth=3;c.beginPath();c.moveTo(146,435);c.lineTo(1054,435);c.stroke()
  c.textAlign='center'
  places.forEach((p,i)=>{
    const x=146+i*227,visited=log.ferryStops.includes(p.id)
    c.beginPath();c.arc(x,435,24,0,Math.PI*2);c.fillStyle=visited?'#347368':'#f3ecd5';c.fill();c.stroke()
    c.font='bold 19px "IBM Plex Mono", monospace';c.fillStyle=visited?'#fff5d4':'#526959';c.fillText(visited?'✓':String(i+1),x,442)
    const parts=p.name.split(' ');c.fillStyle='#34584d';c.font='34px "Instrument Serif", Georgia, serif';c.fillText(parts[0],x,510);c.fillText(parts.slice(1).join(' '),x,547)
  })
  c.fillStyle='#697260';c.font='16px "IBM Plex Mono", monospace';c.fillText(log.ferryStops.length+' / 5 PORTS PUNCHED',w/2,602)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(!blob)throw new Error('Image export unavailable')
  const url=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=url;a.download='Common Sky — Wayfarer passage ticket.png';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
