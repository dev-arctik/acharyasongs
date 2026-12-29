# apps/mobile/scripts/draw-icons.py
# Draws the phone app's icons into assets/icons as white PNGs, which the app tints. React Native cannot show SVG without a native library, and a few small pictures do not justify one.
# Run after changing a drawing: python3 apps/mobile/scripts/draw-icons.py (needs Playwright and Chrome). The transport shapes are the web app's own (apps/web/src/components/icons), so the two apps look alike.

from pathlib import Path

from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent.parent / "assets" / "icons"
GRID = 24
SCALES = {1: "", 1.5: "@1.5x", 2: "@2x", 3: "@3x", 4: "@4x"}

SHUFFLE = '<path d="M3 7h3.2a4 4 0 0 1 3.3 1.8l5 7.4A4 4 0 0 0 17.8 18H21"/><path d="M3 17h3.2a4 4 0 0 0 3.3-1.8l.9-1.3"/><path d="M13.6 9.1l.9-1.3A4 4 0 0 1 17.8 6H21"/><path d="M18.5 3.5 21 6l-2.5 2.5"/><path d="M18.5 15.5 21 18l-2.5 2.5"/>'
REPEAT = '<path d="M3.5 11.5V10A3.5 3.5 0 0 1 7 6.500h13"/><path d="M17.500 3.800 20.200 6.500l-2.700 2.700"/><path d="M20.500 12.500V14a3.500 3.500 0 0 1-3.500 3.500H4"/><path d="M6.500 14.800 3.800 17.500l2.700 2.700"/>'
FILL = 'fill="#fff" stroke="none"'

ICONS = {
    "play": f'<path {FILL} d="M7 4.700v14.600a1 1 0 0 0 1.530.850l11.500-7.300a1 1 0 0 0 0-1.700L8.530 3.850A1 1 0 0 0 7 4.700Z"/>',
    "pause": f'<rect {FILL} x="5.500" y="4" width="4.700" height="16" rx="1.200"/><rect {FILL} x="13.800" y="4" width="4.700" height="16" rx="1.200"/>',
    "previous": f'<rect {FILL} x="4" y="4.500" width="2.600" height="15" rx="1"/><path {FILL} d="M18.700 4.750 8.300 11.200a.95.95 0 0 0 0 1.600l10.400 6.450a.85.85 0 0 0 1.300-.72V5.470a.85.85 0 0 0-1.300-.72Z"/>',
    "next": f'<rect {FILL} x="17.400" y="4.500" width="2.600" height="15" rx="1"/><path {FILL} d="M5.300 4.750 15.700 11.200a.95.95 0 0 1 0 1.600L5.300 19.250a.85.85 0 0 1-1.300-.72V5.470a.85.85 0 0 1 1.300-.72Z"/>',
    "shuffle": SHUFFLE,
    "repeat": REPEAT,
    "repeat-one": REPEAT + '<path d="M11 10.700l1.500-1v5"/>',
    "queue": '<path d="M4 6.500h16M4 11.500h16"/><rect x="4" y="16" width="16" height="4" rx="1.500"/>',
    "timer": '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.600 1.600"/><path d="M9.500 2.800h5"/>',
    "more": f'<circle {FILL} cx="12" cy="5" r="1.700"/><circle {FILL} cx="12" cy="12" r="1.700"/><circle {FILL} cx="12" cy="19" r="1.700"/>',
    "save": '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    # The tick is cut out of the disc, so it shows whatever is behind it in either theme.
    "saved": f'<mask id="m"><rect width="24" height="24" fill="#fff"/><path d="M7.800 12.300l2.900 2.900 5.500-6" stroke="#000" stroke-width="2" fill="none"/></mask><circle {FILL} cx="12" cy="12" r="9.900" mask="url(#m)"/>',
    "heart": f'<path {FILL} d="M12 20.300 4.300 12.700a4.900 4.900 0 0 1 6.900-6.950l.8.8.8-.8a4.900 4.900 0 0 1 6.900 6.950Z"/>',
    "down": '<path d="M5 9l7 7 7-7"/>',
    "forward": '<path d="M9 5l7 7-7 7"/>',
    "add": '<path d="M12 4.500v15M4.500 12h15"/>',
    "close": '<path d="M6 6l12 12M18 6 6 18"/>',
    "add-to-playlist": '<path d="M4 6.500h16M4 12h9M4 17.500h7"/><path d="M17.500 13.500v7M14 17h7"/>',
    "person": '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.8-4 3.700-6 7.500-6s6.700 2 7.500 6"/>',
    "lyrics": '<path d="M4 5.500h16v11h-9l-4 3.500v-3.500H4Z"/><path d="M8 9.500h8M8 12.700h5"/>',
    "text-size": '<path d="M3 18.500 8 5.500l5 13"/><path d="M4.800 14.500h6.400"/><path d="M15 18.500 18 10l3 8.500"/><path d="M16.100 16h3.800"/>',
    "edit": '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19Z"/>',
    "delete": '<path d="M4.500 6.500h15M9 6.500V4h6v2.500M6.500 6.500l1 13.500h9l1-13.500"/>',
    "note": f'<path d="M9 17V5.500l10-2V15"/><circle {FILL} cx="6.500" cy="17" r="3"/><circle {FILL} cx="16.500" cy="15" r="3"/>',
}

OUT.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    for scale, suffix in SCALES.items():
        page = browser.new_context(viewport={"width": GRID, "height": GRID}, device_scale_factor=scale).new_page()
        for name, drawing in ICONS.items():
            page.set_content(f'<style>body{{margin:0}}svg{{display:block}}</style><svg width="{GRID}" height="{GRID}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round">{drawing}</svg>')
            page.screenshot(path=OUT / f"{name}{suffix}.png", omit_background=True)
    browser.close()
print(len(ICONS), "icons")
