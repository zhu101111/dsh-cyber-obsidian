import {test} from 'node:test'
import assert from 'node:assert/strict'
import {whaleTask} from '../lib/index.mjs'

test('only a completed turn records success',()=>{
  const active=whaleTask.apply(null,{seq:1,type:'turn/start'})
  assert.equal(active.phase,'running')
  assert.equal(whaleTask.apply(active,{type:'message'}),active)
  for (const reason of ['completed',{kind:'completed'},'failed','cancelled',null,undefined]){
    const result=whaleTask.apply(active,{seq:2,type:'turn/end',data:{reason}})
    assert.equal(result.phase,(reason?.kind??reason)==='completed'?'completed':'stopped')
    assert.equal(whaleTask.stateSchema.parse(result),result)
  }
})
