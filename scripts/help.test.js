/*
 * Checks of the authors' help (#1852), run by `npm run test:scripts`: every element type has a chapter in every
 * language or is listed in help/pending.json, a part (help/structure.json) is explained by the chapter of its element,
 * every guide on using the editor (#1865) is written in every language, the elements stand in the groups of the
 * editor's element bar, the languages have the same chapters with the same sections and show the same screenshots, and
 * every start page lists every chapter. What the help says is left to review; these checks keep a new element, an
 * element moved to another group of the bar, or a chapter written in one language only, from slipping through.
 */
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const helpDir = path.join(root, 'help');
const { languages, sections, guides, elementGroups, parts } =
  JSON.parse(fs.readFileSync(path.join(helpDir, 'structure.json'), 'utf8'));
const pending = JSON.parse(fs.readFileSync(path.join(helpDir, 'pending.json'), 'utf8'));

const interfaces = fs.readFileSync(path.join(root, 'projects/common/models/ui-element-interfaces.ts'), 'utf8');
const elementTypes = [...interfaces.match(/export type UIElementType =([^;]+);/)[1].matchAll(/'([a-z-]+)'/g)]
  .map(match => match[1]);

const toolbox = fs.readFileSync(
  path.join(root, 'projects/editor/src/app/components/ui-element-toolbox/ui-element-toolbox.component.html'), 'utf8');
const editorTexts = JSON.parse(fs.readFileSync(path.join(root, 'projects/editor/src/assets/i18n/de.json'), 'utf8'));

/**
 * The groups of the element bar's tab with all elements, as the editor shows it in the expert mode: each group's label
 * and the types its buttons add, in their order. A label given as a translation key is looked up in the German texts.
 */
function elementBarGroups() {
  const allElementsTab = toolbox.split(/<mat-tab[\s>]/)[1];
  return allElementsTab.split(/<mat-expansion-panel[\s>]/).slice(1).map(panel => {
    const label = panel.match(/<mat-panel-description>([\s\S]*?)<\/mat-panel-description>/)[1].trim();
    const key = label.match(/\{\{\s*'([^']+)'\s*\|\s*translate\s*\}\}/)?.[1];
    return {
      label: key ? key.split('.').reduce((texts, part) => texts[part], editorTexts) : label,
      types: [...panel.matchAll(/addUIElement\('([a-z-]+)'\)/g)].map(match => match[1])
    };
  });
}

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

/** The chapters that explain an element, not the guides. */
function elementChapters(language) {
  return chapters(language).filter(name => !guides.includes(name));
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
      const written = elementChapters(language);
      for (const name of written) {
        assert.ok(elementTypes.includes(name),
          `help/${language}/${name}.md is named after no element type and is no guide in help/structure.json`);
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

  it('groups the elements as the element bar of the editor does (#1865)', () => {
    assert.deepEqual(elementGroups.map(group => ({ label: group.label.de, types: group.types })), elementBarGroups(),
      'elementGroups in help/structure.json differ from the element bar (ui-element-toolbox.component.html)');
  });

  it('puts every element chapter in exactly one group, labelled in every language', () => {
    const grouped = elementGroups.flatMap(group => group.types);
    assert.equal(new Set(grouped).size, grouped.length, 'help/structure.json puts a type in two element groups');
    for (const language of languages) {
      for (const group of elementGroups) {
        assert.ok(group.label[language], `the element group ${group.label.de} has no label in ${language}`);
      }
      for (const name of elementChapters(language)) {
        assert.ok(grouped.includes(name), `${name} is in no element group of help/structure.json`);
      }
    }
  });

  it('writes every guide in every language, under a name that is no element type', () => {
    assert.equal(new Set(guides).size, guides.length, 'help/structure.json names a guide twice');
    for (const name of guides) {
      assert.ok(!elementTypes.includes(name), `the guide ${name} has the name of an element type`);
      for (const language of languages) {
        assert.ok(chapters(language).includes(name), `the guide ${name} has no help/${language}/${name}.md`);
      }
    }
  });

  it('has the same chapters in every language', () => {
    const [first, ...others] = languages;
    for (const language of others) assert.deepEqual(chapters(language), chapters(first));
  });

  it('gives every chapter a title and every element chapter exactly the sections of help/structure.json', () => {
    for (const language of languages) {
      for (const name of chapters(language)) {
        assert.equal(read(language, name).match(/^# .+$/gm)?.length, 1,
          `help/${language}/${name}.md needs exactly one title`);
      }
      for (const name of elementChapters(language)) {
        assert.equal(read(language, name).match(/^## .+$/gm)?.length, sections.length,
          `help/${language}/${name}.md needs ${sections.length} sections (## …): ${sections.join(', ')}`);
      }
    }
  });

  it('gives a guide the same number of sections in every language', () => {
    const count = (language, name) => read(language, name).match(/^## .+$/gm)?.length ?? 0;
    const [first, ...others] = languages;
    for (const name of guides) {
      assert.ok(count(first, name) > 0, `help/${first}/${name}.md has no section (## …)`);
      for (const language of others) {
        assert.equal(count(language, name), count(first, name), `${name}: sections differ from ${first}`);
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
