# cbkalayci.github.io

Can B. Kalayci’s bilingual academic website. GitHub Pages serves the checked-in HTML directly. All fonts, illustrations, icons and photos are local. No production dependencies or third-party scripts are required.

## Preview

Run the following from the repository root, then visit <http://127.0.0.1:4173/>.

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

## Edit

- Edit the English profile in `index.html` and the Turkish text in `script.js`. Each section has its own `index.html` file.
- Edit shared navigation, contact addresses, profile URLs and site metadata in `data/site-data.json`. The CV, experience and service pages share a second navigation bar.
- Add publications to `data/papers.bib` using a unique citation key. Use `year` or a four-digit `date`, and a bare DOI where available. Separate authors with `and`.
- Run `node scripts/build-site.mjs` after edits. It synchronizes shared markup, metadata, the sitemap, the four latest publications on the home page, six on the research page, and the archive with individual BibTeX downloads. Entries are sorted by year, then alphabetically by title.
- The two 2023 entries for the Pamukkale University Journal of Engineering Sciences follow the publisher's [review article](https://doi.org/10.5505/pajes.2023.49769) and [fleet routing article](https://doi.org/10.5505/pajes.2023.50280).
- The English site is the default. The language switch stores the visitor's selection locally when supported. The site remains readable with JavaScript disabled.

## Check

Use Node.js 22 or later. Run the first two checks without installing any packages.

```sh
node scripts/build-site.mjs --check
node scripts/check-links.mjs
npm ci
npx playwright install chromium
npm run check:all
```

External URL checks are optional and depend on the publishers' responses.

```sh
node scripts/check-links.mjs --check-external
```

## Deployment

Review the generated HTML alongside the sources. GitHub Pages uses the root of the public repository. Keep `.nojekyll` in place. The workflow in `.github/workflows/site-checks.yml` validates pushes and pull requests.

## Assets

The profile uses `assets/can-b-kalayci.jpg`. The older photo URL is retained for existing links. Inter and Source Serif 4 are distributed under the SIL Open Font License. See `assets/fonts/` for the licenses.
