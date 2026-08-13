/**
 * Dev helper: renders the site for visual checks and exports the Process Diary to PDF.
 * Drives the copy of Chrome already installed on the machine, so no browser download.
 *
 *   node tools/render.mjs check   -> layout audit + screenshots into .preview/
 *   node tools/render.mjs a11y    -> axe-core accessibility audit
 *   node tools/render.mjs pdf     -> Process-Diary.pdf from process-diary.html
 */
import { chromium } from 'playwright-core';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdirSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const url = (f) => pathToFileURL(join(root, f)).href;
const mode = process.argv[2] ?? 'check';

const browser = await chromium.launch({ channel: 'chrome' });

if (mode === 'a11y') {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(url('index.html'), { waitUntil: 'networkidle' });
  await page.addScriptTag({ url: 'https://cdn.jsdelivr.net/npm/axe-core@4/axe.min.js' });
  const { violations } = await page.evaluate(() =>
    axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })
  );
  if (!violations.length) {
    console.log('axe-core: no WCAG 2.1 A/AA violations found.');
  } else {
    for (const v of violations) {
      console.log(`\n[${v.impact}] ${v.id} — ${v.help}`);
      for (const n of v.nodes.slice(0, 3)) console.log(`   ${n.target.join(' ')}`);
    }
  }
} else if (mode === 'pdf') {
  const page = await browser.newPage();
  await page.goto(url('process-diary.html'), { waitUntil: 'networkidle' });
  await page.pdf({
    path: join(root, 'Process-Diary.pdf'),
    format: 'A4',
    printBackground: true,
    margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' },
  });
  console.log('Wrote Process-Diary.pdf');
} else {
  mkdirSync(join(root, '.preview'), { recursive: true });

  const viewports = [
    { name: 'mobile', width: 390, height: 844 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1280, height: 900 },
  ];

  for (const vp of viewports) {
    const page = await browser.newPage({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 2,
    });
    await page.goto(url('index.html'), { waitUntil: 'networkidle' });

    const audit = await page.evaluate(() => {
      const doc = document.documentElement;
      const call = document.querySelector('a[href^="tel:"]');
      const box = call.getBoundingClientRect();
      const offenders = [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().right > doc.clientWidth + 1)
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}.${(el.className || '').toString().slice(0, 40)}`);
      return {
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        callTop: Math.round(box.top),
        callHeight: Math.round(box.height),
        callVisibleWithoutScrolling: box.top >= 0 && box.bottom <= window.innerHeight,
        offenders,
      };
    });

    const overflow = audit.scrollWidth > audit.clientWidth;
    console.log(
      `${vp.name.padEnd(8)} ${audit.clientWidth}px | ` +
        `h-scroll: ${overflow ? `YES (${audit.scrollWidth}px)` : 'no'} | ` +
        `call button: ${audit.callHeight}px tall, top ${audit.callTop}px, ` +
        `above fold: ${audit.callVisibleWithoutScrolling ? 'yes' : 'NO'}`
    );
    if (overflow && audit.offenders.length) console.log(`         overflowing: ${audit.offenders.join(', ')}`);

    await page.screenshot({ path: join(root, `.preview/${vp.name}.png`), fullPage: true });
    await page.close();
  }
}

await browser.close();
