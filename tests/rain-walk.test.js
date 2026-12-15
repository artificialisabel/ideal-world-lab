import { test } from 'node:test'
import assert from 'node:assert/strict'
import { meadowPath, walkMeadow, rainAction } from '../src/astra/rain-walk.js'

const spot={x:-18,z:1}
const heart=meadowPath(spot,()=>true)
test('the flower trail fits the available lawn and never crosses a blocked patch',()=>{
  assert.equal(heart.length,129)
  assert.ok(Math.abs(heart[0].x-heart.at(-1).x)<1e-6)
  assert.ok(Math.abs(heart[0].z-heart.at(-1).z)<1e-6)
  assert.ok(heart.some(p=>p.z>5))
  const short=meadowPath(spot,(_x,z)=>Math.abs(z)<4.9)
  assert.equal(short.length,129)
  assert.ok(short.every(p=>Math.abs(p.z)<4.9))
  assert.deepEqual(meadowPath(spot,()=>false),[])
})

test('a late start still finishes at the notch of the heart before the rainbow',()=>{
  for(const rain of [.52,.65,1]){
    const slow=walkMeadow(heart,rain),fast=walkMeadow(heart,rain)
    let a,b
    for(let i=0;i<15*48*rain;i++){
      a=slow(1/15)
      for(let j=0;j<8;j++)b=fast(1/120)
      assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<1e-6)
      if(a.done)break
    }
    assert.ok(a.done)
    assert.equal(a.x,heart.at(-1).x)
    assert.equal(a.z,heart.at(-1).z)
  }
})

test('each photograph is offered only when its subject is in view',()=>{
  const walk={rainWalk:{wait:6,path:heart,rainbow:null}}
  const cloud={state:'waiting',rain:1}
  assert.equal(rainAction(walk,cloud).id,'meet-cloud')
  cloud.state='following'
  assert.equal(rainAction(walk,cloud).id,'heart-walk')
  walk.goTo='rain-path'
  assert.equal(rainAction(walk,cloud),null)
  walk.goTo=null
  Object.assign(walk.rainWalk,{loop:true,finished:true})
  assert.equal(rainAction(walk,cloud).id,'flower-card')
  cloud.rain=.06
  assert.equal(rainAction(walk,cloud),null)
  cloud.state='leaving'
  walk.rainWalk.rainbow=3
  assert.equal(rainAction(walk,cloud).id,'rainbow-card')
  walk.rainWalk.rainbow=15
  assert.equal(rainAction(walk,cloud),null)
})
