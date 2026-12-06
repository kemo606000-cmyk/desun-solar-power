const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', args: ['--no-sandbox'] });
  const origin = process.env.DESUN_DEV_URL || 'http://localhost:3000/';
  try {
    const page = await browser.newPage({ viewport: {width:390,height:844}, reducedMotion:'reduce' });
    let requests = 0;
    const outbound = [];
    const cors = { 'access-control-allow-origin': new URL(origin).origin };
    await page.route('**/api/ai', async route => {
      if (route.request().method() === 'OPTIONS') {
        await route.fulfill({ status:204, headers:{...cors,'access-control-allow-methods':'POST','access-control-allow-headers':'content-type'} });
        return;
      }
      outbound.push(route.request().postDataJSON());
      requests++;
      if (requests === 1) {
        await route.fulfill({ status:503, headers:cors, json:{error:'Fixture unavailable'} });
      } else if (requests === 2) {
        const answer = 'أهلاً | 你好\n\n| المصدر | 功率 |\n| --- | --- |\n| ألواح | 2 kW |';
        await route.fulfill({ status:200, headers:{...cors,'content-type':'text/event-stream; charset=utf-8'},
          body:`data: ${JSON.stringify({delta:answer})}\n\ndata: {"done":true}\n\n` });
      }
    });

    await page.goto(origin + '#/more');
    await page.getByRole('button', {name:/DESUN Assistant/}).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await dialog.getByRole('textbox', {name:'Message to DESUN AI'}).fill('How does solar work?');
    await dialog.getByRole('button', {name:'Send message'}).click();
    await dialog.getByRole('button', {name:'Retry',exact:true}).click();
    await dialog.getByRole('table').getByText('2 kW').waitFor();
    assert.equal(await dialog.locator('.ai-message-user').count(),1);
    assert.equal(outbound[0].message,outbound[1].message);
    await dialog.getByRole('textbox', {name:'Message to DESUN AI'}).fill('Stop test');
    await dialog.getByRole('textbox', {name:'Message to DESUN AI'}).press('Enter');
    await dialog.getByRole('button', {name:'Stop response'}).click();
    await dialog.getByRole('button', {name:'Stop response'}).waitFor({state:'hidden'});
    await dialog.getByRole('button', {name:'Close assistant'}).click();
    await page.getByRole('button', {name:'Open DESUN AI'}).click();
    await dialog.getByRole('table').waitFor();
    console.log('PASS assistant fixture: retry, safe mixed-language table, cancellation, and retained conversation');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
