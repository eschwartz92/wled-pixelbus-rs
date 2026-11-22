// A new scene or effect starts with the modifiers off (Strobe too) (Undo brings them back), and only one scene card is marked when several
// share an effect (the Outside ones). The light's look is put back at the end.
const { chromium } = require("playwright");
const H = "http://" + (process.argv[2] || process.env.PIXELBUS_HOST || "4.3.2.1"), PAGE = process.argv[3] || "", OUT = process.argv[4] || ".";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const post = (o) => fetch(H + "/json/state", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) });
const state = async () => (await (await fetch(H + "/json/state")).json()).seg[0];
let fails = 0;
const check = (n, c, d = "") => { if (!c) fails++; console.log((c ? "PASS " : "FAIL ") + n + (d !== "" ? ": " + d : "")); };
(async () => {
  const s0 = await (await fetch(H + "/json/state")).json(), z = s0.seg[0];
  const b = await chromium.launch({ channel: "msedge" });
  const p = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625 });
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const marked = () => p.$$eval('#scenes .scene[data-name][aria-current="true"] b', (e) => e.map((x) => x.textContent));
  try {
    await p.goto(H + "/" + PAGE + "#home"); await p.waitForSelector("#modlist input", { state: "attached", timeout: 20000 }); await sleep(2500);
    await p.click('#looktabs .tab:text-is("Outside")'); await sleep(500);
    await p.click('#scenes .scene[data-name="Outside now"]'); await sleep(1200);
    await p.evaluate(() => send({ seg: [{ id: 0, mod: { sparkle: 235 } }] })); await sleep(1000); // as the Sparkle slider does
    await p.click('#scenes .scene[data-name="Rainy day"]'); await sleep(1500);
    let st = await state();
    check("a new scene turns Sparkle off", !st.mod || !st.mod.sparkle, JSON.stringify(st.mod));
    check("only that scene is marked", (await marked()).join() === "Rainy day", (await marked()).join());
    await p.locator("#toast button").click(); await sleep(1500);
    st = await state();
    check("Undo brings back the scene before with its Sparkle", st.mod && st.mod.sparkle === 235 && st.sx === 0 && st.c1 === 0, JSON.stringify({ c1: st.c1, mod: st.mod }));
    check("and marks it alone", (await marked()).join() === "Outside now", (await marked()).join());
    await p.click('#scenes .scene[data-name="A day in a minute"]'); await sleep(1500);
    check("A day in a minute alone", (await marked()).join() === "A day in a minute", (await marked()).join());
    await p.locator("#p-looks").screenshot({ path: OUT + "/onescene.png" });
    await p.reload(); await p.waitForSelector("#modlist input", { state: "attached", timeout: 20000 }); await sleep(2500);
    await p.click('#looktabs .tab:text-is("Outside")'); await sleep(500);
    check("after a reload the scene whose settings match is marked alone", (await marked()).join() === "A day in a minute", (await marked()).join());
    await post({ seg: [{ id: 0, mod: { blink: 96, trail: 128 } }] }); await sleep(800);
    await p.click('#looktabs .tab:text-is("Motion")'); await sleep(800);
    await p.locator("#scenes .scene[data-effect]").first().click(); await sleep(1500);
    st = await state();
    // the Strobe slider in the look's controls sets the sixth modifier, and the next look clears it too
    await p.$eval("#mod_strobe", (e) => { e.value = 200; e.dispatchEvent(new Event("input")); }); await sleep(1200);
    st = await state();
    check("the Strobe slider sets the strobe modifier", st.mod && st.mod.strobe === 200 && (await p.textContent("#modout_strobe")) === "78%", JSON.stringify(st.mod));
    await p.click('#looktabs .tab:text-is("Motion")'); await sleep(500);
    await p.locator("#scenes .scene[data-effect]").nth(1).click(); await sleep(1500);
    st = await state();
    check("and a new effect clears it", !st.mod || !st.mod.strobe, JSON.stringify(st.mod));
    check("an effect card turns the modifiers off", !st.mod || Object.values(st.mod).every((v) => !v), JSON.stringify(st.mod));
    check("no script errors", errs.length === 0, errs.join(" | "));
  } finally {
    await post({ on: s0.on, bri: s0.bri, seg: [{ id: 0, fx: z.fx, sx: z.sx, ix: z.ix, pal: z.pal, c1: z.c1, c2: z.c2, c3: z.c3, col: z.col, o1: !!z.o1, o2: !!z.o2, o3: !!z.o3, mod: Object.assign({ blink: 0, breathe: 0, sparkle: 0, trail: 0, hue: 0, strobe: 0 }, z.mod || {}) }] });
    await sleep(500); const n = await state();
    console.log("look put back:", n.fx === z.fx && n.pal === z.pal && n.sx === z.sx && JSON.stringify(n.mod) === JSON.stringify(z.mod));
    await b.close();
  }
  console.log(fails ? fails + " FAILED" : "ALL PASSED");
})();
