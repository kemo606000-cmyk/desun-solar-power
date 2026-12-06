const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { AxeBuilder } = require(process.env.AXE_MODULE || '@axe-core/playwright');

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', args: ['--no-sandbox'] });
  const base = process.env.DESUN_PREVIEW_URL || 'http://127.0.0.1:3048/';
  try {
    for (const colorScheme of ['light', 'dark']) {
      const context = await browser.newContext({ viewport: {width:390,height:844}, colorScheme, reducedMotion:'reduce' });
      const page = await context.newPage();
      for (const route of ['home','monitor','monitor/analytics','monitor/devices','calculator','account','consultation','more']) {
        await page.goto(base + '#/' + route);
        await page.locator('#app-content .screen').first().waitFor();
        const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
        console.log(JSON.stringify({ colorScheme, route, passed: result.passes.length,
          violations: result.violations.map(v => ({ id:v.id, impact:v.impact, targets:v.nodes.map(n => n.target) })) }));
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
