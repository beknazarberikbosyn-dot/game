import test from 'node:test'
import assert from 'node:assert/strict'
import {World,tick} from '../src/world.js'
test('residents keep their routines offscreen, then evacuate to specific destinations',()=>{
 const w=new World(5,()=>{})
 const {villagers,dropped}=w.people
 const simulate=n=>{for(let i=0;i<n*120;i++)w.update(tick,{},{})}
 simulate(2)
 assert.ok(villagers[0].x!==villagers[0].home)
 assert.ok(new Set(villagers.map(a=>a.type)).size>=10)
 assert.ok(w.people.voice)
 w.cinematic('arrival')
 simulate(2)
 assert.ok(villagers.some(a=>a.route==='notice'))
 simulate(8)
 assert.ok(dropped.length)
 for(const a of villagers){
   assert.ok(!a.active)
   assert.ok(Math.abs(a.refuge-a.x)<1)
 }
})
