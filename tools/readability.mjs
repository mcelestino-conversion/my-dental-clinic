/**
 * Measures the reading level of the patient-facing copy so the claim in the
 * Process Diary is a measurement rather than an assertion.
 *
 *   node tools/readability.mjs
 *
 * Reports Flesch Reading Ease and Flesch-Kincaid Grade Level. Syllable counting
 * is the standard vowel-group heuristic, so treat the grade as +/- 1.
 */
import { chromium } from 'playwright-core';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const syllables = (word) => {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  return (word.match(/[aeiouy]{1,2}/g) || ['x']).length;
};

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.goto(pathToFileURL(join(root, 'index.html')).href, { waitUntil: 'networkidle' });

// Only the copy a patient actually reads: headings, paragraphs, and list text.
const text = await page.evaluate(() =>
  [...document.querySelectorAll('main h1, main h2, main h3, main p, footer h2, footer h3, footer p, footer address')]
    .map((el) => el.innerText.trim())
    .filter(Boolean)
    .join(' ')
);
await browser.close();

const sentences = text.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().length > 1);
const words = text.split(/\s+/).filter((w) => /[a-z]/i.test(w));
const syllableTotal = words.reduce((n, w) => n + syllables(w), 0);

const wordsPerSentence = words.length / sentences.length;
const syllablesPerWord = syllableTotal / words.length;
const ease = 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord;
const grade = 0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59;

console.log(`Words:              ${words.length}`);
console.log(`Sentences:          ${sentences.length}`);
console.log(`Words per sentence: ${wordsPerSentence.toFixed(1)}`);
console.log(`Flesch Reading Ease:      ${ease.toFixed(1)}  (60-70 = plain English, 70-80 = fairly easy)`);
console.log(`Flesch-Kincaid Grade:     ${grade.toFixed(1)}`);

const longest = [...words].sort((a, b) => syllables(b) - syllables(a)).slice(0, 8);
console.log(`Longest words:      ${[...new Set(longest)].join(', ')}`);
