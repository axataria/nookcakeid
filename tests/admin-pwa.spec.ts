import { expect, test } from "@playwright/test";

test.describe("Admin Mobile PWA", () => {
  test("serves admin manifest, icons, service worker, and offline page without auth redirect", async ({
    request,
    baseURL,
  }) => {
    const targetBase = baseURL || "http://127.0.0.1:3100";
    const port = new URL(targetBase).port || "3100";
    const adminHeaders = {
      host: `admin.localhost:${port}`,
      "x-forwarded-host": `admin.localhost:${port}`,
    };

    const manifestRes = await request.get(
      `${targetBase}/admin-manifest.webmanifest`,
      { headers: adminHeaders },
    );
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.name).toBe("nook & cake. Admin");
    expect(manifest.short_name).toBe("nook admin");
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/");
    expect(manifest.icons).toHaveLength(3);
    expect(manifest.shortcuts).toHaveLength(4);

    for (const assetPath of [
      "/sw.js",
      "/offline.html",
      "/icons/admin-icon-192.png",
      "/icons/admin-icon-512.png",
      "/icons/admin-icon-maskable-512.png",
      "/icons/admin-apple-touch-icon.png",
    ]) {
      const res = await request.get(`${targetBase}${assetPath}`, {
        headers: adminHeaders,
      });
      expect(res.status(), `${assetPath} should return 200`).toBe(200);
    }
  });

  test("registers service worker and renders mobile admin shell after login", async ({
    page,
    baseURL,
  }) => {
    const port = new URL(baseURL || "http://127.0.0.1:3100").port || "3100";
    const adminBase = `http://admin.localhost:${port}`;

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${adminBase}/login`, { waitUntil: "networkidle" });

    const manifestHref = await page
      .locator('link[rel="manifest"]')
      .getAttribute("href");
    expect(manifestHref).toBe("/admin-manifest.webmanifest");

    const themeColor = await page
      .locator('meta[name="theme-color"]')
      .getAttribute("content");
    expect(themeColor).toBe("#0E5B44");

    const swScriptUrl = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      return reg.active?.scriptURL || null;
    });
    expect(swScriptUrl).toContain("/sw.js");

    await page.getByLabel("Email Owner").fill("owner@nookcake.shop");
    await page.getByLabel("Password").fill("nookcake2026");
    await page.getByRole("button", { name: /Masuk ke Admin/i }).click();

    await expect(page).toHaveURL(new RegExp(`^${adminBase}/?$`));
    await expect(
      page.getByRole("navigation", { name: "Navigasi cepat mobile" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Lainnya" }).click();
    await expect(page.getByText("Menu Operasional Lainnya")).toBeVisible();
  });
});
