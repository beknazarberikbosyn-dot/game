import test from 'node:test'
import assert from 'node:assert/strict'
import {giant,articulate} from '../src/machines.js'
import {World,tick} from '../src/world.js'
test('plant, swing, step over and crushing keep both leg lengths and one impact per step',()=>{
 const g=giant('test',0,288)
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 let impacts=0,prior
 g.vx=15
 for(let i=0;i<216*10;i++){
   g.clock=i*tick;g.x=g.vx*g.clock
   g.high=i>800;g.stomp=i>1700?.7:0
   articulate(g,tick,()=>impacts++)
   for(const {hip,knee,ankle} of g.feet){
     assert.ok(Math.abs(dist(hip,knee)-64)<1e-6)
     assert.ok(Math.abs(dist(knee,ankle)-64)<1e-6)
     assert.ok(ankle[1]<=-19+1e-6)
   }
   const planted=g.feet[Math.floor(i/216)%2?0:1].ankle[0]+g.x
   if(i%216)assert.ok(Math.abs(planted-prior)<1e-6)
   prior=planted
 }
 assert.equal(impacts,10)
})
test('airships fly nose first independently of the camera and set cargo on the ground',()=>{
 const w=new World(5,()=>{})
 w.cinematic('arrival')
 for(let i=0;i<940;i++){
   w.cam=i%2?10:650;w.update(tick,{},{})
   for(const a of w.fleet.ships)assert.ok(a.vx*a.face>=0)
 }
 for(const a of w.fleet.ships){
   assert.equal(a.drop,1)
   assert.equal(a.cargo.y,259)
 }
})
import {spatial} from '../src/audio.js'
test('sound pans toward its source and decays symmetrically with distance',()=>{
 const a=spatial(10,200),b=spatial(390,200)
 assert.equal(a.pan,-b.pan)
 assert.equal(a.volume,b.volume)
 assert.ok(a.volume<spatial(180,200).volume)
})
test('camera pans towards the convoy without moving the player',()=>{
 const w=new World(5,()=>{})
 w.p.x=1634;w.cinematic('arrival')
 for(let i=0;i<470;i++)w.update(tick,{},{})
 assert.ok(w.lens.y<180&&w.lens.zoom>1)
 assert.equal(w.p.x,1634)
})
