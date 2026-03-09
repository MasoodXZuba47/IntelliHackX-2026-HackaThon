const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  const errors = [];

  page.on('console', msg => {
    const text = msg.text();
    if (/hydration|Error: Hydration|Expected server HTML|Hydration failed/i.test(text)) {
      errors.push(text);
    }
    console.log('PAGE LOG:', text);
  });

  page.on('pageerror', err => {
    console.log('PAGE ERROR:', err.toString());
    errors.push(err.toString());
  });

  try {
    await page.goto('http://localhost:3002', { waitUntil: 'networkidle2', timeout: 30000 });
    // wait for global search input
    await page.waitForSelector('input[aria-label="Global product search"]', { timeout: 10000 });
    await page.type('input[aria-label="Global product search"]', 'iphone');
    await page.keyboard.press('Enter');

    // wait for results to appear - look for a View Details button
    await page.waitForFunction(() => {
      return Array.from(document.querySelectorAll('button')).some(b => b.textContent && b.textContent.includes('View Details'));
    }, { timeout: 15000 });

    // click the first View Details button
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('View Details'));
      if (btn) btn.click();
    });

    // wait a bit for modal & client components to mount
    await page.waitForTimeout(3000);

    // check console-captured errors
    if (errors.length > 0) {
      console.error('Hydration-related messages found:');
      errors.forEach(e => console.error(e));
      await browser.close();
      process.exit(2);
    }

    // additionally check for presence of a sparkline <svg> and a <circle> inside it
    const hasCircle = await page.evaluate(() => {
      const svg = document.querySelector('svg[width="200"][height="50"]');
      if (!svg) return false;
      return svg.querySelector('circle') !== null;
    });

    console.log('Has sparkline circle:', hasCircle);
    await browser.close();
    process.exit(0);
  } catch (err) {
    console.error('Script error:', err);
    await browser.close();
    process.exit(3);
  }
})();
