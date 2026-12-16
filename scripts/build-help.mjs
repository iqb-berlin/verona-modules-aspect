/*
 * Builds the authors' help of the editor (#1852) from help/<language>/*.md into dist/help/: a page per chapter and
 * language, one style sheet, and the screenshots the help scenes took (`npm run help-screenshots`), which both
 * languages share. Run by the help workflow at a release; fails when a chapter shows a screenshot that is missing.
 *
 * A chapter is named after the element type it explains, so that the studio can later open the chapter of the
 * element the author has selected. Its second-level headings get the ids of help/structure.json, in that order;
 * scripts/help.test.js checks that every chapter has exactly these sections, in both languages.
 */
import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';

const root = path.resolve(import.meta.dirname, '..');
const helpDir = path.join(root, 'help');
const screenshotDir = path.join(root, 'e2e', 'help-screenshots');
const outDir = path.join(root, 'dist', 'help');

const { languages, sections, labels } = JSON.parse(fs.readFileSync(path.join(helpDir, 'structure.json'), 'utf8'));
const layout = fs.readFileSync(path.join(helpDir, 'layout.html'), 'utf8');
const version = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).config.editor_version;

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * The screenshots by file name, wherever Cypress put them below the folder (it adds the spec's name). A chapter names
 * a screenshot without its folder, so two scenes must not take one of the same name.
 */
function findScreenshots(dir) {
  const found = new Map();
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.png')) continue;
    const file = path.join(entry.parentPath, entry.name);
    if (found.has(entry.name)) {
      throw new Error(`Two scenes take the screenshot ${entry.name}: ${found.get(entry.name)} and ${file}`);
    }
    found.set(entry.name, file);
  }
  return found;
}

function readPages(language) {
  const dir = path.join(helpDir, language);
  return fs.readdirSync(dir)
    .filter(file => file.endsWith('.md'))
    .map(file => {
      const source = fs.readFileSync(path.join(dir, file), 'utf8');
      const title = source.match(/^# (.+)$/m)?.[1]?.trim();
      if (!title) throw new Error(`help/${language}/${file} has no title (a line "# …")`);
      return { name: file.replace(/\.md$/, ''), source, title };
    });
}

function render(page, usedImages) {
  let sectionIndex = 0;
  const isChapter = page.name !== 'index';
  const marked = new Marked({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const id = isChapter && depth === 2 ? sections[sectionIndex++] : undefined;
        return `<h${depth}${id ? ` id="${id}"` : ''}>${text}</h${depth}>\n`;
      },
      image({ href, title, text }) {
        usedImages.add(href);
        const caption = title ? `<figcaption>${escapeHtml(title)}</figcaption>` : '';
        return `<figure><img src="../img/${encodeURI(href)}" alt="${escapeHtml(text)}" loading="lazy">${caption}</figure>`;
      }
    }
  });
  return marked.parse(page.source);
}

function build() {
  const screenshots = findScreenshots(screenshotDir);
  const usedImages = new Set();
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(outDir, 'img'), { recursive: true });

  for (const language of languages) {
    const pages = readPages(language);
    const otherLanguage = languages.find(other => other !== language);
    const chapters = pages
      .filter(page => page.name !== 'index')
      .sort((a, b) => a.title.localeCompare(b.title, language));
    fs.mkdirSync(path.join(outDir, language), { recursive: true });
    for (const page of pages) {
      const nav = chapters
        .map(chapter => `      <li><a href="${chapter.name}.html"${chapter.name === page.name ? ' aria-current="page"' : ''}>` +
          `${escapeHtml(chapter.title)}</a></li>`)
        .join('\n');
      const replacements = {
        LANG: language,
        TITLE: escapeHtml(page.title),
        HELP_TITLE: escapeHtml(labels[language].help),
        VERSION_LABEL: labels[language].version,
        VERSION: version,
        OTHER_LANG: otherLanguage,
        OTHER_LANG_LABEL: labels[language].otherLanguage,
        PAGE: `${page.name}.html`,
        NAV_LABEL: labels[language].chapters,
        NAV: nav,
        CONTENT: render(page, usedImages)
      };
      const html = layout.replace(/%%([A-Z_]+)%%/g, (match, key) => {
        if (!(key in replacements)) throw new Error(`help/layout.html: unknown placeholder ${match}`);
        return replacements[key];
      });
      fs.writeFileSync(path.join(outDir, language, `${page.name}.html`), html);
    }
  }

  const missing = [...usedImages].filter(image => !screenshots.has(image));
  if (missing.length) {
    throw new Error(`Screenshots missing in e2e/help-screenshots: ${missing.join(', ')}. ` +
      'Take them with `npm run help-screenshots`.');
  }
  for (const image of usedImages) fs.copyFileSync(screenshots.get(image), path.join(outDir, 'img', image));
  fs.copyFileSync(path.join(helpDir, 'help.css'), path.join(outDir, 'help.css'));
  fs.writeFileSync(path.join(outDir, 'index.html'),
    `<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${languages[0]}/">` +
    `<a href="${languages[0]}/">${escapeHtml(labels[languages[0]].help)}</a>\n`);
  console.log(`Help ${version}: ${languages.length} languages, ${usedImages.size} screenshots → dist/help`);
}

build();
