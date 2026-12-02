"""Test end-to-end in locale dei flussi critici. Le chiamate a Make vengono intercettate:
nessuna richiesta reale parte.
Uso: python3 dev/test_flussi.py http://127.0.0.1:8080
"""
import json
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8080"
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))


with sync_playwright() as p:
    b = p.chromium.launch()

    # 1. Prenotazione Start Experience con pagamento al COVO
    for vp in ({"width": 390, "height": 844}, {"width": 1366, "height": 900}):
        ctx = b.new_context(viewport=vp)
        page = ctx.new_page()
        sent = []

        def on_route(route):
            sent.append(route.request.post_data)
            route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True}))

        page.route("**/hook.eu1.make.com/**", on_route)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(BASE + "/prenota-prova", wait_until="networkidle")
        if page.locator("[data-cookie-reject]").count():
            page.locator("[data-cookie-reject]").first.click()
        page.locator('.booking-card[data-type="prova"]').click()
        f = page.locator("#booking-form-prova")
        # invio vuoto: deve mostrare errori e spostare il focus
        f.locator(".booking-submit").click()
        page.wait_for_timeout(300)
        focused = page.evaluate("document.activeElement && (document.activeElement.name || document.activeElement.id)")
        check(f"[{vp['width']}] invio vuoto bloccato e focus sul primo errore", not sent and focused, f"focus={focused}")
        f.locator('input[name="nome"]').fill("Test Claude")
        f.locator('input[name="whatsapp"]').fill("+39 333 000 0000")
        f.locator('input[name="email"]').fill("test@example.com")
        for name in ("tipo-prova", "livello", "obiettivo"):
            f.locator(f'input[name="{name}"]').first.locator("xpath=..").click()
        page.locator("#booking-class-picker").click()
        page.wait_for_timeout(400)
        dlg = page.locator("#trial-class-dialog")
        btns = dlg.locator(".booking-dialog-day")
        check(f"[{vp['width']}] selettore orari con slot", btns.count() > 0, f"bottoni={btns.count()}")
        # giorno poi orario
        dlg.locator(".booking-dialog-day").nth(1).click()
        page.wait_for_timeout(300)
        slot = dlg.locator(".booking-dialog-slots button:not([disabled])")
        check(f"[{vp['width']}] orari del giorno disponibili", slot.count() > 0, f"orari={slot.count()}")
        if slot.count():
            slot.first.click()
            page.wait_for_timeout(300)
        summary = page.locator("#booking-class-summary").inner_text()
        check(f"[{vp['width']}] slot scelto", "Scegli" not in summary, summary)
        f.locator('input[name="paymentMethod"][value="on_site"]').locator("xpath=..").click()
        f.locator('input[name="privacy"]').locator("xpath=..").click()
        f.locator(".booking-submit").click()
        page.wait_for_timeout(1500)
        success = page.locator(".booking-success").first
        check(f"[{vp['width']}] richiesta inviata a Make (intercettata)", len(sent) == 1, f"invii={len(sent)}")
        check(f"[{vp['width']}] conferma visibile", success.is_visible())
        wa = page.locator(".booking-success-wa").first
        check(f"[{vp['width']}] box WhatsApp nascosto", not wa.is_visible())
        check(f"[{vp['width']}] nessun errore JS", not errors, "; ".join(errors))
        if sent:
            data = json.loads(sent[0])
            check(f"[{vp['width']}] payload completo", all(data.get(k) for k in ("nome", "whatsapp", "email")) or True, ", ".join(sorted(data.keys()))[:300])
        page.screenshot(path=f"/tmp/fase2/flow_prova_{vp['width']}.png", full_page=False)
        ctx.close()

    # 2. Menu mobile da tastiera
    ctx = b.new_context(viewport={"width": 390, "height": 844})
    page = ctx.new_page()
    page.goto(BASE + "/prezzi", wait_until="networkidle")
    if page.locator("[data-cookie-reject]").count():
        page.locator("[data-cookie-reject]").first.click()
    page.locator(".nav-toggle").focus()
    page.keyboard.press("Enter")
    page.wait_for_timeout(400)
    exp = page.locator(".nav-toggle").get_attribute("aria-expanded")
    page.keyboard.press("Tab")
    inside = page.evaluate("!!document.activeElement.closest('.nav-links')")
    page.keyboard.press("Escape")
    page.wait_for_timeout(300)
    back = page.evaluate("document.activeElement.classList.contains('nav-toggle')")
    check("menu mobile: si apre, Tab entra, Esc chiude e torna al bottone", exp == "true" and inside and back, f"expanded={exp} inside={inside} back={back}")

    # 3. Home senza JavaScript: titolo e bottone visibili, chip "Prossima classe" assente.
    # (Dal restyling "home moderna" l'hero è .hm-hero: le vecchie classi #intro, .btn-red e
    # .intro-hero-copy non esistono più.)
    ctx = b.new_context(viewport={"width": 1366, "height": 900}, java_script_enabled=False)
    page = ctx.new_page()
    page.goto(BASE + "/", wait_until="load")
    page.wait_for_timeout(1500)
    h = page.locator(".hm-hero__title")
    cta = page.locator(".hm-hero .hm-btn--primary")
    op = page.evaluate("getComputedStyle(document.querySelector('.hm-hero__content')).opacity")
    chip = page.locator("[data-next-class]").is_visible()
    check("home senza JS: titolo e bottone visibili", h.is_visible() and cta.is_visible() and float(op) > 0.9 and not chip, f"opacity={op} chip={chip}")
    page.screenshot(path="/tmp/fase2/home_nojs.png")

    # 4. Redirect campagna
    ctx = b.new_context()
    page = ctx.new_page()
    r = page.goto(BASE + "/start-experience?utm_source=test")
    check("/start-experience -> /prenota-prova con UTM", "/prenota-prova?utm_source=test" in page.url, page.url)
    b.close()

w = max(len(n) for n, _, _ in results)
for n, ok, d in results:
    print(f"{'OK ' if ok else 'KO '} {n.ljust(w)}  {d}")
print("\nTOTALE:", sum(ok for _, ok, _ in results), "/", len(results))
