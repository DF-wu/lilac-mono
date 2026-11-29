const assert = require("node:assert/strict");
const fs = require("node:fs");
// Run against a fresh `bun run dev:web` fixture with an externally installed Playwright runtime.
// Arguments: playwright-core module path, Chromium executable, seeded empty-thread URL, evidence directory.
const [playwrightPath, executablePath, fixtureUrl, out] = process.argv.slice(2);
if (!playwrightPath || !executablePath || !fixtureUrl || !out) {
  throw new Error(
    "Usage: node dictation-shortcut.browser.cjs <playwright-core> <chromium> <fixture-url> <evidence-dir>",
  );
}
const { chromium } = require(playwrightPath);
const url = new URL(fixtureUrl);
assert.equal(url.hostname, "127.0.0.1", "Use the local synthetic fixture only");
const origin = url.origin;
const thread = url.searchParams.get("thread");
assert.ok(thread, "Use the seeded empty-thread URL printed by dev:web");
fs.mkdirSync(out, { recursive: true });
const results = [];
let browser;
async function test(name, run) {
  await run();
  results.push(name);
  console.log("PASS", name);
}
(async () => {
  browser = await chromium.launch({ headless: true, executablePath, args: ["--no-sandbox"] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await context.addInitScript(() => {
    window.__mic = {
      requests: 0,
      starts: 0,
      stops: 0,
      tracksStopped: 0,
      bytes: 0,
      delay: false,
      pending: [],
      recorders: [],
    };
    Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
      value: async () => {
        const m = window.__mic;
        m.requests++;
        if (m.delay) await new Promise((resolve) => m.pending.push(resolve));
        const audio = new AudioContext();
        await audio.resume();
        const oscillator = audio.createOscillator();
        const destination = audio.createMediaStreamDestination();
        oscillator.connect(destination);
        oscillator.start();
        destination.stream.getTracks().forEach((track) => {
          const stop = track.stop.bind(track);
          let stopped = false;
          track.stop = () => {
            if (stopped) return;
            stopped = true;
            m.tracksStopped++;
            stop();
            oscillator.stop();
            void audio.close();
          };
        });
        return destination.stream;
      },
    });
    const start = MediaRecorder.prototype.start,
      stop = MediaRecorder.prototype.stop;
    MediaRecorder.prototype.start = function (...args) {
      window.__mic.starts++;
      window.__mic.recorders.push(this);
      this.addEventListener("dataavailable", (e) => (window.__mic.bytes += e.data.size));
      return start.apply(this, args);
    };
    MediaRecorder.prototype.stop = function (...args) {
      window.__mic.stops++;
      return stop.apply(this, args);
    };
  });
  const page = await context.newPage();
  const errors = [];
  const warnings = [];
  const uploads = [];
  const sends = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") warnings.push(m.text());
  });
  page.on("websocket", (socket) =>
    socket.on("framesent", (e) => {
      if (
        typeof e.payload === "string" &&
        /inputs.{0,30}submit|submit.{0,30}inputs/.test(e.payload)
      )
        sends.push(e.payload);
    }),
  );
  let respond = true,
    responseGate;
  await page.route(origin + "/fixture-asr", async (route) => {
    const body = route.request().postDataBuffer();
    uploads.push({
      size: body?.length,
      mp4: body?.includes(Buffer.from("dictation.mp4")),
      webm: body?.includes(Buffer.from("dictation.webm")),
    });
    if (!respond) await new Promise((resolve) => (responseGate = resolve));
    await route
      .fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ text: "Synthetic dictated paragraph " + uploads.length }),
      })
      .catch(() => {});
  });
  await page.goto(origin + "/?thread=" + thread);
  await page.getByLabel("Username", { exact: true }).fill("owner");
  await page.getByLabel("Password", { exact: true }).fill("native-fixture-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const editor = page.locator('#chat [data-ui="composer-input"][contenteditable="true"]');
  await editor.waitFor();
  const settings = () => page.getByRole("button", { name: "Settings", exact: true }).click();
  const close = async () => {
    await page.getByRole("dialog").getByRole("button", { name: "Close", exact: true }).click();
    await page.getByRole("dialog").waitFor({ state: "hidden" });
  };
  const row = () => page.locator("#shortcut-holdToDictate").locator("xpath=../..");
  const assign = async (chord) => {
    await settings();
    await page.getByRole("tab", { name: "Keybindings", exact: true }).click();
    await page.getByLabel("Hold to dictate", { exact: true }).click();
    await page.keyboard.press(chord);
    await row().getByRole("button", { name: "Save", exact: true }).click();
    await close();
  };
  const count = () =>
    page.evaluate(() => ({ ...window.__mic, recorders: undefined, pending: undefined }));
  const idle = () =>
    page
      .getByRole("button", { name: "Cancel dictation", exact: true })
      .waitFor({ state: "hidden" });
  const down = async () => {
    await editor.focus();
    await page.keyboard.down("Control");
    await page.keyboard.down("Alt");
    await page.keyboard.down("m");
    await page.getByRole("status").filter({ hasText: "Recording…" }).waitFor();
  };
  const data = async () => {
    const before = (await count()).bytes;
    await page.evaluate(() => window.__mic.recorders.at(-1).requestData());
    await page.waitForFunction((n) => window.__mic.bytes > n, before);
  };
  const release = async () => {
    await page.keyboard.up("m");
    await page.keyboard.up("Alt");
    await page.keyboard.up("Control");
  };
  await test("settings defaults unassigned, rejects existing conflict, assigns tested example", async () => {
    await settings();
    await page.getByRole("tab", { name: "Keybindings", exact: true }).click();
    assert.equal(
      await page.getByLabel("Hold to dictate", { exact: true }).inputValue(),
      "Unassigned",
    );
    await page.getByLabel("Hold to dictate", { exact: true }).click();
    await page.keyboard.press("Control+Alt+n");
    assert.equal(await row().getByRole("button", { name: "Save", exact: true }).isDisabled(), true);
    assert.match(await row().innerText(), /Already used by New conversation/);
    assert.equal((await count()).requests, 0);
    await page.keyboard.press("Control+Alt+m");
    await row().getByRole("button", { name: "Save", exact: true }).click();
    await page.getByLabel("Hold to dictate", { exact: true }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: out + "/keyboard-settings.png" });
    await page.getByRole("tab", { name: "Settings", exact: true }).click();
    await page.getByLabel("Transcription URL", { exact: true }).fill(origin + "/fixture-asr");
    await close();
    assert.equal(
      await page
        .getByRole("button", { name: "Start dictation", exact: true })
        .getAttribute("aria-keyshortcuts"),
      "Control+Alt+M",
    );
  });
  await test("held chord, repeat and click during keyboard take, release -> one upload, editable draft, no send", async () => {
    await editor.fill("Keep this draft.");
    await down();
    await data();
    const before = await count();
    await page.keyboard.down("m");
    await page.getByRole("button", { name: "Stop dictation", exact: true }).click();
    assert.equal((await count()).starts, before.starts);
    assert.equal(uploads.length, 0);
    await page.screenshot({ path: out + "/held-recording.png" });
    await release();
    await idle();
    await page.waitForFunction(() =>
      document
        .querySelector('#chat [data-ui="composer-input"]')
        .textContent.includes("Synthetic dictated paragraph 1"),
    );
    assert.equal(uploads.length, 1);
    assert.match(await editor.innerText(), /Keep this draft/);
    assert.equal(await editor.getAttribute("contenteditable"), "true");
    assert.equal(sends.length, 0);
    assert.equal(uploads[0].mp4, true);
    assert.equal(await page.getByText("No messages yet", { exact: true }).count(), 1);
    await page.screenshot({ path: out + "/editable-result.png" });
  });
  await test("normal click take ignores matching chord and unrelated keyup, click stop uploads once", async () => {
    await page.getByRole("button", { name: "Start dictation", exact: true }).click();
    await page.getByRole("status").filter({ hasText: "Recording…" }).waitFor();
    await data();
    await page.keyboard.press("Control+Alt+m");
    await page.keyboard.press("x");
    assert.equal(uploads.length, 1);
    assert.equal(
      await page.getByRole("button", { name: "Stop dictation", exact: true }).count(),
      1,
    );
    await page.getByRole("button", { name: "Stop dictation", exact: true }).click();
    await idle();
    assert.equal(uploads.length, 2);
  });
  await test("required modifier released first stops despite missing main-key keyup", async () => {
    await down();
    await data();
    await page.keyboard.up("Control");
    await idle();
    assert.equal(uploads.length, 3);
    await release();
  });
  await test("release before delayed permission discards and stops late synthetic stream", async () => {
    await page.evaluate(() => (window.__mic.delay = true));
    await editor.focus();
    const before = await count();
    await page.keyboard.down("Control");
    await page.keyboard.down("Alt");
    await page.keyboard.down("m");
    await page.getByRole("status").filter({ hasText: "Allow microphone…" }).waitFor();
    await release();
    await idle();
    await page.evaluate(() => {
      window.__mic.delay = false;
      window.__mic.pending.splice(0).forEach((resolve) => resolve());
    });
    await page.waitForFunction((n) => window.__mic.tracksStopped > n, before.tracksStopped);
    assert.equal((await count()).starts, before.starts);
    assert.equal(uploads.length, 3);
  });
  await test("blur, pagehide, tab hide, Escape and composition interrupt without upload", async () => {
    for (const action of ["blur", "pagehide", "hidden", "escape", "composition"]) {
      await down();
      await data();
      if (action === "hidden")
        await page.evaluate(() => {
          Object.defineProperty(document, "hidden", { configurable: true, value: true });
          document.dispatchEvent(new Event("visibilitychange"));
        });
      else if (action === "escape") await page.keyboard.press("Escape");
      else if (action === "composition") await editor.dispatchEvent("compositionstart");
      else await page.evaluate((type) => window.dispatchEvent(new Event(type)), action);
      await idle();
      await release();
      if (action === "hidden")
        await page.evaluate(() => {
          delete document.hidden;
          document.dispatchEvent(new Event("visibilitychange"));
        });
      assert.equal(uploads.length, 3, action);
    }
  });
  await test("opening settings or assistant/menu overlays cancels, recorder never starts ASR", async () => {
    await down();
    await data();
    await settings();
    await idle();
    await release();
    await page.getByRole("tab", { name: "Keybindings", exact: true }).click();
    const before = (await count()).requests;
    await page.getByLabel("Hold to dictate", { exact: true }).click();
    await page.keyboard.press("Control+Alt+m");
    assert.equal((await count()).requests, before);
    await close();
    for (const selector of ["menu", "listbox", "assistant"]) {
      await down();
      await page.evaluate((type) => {
        const el = document.createElement("div");
        el.id = "fixture-overlay";
        if (type === "assistant") el.dataset.ui = "cite-selection";
        else el.setAttribute("role", type);
        document.body.append(el);
      }, selector);
      await idle();
      await release();
      await page.locator("#fixture-overlay").evaluate((el) => el.remove());
      assert.equal(uploads.length, 3);
    }
  });
  await test("IME, AltGraph, prevented keys, wrong modifiers and unrelated editor do not capture", async () => {
    await editor.focus();
    const before = (await count()).requests;
    const captured = await editor.evaluate((el) => {
      const cases = [
        { isComposing: true },
        { altGraph: true },
        { prevented: true },
        { shiftKey: true },
      ];
      return cases.map((test) => {
        const e = new KeyboardEvent("keydown", {
          code: "KeyM",
          key: "m",
          ctrlKey: true,
          altKey: true,
          bubbles: true,
          cancelable: true,
          ...test,
        });
        if (test.altGraph)
          Object.defineProperty(e, "getModifierState", { value: (name) => name === "AltGraph" });
        if (test.prevented) e.preventDefault();
        el.dispatchEvent(e);
        return e.defaultPrevented;
      });
    });
    assert.deepEqual(captured, [false, false, true, false]);
    assert.equal((await count()).requests, before);
    await page.evaluate(() => {
      const i = document.createElement("input");
      i.id = "fixture-unrelated";
      document.body.append(i);
      i.focus();
    });
    await page.keyboard.press("Control+Alt+m");
    assert.equal((await count()).requests, before);
    await page.locator("#fixture-unrelated").evaluate((el) => el.remove());
  });
  await test("normal chat body focus can dictate", async () => {
    await editor.evaluate((el) => el.blur());
    await page.keyboard.down("Control");
    await page.keyboard.down("Alt");
    await page.keyboard.down("m");
    await page.getByRole("status").filter({ hasText: "Recording…" }).waitFor();
    await data();
    await release();
    await idle();
    assert.equal(uploads.length, 4);
  });
  await test("navigation and read-only editor interruption cancel without upload or wrong-draft text", async () => {
    await down();
    await editor.evaluate((el) => el.setAttribute("contenteditable", "false"));
    await idle();
    await release();
    await page
      .locator('#chat [data-ui="composer-input"]')
      .evaluate((el) => el.setAttribute("contenteditable", "true"));
    await down();
    await page.getByRole("button", { name: "New conversation", exact: true }).click();
    await idle();
    await release();
    assert.equal(uploads.length, 4);
  });
  await test("changing the binding through settings leaves the old chord inactive", async () => {
    await editor.waitFor();
    await down();
    await settings();
    await idle();
    await release();
    await close();
    await assign("Control+Alt+q");
    await editor.focus();
    const before = (await count()).requests;
    await page.keyboard.press("Control+Alt+m");
    assert.equal((await count()).requests, before);
    await assign("Control+Alt+m");
  });
  await test("editing-reserved binding remains inactive inside the composer", async () => {
    await assign("Control+b");
    await editor.focus();
    const before = (await count()).requests;
    await page.keyboard.press("Control+b");
    assert.equal((await count()).requests, before);
    await assign("Control+Alt+m");
  });
  await test("unconfigured and invalid ASR do not capture the bound chord", async () => {
    for (const endpoint of ["", "invalid-url"]) {
      await settings();
      await page.getByRole("tab", { name: "Settings", exact: true }).click();
      await page.getByLabel("Transcription URL", { exact: true }).fill(endpoint);
      await close();
      await editor.focus();
      const before = (await count()).requests;
      assert.equal(
        await editor.evaluate((el) => {
          const event = new KeyboardEvent("keydown", {
            code: "KeyM",
            key: "m",
            ctrlKey: true,
            altKey: true,
            bubbles: true,
            cancelable: true,
          });
          el.dispatchEvent(event);
          return event.defaultPrevented;
        }),
        false,
      );
      assert.equal((await count()).requests, before);
    }
    await settings();
    await page.getByRole("tab", { name: "Settings", exact: true }).click();
    await page.getByLabel("Transcription URL", { exact: true }).fill(origin + "/fixture-asr");
    await close();
  });
  await test("macOS Cmd release stops even when the main-key keyup disappears", async () => {
    await page.evaluate(() =>
      Object.defineProperty(navigator, "userAgent", {
        configurable: true,
        value: "Mozilla/5.0 Macintosh Mac OS X",
      }),
    );
    await assign("Meta+Alt+m");
    await editor.focus();
    await page.keyboard.down("Meta");
    await page.keyboard.down("Alt");
    await page.keyboard.down("m");
    await page.getByRole("status").filter({ hasText: "Recording…" }).waitFor();
    await data();
    await page.keyboard.up("Meta");
    await idle();
    assert.equal(uploads.length, 5);
    await page.keyboard.up("m");
    await page.keyboard.up("Alt");
    await page.evaluate(() => delete navigator.userAgent);
    await assign("Control+Alt+m");
  });
  await test("Escape aborts an in-flight keyboard transcription and ignores a late response", async () => {
    respond = false;
    await down();
    await data();
    const next = page.waitForRequest(origin + "/fixture-asr");
    await release();
    await next;
    await page.getByRole("status").filter({ hasText: "Transcribing…" }).waitFor();
    await page.keyboard.press("Escape");
    await idle();
    assert.equal(uploads.length, 6);
    respond = true;
    responseGate();
    assert.doesNotMatch(await editor.innerText(), /Synthetic dictated paragraph 6/);
  });
  await test("release after the two-minute limit preserves the already-started transcription", async () => {
    await page.clock.install();
    respond = false;
    await down();
    await data();
    const next = page.waitForRequest(origin + "/fixture-asr");
    await page.clock.fastForward(120_000);
    await next;
    await page.getByRole("status").filter({ hasText: "Transcribing…" }).waitFor();
    assert.equal(uploads.length, 7);
    await release();
    assert.equal(
      await page.getByRole("status").filter({ hasText: "Transcribing…" }).isVisible(),
      true,
      "Releasing the chord must not cancel a take already stopped by the recording limit",
    );
    respond = true;
    responseGate();
    await idle();
    assert.match(await editor.innerText(), /Synthetic dictated paragraph 7/);
  });
  assert.equal(sends.length, 0);
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    out + "/browser-results.json",
    JSON.stringify(
      {
        origin,
        viewport: { width: 1440, height: 1000 },
        results,
        uploads,
        errors,
        warnings,
        counts: await count(),
      },
      null,
      2,
    ),
  );
  await browser.close();
})().catch(async (e) => {
  console.error(e);
  if (browser) await browser.close();
  process.exit(1);
});
