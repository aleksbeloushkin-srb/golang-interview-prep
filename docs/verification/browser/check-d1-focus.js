// D1: the heading of a section takes focus from script, so a screen reader
// announces the new section. After a mouse click or a tap it shows no ring;
// after keyboard work it shows one — on the plan and practice too, whose
// own rules used to hide it for the keyboard as well.
const { chromium, devices } = require("playwright");
const BASE = "http://127.0.0.1:8765";

(async () => {
  const browser = await chromium.launch();
  let passed = 0, total = 0;
  const check = (label, ok, detail) => {
    total++; if (ok) passed++;
    console.log(`${ok ? "PASS" : "FAIL"} ${label}${ok ? "" : " " + JSON.stringify(detail)}`);
  };
  const active = page => page.evaluate(() => {
    const a = document.activeElement, cs = getComputedStyle(a);
    return { id: a.id || a.tagName, ring: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0 };
  });

  const desk = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await desk.goto(`${BASE}/#/cards`);
  await desk.waitForTimeout(600);
  for (const route of ["plan", "practice", "wiki", "cheatsheet", "simulators", "quiz", "cards"]) {
    await desk.click(`.nav-tabs [data-route="${route}"]`);
    await desk.waitForTimeout(400);
    const a = await active(desk);
    check(`mouse → ${route}: the heading has focus and no ring`, a.id !== "BODY" && !a.ring, a);
  }
  for (const route of ["plan", "practice", "wiki", "cheatsheet", "simulators", "quiz", "cards"]) {
    await desk.focus(`.nav-tabs [data-route="${route}"]`);
    await desk.keyboard.press("Enter");
    await desk.waitForTimeout(400);
    const a = await active(desk);
    check(`keyboard → ${route}: the heading has focus and a ring`, a.id !== "BODY" && a.ring, a);
  }

  const phone = await (await browser.newContext({ ...devices["iPhone 13"] })).newPage();
  await phone.goto(`${BASE}/#/cards`);
  await phone.waitForTimeout(600);
  for (const route of ["plan", "simulators", "cards"]) {
    await phone.tap(`.bottom-nav [data-route="${route}"]`);
    await phone.waitForTimeout(400);
    const a = await active(phone);
    check(`tap → ${route}: no ring`, !a.ring, a);
  }

  await browser.close();
  console.log(`${passed}/${total} passed`);
  process.exit(passed === total ? 0 : 1);
})();
