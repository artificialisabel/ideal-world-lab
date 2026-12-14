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
