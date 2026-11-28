const { chromium } = require("playwright");
const assert = require("node:assert/strict"),
  path = require("node:path");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN,
    args: ["--no-sandbox", "--disable-gpu"],
  });
  const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    }),
    p = await ctx.newPage();
  const errors = [],
    requests = [],
    passed = [];
  p.setDefaultTimeout(4500);
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await ctx.route(/https?:/, (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  const b = (name) => p.getByRole("button", { name, exact: true }),
    dlg = () => p.getByRole("dialog"),
    close = async () => b("Close panel").click(),
    more = async () => b("More").click(),
    opt = (txt) => dlg().getByRole("button", { name: new RegExp("^" + txt) }),
    line = (s) => {
      passed.push(s);
      console.log("PASS", s);
    };
  const has = async (locator) =>
    assert.ok(
      (await locator.count()) > 0 && (await locator.first().isVisible()),
    );
  const heading = (s) => p.getByRole("heading", { name: s, exact: true });
  const openSettings = async (s) => {
    await more();
    await opt(s).click();
  };
  const checkWidth = async () => {
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow",
    );
  };
  const system = async (name) => {
    await b("Switch system").click();
    await opt(name).click();
  };
  await p.goto("file://" + path.resolve("DESUN-Monitor.html"));
  await has(heading("Garden Residence"));
  for (const name of ["Home", "Solutions", "Projects"])
    assert.equal(await b(name).isDisabled(), true);
  await b("Site").click();
  await has(p.getByRole("group", { name: "Illustrative site plan" }));
  for (const name of [
    "Solar array",
    "Inverter",
    "Home load",
    "Battery",
    "Utility grid",
  ]) {
    await b("Inspect " + name).click();
    await has(heading(name));
    await close();
  }
  await b("Flow").click();
  line("Both visualizations and all five device inspections");
  const modes = [
    "Sunny daytime",
    "Cloudy weather",
    "Nighttime",
    "High electricity consumption",
    "Power outage",
    "Battery charging",
    "Battery discharging",
    "Inverter disconnected",
  ];
  for (const [site, disabled] of [
    ["Garden Residence", []],
    ["Westside Studio", ["Battery charging", "Battery discharging"]],
    ["Oasis Retreat", ["Power outage"]],
  ]) {
    await system(site);
    let previous = "Sunny daytime";
    for (const mode of modes) {
      await b(previous).click();
      const option = opt(mode);
      if (disabled.includes(mode)) {
        assert.ok(await option.isDisabled());
        await close();
        continue;
      }
      await option.click();
      previous = mode;
      await has(b(mode));
      await checkWidth();
      if (mode === "Inverter disconnected") {
        assert.equal(await p.locator(".flow-current").count(), 0);
        await has(p.getByText("No current reading"));
      }
      if (mode === "Nighttime")
        assert.ok((await p.locator(".flow-current").count()) > 0);
    }
    if (site === "Westside Studio")
      assert.equal(await b("Inspect Battery").count(), 0);
    if (site === "Oasis Retreat")
      assert.equal(await b("Inspect Utility grid").count(), 0);
  }
  line(
    "21 applicable scenarios, inapplicable controls, offline data, topology-aware components",
  );
  await system("Garden Residence");
  await b("Analytics").click();
  for (const range of ["Week", "Month", "Year", "Today"]) {
    await b(range).click();
    await p.getByRole("slider").waitFor();
    assert.equal(await b(range).getAttribute("aria-pressed"), "true");
    await checkWidth();
  }
  const slider = p.getByRole("slider");
  await slider.focus();
  await slider.press("End");
  await has(p.locator(".chart-tip"));
  assert.equal(await slider.getAttribute("aria-valuenow"), "29");
  await slider.press("Home");
  assert.equal(await slider.getAttribute("aria-valuenow"), "1");
  await slider.press("ArrowRight");
  for (const name of [
    "Import",
    "Export",
    "Charge",
    "Discharge",
    "Consumption",
    "Solar",
  ])
    await b(name).click();
  const rect = await slider.boundingBox();
  await p.touchscreen.tap(
    rect.x + rect.width * 0.55,
    rect.y + rect.height * 0.45,
  );
  await has(p.locator(".chart-tip"));
  assert.ok(Number(await slider.getAttribute("aria-valuenow")) > 2);
  await p.mouse.move(rect.x + rect.width * 0.72, rect.y + rect.height * 0.5);
  await has(p.locator(".chart-tip"));
  for (const st of ["Empty", "Offline", "Error", "Loading", "Ready"]) {
    await openSettings("History simulation");
    await opt(st).click();
    if (["Empty", "Offline", "Error"].includes(st)) {
      await has(p.locator(".history-state"));
      await p.locator(".history-state button").click();
    }
    await slider.waitFor();
  }
  line(
    "All history ranges, six legends, keyboard, touch, mouse, empty/offline/error recovery and loading",
  );
  await b("Devices").click();
  await b("Connection status").click();
  for (const state of ["stale", "error", "offline", "normal"]) {
    await p.getByLabel("Simulate telemetry state").selectOption(state);
    assert.ok(
      (await dlg().innerText()).includes(
        {
          normal: "Demo",
          stale: "Stale data",
          offline: "Offline",
          error: "Error",
        }[state] + " · simulated",
      ),
    );
  }
  await close();
  await b("Device settings").click();
  await has(p.getByText("Last communication", { exact: true }));
  await b("Configure demo connection").click();
  await close();
  await b("Maintenance reminders").click();
  await p.getByRole("checkbox").uncheck();
  await close();
  await b("System notifications").click();
  await has(p.getByText("No system notifications."));
  await close();
  await b("Maintenance reminders").click();
  await p.getByRole("checkbox").check();
  await close();
  await b("System notifications").click();
  await b("Mark all as read").click();
  assert.ok(await b("Marked as read").isDisabled());
  await close();
  line(
    "Device settings, all telemetry states, maintenance reminders and notification read state",
  );
  await openSettings("Appearance");
  await b("Dark").click();
  await close();
  assert.equal(await p.locator(".dm").getAttribute("data-theme"), "dark");
  await b("Monitor").click();
  await openSettings("Appearance");
  await b("Light").click();
  await close();
  await openSettings("Electricity tariff");
  await p.getByLabel("Import tariff (EGP / kWh)").fill("3.50");
  await b("Save tariff").click();
  await openSettings("Electricity tariff");
  assert.equal(
    await p.getByLabel("Import tariff (EGP / kWh)").inputValue(),
    "3.5",
  );
  await close();
  await openSettings("Refresh controls");
  await p.getByRole("checkbox").check();
  await b("Refresh now").click();
  await has(p.getByText("Latest sample 14:30:15"));
  await close();
  await p.reload();
  await openSettings("Refresh controls");
  assert.ok(await p.getByRole("checkbox").isChecked());
  await p.getByRole("checkbox").uncheck();
  await close();
  line("Appearance themes, tariff editing, refresh and preference persistence");
  await b("My solar systems").click();
  await has(heading("My solar systems"));
  await b("Add system").click();
  await b("Continue").click();
  await has(heading("Select system type"));
  for (const type of ["Off-Grid", "On-Grid", "Hybrid"])
    await p.locator(".type-choice").filter({ hasText: type }).click();
  await p.getByLabel("Installation name").fill("QA House");
  await p.getByLabel("PV capacity (kWp)").fill("7.2");
  await p.getByLabel("Location (optional)").fill("Cairo");
  await b("Continue").click();
  await has(heading("Connect your inverter"));
  await p.locator("summary").click();
  for (const name of ["GROWATT", "HOPEWIND", "SHINEGIANT"])
    await b(name).click();
  await b("Use demo identifiers").click();
  await p.getByLabel("Inverter model").selectOption("Model unavailable");
  await p.getByLabel("Serial number").fill("MANUAL-111");
  await p.getByLabel("Data logger ID").fill("LOG-999");
  await b("Simulate connection").click();
  await has(b("Connecting…"));
  await heading("QA House").waitFor();
  await b("Inspect Inverter").click();
  await has(p.getByText("MANUAL-111"));
  await has(p.getByText("Connected · simulated"));
  await close();
  await p.reload();
  await has(heading("QA House"));
  await openSettings("Inverter connection");
  await b("Pair demo inverter").click();
  await b("Back").click();
  await has(heading("My solar systems"));
  await b("Monitor").click();
  line(
    "System selection, add flow, validation, three brands, model/manual IDs, connecting, simulated pairing, persistence and re-pair cancellation",
  );
  for (const width of [360, 390, 430, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 900 });
    for (const page of ["Overview", "Analytics", "Devices"]) {
      await b(page).click();
      await checkWidth();
    }
    await more();
    await checkWidth();
    await close();
  }
  await b("Monitor").click();
  await p.setViewportSize({ width: 390, height: 844 });
  await openSettings("Appearance");
  await p.keyboard.press("Escape");
  assert.equal(await dlg().count(), 0);
  await p.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await p
      .locator(".flow-current")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  line(
    "Six viewport widths, dialog Escape, reduced motion, zero external requests and zero console errors",
  );
  await browser.close();
  console.log("UI QA complete");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
