"""Run with Python Playwright against a local build served at the URL argument."""
import shutil
import sys
from playwright.sync_api import sync_playwright

root = sys.argv[1].rstrip("/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    for lang in "ar en ur fr es tr id".split():
        home = f"{root}/{lang}/"
        page = browser.new_page(viewport={"width": 1360, "height": 920})
        page.goto(home, wait_until="domcontentloaded")
        doors = page.locator(".vp[data-vp]")
        assert doors.count() == 9 and page.locator(".vp-all").get_attribute("href") == f"/{lang}/browse/"
        research = page.locator('a[data-vp="research"]')
        research.hover()
        page.wait_for_timeout(800)
        assert research.locator(".left").evaluate("e => getComputedStyle(e).transform !== 'none'")
        research.click()
        page.locator(".v-cta").click()
        page.wait_for_timeout(1000)
        assert page.locator("#path").bounding_box()["y"] >= page.locator("header.topbar").bounding_box()["height"] - 1
        page.goto(home, wait_until="domcontentloaded")
        page.locator(".vp.is-last[data-vp=research]").wait_for()
        page.locator("[data-vp-reset]").click()
        assert not page.locator(".vp.is-last").count()
        page.emulate_media(color_scheme="dark", reduced_motion="reduce")
        page.set_viewport_size({"width": 360, "height": 800})
        for href in doors.evaluate_all("els => els.map(e => e.href)"):
            page.goto(href, wait_until="domcontentloaded")
            assert page.locator(".v-pill").count() == 9
            assert page.locator(".v-door .room .leaf").count() == 2
            assert page.locator(".v-steps a").count() >= 3
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), href
            if href.endswith("/new/"):
                assert page.locator('a[href*="who-was-sulayman-prophet/"]').count()
        page.close()
        print(lang, "passed", flush=True)
    browser.close()
