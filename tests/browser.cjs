// Run with node tests/browser.cjs after installing Playwright and Chromium.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const fs = require('node:fs/promises');

async function run() {
  const browser = await chromium.launch(process.env.CHROME_CHANNEL ? {channel: process.env.CHROME_CHANNEL} : {});
  try {
    for (const width of [390, 1440]) {
      const p = await browser.newPage({viewport:{width,height:900}});
      p.setDefaultTimeout(4000);
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      const open = file => p.goto(pathToFileURL(path.resolve(__dirname,'..',file+'.html')).href);
      await open('dashboard');
      assert.match(await p.innerText('#stats'), /11,100/);
      await p.fill('[name=alias]', 'A,B');
      assert.equal(await p.locator('[name=alias]').evaluate(el=>el.checkValidity()), false);
      await p.fill('[name=alias]', 'North Shop');
      await p.fill('[name=qty]', '39');
      await p.click('#newOrder button');
      assert.match(await p.innerText('#notice'), /Only 38/);
      await p.fill('[name=qty]', '2');
      await p.click('#newOrder button');
      assert.match(await p.innerText('#stock'), /Journal · 36 left/);
      assert.match(await p.innerText('#stats'), /3,100/);
      await p.fill('#query','north');
      await p.click('#orders .due ~ span button:first-child');
      assert.match(await p.innerText('#stats'), /12,000/);
      assert.match(await p.innerText('#stock'), /Journal · 36 left/);
      const [download] = await Promise.all([p.waitForEvent('download'),p.click('#export')]);
      assert.deepEqual((await fs.readFile(await download.path(),'utf8')).split(/\r?\n/),
        ['Order,Customer,Item,Quantity,INR,Status','"110","North Shop","Journal","2","900","Paid"']);
      const cells = ['Smith, Jo', 'A "quote"', '=1+1', '+1', '-1', '@text', 0, null];
      assert.deepEqual(await p.evaluate(values => values.map(csvCell), cells),
        ['"Smith, Jo"', '"A ""quote"""', ...cells.slice(2,6).map(v => `"'${v}"`), '"0"', '""']);
      await p.click('#reset');
      assert.match(await p.innerText('#stock'), /Journal · 38 left/);
      await open('menu');
      assert(await p.isDisabled('#review'));
      await p.click('[aria-label="Add one Paneer tikka"]');
      await p.getByRole('button',{name:'Drinks'}).click();
      assert(await p.isHidden('[aria-label="Add one Paneer tikka"]'));
      await p.click('[aria-label="Add one Mint lime soda"]');
      assert.equal(await p.innerText('#total'),'2 items · ₹320');
      await p.click('#review');
      assert.match(await p.innerText('#items'), /Paneer tikka/);
      await p.click('#clear');
      assert(await p.isDisabled('#review'));
      await open('pods');
      assert.match(await p.innerText('#result'), /1 \/ 2 ready/);
      await p.fill('#data',(await p.inputValue('#data')).replace('False','True'));
      await p.click('#go');
      assert.match(await p.innerText('#result'), /2 \/ 2 ready/);
      await p.fill('#data','{');
      await p.click('#go');
      assert.match(await p.innerText('#result'), /Check the JSON/);
      assert.deepEqual(errors, []);
      await p.close();
      console.log(width, 'Order Desk, menu and pods passed');
    }
  } finally { await browser.close(); }
}
run().catch(error=>{console.error(error);process.exitCode=1});
