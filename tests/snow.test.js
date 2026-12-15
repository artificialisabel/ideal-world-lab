import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wrapSnow } from '../src/astra/snow.js'

test('a snowflake remains in the same spot as the camera moves, except at the limits of the field',()=>{
  for(const span of [19,62]){
    for(const camera of [-237,-30,-3,0,19,439]){
      const here=wrapSnow(24-camera,span)
      assert(here>=-span*.5 && here<span*.5)
      assert.equal(wrapSnow(24-camera+span*40,span),here)
      if(here>1-span*.5)assert.equal(wrapSnow(24-camera-1,span)+1,here)
    }
  }
})
