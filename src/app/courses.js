export const courses = [
  {
    id:'harbor',name:'Harbor circuit',home:'haven',skill:'Gentle turns',radius:5.7,
    description:'Follow the brass hoops around Sunwake Harbor. The gates stay level enough to practice smooth turns.',
    start:[35,11,50],
    gates:[[40,11,30],[45,12,-2],[23,14,-33],[-10,13,-41],[-39,11,-17],[-35,10,20],[-3,11,40],[24,11,43]],
  },
  {
    id:'orchard-drift',name:'Orchard drift',home:'orchard',skill:'Climbs and dives',radius:5.1,
    description:'Bank past the outer groves, dip below the cloud line, and climb back toward the harbor light.',
    start:[-113,20,-21],
    gates:[[-111,18,-44],[-104,16,-73],[-85,19,-93],[-63,12,-86],[-49,1,-68],[-45,-9,-43],[-24,-3,-33],[1,10,-34]],
  },
  {
    id:'long-round',name:'The long round',home:'archive',skill:'Cross-country',radius:5.4,
    description:'A mail pilot’s circuit across the commons. The changing heights reward an early look toward the next gate.',
    start:[-18,29,-167],
    gates:[[3,29,-172],[39,32,-163],[64,28,-135],[90,23,-110],[132,19,-87],[140,13,-55],[128,18,-22],[111,30,4],[76,26,16],[48,16,27],[22,12,37]],
  },
]
export const courseById=Object.assign(Object.create(null),Object.fromEntries(courses.map(c=>[c.id,c])))
export function courseLength(c) {
  let last=c.start,d=0
  for(const p of c.gates){d+=Math.hypot(p[0]-last[0],p[1]-last[1],p[2]-last[2]);last=p}
  return Math.round(d)
}
export function clockTime(seconds) {
  const tenths=Math.floor(seconds*10)
  return Math.floor(tenths/600)+':'+String(Math.floor(tenths/10)%60).padStart(2,'0')+'.'+tenths%10
}
export const liveries = [
  {id:'sunwake',name:'Sunwake',body:0xc64e31,trim:0xf27c42,wing:0xffdb95,keel:0x356f6b,cream:0xffedc9},
  {id:'canopy',name:'Canopy',body:0x28746a,trim:0xcc9544,wing:0xd9dfa9,keel:0x344e44,cream:0xffefd2},
  {id:'blue-hour',name:'Blue hour',body:0x455875,trim:0xac7b77,wing:0xe5d2af,keel:0x343d54,cream:0xf8e5d5},
  {id:'airmail',name:'Air mail',body:0xa94836,trim:0x41657c,wing:0xffe9c4,keel:0x36536a,cream:0xe7ead5},
]
export const getLivery=id=>liveries.find(v=>v.id===id)||liveries[0]
