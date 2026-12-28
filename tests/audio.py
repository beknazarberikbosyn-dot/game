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
          audio.event('tread',{k:1,x:200})
          const output=await ctx.startRendering()
          const energy=i=>output.getChannelData(i).reduce((a,b)=>a+b*b,0)
          if(!(energy(1)>energy(0)&&energy(0)>0))throw Error('panning')
          return Object.keys(clips).length+' cues and stereo render passed'
        }"""),
        )
    browser.close()
