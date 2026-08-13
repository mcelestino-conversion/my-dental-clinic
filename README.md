# Calm & Bright Dental Care

A one-page dental clinic website built for a university group project. The whole page is designed
around one user: a patient who is anxious about the dentist and may be in pain right now.

**Calm & Bright Dental Care is a fictional clinic.** The address and phone number on the page are
examples only.

## Deliverables

| Item | Where it is |
| --- | --- |
| Live website | Published on Netlify (see Publishing below) |
| Process Diary | `Process-Diary.pdf`, generated from `process-diary.html` |
| Video presentation | Recorded separately by the group |

## The three required sections

1. **Emergency header** — sticky at the top of the screen, holds the clinic name, the location, and
   a `tel:` button reading "Call Clinic Emergency Line". It is 57px tall and sits above the fold on
   mobile, tablet, and desktop.
2. **Patient-friendly services** — Gentle Cleanings, Simple Fillings, and Tooth Pain Relief, each
   with a soft inline SVG icon. No instruments, no surgical images, nothing gory.
3. **Patient privacy footer** — address, phone, opening hours, and a plain-language explanation of
   how patient records are protected, referencing the Data Privacy Act of 2012 (RA 10173).

## Before you submit: swap the placeholders

Three strings in `index.html` are placeholders. Find and replace each one:

| Placeholder | Replace with |
| --- | --- |
| `+63 2 8123 4567` | the real phone number, as displayed |
| `tel:+63281234567` | the same number, digits only, for the link |
| `2F Sampaguita Building, 123 Kalayaan Avenue, Diliman, Quezon City 1101` | the real street address |

There is a comment block at the top of `index.html` listing these too. Also fill in the group
details and the "Who did what" table in `process-diary.html`, then regenerate the PDF.

## Tech

Plain HTML with [Tailwind CSS v4](https://tailwindcss.com) loaded from the Play CDN. There is no
build step and no JavaScript of our own — the emergency call button is an ordinary link, so it works
on the first frame the browser paints, before any script loads.

The header has about 20 lines of ordinary CSS inlined in the `<head>`. The Play CDN compiles styles
in the browser at runtime, so this makes sure the clinic name and the call button render correctly
immediately rather than flashing unstyled.

> The Play CDN is officially a development tool. To compile a real stylesheet for production,
> run `npx @tailwindcss/cli -i input.css -o styles.css --minify --content "./**/*.html"` and
> swap the script tag for `<link href="styles.css" rel="stylesheet">`.

## Project scripts

Install once with `npm install`, then:

| Command | What it does |
| --- | --- |
| `npm run check` | Screenshots the page at mobile, tablet, and desktop into `.preview/`, and reports horizontal overflow and the call button's size and position |
| `npm run a11y` | Runs axe-core against the page and lists any WCAG 2.1 A/AA violations |
| `npm run readability` | Scores the patient-facing copy with Flesch-Kincaid |
| `npm run pdf` | Regenerates `Process-Diary.pdf` from `process-diary.html` |

These drive the copy of Chrome already installed on your machine, so nothing large is downloaded.

### Current measurements

- Flesch-Kincaid Grade Level **4.7**, Flesch Reading Ease **81.6**, average sentence **11.5 words**
- axe-core: **zero** WCAG 2.1 A/AA violations
- No horizontal scrolling at 390px, 768px, or 1280px

## Publishing

The site is static, so the whole folder is the deployable artifact and `netlify.toml` already sets
`publish = "."`.

**Option A — connect the repo.** Push to GitHub, then at [netlify.com](https://netlify.com) choose
"Add new site" → "Import an existing project" → pick this repository. Leave the build command empty.
Every push then republishes automatically.

**Option B — drag and drop.** Open [netlify.com/drop](https://app.netlify.com/drop) and drag this
folder onto the page. Nothing to configure, but you would repeat it after each change.

## A note on the hero image

The reception photograph was generated with an AI image tool rather than taken from a stock library.
Free stock searches returned either licence-restricted images or photographs containing dental
chairs and instruments, which we specifically wanted to avoid. The full prompt and the reasoning are
recorded in the Process Diary.
