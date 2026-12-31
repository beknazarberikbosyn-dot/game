"""Bake Flock's poses with Chromium. Start the local game server first."""
import base64
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as api:
    browser = api.chromium.launch(
        executable_path=os.getenv("CHROME", "/usr/bin/chromium")
    )
    page = browser.new_page()
    base = os.getenv("GAME_URL", "http://127.0.0.1:3000/").rstrip("/")
    page.goto(base + "/style.css")
    png = page.evaluate("""async()=>{
    const {figure,atlasMoves}=await import('./src/figure.js')
    const sheet=document.createElement('canvas')
    sheet.width=32*112
    sheet.height=atlasMoves.length*96*2
    const c=sheet.getContext('2d')
    for(const id of [14,0])atlasMoves.forEach((pose,row)=>{
      for(let i=0;i<32;i++){
        const cycle=row<2
        const u=i/(cycle?32:31)
        c.save()
        c.translate(112*i+53,96*(row+(id===0?atlasMoves.length:0))+88)
        figure(c,id,pose,u*Math.PI/4,cycle?u*2*Math.PI:u)
        c.restore()
      }
    })
    return sheet.toDataURL().split(',')[1]
    }""")
    Path("assets/motion.png").write_bytes(base64.b64decode(png))
    browser.close()
