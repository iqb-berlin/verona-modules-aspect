/**
 * Stops the build when the packed editor or player declares a font face more than once (#1808).
 *
 * distpacker.js embeds every url() of a stylesheet as a data URL of its own, so a face declared a second
 * time with the same file puts that file into the module again, and nothing on screen shows it. A face is
 * its family, style, weight, stretch and unicode-range together. A second file for the same family, style,
 * weight and stretch is declared with a unicode-range of its own, which also says which characters it
 * serves: NunitoSans takes superscripts and symbols from two other files that way (#1108, #1599).
 *
 * The stylesheets sit in style elements. A rule anywhere else in the file is string text of the code, as
 * the styles of a component are, and is read once the escapes of the code are undone. A rule there that
 * the code puts together while it runs is left out: which face it declares only shows then. Of a
 * descriptor declared twice in one rule the last counts, as in CSS; the check takes for granted that CSS
 * accepts its value.
 *
 * Usage: node scripts/check-font-faces.js <packed html file>
 */
const { readFileSync } = require('fs');

const DESCRIPTORS = ['font-family', 'font-style', 'font-weight', 'font-stretch', 'unicode-range'];
const DEFAULTS = {
  'font-style': 'normal', 'font-weight': '400', 'font-stretch': '100%', 'unicode-range': 'U+0-10FFFF'
};
const KEYWORDS = {
  'font-weight': { normal: '400', bold: '700' },
  'font-stretch': { normal: '100%' }
};
/**
 * A rule in the code that is put together while it runs: a placeholder `${…}`, whose `}` also ends the
 * rule early, or string pieces that end before a `+`, a `.concat(` or a comma that leads to no other
 * quoted value, as between the pieces of an array to be joined. A family that begins with a `+` looks the
 * same in the code and is left out as well.
 */
const ASSEMBLED_AT_RUNTIME = /\$\{|["'`]\s*(?:\+|\.concat\(|,\s*[^\s"'`])/;

/**
 * The packed file in its order, as the texts of its style elements and the code between them. A script
 * element ends at its own closing tag, so a style element written into its text stays code.
 */
function stylesAndCode(html) {
  const texts = [];
  let codeStart = 0;
  for (const element of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>|<script\b[^>]*>[\s\S]*?<\/script\s*>/gi)) {
    if (element[1] === undefined) continue;
    texts.push({ text: html.slice(codeStart, element.index), inCode: true }, { text: element[1], inCode: false });
    codeStart = element.index + element[0].length;
  }
  texts.push({ text: html.slice(codeStart), inCode: true });
  return texts;
}

/**
 * Each `@font-face` rule of a text, and the text between its braces. A comment in a rule may hold a brace.
 * A rule left open ends the search, and so does a comment left open in a rule, which in CSS takes in all
 * that follows. Each mark is looked for only behind where it was last found, so that the search takes
 * linear time on any text: a regular expression that knows comments backtracks, and runs out of stack on
 * a rule of several megabytes.
 */
function* fontFaceRules(text) {
  const opener = /@font-face\s*\{/gi;
  const nextComment = from => {
    const found = text.indexOf('/*', from);
    return found < 0 ? text.length : found;
  };
  let comment = -1;
  for (let start = opener.exec(text); start; start = opener.exec(text)) {
    const blockStart = opener.lastIndex;
    let brace = text.indexOf('}', blockStart);
    if (comment < blockStart) comment = nextComment(blockStart);
    while (brace >= 0 && comment < brace) {
      const commentEnd = text.indexOf('*/', comment + 2);
      if (commentEnd < 0) return;
      if (brace < commentEnd) brace = text.indexOf('}', commentEnd + 2);
      comment = nextComment(commentEnd + 2);
    }
    if (brace < 0) return;
    yield [text.slice(start.index, brace + 1), text.slice(blockStart, brace)];
    opener.lastIndex = brace + 1;
  }
}

function character(hex) {
  const codePoint = parseInt(hex, 16);
  return String.fromCodePoint(codePoint > 0x10FFFF ? 0xFFFD : codePoint);
}

/** Undoes the escapes of CSS: `\5F ` and `\_` both stand for `_`. */
function unescapeCss(text) {
  return text.replace(/\\(?:([0-9a-fA-F]{1,6})\s?|([^\n0-9a-fA-F]))/g,
    (whole, hex, char) => (hex === undefined ? char : character(hex)));
}

/**
 * Undoes the escapes of the strings in the code that change what a rule says; a control character such as
 * a line break or a tab only separates declarations here. Any other escape stays: in the packed code it
 * comes from a regular expression, and `/@font-face\{/` looks for a rule and declares none.
 */
function unescapeCode(text) {
  return text.replace(/\\(?:u\{([0-9a-fA-F]+)\}|u([0-9a-fA-F]{4})|x([0-9a-fA-F]{2})|([bfnrtv])|(["'`\\]))/g,
    (whole, braced, unicode, latin, space, char) => {
      const hex = braced ?? unicode ?? latin;
      if (hex !== undefined) return character(hex);
      return space === undefined ? char : ' ';
    });
}

/** The descriptor's value as written, from its last declaration in the rule, which is the one CSS uses. */
function lastDeclared(declarations, name) {
  const matches = [...declarations.matchAll(new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`, 'gi'))];
  return matches.at(-1)?.[1].trim();
}

/** A value as CSS reads it: without its quotes, with its escapes undone and its spaces collapsed. */
function plainValue(value) {
  return unescapeCss(value.replace(/^["']|["']$/g, '')).replace(/\s+/g, ' ');
}

/** `U+002B, U+0-10ffff` and `U+0000-10FFFF,U+2B` name the same ranges. */
function normalizeRanges(value) {
  return value.split(',')
    .map(range => range.trim().toUpperCase()
      .replace(/^U\+([0-9A-F]+)(?:-([0-9A-F]+))?$/, (whole, start, end) => {
        const first = parseInt(start, 16).toString(16).toUpperCase();
        const last = end === undefined ? first : parseInt(end, 16).toString(16).toUpperCase();
        return last === first ? `U+${first}` : `U+${first}-${last}`;
      }))
    .sort()
    .join(',');
}

/** The value that tells faces apart: family names, like the keywords, compare without regard to case. */
function comparable(name, value) {
  if (value === undefined) return DEFAULTS[name];
  const lowerCase = plainValue(value).toLowerCase();
  if (name === 'unicode-range') return normalizeRanges(lowerCase);
  return KEYWORDS[name]?.[lowerCase] ?? lowerCase;
}

const file = process.argv[2];
/** Per face: how often it is declared, and how its first declaration in the file names it, for the message. */
const declarationsPerFace = new Map();
for (const { text, inCode } of stylesAndCode(readFileSync(file, 'utf8'))) {
  // A comment in a stylesheet may name a rule; one left open runs to the end, as in CSS.
  const source = inCode ? unescapeCode(text) : text.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, '');
  for (const [rule, block] of fontFaceRules(source)) {
    if (inCode && ASSEMBLED_AT_RUNTIME.test(block)) continue;
    const declarations = block.replace(/\/\*[\s\S]*?\*\//g, '');
    const values = DESCRIPTORS.map(name => lastDeclared(declarations, name));
    const [family] = values;
    if (family === undefined) {
      // Faces without a family would all count as one; the check has to learn to read this rule instead.
      console.error(`ERROR: ${file} declares a font face whose family the check cannot read: ${rule.slice(0, 160)}`);
      process.exit(1);
    }
    const comparableValues = DESCRIPTORS.map((name, i) => comparable(name, values[i]));
    const face = comparableValues.join(' | ');
    const named = [plainValue(family), ...comparableValues.slice(1)].join(' | ');
    const seen = declarationsPerFace.get(face);
    declarationsPerFace.set(face, { count: (seen?.count ?? 0) + 1, named: seen?.named ?? named });
  }
}

// Every module embeds NunitoSans: finding no face at all means the check no longer sees the stylesheets.
if (!declarationsPerFace.size) {
  console.error(`ERROR: ${file} declares no font face that scripts/check-font-faces.js can find`);
  process.exit(1);
}

const repeated = [...declarationsPerFace.values()].filter(({ count }) => count > 1);
if (repeated.length) {
  const faces = repeated.length === 1 ? 'a font face' : `${repeated.length} font faces`;
  console.error(`ERROR: ${file} declares ${faces} more than once (${DESCRIPTORS.join(' | ')}):`);
  repeated.forEach(({ count, named }) => console.error(`  ${count}x ${named}`));
  process.exit(1);
}
