import { test } from 'node:test'
import assert from 'node:assert/strict'
import { winterPeople, winterRoll, bySnowId } from '../src/app/snowfolk.js'
import { ports } from '../src/app/places.js'
import { concertina, winterPortrait } from '../src/app/snow-prints.js'
import { SNOWFOLK } from '../src/fable/winter.js'

test('every guide entry leads to one winter resident on a different island',()=>{
  const cast=[...SNOWFOLK,{id:'mayor',island:'pocket',name:'The Mayor'}]
  assert.equal(winterPeople.length,cast.length)
  assert.equal(new Set(winterPeople.map(p=>p.island)).size,cast.length)
  for(const {id,island,name} of cast){
    const resident=bySnowId(id)
    assert.equal(resident.name,name.replace("'","’"))
    assert.equal(resident.island,island)
    assert.ok(ports[island])
    assert.ok(resident.note)
  }
})

test('the winter roll preserves the order of first meetings and rejects bad records',()=>{
  assert.deepEqual(winterRoll(['mayor',null,'captain','mayor','__proto__',1]),['mayor','captain'])
  assert.deepEqual(winterRoll('captain'),[])
  assert.deepEqual(winterRoll(),[])
})

test('the folding sheet follows the order of the notes and each portrait has its art',()=>{
  const paper=concertina()
  assert.match(paper,/width="3280" height="2320"/)
  assert.doesNotMatch(paper,/undefined|NaN|<script|&(?!(?:amp|lt|gt);)/)
  let prev=paper.indexOf('A borrowed thread')
  for(const person of winterPeople){
    const art=winterPortrait(person)
    assert.ok(art.includes(person.scarf))
    assert.doesNotMatch(art,/undefined|NaN/)
    assert.ok(paper.indexOf(person.name)>prev)
    prev=paper.indexOf(person.name)
  }
})
