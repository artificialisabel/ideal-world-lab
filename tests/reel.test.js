import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arrangeReel, reelLength } from '../src/astra/reel.js'
import { firstTune } from '../src/app/tunes.js'

test('the band plays a complete eight bars for its own tune and visitor requests', () => {
  let signature
  for (const score of [null,firstTune.beats,'1111111111111111','8888888888888888']) {
    const {left,right,rate} = arrangeReel(112,score)
    const duration = 60/112*reelLength
    assert.equal(left.length,Math.round(rate*duration))
    assert.equal(right.length,left.length)
    assert.ok(left.every(x=>Math.abs(x)<1))
    assert.ok(right.every(x=>Math.abs(x)<1))
    const part=left.slice(0,rate)
    assert.ok(part.some(x=>Math.abs(x)>.1))
    assert.notDeepEqual(part,right.slice(0,rate))
    if(signature)assert.notDeepEqual(part,signature)
    else signature=part
  }
})
