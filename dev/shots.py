"""Screenshot e controlli rapidi delle pagine in locale.

Uso:  python3 dev/shots.py [base_url] [cartella_output] [pagine...]
Default: http://127.0.0.1:8080, /tmp/shots, tutte le pagine principali.
Per ogni pagina salva desktop e mobile a pagina intera e riporta errori console,
richieste fallite e presenza del footer.
"""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8080"
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/shots")
PAGES = sys.argv[3:] or ["/", "/crossfit", "/hyrox", "/orari", "/prezzi", "/prenota-prova", "/start-experience", "/cronache/"]
VIEWPORTS = {"desktop": {"width": 1440, "height": 900}, "mobile": {"width": 390, "height": 844}}

OUT.mkdir(parents=True, exist_ok=True)
report = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    for vp_name, vp in VIEWPORTS.items():
        ctx = browser.new_context(viewport=vp, device_scale_factor=1, is_mobile=vp_name == "mobile")
        for path in PAGES:
            page = ctx.new_page()
            errors, failed = [], []
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.on("requestfailed", lambda r: failed.append(r.url))
            page.on("response", lambda r: failed.append(f"{r.status} {r.url}") if r.status >= 400 else None)
            page.goto(BASE + path, wait_until="networkidle", timeout=60000)
            # chiude il banner cookie per screenshot puliti
            if page.locator("[data-cookie-reject]").count():
                try:
                    page.locator("[data-cookie-reject]").first.click(timeout=2000)
                except Exception:
                    pass
            # scroll per attivare animazioni/lazy load
            page.evaluate("""async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); } window.scrollTo(0, 0); }""")
            page.wait_for_timeout(800)
            name = (path.strip("/").replace("/", "_") or "home") + f"_{vp_name}.png"
            page.screenshot(path=str(OUT / name), full_page=True)
            report.append({
                "page": path, "viewport": vp_name,
                "footer": page.locator("footer.site-footer").count() > 0,
                "console_errors": errors[:10], "failed_requests": failed[:10],
                "screenshot": str(OUT / name),
            })
            page.close()
        ctx.close()
    browser.close()

print(json.dumps(report, indent=1, ensure_ascii=False))
