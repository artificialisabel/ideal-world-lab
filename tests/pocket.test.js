import { test } from 'node:test'
import assert from 'node:assert/strict'
import { plots, tile, tileAt, links, palette, place, emptyPlan, firstPocket, sevenBells, bellNotes, pocketLink, pocketLight, readPocket, pocketBook, normalizePocket } from '../src/app/pocket.js'

function disk(){
  const pages=new Map()
  return {
    get length(){return pages.size},
    key:i=>[...pages.keys()][i],
    setItem:(key,item)=>pages.set(key,item),
    getItem:key=>pages.get(key)??null,
  }
}

test('a plan keeps every orientation and no tile can hang over the cliff',()=>{
  assert.equal(plots.length,37)
  for(const [i,plot] of plots.entries()){
    assert.equal(tileAt(plot.col,plot.row),i)
    assert.ok(Math.hypot(Math.abs(plot.x)+2.4,Math.abs(plot.z)+2.4)<18.5)
    for(const [type] of palette)for(let turn=0;turn<4;turn++){
      const plan=place(emptyPlan,i,type,turn)
      assert.equal(tile(plan,i).type,type)
      assert.equal(tile(plan,i).turn,type==='grass'?0:turn)
      assert.equal(place(plan,i,'grass'),emptyPlan)
    }
  }
})

test('a link is self contained, preserves Unicode and drops the sender’s URL settings',()=>{
  const item={...firstPocket(),name:'梨花谷 🍐',note:'Please leave room for a tree! + # % & = /'}
  const url=new URL(pocketLink(item,'https://example.test/common/?renderer=webgl#stars=OLD'))
  assert.equal(url.pathname,'/common/')
  assert.equal(url.search,'')
  assert.deepEqual(readPocket(url.hash),item)
  for(const invalid of ['#island','#isle=p','#isle='+emptyPlan+'A','#isle='+emptyPlan.slice(1)+'%24','#isle='+emptyPlan+'&name='+'x'.repeat(4000)])assert.equal(readPocket(invalid),null)
  assert.equal(normalizePocket({...item,name:'\u202e  '}).name,'Pocket Island')
})

test('opening a link never changes home, and a remix survives reloading alongside it',()=>{
  const storage=disk()
  const home={...firstPocket(),name:'Oranges'}
  const visitor={...home,name:'Pears'}
  const remix={...home,name:'Apples'}
  pocketBook(null,storage).save(home)
  const book=pocketBook(visitor,storage)
  assert.deepEqual(book.design,visitor)
  assert.deepEqual(pocketBook(null,storage).design,home)
  book.save(remix)
  assert.equal(book.guest,false)
  const reload=pocketBook(null,storage)
  assert.deepEqual(reload.design,remix)
  assert.deepEqual(reload.list().find(([id])=>id!==reload.current)[1],home)
})

test('competing edits in two tabs keep both plans',()=>{
  const storage=disk(),a=pocketBook(null,storage)
  a.save(firstPocket())
  const b=pocketBook(null,storage)
  a.save({...a.design,name:'Morning'})
  b.save({...b.design,name:'Evening'})
  assert.deepEqual(pocketBook(null,storage).list().map(([,item])=>item.name).sort(),['Evening','Morning'])
})

test('building without storage still produces a shareable plan',()=>{
  const storage={get length(){throw Error('unavailable')}}
  const book=pocketBook(null,storage)
  book.create({...firstPocket(),plan:emptyPlan})
  assert.equal(book.stored,false)
  assert.equal(book.design.plan,emptyPlan)
})

test('starting a blank island keeps the original village available after reload',()=>{
  const storage=disk(),a=pocketBook(null,storage)
  a.create({plan:emptyPlan,name:'New island'})
  const b=pocketBook(null,storage)
  assert.equal(b.design.plan,emptyPlan)
  b.select('starter')
  assert.deepEqual(b.design,firstPocket())
})

test('pavers turn corners and stop at front doors',()=>{
  const center=tileAt(0,0)
  let plan=place(emptyPlan,center,'path')
  assert.equal(links(plan,center),5)
  plan=place(plan,tileAt(0,1),'arch')
  plan=place(plan,tileAt(1,0),'bakery',3)
  assert.equal(links(plan,center),3)
  assert.equal(links(plan,tileAt(1,0)),1)
  plan=place(plan,tileAt(1,0),'bakery',1)
  assert.equal(links(plan,center),5)
  assert.equal(links(plan,tileAt(1,0)),0)
})

test('the light on a shared island is optional and validated independently of the layout',()=>{
  const design=firstPocket()
  const light={season:'winter',hour:2}
  const url=new URL(pocketLink(design,'https://example.test/',light))
  assert.deepEqual(pocketLight(url.hash),light)
  assert.deepEqual(readPocket(url.hash),design)
  assert.equal(pocketLight(url.hash.replace('winter','other')),null)
  assert.equal(pocketLight(url.hash.replace('hour=2','hour=3')),null)
  assert.equal(pocketLight('#isle='+emptyPlan),null)
})

test('Seven Bells has one bell in each column, two benches, and room for the Mayor',()=>{
  const village=sevenBells()
  const objects=type=>plots.filter((p,i)=>tile(village.plan,i).type===type)
  const bells=objects('bell').sort((a,b)=>a.col-b.col)
  assert.deepEqual(bells.map(b=>b.col),[-3,-2,-1,0,1,2,3])
  assert.equal(bellNotes.length,bells.length)
  assert.ok(bellNotes.every(([,hz],i)=>!i||hz>bellNotes[i-1][1]))
  assert.equal(objects('bench').length,2)
  assert.ok(objects('grass').length)
  const link=new URL(pocketLink(village,'https://example.test/',{hour:1,season:'summer'}))
  assert.deepEqual(readPocket(link.hash),village)
  assert.deepEqual(pocketLight(link.hash),{hour:1,season:'summer'})
})
