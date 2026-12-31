"""Exercise the live modules across frame rates without modifying the game."""

import os
from playwright.sync_api import sync_playwright

with sync_playwright() as api:
    b = api.chromium.launch(executable_path=os.getenv("CHROME", "/usr/bin/chromium"))
    page = b.new_page(viewport={"width": 960, "height": 540})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000"))
    page.wait_for_selector("h1")
    page.evaluate("""async()=>{
 const {World,tick,snapshot,valid}=await import('./src/world.js')
 const {renderer,images}=await import('./src/render.js')
 const {Customs}=await import('./src/customs.js')
 const {rail}=await import('./src/rail.js')
 const draw=renderer(document.querySelector('canvas'))
 document.querySelector('#menu').hidden=true
 const outcomes=[]
 for(const fps of [30,60,120]){
  const w=new World(0,()=>{})
  for(let i=0;i<fps;i++){
   for(let j=0;j<120/fps;j++)w.update(tick,{right:true},{})
   draw(w)
  }
  outcomes.push([w.p.x,w.p.y,w.p.state,w.p.phase])
 }
 if(new Set(outcomes.map(JSON.stringify)).size!==1)throw Error('frame dependence')
 for(let s=0;s<12;s++){
   if(!valid(snapshot(s)))throw Error('save '+s)
   const w=new World(s,()=>{})
   w.update(tick,{},{})
   draw(w)
 }
 window.train=(s,sec,move)=>{
   if(!valid(snapshot(s)))throw Error('save '+s)
   const w=new Customs(s,()=>{})
   if(move!==null){
     w.foes=[]
     w.kills=12
     w.lesson=-1
     w.spawn()
     if(move==='platform'){
       w.inside=false
       w.p.x=861
       rail(document.querySelector('canvas'),w,images,0)
       return
     }
     w.foes[0].x=179
     w.foes[1].x=310
     w.p.x=move===4?430:366
     if(move===2)w.air=.4
     w.attack(move)
   }
   for(let i=0;i<sec*120;i++)w.update(tick,{},{})
   rail(document.querySelector('canvas'),w,images,0)
 }
 window.bench=async s=>{
   const canvas=document.querySelector('canvas')
   canvas.width=1280
   canvas.height=720
   const w=new World(s,()=>{})
   if(s===7){w.p.x=1240;w.cam=940}
   const start=await new Promise(requestAnimationFrame)
   let frames=0,last=start,acc=0
   while(last-start<2500){
     const now=await new Promise(requestAnimationFrame)
     acc+=Math.min(.1,(now-last)/1000)
     while(acc>=tick){w.update(tick,{},{});acc-=tick}
     draw(w)
     frames++
     last=now
   }
   return (1000*frames/(last-start)).toFixed(1)
 }
 window.scene=(s,x,cut,sec)=>{
   const w=new World(s,()=>{})
   w.p.x=x
   w.cam=Math.max(0,Math.min(w.maxCam,x-300))
   if(cut==='dialogue'){
     for(let i=0;i<3;i++)w.interact()
   }else if(cut)w.cinematic(cut)
   for(let i=0;i<sec*120;i++)w.update(tick,{},{})
   draw(w)
 }
 }""")
    for name, params in {
        "bed": [3, 318, "dialogue", 2],
        "talk": [8, 1866, "dialogue", 2],
        "field": [0, 120, "", 1.5],
        "square": [1, 695, "", 3],
        "home": [3, 300, "", 3],
        "landing": [5, 1634, "arrival", 7],
        "attack": [6, 1280, "crush", 5.8],
        "ruin": [7, 310, "", 2],
        "spell": [7, 1530, "mages", 6],
        "father": [8, 1860, "", 1],
        "shore": [9, 2370, "river", 7],
        "wake": [6, 1280, "crush", 16],
        "last": [10, 3410, "end", 5],
    }.items():
        page.evaluate("args=>scene(...args)", params)
        if os.getenv("SHOTS"):
            page.screenshot(path="/tmp/" + name + ".png")
    for name, params in {
        "train": [12, 2, None],
        "depot": [12, 16, None],
        "passport": [12, 31, None],
        "draw": [13, 0, None],
        "platform": [13, 0, "platform"],
        "counter": [13, 0.41, 0],
        "catch": [13, 0.58, 2],
        "slam": [13, 1.08, 2],
        "cast": [13, 0.48, 4],
        "epilogue": [14, 1.5, None],
    }.items():
        page.evaluate("args=>train(...args)", params)
        if os.getenv("SHOTS"):
            page.screenshot(path="/tmp/" + name + ".png")
    if os.getenv("BENCH"):
        for stage in (0, 7):
            fps = page.evaluate("s=>bench(s)", stage)
            print(f"1280x720, stage {stage}, mean {fps} FPS")
    assert not errors, errors
    print("Rendered checkpoints and scenes, 30/60/120 Hz simulation matched")
    b.close()
