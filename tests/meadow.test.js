import { test } from 'node:test'
import assert from 'node:assert/strict'
import { meadowDesigns, meadowHash, readMeadow, traceMeadow, validTrail } from '../src/app/meadow.js'
import { walkMeadow, meadowBounds } from '../src/astra/rain-walk.js'

const lawn={x:-18,z:1}
test('each flower trail can be visited with just a link and walked during one shower',()=>{
  for(const marks of Object.values(meadowDesigns())){
    const hash=meadowHash(marks)
    assert.ok(hash.startsWith('#meadow='))
    const saved=readMeadow(new URL('https://example.test/'+hash).hash)
    assert.deepEqual(saved,marks)
    const points=traceMeadow(saved,lawn,()=>true)
    assert.equal(points.length,marks.length)
    const walk=walkMeadow(points,.86)
    assert.equal(walk(.1).done,false)
    assert.equal(walk(29).done,true)
  }
})
test('a trail link accepts only bounded grid points and reasonable distances',()=>{
  for(const hash of ['#meadow','#meadow=','#meadow=ABC','#meadow=AA_!','#meadow=<script>','#meadow=AAAA','#meadow=AA__','#meadow='+'Af'.repeat(161)]){
    assert.equal(readMeadow(hash),null,hash)
  }
  for(const points of [null,[[]],[[63,41]],[[0,0],[64,41]],[[0,0],[0,42]],[[1.5,0],[40,10]],Array(6).fill([[0,0],[63,41]]).flat()]){
    assert.equal(validTrail(points),false)
    assert.equal(meadowHash(points),null)
  }
})
test('every segment is checked for clear ground, even on long straight strokes',()=>{
  const marks=[[0,0],[63,41]]
  assert.deepEqual(traceMeadow(marks,lawn,(_x,z)=>Math.abs(z)>.14),[])
  const path=traceMeadow(marks,lawn,(_x,z)=>Math.abs(z)<4.2)
  assert.equal(path.length,2)
  assert.ok(path[0].x>path[1].x)
  assert.ok(path[0].z<path[1].z)
  assert.ok(path[1].z<4.2)
})

test('the view follows an off-centre design and measures its width across the lawn',()=>{
  const path=traceMeadow([[0,0],[0,4],[36,4]],lawn,()=>true)
  const {x,z,width,height}=meadowBounds(path)
  assert.ok(x>lawn.x-2&&z<lawn.z-1)
  assert.ok(Math.abs(width-5.4)<1e-6)
  assert.ok(Math.abs(height-.6)<1e-6)
})
