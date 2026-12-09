/**
 * Stops the build when the packed editor or player declares a font face more than once (#1808).
 *
 * distpacker.js embeds every url() of a stylesheet as a data URL of its own, so a face declared a second
 * time with the same file puts that file into the module again, and nothing on screen shows it. A face is
 * its family, style, weight, stretch and unicode-range together. A second file for the same family, style,
 * weight and stretch is declared with a unicode-range of its own, which also says which characters it
 * serves: NunitoSans takes superscripts and symbols from two other files that way (#1108, #1599).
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

function descriptorValue(declarations, name) {
  const match = new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`, 'i').exec(declarations);
  if (!match) return DEFAULTS[name];
  // Family names, like the keywords, compare without regard to case.
  const value = match[1].trim().replace(/^["']|["']$/g, '').replace(/\s+/g, ' ').toLowerCase();
  if (name === 'unicode-range') return normalizeRanges(value);
  return KEYWORDS[name]?.[value] ?? value;
}

const file = process.argv[2];
const declarationsPerFace = new Map();
/**
 * The stylesheets from projects/common/assets reach the packed file with their comments, and a comment may
 * hold a brace. A comment ends at the first closing mark after its start, so that a rule without its
 * closing brace fails fast instead of trying every later closing mark.
 */
const fontFaceRule = /@font-face\s*\{((?:\/\*(?:[^*]|\*(?!\/))*\*\/|[^}/]|\/(?!\*))*)\}/g;
for (const [rule, block] of readFileSync(file, 'utf8').matchAll(fontFaceRule)) {
  const declarations = block.replace(/\/\*[\s\S]*?\*\//g, '');
  if (!/(?:^|;)\s*font-family\s*:/i.test(declarations)) {
    // Faces without a family would all count as one; the check has to learn to read this rule instead.
    console.error(`ERROR: ${file} declares a font face whose family the check cannot read: ${rule.slice(0, 160)}`);
    process.exit(1);
  }
  const face = DESCRIPTORS.map(name => descriptorValue(declarations, name)).join(' | ');
  declarationsPerFace.set(face, (declarationsPerFace.get(face) ?? 0) + 1);
}

// Every module embeds NunitoSans: finding no face at all means the check no longer sees the stylesheets.
if (!declarationsPerFace.size) {
  console.error(`ERROR: ${file} declares no font face that scripts/check-font-faces.js can find`);
  process.exit(1);
}

const repeated = [...declarationsPerFace].filter(([, count]) => count > 1);
if (repeated.length) {
  const faces = repeated.length === 1 ? 'a font face' : `${repeated.length} font faces`;
  console.error(`ERROR: ${file} declares ${faces} more than once (${DESCRIPTORS.join(' | ')}):`);
  repeated.forEach(([face, count]) => console.error(`  ${count}x ${face}`));
  process.exit(1);
}
