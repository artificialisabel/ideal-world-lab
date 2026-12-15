import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeFlight} from '../src/app/kite-motion.js'

test('a kite can reach every light on three courses with a single tap per light',()=>{
  for(const aspect of [.45,1.6,2.25])for(const reduced of [false,true]){
    const flight=makeFlight(reduced)
    for(let lap=0;lap<3;lap++){
      let catches=0
      for(let step=0;step<5;step++){
        flight.update(1/60,aspect)
        flight.steer(flight.goal.x,flight.goal.y)
        for(let j=0;j<16;j++)if(flight.update(.1,aspect))catches++
        assert.equal(flight.score,step+1)
      }
      assert.equal(catches,5)
      flight.restart()
      assert.equal(flight.score,0)
    }
  }
})
test('a long frame does not destabilize the kite or blow it away from the pilot',()=>{
  const flight=makeFlight()
  flight.steer(-1,3)
  for(let i=0;i<36;i++)flight.update(8,.5)
  assert(flight.travel.x>.05 && flight.travel.y<.7)
})
