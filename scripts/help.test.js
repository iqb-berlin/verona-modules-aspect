/*
 * Checks of the authors' help (#1852), run by `npm run test:scripts`: every element type has a chapter in every
 * language or is listed in help/pending.json, a part (help/structure.json) is explained by the chapter of its element,
 * the languages have the same chapters with the same sections and show the same screenshots, and every start page
 * lists every chapter. What the help says is left to review; these
 * checks keep a new element, or a chapter written in one language only, from slipping through.
 */
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const helpDir = path.join(root, 'help');
const { languages, sections, parts } = JSON.parse(fs.readFileSync(path.join(helpDir, 'structure.json'), 'utf8'));
const pending = JSON.parse(fs.readFileSync(path.join(helpDir, 'pending.json'), 'utf8'));

const interfaces = fs.readFileSync(path.join(root, 'projects/common/models/ui-element-interfaces.ts'), 'utf8');
const elementTypes = [...interfaces.match(/export type UIElementType =([^;]+);/)[1].matchAll(/'([a-z-]+)'/g)]
  .map(match => match[1]);

/** The text outside code blocks, so that a "## " or "![…]" quoted as code is not taken for a heading or an image. */
function withoutCode(source) {
  return source.replace(/^```[\s\S]*?^```/gm, '');
}

function chapters(language) {
  return fs.readdirSync(path.join(helpDir, language))
    .filter(file => file.endsWith('.md') && file !== 'index.md')
    .map(file => file.replace(/\.md$/, ''))
    .sort();
}

function read(language, name) {
  return withoutCode(fs.readFileSync(path.join(helpDir, language, `${name}.md`), 'utf8'));
}

describe('authors\' help (#1852)', () => {
  it('reads the element types', () => {
    assert.ok(elementTypes.length > 20, `only ${elementTypes.length} element types found`);
  });

  it('has a chapter for every element type, or lists the type as pending', () => {
    for (const language of languages) {
      const written = chapters(language);
      for (const name of written) {
        assert.ok(elementTypes.includes(name), `help/${language}/${name}.md is named after no element type`);
        assert.ok(!pending.includes(name), `${name} has a chapter and is still listed in help/pending.json`);
      }
      for (const type of elementTypes.filter(type => !(type in parts))) {
        assert.ok(written.includes(type) || pending.includes(type),
          `element type ${type} has no chapter in help/${language}/ and is not in help/pending.json`);
      }
    }
    for (const type of pending) assert.ok(elementTypes.includes(type), `help/pending.json lists unknown type ${type}`);
  });

  it('explains a part in the chapter of the element it belongs to', () => {
    for (const [part, parent] of Object.entries(parts)) {
      assert.ok(elementTypes.includes(part), `help/structure.json names unknown part ${part}`);
      assert.ok(elementTypes.includes(parent) && !(parent in parts), `part ${part} belongs to no element: ${parent}`);
      assert.ok(!pending.includes(part), `${part} is a part of ${parent} and listed in help/pending.json`);
      for (const language of languages) {
        assert.ok(!chapters(language).includes(part), `${part} is a part of ${parent} and has a chapter of its own`);
        assert.ok(chapters(language).includes(parent) || pending.includes(parent),
          `${parent}, which part ${part} belongs to, has no chapter in help/${language}/ and is not pending`);
      }
    }
  });

  it('has the same chapters in every language', () => {
    const [first, ...others] = languages;
    for (const language of others) assert.deepEqual(chapters(language), chapters(first));
  });

  it('gives every chapter a title and exactly the sections of help/structure.json', () => {
    for (const language of languages) {
      for (const name of chapters(language)) {
        const source = read(language, name);
        assert.equal(source.match(/^# .+$/gm)?.length, 1, `help/${language}/${name}.md needs exactly one title`);
        assert.equal(source.match(/^## .+$/gm)?.length, sections.length,
          `help/${language}/${name}.md needs ${sections.length} sections (## …): ${sections.join(', ')}`);
      }
    }
  });

  it('shows the same screenshots in every language', () => {
    const images = (language, name) => [...read(language, name).matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)]
      .map(match => match[1]);
    const [first, ...others] = languages;
    for (const name of ['index', ...chapters(first)]) {
      for (const language of others) {
        assert.deepEqual(images(language, name), images(first, name), `${name}: screenshots differ from ${first}`);
      }
    }
  });

  it('lists every chapter on the start page of every language', () => {
    for (const language of languages) {
      const index = read(language, 'index');
      for (const name of chapters(language)) {
        assert.ok(index.includes(`](${name}.html)`), `help/${language}/index.md does not link ${name}.html`);
      }
    }
  });
});
