"""End-to-end browser check using public controls, accelerated frame clock."""

import os
from playwright.sync_api import sync_playwright

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
with sync_playwright() as api:
    browser = api.chromium.launch(
        executable_path=os.getenv("CHROME", "/usr/bin/chromium"), args=["--no-sandbox"]
    )
    page = browser.new_page(
        viewport={"width": 960, "height": 540}, reduced_motion="reduce"
    )
    page.set_default_timeout(4500)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.add_init_script("""
      let clock=0,queue=[];
      performance.now=()=>clock;
      window.requestAnimationFrame=cb=>queue.push(cb);
      window.advance=ms=>{
        for(let left=ms;left>0;left-=100){
          clock+=Math.min(100,left);
          const frames=queue; queue=[];
          for(const frame of frames)frame(clock);
        }
      };
    """)

    def wait(ms):
        page.evaluate("ms=>advance(ms)", ms)

    def click(label):
        page.get_by_role("button", name=label, exact=True).dispatch_event("click")

    def shot(name):
        if os.getenv("SHOTS"):
            page.screenshot(path="/tmp/" + name + ".jpg")

    def stage(n):
        val = page.evaluate('JSON.parse(localStorage["GAME.save"]).stage')
        assert val == n, (n, val, page.inner_text("main"), errors)

    def tap(key="e"):
        page.keyboard.press(key)
        wait(50)

    def walk(ms, key="d", run=False):
        if run:
            page.keyboard.down("Shift")
        page.keyboard.down(key)
        wait(ms)
        page.keyboard.up(key)
        if run:
            page.keyboard.up("Shift")
        wait(150)

    def jump():
        page.keyboard.down("Space")
        wait(450)
        page.keyboard.up("Space")

    def use(count=1):
        for _ in range(count):
            tap()

    page.goto(url)
    page.wait_for_selector(".home h1", state="attached")
    assert page.get_by_text("Продолжить").is_disabled()
    click("Настройки")
    shot("settings")
    page.locator("select").last.select_option("1")
    click("Back")
    click("New game")
    page.wait_for_timeout(420)
    for b in page.locator(".book.lock").all():
        b.dispatch_event("click")
    assert page.locator("#hud").is_hidden()
    page.locator(".book").first.dispatch_event("click")
    page.wait_for_timeout(450)
    wait(800)
    walk(1300)
    use()
    wait(5100)
    use(2)
    stage(1)
    page.reload()
    click("Continue")
    page.wait_for_timeout(450)
    wait(700)
    assert "wall" in page.inner_text("#goal")
    page.keyboard.down("d")
    wait(2400)
    jump()
    wait(2750)
    page.keyboard.up("d")
    wait(200)
    shot("village")
    use(4)
    stage(2)
    walk(4100)
    use()
    wait(1850)
    stage(3)
    wait(3600)
    walk(1800)
    shot("room")
    use(7)
    stage(4)
    walk(1950)
    use()
    wait(1850)
    stage(5)
    walk(3200)
    use()
    wait(6050)
    shot("airships")
    wait(6200)
    stage(6)
    walk(3200, "a")
    use()
    wait(1850)
    use(3)
    wait(12100)
    shot("awake")
    wait(16100)
    shot("escape")
    wait(13200)
    stage(7)
    tap("Escape")
    click("Main menu")
    click("Continue")
    page.wait_for_timeout(450)
    page.keyboard.down("Shift")
    page.keyboard.down("d")
    # Run and jump over both ruined walls on a fresh patrol cycle.
    for i in range(9):
        jump()
        wait(405)
        if i == 0:
            shot("giant")
    page.keyboard.up("d")
    page.keyboard.up("Shift")
    wait(450)
    use()
    wait(6450)
    shot("magic")
    wait(11700)
    stage(8)
    walk(1300)
    use(10)
    wait(5100)
    stage(9)
    walk(4500)
    use(6)
    wait(7750)
    shot("river")
    wait(8400)
    stage(10)
    walk(1100)
    use(3)
    wait(22200)
    stage(11)
    assert "WOLF" in page.inner_text("#subtitle")
    tap()
    stage(12)
    wait(49300)
    stage(13)
    assert "Punch" in page.inner_text("#subtitle")
    for keys in [["e"], ["Shift"], ["Space", "e"], ["c", "e"], ["q"], ["r", "e"]]:
        for key in keys:
            tap(key)
        wait(3200)
    assert "6 / 15" in page.inner_text("#goal")
    direction = "d"
    page.keyboard.down(direction)
    for i in range(200):
        kills = int(page.inner_text("#goal").split("◆")[1].split("/")[0])
        if kills >= 12:
            next_direction = "d" if (i // 8) % 2 else "a"
            if direction != next_direction:
                page.keyboard.up(direction)
                direction = next_direction
                page.keyboard.down(direction)
        page.keyboard.press("q")
        if kills < 12:
            page.keyboard.press("e")
        wait(350)
        if "15 / 15" in page.inner_text("#goal"):
            break
    page.keyboard.up(direction)
    wait(8000)
    stage(14)
    assert "To be continued" in page.inner_text("#subtitle")
    tap()
    assert page.locator(".home").count() == 1
    assert not errors, errors
    print(
        "Passed: menus, locks, language, reload, all stages via controls, customs fight and epilogue"
    )
    browser.close()
