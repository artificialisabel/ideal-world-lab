import { seasons } from './seasons.js'

// Four orientations per piece. Keep this order stable for old postcard links.
export const palette=[
  ['grass','Erase'], ['cottage','Cottage'], ['bakery','Bakery'], ['mill','Windmill'],
  ['tower','Lookout'], ['arch','Arbor'], ['bench','Bench'], ['tent','Tent'],
  ['fountain','Fountain'], ['bell','Bell'], ['path','Path'], ['cedar','Cedars'],
  ['cherry','Blossom'], ['meadow','Flowers'], ['fire','Campfire'], ['pond','Lily pool'],
]
const code='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
export const spacing=4.8
export const plots=[]
for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++){
  if(row*row+col*col>10)continue
  plots.push({row,col,x:col*spacing,z:row*spacing,label:'ABCDEFG'[col+3]+(row+4)})
}
export function tileAt(col,row){
  return plots.findIndex(p=>p.col===col && p.row===row)
}
export function tile(plan,i){
  const value=code.indexOf(plan[i])
  const [type,name]=palette[value>>2]
  return {type,name,turn:value%4}
}
export function place(plan,i,type,turn=0){
  const id=palette.findIndex(p=>p[0]===type)
  if(id<0 || !plots[i])return plan
  const value=id===0?0:id*4+(turn&3)
  return plan.slice(0,i)+code[value]+plan.slice(i+1)
}
export const emptyPlan='A'.repeat(plots.length)
export function firstPocket(){
  let plan=emptyPlan
  for(const [x,z,type,turn] of [
    [-1,-3,'cedar'],[0,-3,'cedar',1],[2,-2,'mill'],[-2,-2,'cherry'],
    [-1,-2,'cottage'],[0,-2,'path'],[1,-2,'meadow'],
    [-3,-1,'cedar'],[0,-1,'path'],[2,-1,'path'],[3,-1,'cedar'],
    [-3,0,'meadow'],[-2,0,'bakery',1],[-1,0,'path'],[0,0,'fountain'],[1,0,'path'],[2,0,'path'],[3,0,'cherry'],
    [-2,1,'cherry',1],[0,1,'path'],[1,1,'bench',3],[2,1,'meadow',2],
    [-1,2,'pond'],[0,2,'arch'],[0,3,'path'],
  ])plan=place(plan,tileAt(x,z),type,turn)
  return {name:'Applecross',note:'There’s bread in the oven. Take a loaf for the crossing.',plan}
}

export const bellNotes=[
  ['C4',261.63],['D4',293.66],['E4',329.63],['G4',392],['A4',440],['C5',523.25],['D5',587.33],
]

export function sevenBells(){
  let plan=emptyPlan
  for(let x=-3;x<=3;x++)plan=place(plan,tileAt(x,Math.abs(x)-2),'bell')
  for(const [x,z,type,turn] of [
    [-1,-3,'cedar'],[0,-3,'mill'],[1,-3,'cedar'],
    [-2,-2,'cottage'],[-1,-2,'meadow'],[1,-2,'cherry'],[2,-2,'bakery',3],
    [-3,-1,'cedar'],[-2,-1,'cherry'],[0,-1,'path'],[2,-1,'cottage',3],[3,-1,'cedar'],
    [-3,0,'meadow'],[-1,0,'path'],[0,0,'fountain'],[1,0,'path'],[3,0,'meadow'],
    [-2,1,'pond'],[-1,1,'bench',3],[0,1,'path'],[1,1,'bench',1],[2,1,'fire'],
    [-2,2,'cherry'],[0,2,'arch'],[2,2,'meadow'],[0,3,'path'],
  ])plan=place(plan,tileAt(x,z),type,turn)
  return {name:'Seven Bells',note:'When the last bell rings, the bread is ready. Take a loaf down to the pond. I’ll meet you there. — Astra',plan}
}

function line(s,n){
  return typeof s==='string'?[...s.replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,' ').trim()].slice(0,n).join(''):''
}
export function normalizePocket(design){
  if(typeof design?.plan!=='string'||design.plan.length!==plots.length||/[^a-zA-Z0-9_-]/.test(design.plan))return null
  return {name:line(design.name,28)||'Pocket Island',note:line(design.note,160),plan:design.plan}
}
export function pocketLight(hash){
  if(!readPocket(hash))return null
  const data=new URLSearchParams(hash.slice(1))
  const season=data.get('season')
  const hour=data.get('hour')
  if(!seasons.some(s=>s.id===season)||!['0','1','2'].includes(hour))return null
  return {season,hour:Number(hour)}
}
export function pocketLink(design,base,light=null){
  const {name,note,plan}=normalizePocket(design)
  const url=new URL(base)
  url.search=''
  url.hash=new URLSearchParams({isle:plan,name,...(note?{note}:{}),...light}).toString()
  return url.href
}
export function readPocket(hash){
  if(!hash.startsWith('#isle=')||hash.length>3500)return null
  const parts=new URLSearchParams(hash.slice(1))
  return normalizePocket({name:parts.get('name'),note:parts.get('note'),plan:parts.get('isle')})
}

// Each island has its own key. A guest edition, or a tab whose copy
// has since been revised elsewhere, always gets its own page on first edit.
const prefix='common-sky-pocket-v1-'
const currentKey='common-sky-pocket-open'
export function pocketBook(incoming=null,storage){
  const pages=new Map()
  let current,guest,stored=true
  function read(id){
    try {return normalizePocket(JSON.parse(storage.getItem(prefix+id)))}catch{return null}
  }
  try{
    storage??=localStorage
    for(let i=0;i<storage.length;i++){
      const key=storage.key(i)
      if(key?.startsWith(prefix)){
        const id=key.slice(prefix.length),design=read(id)
        if(design && /^[a-z0-9-]{1,64}$/.test(id))pages.set(id,design)
      }
    }
    const selected=storage.getItem(currentKey)
    current=pages.has(selected)?selected:pages.keys().next().value
  }catch{stored=false}

  function start(design){
    current=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
    pages.set(current,design)
    guest=null
  }
  if(!pages.has('starter'))pages.set('starter',firstPocket())
  current??='starter'
  guest=normalizePocket(incoming)
  function save(design){
    const next=normalizePocket(design)
    if(!next)return
    const disk=read(current)
    if(guest || (disk && JSON.stringify(disk)!==JSON.stringify(pages.get(current))))start(next)
    pages.set(current,next)
    try{
      storage.setItem(prefix+current,JSON.stringify(next))
      storage.setItem(currentKey,current)
      stored=true
    }catch{stored=false}
  }
  function select(id){
    if(!pages.has(id))return
    guest=null
    current=id
    try{storage.setItem(currentKey,id)}catch{stored=false}
  }
  return {
    get current(){return guest?null:current},
    get design(){return guest||pages.get(current)},
    get guest(){return !!guest},get stored(){return stored},
    list(){return [...pages].reverse()},
    visit(item){guest=normalizePocket(item)},
    create(design){start(design);save(design)},
    select,save,
  }
}

// Link paving to other paths, through gates, and up to a front door.
// Bits go south, east, north, west relative to the piece's own front.
export function links(plan,i){
  const {turn,type}=tile(plan,i)
  const {col,row}=plots[i]
  const door=['cottage','mill','tower','bakery']
  if(type!=='path'&&type!=='arch'&&type!=='fountain'&&!door.includes(type))return 0
  let arms=0
  const sides=[[0,1],[1,0],[0,-1],[-1,0]]
  for(let side=0;side<4;side++){
    const world=(side+turn)%4
    const [dx,dz]=sides[world]
    const next=tileAt(col+dx,row+dz)
    if(next<0)continue
    const neighbor=tile(plan,next)
    if(type==='path'){
      if(neighbor.type==='path'||neighbor.type==='fountain'||
        (neighbor.type==='arch'&&world%2===neighbor.turn%2)||
        (door.includes(neighbor.type)&&(world+2)%4===neighbor.turn))arms|=1<<side
    }else if(neighbor.type==='path' && (type==='fountain'||(type==='arch'&&side%2===0)||side===0))arms|=1<<side
  }
  if(type==='arch'&&arms)return 5
  if(type==='path'){
    if(!arms)return 5
    if(arms===1||arms===4)return 5
    if(arms===2||arms===8)return 10
  }
  return arms
}
