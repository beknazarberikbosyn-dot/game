"""Decode both distributions, check every cue and render a spatial footfall."""

import os
from playwright.sync_api import sync_playwright

with sync_playwright() as api:
    browser = api.chromium.launch(
        executable_path=os.getenv("CHROME", "/usr/bin/chromium")
    )
    page = browser.new_page()
    for name in ("", "GAME.html"):
        page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/") + name)
        page.wait_for_selector("h1")
        print(
            name or "modules",
            page.evaluate("""async()=>{
          const prefix=window.gameAudio?'game/':'./src/'
          const load=name=>import(prefix+name+(window.gameAudio?'':'.js'))
          const {Audio}=await load('audio')
          const {clips}=await load('clips')
          const audio=new Audio({muted:false})
          const ctx=audio.ctx=new OfflineAudioContext(2,64000,32000)
          audio.fx=ctx.destination
          await audio.loadBank()
          const data=audio.bank.getChannelData(0)
          for(const [key,[start,len]] of Object.entries(clips)){
            const end=Math.round((start+len)*32000)
            if(end>data.length||!data.subarray(Math.round(start*32000),end).some(x=>Math.abs(x)>.01))throw Error(key)
          }
          // Every recorded event has to resolve to a clip, not to the synthesiser.
          const played=[],{sample,tone}=audio
          audio.sample=key=>{if(!clips[key])throw Error('no clip '+key);played.push(key)}
          audio.tone=()=>{throw Error('synthesised')}
          for(const id of ['tread','step','foot','land','jump','page','use','jar','chip','break','impact','rumble','alarm','servo','caught','water','bucket','river','arrival','hatch','roots','mages','letter','crush','murmur','flock','farewell'])
            for(let i=0;i<4;i++)audio.event(id,{k:1,x:0})
          for(const key of Object.keys(clips))
            if(!played.includes(key)&&!['village','brook','depth','engines','ruins','panic'].includes(key))throw Error('unused '+key)
          Object.assign(audio,{sample,tone})
          audio.event('tread',{k:1,x:200})
          const output=await ctx.startRendering()
          const energy=i=>output.getChannelData(i).reduce((a,b)=>a+b*b,0)
          if(!(energy(1)>energy(0)&&energy(0)>0))throw Error('panning')
          return Object.keys(clips).length+' cues and stereo render passed'
        }"""),
        )
    browser.close()
