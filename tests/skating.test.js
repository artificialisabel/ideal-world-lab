import { test } from 'node:test'
import assert from 'node:assert/strict'
import { figureEight, glide } from '../src/astra/skating.js'

test('both loops join at the middle and keep arms and skates off the bank',()=>{
  const pond={center:{x:-11.5,z:10.5},radius:3.6}
  for(let i=0;i<=800;i++){
    const at=figureEight(i/100,pond)
    const d=Math.hypot(at.x-pond.center.x,at.z-pond.center.z)
    assert.ok(d<pond.radius-.9)
    if(i%400===0)assert.ok(d<1e-6)
    if(i%200===0&&i%400!==0)assert.ok(d>1.6)
    const after=figureEight(i/100+.00001,pond)
    assert.ok(Math.abs((after.x-at.x)/.00001+Math.sin(at.yaw)*at.speed)<.001)
    assert.ok(Math.abs((after.z-at.z)/.00001+Math.cos(at.yaw)*at.speed)<.001)
  }
})

test('the distance travelled on ice stays stable at different frame rates',()=>{
  function run(n){
    const v={x:0,z:0}
    let x=0,z=0
    for(let i=0;i<n*3;i++){
      const next=glide(v,0,i<n?3.6:0,1/n)
      x+=next.x;z+=next.z
    }
    assert.equal(x,0)
    assert.ok(z>3.5&&z<5.2)
    assert.ok(Math.abs(v.z)<.06)
    return z
  }
  assert.ok(Math.abs(run(10)-run(120))<1e-6)
})
