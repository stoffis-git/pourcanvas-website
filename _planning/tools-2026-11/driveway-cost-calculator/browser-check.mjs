// Phase 4 browser check: node _planning/tools-2026-11/driveway-cost-calculator/browser-check.mjs [baseUrl]
// Works in placeholder copy mode (result sentences are key paths) and with the writer copy installed:
// it asserts numbers in the comparison table, URL state, reload, copy, console and overflow.
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:4318";
const url = `${base}/tools/driveway-cost-calculator`;
const out = [];
const ok = (name, cond, extra = "") => out.push(`${cond ? "PASS" : "FAIL"} ${name}${extra ? ` (${extra})` : ""}`);

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
for (const width of [375, 1280]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && errors.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && !r.url().includes("umami") && !r.url().includes("googlesyndication") && errors.push(`HTTP ${r.status()} ${r.url()}`));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: "networkidle" });
  const rows = () => page.getByTestId("compare").locator("tbody tr").evaluateAll((trs) => trs.map((t) => [t.dataset.material, ...[...t.querySelectorAll("td")].slice(2, 4).map((td) => td.textContent)]));
  const before = await rows();
  ok(`${width}px 9 materials compared`, before.length === 9, `${before.length}`);
  ok(`${width}px default: cheapest over 20 yrs first`, before[0][0] === "tar-and-chip", before[0].join(" "));
  const gravel = before.find((r) => r[0] === "gravel");
  ok(`${width}px default gravel upfront`, gravel?.[1] === "$600–1,800", gravel?.join(" "));
  ok(`${width}px URL bare on load`, new URL(page.url()).search === "", page.url());
  ok(`${width}px grid pavers last, marked not ranked`, before[8][0] === "grid-pavers" && (await page.getByTestId("not-ranked").count()) === 1, before[8].join(" "));
  await page.selectOption("#drive-upkeep", "pro");
  await page.waitForTimeout(200);
  const pro = await rows();
  ok(`${width}px hired-out upkeep raises gravel only`, pro.find((r) => r[0] === "gravel")[2] !== gravel[2] && pro.find((r) => r[0] === "asphalt")[2] === before.find((r) => r[0] === "asphalt")[2], pro.find((r) => r[0] === "gravel").join(" "));
  await page.selectOption("#drive-upkeep", "diy");
  await page.selectOption("#drive-existing", "asphalt");
  await page.waitForTimeout(200);
  const torn = await rows();
  ok(`${width}px tear-out adds to upfront and shows a line`, torn.find((r) => r[0] === "gravel")[1] !== gravel[1] && (await page.getByTestId("tear-out").count()) === 1 && new URL(page.url()).searchParams.get("ex") === "asphalt", torn.find((r) => r[0] === "gravel").join(" "));
  await page.selectOption("#drive-existing", "none");
  await page.waitForTimeout(200);

  await page.fill("#drive-length", "50");
  await page.fill("#drive-width", "12");
  await page.selectOption("#drive-climate", "hot");
  await page.selectOption("#drive-region", "pacific");
  await page.selectOption("#drive-years", "30");
  await page.waitForTimeout(300);
  const after = await rows();
  ok(`${width}px inputs change the result`, JSON.stringify(after) !== JSON.stringify(before), after[0].join(" "));
  const qs = new URL(page.url()).searchParams;
  ok(`${width}px URL params`, qs.get("l") === "50" && qs.get("w") === "12" && qs.get("cl") === "hot" && qs.get("rg") === "pacific" && qs.get("y") === "30", page.url());
  const runningCols = await page.locator("table").nth(1).locator("thead th").count();
  ok(`${width}px running total reaches year 30`, runningCols === 8, `${runningCols} columns`);
  await page.reload({ waitUntil: "networkidle" });
  ok(
    `${width}px reload restores`,
    JSON.stringify(await rows()) === JSON.stringify(after) && (await page.inputValue("#drive-climate")) === "hot" && (await page.inputValue("#drive-length")) === "50",
    (await rows())[0].join(" "),
  );

  await page.getByRole("button", { name: "Copy result" }).click();
  await page.waitForTimeout(200);
  const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => "");
  const placeholder = clip.includes("ui.copyText.footer");
  ok(`${width}px copy`, placeholder ? clip.split("\n").length === 15 : clip.includes("Calculated with PourCanvas.com") && clip.includes("cl=hot"), placeholder ? `placeholder copy: ${clip.split("\n").length} lines` : clip.split("\n")[1]);

  const metricBtn = page.locator("section[aria-label] button[aria-pressed]").nth(1);
  await metricBtn.click();
  await page.waitForTimeout(150);
  ok(`${width}px metric toggle converts size`, (await page.inputValue("#drive-length")) === "15.24", await page.inputValue("#drive-length"));

  await page.goto(`${url}?l=-3&w=abc&cl=arctic&y=15`, { waitUntil: "networkidle" });
  ok(`${width}px invalid params fall back`, JSON.stringify(await rows()) === JSON.stringify(before) && (await page.inputValue("#drive-length")) === "30");
  await page.goto(`${url}?rg=toString&cl=__proto__&u=constructor&ex=valueOf`, { waitUntil: "networkidle" });
  const proto = await rows();
  ok(`${width}px prototype-key params fall back (no NaN)`, JSON.stringify(proto) === JSON.stringify(before) && !(await page.getByTestId("compare").textContent()).includes("NaN"), proto[0].join(" "));

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const culprits = await page.evaluate(() =>
    [...document.querySelectorAll("main *")].filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1 && !e.closest(".overflow-x-auto")).slice(0, 3).map((e) => `${e.tagName}.${e.className}`.slice(0, 60) + ":" + (e.textContent ?? "").slice(0, 40)),
  );
  ok(`${width}px no horizontal overflow`, overflow <= 0, `overflow ${overflow}px ${culprits.join(" | ")}`);
  const wideTables = await page.evaluate(() =>
    [...document.querySelectorAll("main table")].filter((t) => !t.closest(".overflow-x-auto") && t.getBoundingClientRect().right > window.innerWidth + 1).length,
  );
  ok(`${width}px tables fit (outside scroll wrappers)`, wideTables === 0, `${wideTables} wider than viewport`);
  ok(`${width}px no console errors`, errors.length === 0, errors.join(" | ").slice(0, 300));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.screenshot({ path: `/tmp/drive-${width}.png`, fullPage: false });
  await page.getByTestId("primary-result").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `/tmp/drive-${width}-result.png`, fullPage: false });

  // Widget on the host article: submit shows a teaser, hand-off carries the size, same tab.
  await page.goto(`${base}/blog/driveway/concrete-driveway-vs-asphalt`, { waitUntil: "networkidle" });
  const widget = page.locator("aside").filter({ has: page.locator("form") }).first();
  await widget.locator("input").first().fill("40");
  await widget.locator("button[type=submit]").click();
  const hand = widget.locator("a");
  const href = await hand.getAttribute("href");
  ok(`${width}px widget hand-off`, href === "/tools/driveway-cost-calculator?l=40&w=20" && (await hand.getAttribute("target")) === null, href);
  const wOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(`${width}px article no overflow`, wOverflow <= 0, `overflow ${wOverflow}px`);
  await ctx.close();
}
await browser.close();
console.log(out.join("\n"));
