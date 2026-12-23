"""Smoke test the locally built public demo (no cloud credentials required)."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

base = os.getenv("DEMO_BASE_URL", "http://127.0.0.1:3034")
key = "nexium-summarizer:sample-history:v1"
origin = urlsplit(base).netloc

def sample(page, name, phrase):
    page.get_by_role("button", name=name).click()
    page.get_by_role("button", name="🚀 Summarize").click()
    expect(page.get_by_role("heading", name="📝 Sample Summary:")).to_be_visible()
    expect(page.get_by_text(phrase, exact=False).first).to_be_visible()
    expect(page.get_by_role("heading", name="🌐 Urdu Translation:")).to_be_visible()

with sync_playwright() as p:
    options = {"headless": True}
    if os.getenv("CHROMIUM_EXECUTABLE"):
        options["executable_path"] = os.environ["CHROMIUM_EXECUTABLE"]
    browser = p.chromium.launch(**options)
    requests, errors = [], []
    context = browser.new_context(viewport={"width":1280,"height":900}, color_scheme="light")
    # Abort anything outside the local app. Observed attempts also fail the test.
    def route(r):
        if urlsplit(r.request.url).netloc != origin:
            requests.append(r.request.url)
            r.abort()
        elif "/api/" in r.request.url:
            requests.append(r.request.url)
            r.abort()
        else:
            r.continue_()
    context.route("**/*", route)
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(base)
    expect(page.get_by_text("Interactive sample demo.", exact=False)).to_be_visible()
    expect(page.get_by_text("No saved summaries yet", exact=False)).to_be_visible()
    sample(page, "📈 Productivity Blog", "early rising boosts productivity")
    expect(page.get_by_text("Sample summary saved in this browser.", exact=True)).to_be_visible()
    sample(page, "🧘 Mindfulness Blog", "digital detox on mental clarity")
    expect(page.get_by_role("button", name="Delete summary")).to_have_count(2)
    sample(page, "📈 Productivity Blog", "early rising boosts productivity")
    expect(page.get_by_role("button", name="Delete summary")).to_have_count(2)
    print("PASS both sample flows, English/Urdu headings, deduplication")
    page.reload()
    expect(page.get_by_role("button", name="Delete summary")).to_have_count(2)
    page.once("dialog", lambda dialog: dialog.accept())
    page.get_by_role("button", name="Delete summary").first.click(force=True)
    expect(page.get_by_role("button", name="Delete summary")).to_have_count(1)
    page.reload()
    expect(page.get_by_role("button", name="Delete summary")).to_have_count(1)
    print("PASS history reload and persistent deletion")
    page.get_by_placeholder("Enter demo blog URL").fill("https://some-example.test/article")
    page.get_by_role("button", name="🚀 Summarize").click()
    expect(page.get_by_text("Choose one of the two demo URLs.", exact=False)).to_be_visible()
    expect(page.get_by_role("heading", name="📝 Sample Summary:")).to_have_count(0)
    expect(page.get_by_role("button", name="Delete summary")).to_have_count(1)
    print("PASS unsupported URL rejected without fabricated output or new history")
    assert not requests, f"Unexpected requests: {requests}"
    assert not errors, f"Browser errors: {errors}"
    context.close()

    other = browser.new_context(viewport={"width":390,"height":844}, color_scheme="dark", is_mobile=True, has_touch=True)
    other.route("**/*", route)
    other_page = other.new_page()
    other_page.goto(base)
    expect(other_page.get_by_text("No saved summaries yet", exact=False)).to_be_visible()
    assert other_page.evaluate("document.documentElement.classList.contains('dark')")
    sample(other_page,"🧘 Mindfulness Blog","digital detox on mental clarity")
    expect(other_page.get_by_role("button",name="Delete summary")).to_have_count(1)
    print("PASS fresh context isolation and mobile/dark functionality")
    other.close()

    blocked = browser.new_context(viewport={"width":1280,"height":900})
    blocked.route("**/*", route)
    blocked.add_init_script("""
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function(k, v) {
        if (k === 'nexium-summarizer:sample-history:v1') {
          throw new DOMException('Storage blocked', 'QuotaExceededError');
        }
        return original.call(this, k, v);
      };
    """)
    blocked_page = blocked.new_page()
    blocked_page.goto(base)
    sample(blocked_page,"📈 Productivity Blog","early rising boosts productivity")
    expect(blocked_page.get_by_text("Not saved; you can still view this summary.",exact=True)).to_be_visible()
    expect(blocked_page.get_by_role("button",name="Delete summary")).to_have_count(0)
    expect(blocked_page.get_by_text("Sample summary saved in this browser.",exact=True)).to_have_count(0)
    print("PASS blocked storage still shows result and makes no false save claim")
    blocked.close()
    assert not requests, f"Unexpected requests: {requests}"
    print("PASS zero external or API requests throughout all browser cases")
    # Check removed public routes directly, on local preview only.
    for method, path in [("POST","/api/save-content"),("DELETE","/api/delete-content")]:
        response = browser.new_context().request.fetch(base+path,method=method,data={"url":"https://example.com/blog1","content":"fictional"})
        assert response.status == 404, f"{path}: {response.status}"
    print("PASS both legacy cloud-write endpoints return 404")
    browser.close()
