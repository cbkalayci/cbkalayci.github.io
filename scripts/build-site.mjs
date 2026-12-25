#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const checkMode = process.argv.includes("--check");

const pages = [
  { file: "index.html", activeNav: "home" },
  { file: "cv/index.html", activeNav: "cv" },
  { file: "research/index.html", activeNav: "research" },
  { file: "publications/index.html", activeNav: "publications" },
  { file: "teaching/index.html", activeNav: "teaching" },
  { file: "projects/index.html", activeNav: "projects" },
  { file: "experience/index.html", activeNav: "cv", subnav: "experience" },
  { file: "service/index.html", activeNav: "cv", subnav: "service" },
  { file: "404.html", activeNav: null, noindex: true }
];
pages.find((page) => page.file === "cv/index.html").subnav = "cv";

const siteDataPath = path.join(rootDir, "data", "site-data.json");
const papersPath = path.join(rootDir, "data", "papers.bib");

if (!fs.existsSync(siteDataPath)) {
  throw new Error(`Missing data file: ${siteDataPath}`);
}
if (!fs.existsSync(papersPath)) {
  throw new Error(`Missing bibliography file: ${papersPath}`);
}

const siteData = JSON.parse(fs.readFileSync(siteDataPath, "utf8"));
const publications = parseBibTex(fs.readFileSync(papersPath, "utf8"));

const sortedPublications = publications.sort((a, b) => {
  if (b.year !== a.year) {
    return b.year - a.year;
  }
  return a.title.localeCompare(b.title, "en");
});

const changedFiles = [];

for (const page of pages) {
  const absPath = path.join(rootDir, page.file);
  if (!fs.existsSync(absPath)) {
    throw new Error(`Missing page file: ${absPath}`);
  }

  const original = fs.readFileSync(absPath, "utf8");
  let updated = original;

  const home = page.activeNav === "home";
  updated = replaceOrThrow(updated, /<header class="masthead"[^>]*>[\s\S]*?<\/header>/,
    renderHeader(page.activeNav), page.file, "header");
  updated = replaceOrThrow(updated, /<footer class="footer">[\s\S]*?<\/footer>/,
    renderFooter(home), page.file, "footer");

  updated = replaceOrThrow(
    updated,
    /(?:\s*<!-- seo:start -->[\s\S]*?<!-- seo:end -->)?\s*<link rel="stylesheet" href="\/styles\.css" \/>/,
    `\n${renderSeoBlock(page, updated)}\n    <link rel="stylesheet" href="/styles.css" />`,
    page.file,
    "stylesheet link"
  );

  if (page.subnav) {
    const subnavHtml = renderSubnav(page.subnav);
    updated = /<nav class="subnav"[\s\S]*?<\/nav>/.test(updated)
      ? updated.replace(/<nav class="subnav"[\s\S]*?<\/nav>/, subnavHtml)
      : replaceOrThrow(
          updated,
          /<article class="content">/,
          `<article class="content">\n        ${subnavHtml}`,
          page.file,
          "content article"
        );
  }

  if (home) {
    updated = replaceOrThrow(updated, /<div class="affiliation">[\s\S]*?<\/div>/,
      affiliation(), page.file, "affiliation");
    updated = replaceOrThrow(updated, /<div class="actions">[\s\S]*?<\/div>/,
      `<div class="actions">
              ${emailLink()}
              <a class="cv-link" href="/cv/">${icon("cv")}${bilingual("Curriculum Vitae", "Özgeçmiş")}</a>
            </div>`, page.file, "profile actions");
    updated = replaceOrThrow(updated, /<ul class="profiles">[\s\S]*?<\/ul>/,
      profiles(), page.file, "profiles");
    updated = replaceOrThrow(updated, /<a class="more"[^>]*>[\s\S]*?<\/a>/,
      allPublicationsLink(), page.file, "publications link");
    updated = replaceOrThrow(updated, /<ol class="pub-list home-pubs">[\s\S]*?<\/ol>/,
      renderPublicationList(sortedPublications.slice(0, 4), "home"), page.file, "recent papers");
  }

  if (page.activeNav === "publications") {
    updated = replaceOrThrow(updated, /<p id="pub-count" aria-live="polite">.*?<\/p>/,
      `<p id="pub-count" aria-live="polite">${sortedPublications.length} publications</p>`,
      page.file, "publication count");
    updated = replaceOrThrow(updated, /<ol class="pub-list">[\s\S]*?<\/ol>/,
      renderPublicationList(sortedPublications, "archive"), page.file, "publication list");
  }

  if (page.activeNav === "research") {
    updated = replaceOrThrow(updated, /<ol class="pub-list">[\s\S]*?<\/ol>/,
      renderPublicationList(sortedPublications.slice(0, 6), "research"), page.file, "research papers");
  }

  if (updated !== original) {
    changedFiles.push(page.file);
    if (!checkMode) {
      fs.writeFileSync(absPath, updated, "utf8");
    }
  }
}

const sitemapPath = path.join(rootDir, "sitemap.xml");
const sitemapXml = renderSitemap();
const currentSitemap = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, "utf8") : "";
if (currentSitemap !== sitemapXml) {
  changedFiles.push("sitemap.xml");
  if (!checkMode) {
    fs.writeFileSync(sitemapPath, sitemapXml, "utf8");
  }
}

if (checkMode) {
  if (changedFiles.length) {
    console.error("Generated files are out of date:");
    changedFiles.forEach((file) => console.error(`- ${file}`));
    process.exit(1);
  }
  console.log("Build check passed: all generated files are up to date.");
} else {
  if (changedFiles.length) {
    console.log("Updated files:");
    changedFiles.forEach((file) => console.log(`- ${file}`));
  } else {
    console.log("No changes required.");
  }
}

function renderNav(activeNavKey) {
  const links = siteData.nav
    .map((item) => {
      const isActive = item.key === activeNavKey;
      const activeClass = isActive ? ' class="is-active" aria-current="page"' : "";
      const en = escapeHtml(item.label.en);
      const tr = escapeHtml(item.label.tr);
      return `          <a${activeClass} href="${item.href}" data-i18n-en="${en}" data-i18n-tr="${tr}">${en}</a>`;
    })
    .join("\n");

  return `<nav class="top-nav" id="nav" aria-label="Main navigation" data-i18n-key="shared.topNavAria" data-i18n-attr="aria-label">\n${links}\n        </nav>`;
}

function renderSubnav(activeKey) {
  const links = siteData.cvSubnav
    .map((item) => {
      const isActive = item.key === activeKey;
      const activeAttrs = isActive ? ' class="is-active" aria-current="page"' : "";
      const en = escapeHtml(item.label.en);
      const tr = escapeHtml(item.label.tr);
      return `          <a${activeAttrs} href="${item.href}" data-i18n-en="${en}" data-i18n-tr="${tr}">${en}</a>`;
    })
    .join("\n");
  return `<nav class="subnav" aria-label="CV sections" data-i18n-key="shared.cvSubnavAria" data-i18n-attr="aria-label">\n${links}\n        </nav>`;
}

function renderSeoBlock(page, html) {
  const site = siteData.site;
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/);
  const descriptionMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/);
  const title = titleMatch ? titleMatch[1].trim() : site.name;
  const description = descriptionMatch ? descriptionMatch[1].trim() : "";
  const urlPath = pageUrlPath(page.file);
  const lines = [
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />',
    '<meta name="theme-color" content="#ffffff" />'
  ];
  if (page.noindex) {
    lines.push('<meta name="robots" content="noindex" />');
  } else {
    lines.push(
      `<link rel="canonical" href="${site.url}${urlPath}" />`,
      '<meta property="og:type" content="website" />',
      `<meta property="og:site_name" content="${escapeHtml(site.name)}" />`,
      `<meta property="og:title" content="${title}" />`,
      `<meta property="og:description" content="${description}" />`,
      `<meta property="og:url" content="${site.url}${urlPath}" />`,
      `<meta property="og:image" content="${site.url}${site.image}" />`,
      '<meta name="twitter:card" content="summary" />'
    );
  }
  return ["    <!-- seo:start -->", ...lines.map((line) => `    ${line}`), "    <!-- seo:end -->"].join("\n");
}

function pageUrlPath(file) {
  return file === "index.html" ? "/" : `/${file.replace(/index\.html$/, "")}`;
}

function renderSitemap() {
  const urls = pages
    .filter((page) => !page.noindex)
    .map((page) => `  <url><loc>${siteData.site.url}${pageUrlPath(page.file)}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function icon(id) {
  return `<svg class="icon" aria-hidden="true"><use href="/assets/icons.svg#${id}"></use></svg>`;
}

function bilingual(en, tr) {
  return `<span data-i18n-en="${escapeHtml(en)}" data-i18n-tr="${escapeHtml(tr)}">${escapeHtml(en)}</span>`;
}

function renderHeader(activeNavKey) {
  return `<header class="masthead" id="top">
      <a class="skip" href="#main">${bilingual("Skip to content", "İçeriğe geç")}</a>
      <div class="wrap masthead-inner">
        <a class="site-title" href="/"><img alt="" src="/favicon.svg" width="35" height="35" />${escapeHtml(siteData.site.name)}</a>
        ${renderNav(activeNavKey)}
        <div class="lang-switch" hidden role="group" aria-label="Language">
          ${icon("globe")}
          <button type="button" class="lang-btn" data-lang="en" lang="en">EN</button>
          <span aria-hidden="true">/</span>
          <button type="button" class="lang-btn" data-lang="tr" lang="tr">TR</button>
        </div>
        <button type="button" class="menu-toggle" aria-controls="nav" aria-expanded="false" hidden>
          ${icon("menu")}${icon("close")}<span class="sr-only">${bilingual("Menu", "Menü")}</span>
        </button>
      </div>
    </header>`;
}

function affiliation() {
  const { university, department } = siteData.contact;
  return `<div class="affiliation">
              ${icon("building")}
              <a href="${university}" target="_blank" rel="noreferrer">${bilingual("Pamukkale University", "Pamukkale Üniversitesi")}</a>
              <span class="dot" aria-hidden="true"></span>
              <a href="${department}" target="_blank" rel="noreferrer">${bilingual("Industrial Engineering", "Endüstri Mühendisliği")}</a>
            </div>`;
}

function profiles() {
  const links = siteData.profiles.map(({ href, icon: id, label }) =>
    `              <li><a href="${escapeHtml(href)}" target="_blank" rel="noreferrer">${icon(id)}${escapeHtml(label)}</a></li>`
  );
  return `<ul class="profiles">\n${links.join("\n")}\n            </ul>`;
}

function emailLink() {
  const mail = escapeHtml(siteData.contact.mail);
  return `<a class="email" href="${mail}">${icon("mail")}${mail.replace("mailto:", "")}</a>`;
}

function renderFooter(home) {
  return `<footer class="footer">
      <div class="wrap">
        ${home ? "" : `<div class="contact-list">
          <div>${affiliation()}${emailLink()}</div>
          ${profiles()}
        </div>
        `}<div class="footline">
          <span>&copy; <span data-year></span> ${escapeHtml(siteData.site.name)}</span>
          ${bilingual("Kınıklı Campus, 20160 Denizli, Türkiye", "Kınıklı Kampüsü, 20160 Denizli, Türkiye")}
          <a href="#top">${bilingual("Back to top", "Başa dön")} ${icon("up")}</a>
        </div>
      </div>
    </footer>`;
}

function allPublicationsLink() {
  const total = sortedPublications.length;
  return `<a class="more" href="/publications/">${bilingual(`All publications (${total})`, `Tüm yayınlar (${total})`)}${icon("arrow")}</a>`;
}

function authorLine(names) {
  return names.map((name) => {
    // Display given names first while keeping the citation in BibTeX order.
    const [family, given, suffix] = name.split(/,\s*/);
    const author = escapeHtml(given && !suffix
      ? `${given.replace(/\.(?=[A-Z])/g, ". ")} ${family}`
      : name);
    return /\bKalayc[iı],/i.test(name) ? `<strong>${author}</strong>` : author;
  }).join(", ");
}

function bibDownload(entry) {
  // Map the BibLaTeX fields used in papers.bib to standard BibTeX for export.
  const bib = entry.source
    .replace(/^(\s*)date\s*=/mi, "$1year =")
    .replace(/^(\s*)journaltitle\s*=/mi, "$1journal =")
    .replace(/^(\s*)eventtitle\s*=/mi, "$1booktitle =");
  const data = encodeURIComponent(bib + "\n");
  return `<a class="bib" href="data:application/x-bibtex;charset=utf-8,${data}" download="${escapeHtml(entry.key)}.bib" aria-describedby="paper-${escapeHtml(entry.key)}">${icon("download")}BibTeX</a>`;
}

function renderPublicationList(entries, section) {
  const home = section === "home";
  const full = section === "archive";
  const items = entries.map((entry) => {
    const title = escapeHtml(entry.title);
    const key = escapeHtml(entry.key);
    const doi = escapeHtml(entry.doi);
    const linkAttrs = doi ? `href="https://doi.org/${doi}" target="_blank" rel="noreferrer"` : "";
    const titleMarkup = doi ? `<a ${linkAttrs}>${title}</a>` : title;
    const doiLink = doi ? `<a class="doi" ${linkAttrs} aria-describedby="paper-${key}">DOI ${icon("external")}</a>` : "";
    return `          <li data-year="${entry.year}" data-doi="${doi}">
            <span class="year">${entry.year}</span>
            <div class="paper">
              <div class="paper-title" id="paper-${key}">${titleMarkup}</div>
              <div class="byline">${authorLine(entry.authors)}</div>
              <em class="venue">${escapeHtml(entry.venue)}</em>
            </div>
            <div class="paper-links">${doiLink}${full ? bibDownload(entry) : ""}</div>
          </li>`;
  });
  return `<ol class="pub-list${home ? " home-pubs" : ""}">\n${items.join("\n")}\n        </ol>`;
}

function parseBibTex(rawText) {
  const entries = [];
  const rawEntries = splitBibEntries(rawText);

  rawEntries.forEach((rawEntry) => {
    const headerMatch = rawEntry.match(/^@(\w+)\s*\{\s*([^,]+),/i);
    if (!headerMatch) {
      return;
    }
    const bodyStart = headerMatch[0].length;
    const body = rawEntry.slice(bodyStart, -1);
    const fields = parseBibFields(body);

    const year = extractYear(fields.year || fields.date || "");
    const title = fields.title || "";
    const venue =
      fields.journaltitle ||
      fields.journal ||
      fields.eventtitle ||
      fields.booktitle ||
      "";
    const doi = (fields.doi || "").replace(/^https?:\/\/doi\.org\//i, "");
    const authors = splitTopLevelAuthors(fields.author || "").filter(Boolean);

    if (!title) {
      return;
    }

    entries.push({
      title,
      venue,
      year,
      doi,
      authors,
      key: headerMatch[2].trim(),
      source: rawEntry
    });
  });

  return entries;
}

function splitBibEntries(rawText) {
  const entries = [];
  let cursor = 0;

  while (cursor < rawText.length) {
    const atIndex = rawText.indexOf("@", cursor);
    if (atIndex === -1) {
      break;
    }

    const braceStart = rawText.indexOf("{", atIndex);
    if (braceStart === -1) {
      break;
    }

    let depth = 0;
    let endIndex = -1;
    for (let i = braceStart; i < rawText.length; i += 1) {
      const char = rawText[i];
      if (char === "{") {
        depth += 1;
      } else if (char === "}") {
        depth -= 1;
        if (depth === 0) {
          endIndex = i;
          break;
        }
      }
    }

    if (endIndex === -1) {
      break;
    }

    entries.push(rawText.slice(atIndex, endIndex + 1));
    cursor = endIndex + 1;
  }

  return entries;
}

function parseBibFields(body) {
  const fields = {};
  let cursor = 0;

  while (cursor < body.length) {
    while (cursor < body.length && /[\s,]/.test(body[cursor])) {
      cursor += 1;
    }

    const keyStart = cursor;
    while (cursor < body.length && /[A-Za-z0-9_-]/.test(body[cursor])) {
      cursor += 1;
    }
    const rawKey = body.slice(keyStart, cursor).trim().toLowerCase();
    if (!rawKey) {
      break;
    }

    while (cursor < body.length && /\s/.test(body[cursor])) {
      cursor += 1;
    }
    if (body[cursor] !== "=") {
      while (cursor < body.length && body[cursor] !== ",") {
        cursor += 1;
      }
      continue;
    }
    cursor += 1;

    while (cursor < body.length && /\s/.test(body[cursor])) {
      cursor += 1;
    }

    const { value, nextCursor } = readBibValue(body, cursor);
    cursor = nextCursor;
    fields[rawKey] = cleanLatex(stripWrappers(value));
  }

  return fields;
}

function readBibValue(text, start) {
  const char = text[start];

  if (char === "{") {
    return readBalancedValue(text, start, "{", "}");
  }
  if (char === '"') {
    return readBalancedValue(text, start, '"', '"');
  }

  let cursor = start;
  while (cursor < text.length && text[cursor] !== ",") {
    cursor += 1;
  }
  const value = text.slice(start, cursor).trim();
  if (text[cursor] === ",") {
    cursor += 1;
  }
  return { value, nextCursor: cursor };
}

function readBalancedValue(text, start, openChar, closeChar) {
  let cursor = start;
  let depth = 0;
  let escaped = false;

  while (cursor < text.length) {
    const char = text[cursor];
    if (openChar === '"' && closeChar === '"') {
      if (!escaped && char === '"') {
        depth = depth === 0 ? 1 : depth - 1;
        if (depth === 0) {
          cursor += 1;
          break;
        }
      }
      escaped = char === "\\" && !escaped;
      cursor += 1;
      continue;
    }

    if (char === openChar) {
      depth += 1;
    } else if (char === closeChar) {
      depth -= 1;
      if (depth === 0) {
        cursor += 1;
        break;
      }
    }
    cursor += 1;
  }

  const value = text.slice(start, cursor).trim();
  while (cursor < text.length && /\s/.test(text[cursor])) {
    cursor += 1;
  }
  if (text[cursor] === ",") {
    cursor += 1;
  }
  return { value, nextCursor: cursor };
}

function splitTopLevelAuthors(authorField) {
  const authors = [];
  let current = "";
  let depth = 0;
  let inQuote = false;

  for (let i = 0; i < authorField.length; i += 1) {
    const char = authorField[i];
    const nextFive = authorField.slice(i, i + 5).toLowerCase();

    if (char === '"' && authorField[i - 1] !== "\\") {
      inQuote = !inQuote;
    }
    if (!inQuote) {
      if (char === "{") {
        depth += 1;
      } else if (char === "}" && depth > 0) {
        depth -= 1;
      }
    }

    if (depth === 0 && !inQuote && nextFive === " and ") {
      if (current.trim()) {
        authors.push(current.trim());
      }
      current = "";
      i += 4;
      continue;
    }

    current += char;
  }

  if (current.trim()) {
    authors.push(current.trim());
  }

  return authors;
}

function extractYear(raw) {
  const match = raw.match(/(19|20)\d{2}/);
  return match ? Number(match[0]) : 0;
}

function stripWrappers(value) {
  let current = value.trim();
  let changed = true;
  while (changed) {
    changed = false;
    if (
      (current.startsWith("{") && current.endsWith("}")) ||
      (current.startsWith('"') && current.endsWith('"'))
    ) {
      current = current.slice(1, -1).trim();
      changed = true;
    }
  }
  return current;
}

function cleanLatex(text) {
  let output = text;

  const unwrapCommand = /\\[A-Za-z]+\*?\s*\{([^{}]*)\}/g;
  let previous = "";
  while (previous !== output) {
    previous = output;
    output = output.replace(unwrapCommand, "$1");
  }

  const replacements = [
    [/\\&/g, "&"],
    [/\\%/g, "%"],
    [/\\_/g, "_"],
    [/\\~/g, " "],
    [/\\i/g, "ı"],
    [/\\'{?c}?/g, "c"],
    [/\\'{?C}?/g, "C"],
    [/\\'{?o}?/g, "o"],
    [/\\'{?O}?/g, "O"],
    [/\\'{?u}?/g, "u"],
    [/\\'{?U}?/g, "U"],
    [/\\'{?s}?/g, "s"],
    [/\\'{?S}?/g, "S"],
    [/\\'{?g}?/g, "g"],
    [/\\'{?G}?/g, "G"],
    [/\\\"{?o}?/g, "ö"],
    [/\\\"{?u}?/g, "ü"],
    [/\\\"{?a}?/g, "ä"],
    [/\\\"{?O}?/g, "Ö"],
    [/\\\"{?U}?/g, "Ü"],
    [/\\c\{?c\}?/g, "ç"],
    [/\\c\{?C\}?/g, "Ç"],
    [/\\u\{?g\}?/g, "ğ"],
    [/\\u\{?G\}?/g, "Ğ"],
    [/\\s\{?s\}?/g, "ş"],
    [/\\S\{?S\}?/g, "Ş"],
    [/\\'{?i}?/g, "i"],
    [/\\'{?a}?/g, "a"],
    [/\\'{?e}?/g, "e"],
    [/\\`{?a}?/g, "a"],
    [/\\`{?e}?/g, "e"],
    [/\{\{+/g, "{"],
    [/\}\}+/g, "}"]
  ];
  replacements.forEach(([pattern, value]) => {
    output = output.replace(pattern, value);
  });

  output = output.replace(/[{}]/g, "");
  output = output.replace(/\\[A-Za-z]+/g, "");
  output = output.replace(/\\./g, "");
  output = output.replace(/\s+/g, " ").trim();
  return output;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function replaceOrThrow(content, regex, replacement, file, sectionName) {
  if (!regex.test(content)) {
    throw new Error(`Could not find ${sectionName} in ${file}`);
  }
  return content.replace(regex, () => replacement);
}
