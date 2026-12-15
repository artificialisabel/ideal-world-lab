import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three/webgpu'
import { framePair } from '../src/astra/winter-portrait.js'

const open={
  height:()=>2,
  safe:()=>true,
  cameraDistance:(a,b)=>a.distanceTo(b),
}
const friend={position:new Vector3(4,2,1),g:{rotation:{y:0}}}

test('an outdoor portrait steps around blocked ground, leaving the residents in place',()=>{
  const visitor=new Vector3(1,2,0)
  const view=framePair({...open,safe:x=>x<4},friend,[visitor])
  assert.equal(view.side,-1)
  assert.ok(view.feet.x<4)
  assert.ok(Math.abs(view.target.x-(view.feet.x+4)/2)<.0001)
  assert.deepEqual(friend.position.toArray(),[4,2,1])
  assert.deepEqual(visitor.toArray(),[1,2,0])
})

test('blocked lenses and cliffs leave the camera in solo portrait mode',()=>{
  assert.equal(framePair({...open,cameraDistance:()=>0},friend),null)
  assert.equal(framePair({...open,height:()=>4},friend),null)
})

test('the Harbor portrait looks over the flags and the Orchard stays inside the tree line',()=>{
  const jetty=framePair(open,{...friend,id:'captain'})
  const orchard=framePair(open,{...friend,id:'windfall'})
  assert.ok(jetty.elevation>.4)
  assert.ok(orchard.distance<3.6)
  assert.ok(orchard.azimuth<0)
})
