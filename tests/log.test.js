import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadLog, refreshLog, saveLog } from '../src/app/places.js'

test('a flight checkpoint in an older tab preserves newly loaded cargo and a drawn chart', () => {
  const entries=new Map()
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value),
  }})
  try {
    const pilot=loadLog(),postmaster=loadLog()
    postmaster.cargo='seeds'
    postmaster.chart={name:'Northbound',points:[0,2,3]}
    postmaster.lit.push('orchard')
    saveLog(postmaster)
    pilot.checkpoint={mode:'flight',island:'haven',pos:[11,18,9],course:'archive'}
    pilot.discoveries.push('haven-well')
    saveLog(pilot)
    const saved=loadLog()
    assert.equal(saved.cargo,'seeds')
    assert.deepEqual(saved.chart,postmaster.chart)
    assert.deepEqual(saved.lit,['orchard'])
    assert.deepEqual(saved.discoveries,['haven-well'])
    assert.equal(saved.checkpoint.course,'archive')
    postmaster.cargo=null
    postmaster.delivered.push('seeds')
    saveLog(postmaster)
    refreshLog(pilot)
    assert.equal(pilot.cargo,null)
    assert.deepEqual(pilot.delivered,['seeds'])
    assert.equal(pilot.checkpoint.course,'archive')
  } finally {
    delete globalThis.localStorage
  }
})

test('two walks keep both sets of greetings and the latest caption choice', () => {
  let storage = JSON.stringify({voices:[null, 42, 'haven-pim/Hello', 'haven-pim/Hello']})
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:()=>storage, setItem:(key,value)=>{storage=value},
  }})
  try {
    const harbor = loadLog(), orchard = loadLog()
    assert.deepEqual(harbor.voices, ['haven-pim/Hello'])
    harbor.captions = true
    harbor.voices.push('haven-pim/Good morning')
    saveLog(harbor)
    orchard.voices.push('orchard-fig/Come up the stairs')
    saveLog(orchard)
    refreshLog(harbor)
    assert.equal(orchard.captions, true)
    assert.deepEqual(harbor.voices, ['haven-pim/Hello', 'haven-pim/Good morning', 'orchard-fig/Come up the stairs'])
    assert.deepEqual(harbor.voices, loadLog().voices)
  } finally {
    delete globalThis.localStorage
  }
})

test('a walk in another tab cannot undo an errand delivery or discard the next object', () => {
  let storage = JSON.stringify({errands:['unknown'], carrying:'missing'})
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:()=>storage, setItem:(key,value)=>{storage=value},
  }})
  try {
    const sender = loadLog()
    assert.equal(sender.carrying, null)
    assert.deepEqual(sender.errands, [])
    sender.carrying='hat'
    saveLog(sender)
    const walker = loadLog()
    walker.errands.push('hat')
    walker.carrying='kite'
    saveLog(walker)
    sender.sound=true
    saveLog(sender)
    assert.equal(loadLog().carrying,'kite')
    assert.deepEqual(loadLog().errands,['hat'])
    sender.errands.push('kite')
    saveLog(sender)
    assert.equal(loadLog().carrying,null)
  } finally {
    delete globalThis.localStorage
  }
})
