import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  preview: { host: "127.0.0.1", port: 4174, strictPort: true },
});
try {
  for (const role of ["user", "manager", "admin"]) {
    const page = await browser.newPage({ baseURL: "http://127.0.0.1:4174" });
    await page.goto("/fields");
    await page.locator("[name=username]").fill(role);
    await page.locator("[name=password]").fill(role + "-demo-3");
    await page.getByText("Sign in", { exact: true }).click();
    const search = page.getByLabel("Search fields");
    await search.waitFor();
    assert.equal(
      await page.getByText("+ New field").count(),
      role === "user" ? 0 : 1,
    );
    assert.equal(
      (await page.getByText("Delete", { exact: true }).count()) > 0,
      role === "admin",
    );
    if (role === "user") {
      const names = await page
        .locator("tbody tr td:first-child button")
        .allTextContents();
      const name = names[0];
      assert(name);
      await page.route("**/fields/search?q=obsolete", async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        await route.fulfill({ json: [] });
      });
      const aborted = page.waitForEvent("requestfailed", (req) =>
        req.url().endsWith("q=obsolete"),
      );
      const started = page.waitForRequest("**/fields/search?q=obsolete");
      await search.fill("obsolete");
      await started;
      await search.fill(name);
      await aborted;
      await page.getByRole("button", { name, exact: true }).click();
      await page.getByRole("dialog").waitFor();
      await page.reload();
      await page.getByRole("dialog").waitFor();
      await page.goto("/planner");
      await page.waitForURL("**/403");
    }
    if (role === "manager") {
      await page.goto("/planner");
      const saved = page.waitForResponse("**/api/routes/compare");
      await page.getByText("Compare routes", { exact: true }).click();
      assert.equal((await saved).status(), 200);
      await page.goto("/history?source=saved&sort=time");
      await page.locator("tr[data-route] a").first().click();
      await page.waitForURL(/history\/\d+\?source=saved&sort=time/);
      await page.reload();
      await page.locator("section.card h2").waitFor();
      await page.locator("h1 a").click();
      assert.equal(new URL(page.url()).search, "?source=saved&sort=time");
    }
    await page.goto("/admin/users");
    if (role === "admin") {
      await page.getByText("Create user", { exact: true }).waitFor();
      const username = "test" + Date.now();
      await page.locator("[name=username]").fill(username);
      await page.locator("[name=password]").fill(crypto.randomUUID());
      await page.getByText("Create account", { exact: true }).click();
      await page.getByText("Created " + username).waitFor();
    } else await page.waitForURL("**/403");
    await page.getByText("Sign out", { exact: true }).click();
    await page.waitForURL("**/login");
    await page.context().close();
    console.log(role, "passed");
  }
} finally {
  await browser.close();
  await server.close();
}
