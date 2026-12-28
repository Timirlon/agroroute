import { chromium, request } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

const url = "http://127.0.0.1:4173/history";
const endpoint = "/api/routes/history";
const digest = (text) => createHash("sha256").update(text).digest("hex");
async function authenticate(client, base) {
  const { token } = await (await client.get(base + "/api/auth/csrf")).json();
  const response = await client.post(base + "/api/auth/login", {
    headers: { "X-CSRF-TOKEN": token },
    form: { username: "benchmark", password: "benchmark-demo-3" },
  });
  assert.equal(response.status(), 204, "Start the benchmark profile");
}
const client = await request.newContext();
const backend = "http://127.0.0.1:8080";
await authenticate(client, backend);
const data = await (await client.get(backend + endpoint)).text();
await client.dispose();
const entries = JSON.parse(data);
assert.equal(entries.length, 5000, "Use a clean benchmark database");
assert(entries.every((e) => e.synthetic));
const browser = await chromium.launch({ channel: "chrome" });
console.log(browser.version(), digest(data));
const samples = { baseline: [], optimized: [] };
async function run(mode) {
  const server = await preview({
    mode,
    preview: { host: "127.0.0.1", port: 4173, strictPort: true },
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    locale: "en-GB",
    timezoneId: "UTC",
  });
  page.on("pageerror", (e) => console.error(e));
  try {
    await authenticate(page.request, new URL(url).origin);
    const response = page.waitForResponse((r) => r.url().endsWith(endpoint));
    await page.goto(url);

    const result = await page.evaluate(async () => {
      const frame = () =>
        new Promise((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve(performance.now())),
          ),
        );
      while (!document.querySelector("tr[data-route]")) {
        if (performance.now() > 90000) throw Error("No rows after 90 seconds");
        await new Promise(requestAnimationFrame);
      }
      const ready = await frame();
      const fcp = performance.getEntriesByName("first-contentful-paint")[0]
        ?.startTime;
      const walker = document.createTreeWalker(document, NodeFilter.SHOW_ALL);
      let nodes = 1;
      while (walker.nextNode()) nodes++;
      const rows = document.querySelectorAll("tr[data-route]").length;
      const elements = document.querySelectorAll("*").length;
      const status = () =>
        document.querySelector(".card [role=status]").textContent;
      async function change(selector, value) {
        const el = document.querySelector(selector);
        const input = el instanceof HTMLInputElement;
        const start = performance.now();
        Object.getOwnPropertyDescriptor(
          Object.getPrototypeOf(el),
          "value",
        ).set.call(el, value);
        el.dispatchEvent(
          new Event(input ? "input" : "change", { bubbles: true }),
        );
        return (await frame()) - start;
      }
      const initial = status();
      const search = await change("input[type=search]", "Depot 1");
      const filtered = status();
      await change("input[type=search]", "");
      const sort = await change("[aria-label='Sort by']", "distance");
      const first = Number(
        document.querySelector("tr[data-route]").dataset.route,
      );
      await change("[aria-label=Criterion]", "FASTEST_TIME");
      const criterion = status();
      document.querySelector(".route-expand").click();
      await frame();
      return {
        ready,
        rows,
        elements,
        nodes,
        fcp,
        search,
        sort,
        initial,
        filtered,
        first,
        criterion,
        expanded: document.querySelector(".route-expand").ariaExpanded,
      };
    });
    assert.equal(digest(await (await response).text()), digest(data));
    const { initial, filtered, first, criterion, expanded, ...metrics } =
      result;
    assert.match(initial, /^5000 routes/);
    assert.match(filtered, /^1100 routes/);
    assert.match(criterion, /^2500 routes/);
    assert.equal(first, entries.find((e) => e.route.meters === 750).id);
    assert.equal(expanded, "true");
    assert(
      mode === "baseline"
        ? metrics.rows === 5000
        : metrics.rows > 0 && metrics.rows < 50,
    );
    await page
      .locator(".history-list")
      .evaluate((el) => (el.scrollTop = el.scrollHeight));
    await page.waitForFunction(() =>
      document.querySelector("tr[data-index='2499']"),
    );
    console.log(mode, metrics);
    samples[mode].push(metrics);
  } finally {
    await page.context().close();
    await server.close();
  }
}
try {
  for (let i = 0; i < 3; i++)
    for (const mode of i % 2
      ? ["optimized", "baseline"]
      : ["baseline", "optimized"])
      await run(mode);
  for (const [mode, runs] of Object.entries(samples))
    console.log(
      mode,
      "median",
      Object.fromEntries(
        Object.keys(runs[0]).map((key) => [
          key,
          runs.map((r) => r[key]).sort((a, b) => a - b)[1],
        ]),
      ),
    );
} finally {
  await browser.close();
}
