const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const fs = require("fs"),
    http = require("http");
  const srv = http.createServer((q, r) => {
    let f = "." + q.url.split("?")[0];
    if (f === "./") f = "./index.html";
    fs.readFile(f, (e, b) => {
      r.writeHead(e ? 404 : 200, {
        "Content-Type": f.endsWith(".js")
          ? "text/javascript"
          : f.endsWith(".html")
            ? "text/html"
            : f.endsWith(".css")
              ? "text/css"
              : "application/octet-stream",
      });
      r.end(e ? "" : b);
    });
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
  const origin = "http://127.0.0.1:" + srv.address().port;
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--disable-gpu"],
  });
  try {
    for (const [handle, lang, width] of [
      ["jesus", "es", 360],
      ["julisa", "en", 430],
      ["jesus", "en", 1280],
    ]) {
      const p = await browser.newPage({
        viewport: { width, height: 880 },
        serviceWorkers: "block",
      });
      await p.route("**/*", (r) =>
        r.request().url().startsWith(origin)
          ? r.continue()
          : r.fulfill({ json: [] }),
      );
      p.setDefaultTimeout(5000);
      await p.goto(origin + "/", { waitUntil: "domcontentloaded" });
      await p.evaluate(
        async ({ handle, lang }) => {
          state.profile = { id: "sim-" + handle, handle, display_name: handle };
          state.demo = false;
          getDashboard = async () => ({ crowns: [], coins: 0 });
          rpc = async (name) =>
            name === "jj_sections"
              ? Object.fromEntries(menus.map(([id]) => [id, true]))
              : {};
          JJSections.user = state.profile.id;
          JJSections.values = Object.fromEntries(
            menus.map(([id]) => [id, true]),
          );
          UniverseI18n.setLanguage(lang, false);
          await navigate("horimiya-jxj");
        },
        { handle, lang },
      );
      const area = p.locator("#jj-horimiya"),
        dates = area.locator(".h-grid button");
      await dates.first().waitFor();
      assert.equal(await dates.count(), 13);
      await dates.nth(3).click();
      await area.locator(".h-task input").first().check();
      await area.locator('[data-skip="1"]').click();
      await area.locator('[data-skip="2"]').click();
      assert.equal(await area.locator("progress").getAttribute("value"), "1");
      await p.evaluate(async () => {
        await contentPage("horimiya-jxj", state.version);
      });
      assert.equal(await dates.nth(3).getAttribute("aria-pressed"), "true");
      await dates.first().click();
      await (async () => {
        const assert = require("assert/strict");
        for (let i = 0; i < 13; i++) {
          await dates.nth(i).click();
          const box = area.locator("fieldset").first(),
            input = box.locator("textarea").first();
          await input.fill("fixture " + i);
          if (i === 0 || i === 9)
            await box.locator(".h-pixels button").nth(8).click();
          await box
            .getByRole("button", {
              name: /Guardar en mi cuaderno|Save to my journal/,
            })
            .click();
          await box
            .getByRole("button", { name: /Tapar respuestas|Cover answers/ })
            .click();
          assert.equal(await input.isVisible(), false);
          await box
            .getByRole("button", { name: /Revelar juntos|Reveal together/ })
            .click();
          await dates.nth((i + 1) % 13).click();
          await dates.nth(i).click();
          assert.equal(await input.inputValue(), "fixture " + i);
        }
      })();
      await (async () => {
        const assert = require("assert/strict");
        await p.evaluate(() => {
          let room = null;
          rpc = async (n, a) => {
            if (n !== "jj_horimiya_watch") return {};
            if (a.p_action === "open")
              room = {
                episode: a.p_episode,
                room_code: "fixture",
                jesus_ready: false,
                julisa_ready: false,
              };
            if (a.p_action === "ready")
              room[state.profile.handle + "_ready"] = true;
            return room
              ? { ...room, server_time: new Date().toISOString() }
              : null;
          };
        });
        const room = area.locator("details").first();
        await room.locator("summary").click();
        await room
          .getByRole("button", { name: /Abrir sala|Open couple/ })
          .click();
        const ready = room.getByRole("button", {
          name: /Estoy listo|I’m ready/,
        });
        await ready.click();
        assert.equal(await ready.isDisabled(), true);
        const album = area.locator("details").last();
        await album.locator("summary").click();
        await album.locator("li").first().waitFor();
        assert.equal(await album.locator("li").count(), 13);
        const file = p.waitForEvent("download");
        await album.getByRole("button", { name: /Export/ }).click();
        assert.match((await file).suggestedFilename(), /\.json$/);
      })();
      await (async () => {
        const assert = require("assert/strict");
        await p.evaluate(async () => {
          const key = "jj-horimiya-v1:" + state.profile.id;
          let data = {};
          for (let i = 0; i < 13; i++) data[i] = [true, true, true];
          localStorage.setItem(key, JSON.stringify(data));
          await contentPage("horimiya-jxj", state.version);
        });
        await area.locator("article details summary").click();
        await area.locator("figure").first().waitFor();
        assert.equal(await area.locator("figure").count(), 3);
      })();
      assert.equal(
        await p.evaluate(() => {
          state.demo = true;
          const demo = sectionAllowed("horimiya-jxj");
          state.demo = false;
          state.profile.handle = "guest";
          return demo || sectionAllowed("horimiya-jxj");
        }),
        false,
      );
      console.log(handle, lang, width, "passed");
      await p.close();
    }
  } finally {
    await browser.close();
    srv.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
