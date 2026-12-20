"""Run against the Vite dev server with POZ_TEST_URL and a local Chromium."""
import os
from playwright.sync_api import expect, sync_playwright

BASE = os.getenv("POZ_TEST_URL", "http://127.0.0.1:4196")

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.getenv("POZ_CHROMIUM"),
        args=["--no-sandbox", "--disable-dev-shm-usage",
              "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
    )
    page = browser.new_page(viewport={"width": 390, "height": 844}, locale="en-US",
                            permissions=["camera"])
    page.route("**/mediapipe-models/**", lambda route: route.abort())
    page.goto(BASE)
    page.evaluate("""async () => {
      const db = await import('/src/storage/db.ts');
      await db.saveSettings({...db.DEFAULT_SETTINGS, language:'en', onboardingCompleted:true});
    }""")
    page.reload()
    expect(page.locator("article img[src*='scenic-']")).to_have_count(30)
    page.get_by_role("tab", name="Standing", exact=True).click()
    expect(page.get_by_role("img", name="Three Friends on the Stairs")).to_have_count(0)
    image = page.get_by_role("img", name="Mountain Lookout Stance", exact=True)
    image.scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('img[alt=\"Mountain Lookout Stance\"]')?.naturalWidth === 450")
    image.click()
    expect(page.get_by_text("Shift your weight to one foot", exact=False)).to_be_visible()
    page.get_by_role("button", name="Use pose", exact=True).click()
    expect(page.get_by_role("img", name="Mountain Lookout Stance")).to_be_visible()
    shutter = page.get_by_role("button", name="Shutter")
    expect(shutter).to_be_enabled()
    assistant = page.get_by_role("button", name="Pose Assistant", exact=True)
    assistant.click()
    expect(assistant).to_have_attribute("aria-pressed", "true")
    expect(page.get_by_text("On-device pose model could not load. Ghost Mode remains active.")).to_be_visible()
    expect(shutter).to_be_enabled()
    print("Passed: mobile Discover shows 30 new poses, filters by category, loads a pose photo and guide, and opens it as a camera reference.")
