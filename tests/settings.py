"""Exercise saved preferences and a new-game cancellation in real time."""

import os
from playwright.sync_api import sync_playwright

with sync_playwright() as api:
    browser = api.chromium.launch(
        executable_path=os.getenv("CHROME", "/usr/bin/chromium")
    )
    page = browser.new_page(viewport={"width": 1152, "height": 648})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
    page.set_default_timeout(6500)
    page.get_by_text("Настройки").click()
    page.locator("select").first.select_option("2")
    page.locator("select").nth(1).select_option("1.1")
    page.locator(".bind b").first.click()
    page.keyboard.press("d")
    assert page.locator(".bind b").all_text_contents()[:2] == ["D", "A"]
    page.keyboard.press("Escape")
    sound = page.locator("#utils button").first
    sound.click()
    page.reload()
    page.wait_for_selector("h1")
    assert page.locator("canvas").get_attribute("width") == "1280"
    assert sound.get_attribute("aria-pressed") == "false"
    sound.click()
    page.get_by_text("Новая игра").click()
    page.locator(".book").first.click()
    page.wait_for_selector("#goal")
    assert "D / A" in page.inner_text("#goal")
    page.wait_for_timeout(1200)
    saved = page.evaluate('localStorage["GAME.save"]')
    page.keyboard.press("Escape")
    page.get_by_text("Главное меню").click()
    page.get_by_text("Новая игра").click()
    page.locator(".book").first.click()
    page.get_by_role("button", name="Назад").click()
    assert page.locator(".book").count() == 4
    assert saved and saved == page.evaluate('localStorage["GAME.save"]')
    assert not errors, errors
    print("Passed: mouse, sound toggle, key swap, resolution, pause and cancel")
    browser.close()
