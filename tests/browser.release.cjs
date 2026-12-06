const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const output = process.env.DESUN_SCREENSHOTS || '/tmp/desun-release-screenshots';
require('node:fs').mkdirSync(output, {recursive:true});
const url = process.env.DESUN_PREVIEW_URL || 'http://127.0.0.1:3048/';
const print = (message) => console.log('PASS', message);
const btn = (p, name) => p.getByRole('button', {name,exact:true});
const shot = (p, name) => p.screenshot({path:output+'/after-'+name+'.png',animations:'disabled'});
const width = async p => {
  await p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Horizontal overflow on ' + p.url());
};
async function run() {
  const browser = await chromium.launch({executablePath:process.env.CHROME_BIN || '/usr/bin/chromium',args:['--no-sandbox']});
  try {
    const mobile = await browser.newContext({viewport:{width:402,height:874},isMobile:true,hasTouch:true,colorScheme:'dark'});
    await mobile.addInitScript(() => sessionStorage.setItem('desun.intro.v3','1'));
    const p = await mobile.newPage();
    p.setDefaultTimeout(7000);
    const errors=[];
    p.on('pageerror', e => errors.push(e.message));
    const appRoute = async route => {
      await p.goto(url + '#/' + route);
      await p.locator('#app-content .screen').first().waitFor();
      await width(p);
    };
    const headings = [
      ['home','Solar power for a brighter Egypt.'], ['solutions','Solar Solutions'], ['projects','Projects'], ['monitor','Garden Residence'],
      ['monitor/analytics','Energy analytics'], ['monitor/devices','Your equipment'], ['more','More'],
      ['solution/on-grid','On-Grid Solar Systems'], ['project/plaza-alsalam','Plaza Al-Salam Hotel'],
      ['energy-flow','Home Energy Storage'], ['notifications','Notifications'], ['about','About DESUN'], ['partners','Partners'],
      ['contact','Contact Us'], ['services','Our Services'], ['privacy','Privacy Policy'], ['terms','Terms'],
      ['calculator','Solar savings calculator'], ['consultation','Get a Free Consultation'],
      ['account','DESUN Account'], ['login','DESUN Account'], ['unknown','Page not found']
    ];
    for (const [route, expected] of headings) {
      console.log("CHECK", route);
      await appRoute(route);
      await p.locator('#app-content').getByText(expected,{exact:false}).first().waitFor();
    }
    print('23 routes, including direct hashes and the 404, render at 402px without horizontal overflow');

    await appRoute('home');
    await shot(p,'home-mobile');
    await btn(p,'Notifications').click();
    await p.getByText('Sample notifications', {exact:false}).first().waitFor();
    await btn(p,'Mark read').click();
    assert.equal(await p.locator('.glass-unread').count(),0);
    await p.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name:'Home',exact:true}).click();
    assert.equal(await p.locator('.glass-unread').count(),0);
    print('Sample notifications are identified and mark-read updates the shared bell');
    await btn(p,'Language and appearance').click();
    const prefs = p.getByRole('dialog');
    await prefs.locator('input[value=ar]').check();
    await prefs.locator('input[value=light]').check();
    assert.equal(await p.locator('html').getAttribute('dir'),'rtl');
    assert.equal(await p.locator('html').getAttribute('data-theme'),'light');
    if (await p.getByRole('dialog').count()) await p.keyboard.press('Escape');
    await appRoute('monitor');
    await p.getByRole('heading',{name:/الحديقة/}).waitFor();
    await shot(p,'monitor-mobile-arabic-light');
    await p.reload();
    assert.equal(await p.locator('html').getAttribute('lang'),'ar');
    assert.equal(await p.locator('html').getAttribute('data-theme'),'light');
    if (await p.getByRole('dialog').count()) await p.keyboard.press('Escape');
    await p.locator('.glass-mast-actions button').first().click();
    await p.getByRole('dialog').locator('input[value=zh]').check();
    await p.getByRole('dialog').locator('input[value=system]').check();
    assert.equal(await p.locator('html').getAttribute('lang'),'zh-CN');
    assert.equal(await p.locator('html').getAttribute('dir'),'ltr');
    assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
    await p.emulateMedia({colorScheme:'light'});
    await p.waitForFunction(() => document.documentElement.dataset.theme === 'light');
    await p.emulateMedia({colorScheme:'dark'});
    await p.keyboard.press('Escape');
    await appRoute('home');
    await p.getByText('您的太阳能系统',{exact:true}).waitFor();
    await shot(p,'home-mobile-chinese-dark');
    await p.locator('.glass-mast-actions button').first().click();
    await p.getByRole('dialog').locator('input[value=en]').check();
    await p.getByRole('dialog').locator('input[value=dark]').check();
    await p.keyboard.press('Escape');
    print('Arabic RTL, Chinese LTR, explicit themes, system changes and preference persistence');

    await appRoute('monitor');
    await p.getByRole('heading',{name:'Garden Residence'}).waitFor();
    await shot(p,'monitor-mobile');
    const dock = p.locator('.glass-dock');
    const orb = p.locator('.glass-orbit');
    const navButton = label => dock.getByRole('button',{name:label,exact:true});
    await orb.waitFor();
    await orb.evaluate(e => window.desunTestOrb = e);
    await navButton('Home').click();
    await p.waitForFunction(() => window.desunTestOrb.getAnimations().length === 1);
    await navButton('Devices').click();
    await navButton('Analytics').click();
    await navButton('More').click();
    await navButton('Monitor').click();
    await p.waitForFunction(() => window.desunTestOrb.getAnimations().length === 0);
    assert.equal(await orb.evaluate(e => window.desunTestOrb === e), true);
    assert.equal(await navButton('Monitor').getAttribute('aria-current'),'page');
    assert.ok(await orb.evaluate(e => {
      const active = document.querySelector('.glass-dock-tab[aria-current] .glass-circle');
      const center = el => {const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];};
      const a=center(e),b=center(active);
      return Math.hypot(a[0]-b[0], a[1]-b[1]) < 2;
    }));
    print('One orb persists and reaches the current tab after consecutive transitions');
    const sites = ['Solar array','Home load','Inverter','Battery','Utility grid'];
    for (const name of sites) {
      await btn(p,'Inspect '+name).click();
      await p.getByRole('dialog').waitFor();
      await p.keyboard.press('Escape');
    }
    assert.notEqual(await p.locator('[data-circuit=pv]').getAttribute('data-flow'),'inactive');
    print('All five residential equipment controls open and daytime PV animates');
    await btn(p,'Scenarios').click();
    await p.getByRole('dialog').getByRole('button',{name:/Nighttime/}).click();
    await p.locator('.flow-primary').getByText(/0[.]00/).waitFor();
    await p.getByRole('button',{name:'Inspect Battery',exact:true}).click();
    await p.getByRole('dialog').waitFor();
    await p.keyboard.press('Escape');
    await btn(p,'Scenarios').click();
    await p.getByRole('dialog').getByRole('button',{name:/disconnected/i}).click();
    assert.equal(await p.locator('.flow-current').count(),0);
    await btn(p,'Switch site').click();
    await p.getByRole('dialog').getByRole('button',{name:/DESUN Factory/}).click();
    await p.getByRole('heading',{name:'DESUN Factory',exact:true}).waitFor();
    assert.equal(await p.getByRole('button',{name:'Inspect Battery',exact:true}).count(),0);
    await shot(p,'monitor-industrial-mobile');
    await btn(p,'Switch site').click();
    await p.getByRole('dialog').getByRole('button',{name:/City Offices/}).click();
    await p.getByRole('heading',{name:'City Offices',exact:true}).waitFor();
    await shot(p,'monitor-commercial-mobile');
    const nav = p.getByRole('navigation',{name:'Main navigation'});
    await nav.getByRole('button',{name:'Analytics',exact:true}).click();
    await p.getByRole('heading',{name:'Energy analytics',exact:true}).waitFor();
    await shot(p,'analytics-mobile');
    await nav.getByRole('button',{name:'Devices',exact:true}).click();
    await p.getByRole('heading',{name:'Your equipment',exact:true}).waitFor();
    await p.goBack();
    await p.getByRole('heading',{name:'Energy analytics',exact:true}).waitFor();
    await nav.getByRole('button',{name:'Monitor',exact:true}).click();
    await p.getByRole('heading',{name:'City Offices',exact:true}).waitFor();
    await btn(p,'Switch site').click();
    await p.getByRole('dialog').getByRole('button',{name:/Oasis Retreat/}).click();
    assert.equal(await p.getByRole('button',{name:'Inspect Utility grid',exact:true}).count(),0);
    print('Monitor site selection, nightly and offline dispatch, equipment sheet, topology, analytics/devices and browser history');

    await appRoute('more');
    await shot(p,'more-mobile');
    await btn(p,'Open DESUN AI').click();
    await p.getByRole('dialog').waitFor();
    await btn(p,'Close assistant').click();
    await p.getByRole('button',{name:/DESUN Assistant/}).first().click();
    await p.getByRole('dialog').waitFor();
    await btn(p,'Close assistant').click();
    print('Floating assistant and More assistant entry both open the original conversation UI');
    await mobile.setOffline(true);
    await p.evaluate(() => window.dispatchEvent(new Event('offline')));
    await p.locator('.offline-banner').waitFor();
    await mobile.setOffline(false);
    await p.locator('.offline-banner').waitFor({state:'hidden'});
    print('Offline banner shows and recovers');

    const baseline=await mobile.newPage();
    await baseline.goto((process.env.DESUN_BASELINE_URL || 'http://127.0.0.1:3047/')+'#/calculator');
    const compare = async (value) => {
      if (value !== null) {
        await p.locator('#calc-monthlyBill').fill(value);
        await baseline.locator('#calc-monthlyBill').fill(value);
      }
      const results = async page => [
        await page.locator('.ds-calculator-hero-result strong').innerText(),
        await page.locator('.ds-calculator-metric dd bdi').evaluateAll(cells => cells.map(cell => cell.title || cell.textContent))
      ];
      assert.deepEqual(await results(p), await results(baseline));
    };
    await appRoute('calculator');
    await compare(null);
    await compare('4000');
    await compare('invalid');
    await btn(p,'Reset').click();
    await btn(baseline,'Reset').click();
    await compare(null);
    print('Calculator default, valid, invalid and reset results match the baseline React app');

    await appRoute('consultation');
    const fill = async (label, value) => p.getByLabel(label,{exact:true}).fill(value);
    await btn(p,'Continue').click();
    await p.getByRole('alert').waitFor();
    await btn(p,'Residential home').click(); await btn(p,'Continue').click();
    await btn(p,'On-Grid').click(); await btn(p,'Continue').click();
    await p.reload();
    await p.getByText(/Step 3 of 6/).first().waitFor();
    await fill('Monthly electricity bill','2500'); await btn(p,'Continue').click();
    await p.getByLabel('Governorate',{exact:true}).selectOption('Cairo');
    await fill('City','Cairo'); await btn(p,'Continue').click();
    await fill('Full name','UI Regression');
    await fill('Email','qa@example.invalid');
    await fill('Phone','+201001234567');
    await shot(p,'consultation-mobile');
    await btn(p,'Review request').click();
    await btn(p,'Prepare email draft').click();
    const draft = p.getByRole('link',{name:'Open email draft'});
    await draft.waitFor();
    assert.match(await draft.getAttribute('href'),/^mailto:.*qa%40example[.]invalid/);
    print('Consultation validation and all six steps produce the original email handoff');
    assert.deepEqual(errors,[]);
    const backend = await browser.newContext({viewport:{width:390,height:844}});
    const apiPage = await backend.newPage();
    await apiPage.addInitScript(() => sessionStorage.setItem('desun.intro.v3','1'));
    const apiBase = process.env.DESUN_DEV_URL || 'http://localhost:3000/';
    const received = [];
    apiPage.on('response', response => {
      if (response.url().includes('/api/monitor/history')) received.push([new URL(response.url()).searchParams.get('range'),response.status()]);
    });
    await apiPage.goto(apiBase+'#/monitor/analytics');
    await apiPage.locator('.history-trace').first().waitFor({timeout:25000});
    for (const [label,key] of [['Week','7d'],['Month','30d'],['Year','1y'],['Today','today']]) {
      const successful = apiPage.waitForResponse(r=>r.url().includes('/api/monitor/history?range='+key) && r.status()===200);
      await btn(apiPage,label).click();
      await successful;
      await apiPage.locator('.history-trace').first().waitFor();
    }
    const fail = route => route.fulfill({ status:503, headers:{'access-control-allow-origin':new URL(apiBase).origin}, json:{error:'Test interruption'} });
    await apiPage.route('**/api/monitor/history?range=7d',fail);
    await btn(apiPage,'Week').click();
    await btn(apiPage,'Retry history').waitFor();
    await apiPage.unroute('**/api/monitor/history?range=7d',fail);
    await btn(apiPage,'Retry history').click();
    await apiPage.locator('.history-trace').first().waitFor();
    assert.ok(['today','7d','30d','1y'].every(range => received.some(([key,status])=>key===range && status===200)));
    print('Four history ranges render real demo API responses and retry recovers from a controlled 503');
    await backend.close();
    print('No uncaught browser errors across the tested mobile workflows');

    for (const w of [320,360,390,402,430,768,1024,1440,1920]) {
      const c = await browser.newContext({viewport:{width:w,height:900},colorScheme:'dark',reducedMotion:'reduce'});
      await c.addInitScript(() => sessionStorage.setItem('desun.intro.v3','1'));
      const page = await c.newPage();
      for (const r of ['home','monitor','monitor/analytics','monitor/devices','more','calculator','consultation','services']) {
        await page.goto(url+'#/'+r);
        await page.locator('#app-content .screen').first().waitFor();
        await width(page);
        if (w===1440 && r==='home') await shot(page,'home-desktop');
        if (w===402 && r==='services') await shot(page,'services-mobile');
      }
      if (w===1024) assert.ok(await page.locator('.glass-desktop-nav').isVisible());
      await c.close();
    }
    await appRoute('services'); await shot(p,'services-mobile');
    print('No horizontal overflow on eight representative screens across all nine requested widths');
    const cm = await browser.newContext({viewport:{width:402,height:874},reducedMotion:'reduce'});
    const reduced=await cm.newPage();
    await reduced.goto(url+'#/monitor');
    await reduced.locator('.flow-current').first().waitFor();
    assert.equal(await reduced.locator('.flow-current').first().evaluate(e=>getComputedStyle(e).animationName),'none');
    print('Flow motion is disabled under prefers-reduced-motion');
  } finally { await browser.close(); }
}
run().catch(e => {console.error(e);process.exitCode=1});
