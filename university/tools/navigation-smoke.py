"""Run against a local university preview with Python Playwright and Chromium.
Optional second URL runs the museum checks against a local museum build too.
"""
import shutil
import sys
from playwright.sync_api import sync_playwright

LANGS = "en ar ur es fr id tr".split()


def check_target(page, selector):
    page.wait_for_function("""sel => {
      const target = document.querySelector(sel);
      if (!target) return false;
      const gap = target.getBoundingClientRect().top -
        parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      return Math.abs(gap) < 3;
    }""", arg=selector)


def university(page, root, lang):
    base = f"{root}/{lang}"
    course = base + "/courses/QUR401/"
    page.goto(course + "07-01/")
    page.wait_for_function("document.querySelector('[data-ex-count]').textContent.length > 0")
    page.evaluate("document.fonts.ready")
    steps = page.locator(".steps .step")
    assert steps.count() and all(link.get_attribute("aria-label") for link in steps.all())
    for width in [320, 390, 1024, 1726]:
        page.set_viewport_size({"width": width, "height": 930})
        page.wait_for_timeout(150)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (lang, width, "page")
        assert page.locator(".steps").evaluate("el => el.clientWidth > 150"), (lang, width, "steps")
        if width == 390:
            page.locator(".nav-toggle").click()
            page.keyboard.press("Escape")
            assert page.locator(".nav-toggle").get_attribute("aria-expanded") == "false"
            assert page.locator(".nav-toggle").evaluate("e => e === document.activeElement")
            page.locator('[data-toggle="right"]').click()
            page.locator(".studio.show-right").wait_for()
            page.keyboard.press("Escape")
    page.mouse.move(850, 650)
    last = page.evaluate("scrollY")
    for _ in range(12):
        page.mouse.wheel(0, 40)
        page.wait_for_function("y => scrollY > y", arg=last)
        page.wait_for_timeout(120)
        pos = page.evaluate("scrollY")
        assert pos > last, (lang, last, pos)
        last = pos
    for selector, target in [(".step", "#s-turn"), (".lo a", "#s-summary"), (".step", "#s-before")]:
        page.locator(f'{selector}[href="{target}"]').click()
        check_target(page, target)
        page.wait_for_timeout(300)
        check_target(page, target)
    page.goto(course)
    page.goto(course + "07-01/")
    page.locator('.lh a[href="#s-before"]').wait_for()
    citation = page.locator("a.cite").last
    if citation.count():
        citation.evaluate("el => el.scrollIntoView({block: 'center', behavior: 'instant'})")
        before = page.evaluate("scrollY")
        citation.click()
        page.locator(".st-right li.cited").wait_for()
        assert page.evaluate("scrollY") == before
        assert page.evaluate("""() => {
            const target = document.querySelector('.st-right li.cited');
            return target === document.activeElement && target.getBoundingClientRect().top < innerHeight;
        }""")
        page.keyboard.press("Escape")
        assert citation.evaluate("a => a === document.activeElement")
    page.goto(course + "#modules")
    check_target(page, "#modules")
    for width in [1726, 390, 320]:
        page.set_viewport_size({"width": width, "height": 844})
        assert page.locator(".course-side").evaluate("e => e.scrollWidth <= e.clientWidth + 1"), (lang, width, "sidebar")
    page.goto(base + "/explore/")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (lang, "explorer")
    page.goto(base + "/search/")
    page.locator("[data-q]").fill("QUR401")
    page.wait_for_url("**/?q=QUR401")
    page.locator("[data-q]").fill("")
    page.wait_for_url("**/search/")


def museum(page, root, lang):
    page.goto(f"{root}/{lang}/support/")
    for width, height in [(1726, 930), (390, 844), (320, 620), (844, 390)]:
        page.set_viewport_size({"width": width, "height": height})
        if width < 1000:
            page.locator("#menu-btn").click()
            assert page.evaluate("document.activeElement.tagName === 'SUMMARY'")
            page.keyboard.press("Escape")
            assert page.evaluate("document.activeElement.id === 'menu-btn'")
        page.locator('footer a[href$="#ways-h"]').first.click()
        check_target(page, "#ways-h")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        for test, root in zip([university, museum], sys.argv[1:] or ["http://localhost:8686"]):
            for lang in LANGS:
                tab = browser.new_page(viewport={"width": 1726, "height": 930})
                test(tab, root.rstrip("/"), lang)
                print(test.__name__, lang, "passed", flush=True)
                tab.close()
        browser.close()
