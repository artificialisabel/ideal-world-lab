import { validChart } from './stars.js'
import { courseById,getLivery } from './courses.js'
import { readPost } from './parcels.js'

export const places = [
  {
    id: 'haven', name: 'Sunwake Harbor', kind: 'Port of arrival', x: 0, y: 0, z: 0, radius: 25,
    description: 'A striped lighthouse keeps watch over the docks. Every arriving vessel has a berth here.',
    note: 'Each evening, someone walks down to the pier and lights the last lantern by hand. It is a promise to the next traveler. There will always be room.',
    gift: 'A light for every landing', color: '#c85e3f', pitch: 261.63,
  },
  {
    id: 'orchard', name: 'Canopy Orchard', kind: 'Community garden', x: -78, y: 7, z: -62, radius: 21,
    description: 'Fruit trees grow on sheltered terraces. Pick what you need and carry a few seeds onward.',
    note: 'The planting books have no column for an owner. They record who planted a tree, who last watered it, and which branch makes the best seat.',
    gift: 'A harvest to share', color: '#658555', pitch: 329.63,
  },
  {
    id: 'archive', name: 'Rain Archive', kind: 'Public library', x: 18, y: 14, z: -140, radius: 23,
    description: 'A library in the path of the rain, where stories travel freely between islands.',
    note: 'A librarian left the reading room open during a storm. By morning, every stranded pilot had added a page to the same book. There are seven volumes now.',
    gift: 'A story for the road', color: '#578685', pitch: 392.00,
  },
  {
    id: 'mill', name: 'Windward Mill', kind: 'Energy cooperative', x: 104, y: 5, z: -76, radius: 24,
    description: 'The mill catches the steady eastern wind and sends its power to every shore.',
    note: 'The first blades were cut from the sails of five retired ships. When the wind changes, you can still hear the old rigging sing.',
    gift: 'Power on the wind', color: '#b68144', pitch: 440.00,
  },
  {
    id: 'observatory', name: 'Starfall Observatory', kind: 'Open observatory', x: 98, y: 18, z: 32, radius: 19,
    description: 'The highest windows in the commons are open to anyone who wants to look up.',
    note: 'The telescope has a second eyepiece set low enough for a child. The first discovery recorded from it was a moon the grown-ups had missed.',
    gift: 'A sky for everyone', color: '#777498', pitch: 523.25,
  },
]

export const byId = Object.assign(Object.create(null),Object.fromEntries(places.map(p => [p.id, p])))
export const placeNumber = id => String(places.findIndex(p => p.id === id) + 1).padStart(2, '0')

const storageKey = 'common-sky-log-v1'

function readCheckpoint(data) {
  if(!data || !['flight','shore'].includes(data.mode) || !byId[data.island])return null
  if(!Array.isArray(data.pos)||data.pos.length!==3||!data.pos.every(Number.isFinite))return null
  const [x,y,z]=data.pos
  if(x< -235||x>250||z< -290||z>210||y< -63||y>95)return null
  const number=(v,min,max,fallback)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):fallback
  return {mode:data.mode,island:data.island,pos:[x,y,z],yaw:number(data.yaw,-Math.PI,Math.PI,0),
    course:byId[data.course]?data.course:data.island,guided:data.guided===true,hover:data.hover===true,
    speed:number(data.speed,0,25,7),azimuth:number(data.azimuth,-Math.PI,Math.PI,0),
    elevation:number(data.elevation,.12,1.2,.42),zoom:number(data.zoom,4.2,16,9.6)}
}
export function loadLog() {
  let data = {}
  try { data = JSON.parse(localStorage.getItem(storageKey)) || {} } catch {}
  const valid = list => [...new Set(Array.isArray(list) ? list.filter(id => byId[id]) : [])]
  const discoveries = Array.isArray(data.discoveries)
    ? [...new Set(data.discoveries.filter(id => typeof id === 'string' && /^[a-z0-9-]{1,60}$/.test(id)))]
    : []
  const best={}
  for(const [id,time] of Object.entries(data.best||{}))if(courseById[id]&&Number.isFinite(time)&&time>0)best[id]=time
  const livery=getLivery(data.livery).id
  return { ...readPost(data), chart:validChart(data.chart), checkpoint:readCheckpoint(data.checkpoint), volume:Number.isFinite(data.volume)?Math.max(0,Math.min(1,data.volume)):.66, best, livery, cockpit:data.cockpit===true,
    quality:['auto','full','light'].includes(data.quality)?data.quality:'auto',
    sky:[0,1,2].includes(data.sky)?data.sky:0, discoveries, lit: valid(data.lit), sound: data.sound === true, hasFlown: data.hasFlown === true }
}

export function saveLog(log) {
  try {
    const other=loadLog()
    for (const key of ['lit','discoveries','delivered'])log[key]=[...new Set([...other[key],...log[key]])]
    for(const [id,time] of Object.entries(other.best))log.best[id]=Math.min(log.best[id]||Infinity,time)
    if(log.delivered.includes(log.cargo))log.cargo=null
    localStorage.setItem(storageKey, JSON.stringify(log))
  } catch {}
}

// Grid references on the local aeronautical chart. Positive Z points south.
export function gridRef(x, z) {
  const col = Math.min(9, Math.max(0, Math.floor((x + 146) / 34)))
  const row = Math.min(9, Math.max(0, Math.floor((z + 190) / 30)))
  return String.fromCharCode(65 + col) + String(row + 1)
}
