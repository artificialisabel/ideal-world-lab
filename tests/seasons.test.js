import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three/webgpu'
import { seasonClock } from '../src/app/seasons.js'
import { northernPassage } from '../src/astra/northern-passage.js'

test('spring and autumn use distinct sets of colours even with instantaneous transitions',()=>{
  for(const dt of [.03,2]){
    let autumn=0,spring=0,snow=0
    const world={
      setBlossom(v){assert.equal(autumn,0);spring=v},
      setAutumn(v){assert.equal(spring,0);autumn=v},
    }
    const move=seasonClock('spring',world)
    assert.equal(spring,1)
    for(const [season,expected] of [['autumn',[0,1,0]],['spring',[1,0,0]],['winter',[0,0,1]],['summer',[0,0,0]]]){
      for(let i=0;i<80;i++)snow=move(season,dt)
      assert.deepEqual([spring,autumn,snow],expected)
    }
  }
})

test('northern passage stays inside flight limits and reaches Starfall from the north',()=>{
  const state={pos:new Vector3()}
  const path=northernPassage()
  path.advance(state,0)
  for(let i=0;i<3000;i++){
    const old=state.pos.clone()
    const done=path.advance(state,.02)
    assert.ok(old.distanceTo(state.pos)<.27)
    assert.ok(state.pos.y>39&&state.pos.y<89)
    assert.ok(Math.abs(state.bank)<=.41)
    if(done)break
  }
  assert.equal(path.remaining,0)
  assert.deepEqual(state.pos.toArray().map(Math.round),[117,46,-28])
})
