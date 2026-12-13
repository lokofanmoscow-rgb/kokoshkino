"""Rebake the static ground material and vegetation textures using Chromium."""
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright
base = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    p = browser.new_page()
    for script in ['assets/map.js', 'tools/paint.js']:
        p.add_script_tag(path=str(base / script))
    for name, expr in [('terrain.png','terrain()')]+[(f'tree{i}.webp',f'tree({i})') for i in range(3)]:
        raw = p.evaluate(expr).split(',')[1]
        (base / 'assets/img' / name).write_bytes(base64.b64decode(raw))
    browser.close()
