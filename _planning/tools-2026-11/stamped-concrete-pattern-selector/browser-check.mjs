// Phase 4 browser check: node _planning/tools-2026-11/stamped-concrete-pattern-selector/browser-check.mjs [baseUrl]
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:4317";
const url = `${base}/tools/stamped-concrete-pattern-selector`;
const out = [];
const ok = (name, cond, extra = "") => out.push(`${cond ? "PASS" : "FAIL"} ${name}${extra ? ` (${extra})` : ""}`);

// Optional: CHROME_PATH=/path/to/chrome-headless-shell when the bundled browser version is not installed.
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
for (const width of [375, 1280]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && errors.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && !r.url().includes("umami") && errors.push(`HTTP ${r.status()} ${r.url()}`));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: "networkidle" });
  const primary = page.getByTestId("primary-result");
  const ranking = () => page.getByTestId("ranking").locator("tbody tr td:nth-child(2) span.font-medium").allTextContents();
  const before = await primary.textContent();
  const orderBefore = await ranking();
  ok(`${width}px default result`, before === "Ashlar slate", before);
  ok(`${width}px 10 patterns ranked`, orderBefore.length === 10, `${orderBefore.length}`);
  const mainPaths = () => page.locator('svg[aria-label$="walnut release"] path').count();
  const pathsBefore = await mainPaths();
  ok(`${width}px swatch rendered`, pathsBefore > 20, `${pathsBefore} paths`);
  ok(`${width}px URL bare on load`, new URL(page.url()).search === "", page.url());

  await page.selectOption("#sp-surface", "driveway");
  await page.waitForTimeout(200);
  const drive = await primary.textContent();
  ok(`${width}px driveway changes top pick`, drive === "Cobblestone", drive);
  await page.selectOption("#sp-style", "modern");
  await page.selectOption("#sp-install", "diy");
  await page.selectOption("#sp-budget", "basic");
  await page.fill("#sp-area", "640");
  await page.waitForTimeout(300);
  const after = await primary.textContent();
  const orderAfter = await ranking();
  ok(`${width}px ranking changes`, JSON.stringify(orderAfter) !== JSON.stringify(orderBefore), orderAfter.slice(0, 3).join(", "));
  ok(`${width}px modern DIY driveway top = seamless`, after === "Seamless stone texture", after);
  ok(`${width}px swatch pattern updates`, (await mainPaths()) !== pathsBefore, `${await mainPaths()} paths`);
  const qs = new URL(page.url()).searchParams;
  ok(`${width}px URL params`, qs.get("s") === "driveway" && qs.get("h") === "modern" && qs.get("d") === "diy" && qs.get("b") === "basic" && qs.get("a") === "640", page.url());
  const why = await page.getByTestId("why").textContent();
  ok(`${width}px DIY note shown`, /tools/.test(why ?? ""), why?.slice(0, 80));
  const kit = await page.getByTestId("diy-kit").textContent();
  ok(`${width}px DIY kit + stamp rule`, /width \+ 2/.test(kit ?? "") && /rent/.test(kit ?? ""), kit?.slice(0, 90));
  const card = await page.getByTestId("primary-result").locator("..").textContent();
  ok(`${width}px DIY price labelled if hired out`, /if hired out/.test(card ?? "") && !/installed for/.test(card ?? ""));
  ok(`${width}px fit score note links methodology`, (await page.locator("p", { hasText: "Fit score = PourCanvas weighting of sourced fits" }).locator('a[href="/methodology"]').count()) === 1);
  await page.reload({ waitUntil: "networkidle" });
  ok(
    `${width}px reload restores`,
    (await primary.textContent()) === after && (await page.inputValue("#sp-surface")) === "driveway" && (await page.inputValue("#sp-area")) === "640" && JSON.stringify(await ranking()) === JSON.stringify(orderAfter),
    await primary.textContent(),
  );
  const href = await page.getByRole("link", { name: /Pick colors for/ }).getAttribute("href");
  ok(`${width}px color picker hand-off`, href === "/tools/stamped-concrete-color-picker?p=texture&u=driveway", href);

  await page.getByRole("button", { name: "Copy result" }).click();
  await page.waitForTimeout(200);
  const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => "");
  ok(`${width}px copy`, clip.includes("Calculated with PourCanvas.com") && clip.includes("STAMPED CONCRETE PATTERN PICK") && clip.includes("s=driveway"), clip.split("\n")[2]);

  await page.goto(`${url}?s=roof&a=-3&h=gothic`, { waitUntil: "networkidle" });
  ok(`${width}px invalid params fall back`, (await primary.textContent()) === "Ashlar slate" && (await page.inputValue("#sp-area")) === "300", await primary.textContent());

  const img = page.locator("main figure img").first();
  ok(`${width}px section image`, /^https:\/\/images\.pourcanvas\.com\/[^/]+\.jpg$/.test((await img.getAttribute("src")) ?? ""), await img.getAttribute("src"));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(`${width}px no horizontal overflow`, overflow <= 0, `overflow ${overflow}px`);
  const wideTables = await page.evaluate(() =>
    [...document.querySelectorAll("main table")].filter((t) => !t.closest(".overflow-x-auto") && t.getBoundingClientRect().right > window.innerWidth + 1).length,
  );
  ok(`${width}px tables fit (outside scroll wrappers)`, wideTables === 0, `${wideTables} wider than viewport`);
  ok(`${width}px no console errors`, errors.length === 0, errors.join(" | ").slice(0, 300));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.screenshot({ path: `/tmp/scps-${width}.png`, fullPage: false });
  await page.getByTestId("primary-result").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `/tmp/scps-${width}-result.png`, fullPage: false });
  await ctx.close();
}
await browser.close();
console.log(out.join("\n"));
