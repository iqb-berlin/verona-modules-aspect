/*
 * Builds the authors' help of the editor (#1852) from help/<language>/*.md into dist/help/: a page per chapter and
 * language, one style sheet, and the screenshots the help scenes took (`npm run help-screenshots`), which both
 * languages share. Run by the help workflow at a release; fails when a chapter shows a screenshot that is missing or
 * too wide. A page shrinks a screenshot that is wider than its column, and a click shows it at its own size.
 *
 * There are two kinds of chapter. An element chapter is named after the element type it explains, so that the studio
 * can later open the chapter of the element the author has selected; its second-level headings get the ids of
 * `sections` in help/structure.json, in that order, and scripts/help.test.js checks that every element chapter has
 * exactly these sections, in both languages. A guide explains how the editor is used (#1865): `guides` names them in
 * the order they are read, and their sections are free. The navigation lists the guides first, then the elements in
 * the groups and the order of the editor's element bar (`elementGroups`), so that an element is found in the help where
 * it stands in the editor.
 */
import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';

const root = path.resolve(import.meta.dirname, '..');
const helpDir = path.join(root, 'help');
const screenshotDir = path.join(root, 'e2e', 'help-screenshots');
const outDir = path.join(root, 'dist', 'help');

const { languages, sections, guides, elementGroups, labels } =
  JSON.parse(fs.readFileSync(path.join(helpDir, 'structure.json'), 'utf8'));
const layout = fs.readFileSync(path.join(helpDir, 'layout.html'), 'utf8');
const version = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).config.editor_version;

/**
 * The widest a screenshot may be, in pixels. The studio shows the help in a floating window beside the editor, 620
 * pixels wide at first, which leaves a column of about 560 (#1865). A wider picture is shrunk there until its text can
 * hardly be read.
 *
 * Some dialogs the editor does not draw narrower without cutting them off, and they may take up to
 * MAX_WIDE_DIALOG_WIDTH: a text editor is never narrower than 700 pixels (#1347), which holds for the assistants, the
 * text dialog of a text and a cloze, and the dialog of a likert row; the rules of the visibility dialog stand in one
 * row; the dialog that asks before deleting names each reference in one line; the unit hints and the element list are
 * tables. In the help window they are shrunk, and a click shows them at their own size.
 */
const MAX_PICTURE_WIDTH = 560;
const MAX_WIDE_DIALOG_WIDTH = 1120;
const WIDE_DIALOGS = new Set([
  'checkbox-assistant.png', 'drop-list-assistant.png', 'geometry-assistant.png', 'likert-assistant.png',
  'marking-panel-assistant.png', 'math-field-assistant.png', 'radio-assistant.png', 'radio-group-images-assistant.png',
  'text-field-assistant.png', 'cloze-text-dialog.png', 'text-dialog.png', 'likert-row-dialog.png',
  'visibility-rules-dialog.png', 'delete-references.png', 'unit-hints-dialog.png', 'element-list.png'
]);

/** The size of a PNG, read from its header. */
function pngSize(file) {
  const header = Buffer.alloc(24);
  const descriptor = fs.openSync(file, 'r');
  try {
    fs.readSync(descriptor, header, 0, header.length, 0);
  } finally {
    fs.closeSync(descriptor);
  }
  return { width: header.readUInt32BE(16), height: header.readUInt32BE(20) };
}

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

function render(page, usedImages, screenshots) {
  let sectionIndex = 0;
  const isElementChapter = page.name !== 'index' && !guides.includes(page.name);
  const marked = new Marked({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const id = isElementChapter && depth === 2 ? sections[sectionIndex++] : undefined;
        return `<h${depth}${id ? ` id="${id}"` : ''}>${text}</h${depth}>\n`;
      },
      image({ href, title, text }) {
        usedImages.add(href);
        const caption = title ? `<figcaption>${escapeHtml(title)}</figcaption>` : '';
        // The page compares the size a picture is shown at with its own to tell whether it was shrunk.
        const size = screenshots.has(href) ? pngSize(screenshots.get(href)) : undefined;
        const dimensions = size ? ` width="${size.width}" height="${size.height}"` : '';
        return `<figure><img src="../img/${encodeURI(href)}" alt="${escapeHtml(text)}"${dimensions} loading="lazy">` +
          `${caption}</figure>`;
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
    const guidePages = guides.map(name => {
      const guide = pages.find(page => page.name === name);
      if (!guide) {
        throw new Error(`help/structure.json names the guide ${name}; help/${language}/${name}.md is missing`);
      }
      return guide;
    });
    const elementPages = pages.filter(page => page.name !== 'index' && !guides.includes(page.name));
    const grouped = elementGroups.flatMap(group => group.types);
    const ungrouped = elementPages.filter(page => !grouped.includes(page.name)).map(page => page.name);
    if (ungrouped.length) throw new Error(`help/structure.json puts ${ungrouped.join(', ')} in no element group`);
    // A type without a chapter yet (help/pending.json) is left out, and so is a group left empty by that.
    const elementSubgroups = elementGroups
      .map(group => ({
        label: group.label[language],
        chapters: group.types.map(type => elementPages.find(page => page.name === type)).filter(Boolean)
      }))
      .filter(group => group.chapters.length);
    fs.mkdirSync(path.join(outDir, language), { recursive: true });
    for (const page of pages) {
      const links = (chapters, indent) => `${indent}<ul class="nav-links">\n` +
        chapters
          .map(chapter => `${indent}  <li><a href="${chapter.name}.html"` +
            `${chapter.name === page.name ? ' aria-current="page"' : ''}>${escapeHtml(chapter.title)}</a></li>`)
          .join('\n') +
        `\n${indent}</ul>`;
      const nav = `      <li class="nav-group"><span>${escapeHtml(labels[language].guides)}</span>\n` +
        `${links(guidePages, '        ')}\n      </li>\n` +
        `      <li class="nav-group"><span>${escapeHtml(labels[language].elements)}</span>\n        <ul>\n` +
        elementSubgroups
          .map(group => `          <li class="nav-subgroup"><span>${escapeHtml(group.label)}</span>\n` +
            `${links(group.chapters, '            ')}\n          </li>`)
          .join('\n') +
        '\n        </ul>\n      </li>';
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
        ZOOM_LABEL: escapeHtml(labels[language].zoom),
        CONTENT: render(page, usedImages, screenshots)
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
  const tooWide = [...usedImages]
    .map(image => ({
      image,
      width: pngSize(screenshots.get(image)).width,
      max: WIDE_DIALOGS.has(image) ? MAX_WIDE_DIALOG_WIDTH : MAX_PICTURE_WIDTH
    }))
    .filter(({ width, max }) => width > max);
  if (tooWide.length) {
    throw new Error('Screenshots too wide for the help window of the studio: ' +
      `${tooWide.map(({ image, width, max }) => `${image} (${width} px, at most ${max})`).join(', ')}.`);
  }
  for (const image of usedImages) fs.copyFileSync(screenshots.get(image), path.join(outDir, 'img', image));
  fs.copyFileSync(path.join(helpDir, 'help.css'), path.join(outDir, 'help.css'));
  fs.writeFileSync(path.join(outDir, 'index.html'),
    `<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${languages[0]}/">` +
    `<a href="${languages[0]}/">${escapeHtml(labels[languages[0]].help)}</a>\n`);
  console.log(`Help ${version}: ${languages.length} languages, ${usedImages.size} screenshots → dist/help`);
}

build();
