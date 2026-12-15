import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createNavigator } from '../src/astra/navigator.js'
import { patterns } from '../src/astra/kite-paper.js'

test('Astra can wear each kite fabric color and a numeric aircraft livery',()=>{
  const avatar=createNavigator()
  for(const color of [...patterns.map(p=>p[5]),0x288844]){
    avatar.setScarf(color)
    const expected=typeof color==='string'?color.slice(1):color.toString(16)
    const cloth=[]
    avatar.group.traverse(piece=>{
      if(piece.material?.color.getHexString()===expected)cloth.push(piece)
    })
    assert(cloth.length>=3,'the neck and both tails should match '+expected)
  }
})
