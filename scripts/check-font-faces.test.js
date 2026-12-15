/*
 * Tests of the font face check that scripts/build.sh runs on the packed editor and player (#1808), run by
 * `npm run test:scripts`. Apart from faces of one family that differ in style, weight or range, the real
 * builds contain none of these cases, so only these tests notice when the check gets one of them wrong.
 * The check runs as it is, as a child process, on small files in a temporary directory.
 */
const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const script = path.join(__dirname, 'check-font-faces.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-font-faces-'));
let cases = 0;

function check(html) {
  cases += 1;
  const file = path.join(dir, `case-${cases}.html`);
  fs.writeFileSync(file, html);
  return spawnSync(process.execPath, [script, file], { encoding: 'utf8', timeout: 10000 });
}

describe('check-font-faces (#1808)', () => {
  after(() => fs.rmSync(dir, { recursive: true, force: true }));

  it('passes faces of one family that differ in style, weight or range, with braces in comments', () => {
    const result = check(`<style>
      @font-face { /* the text { and } */ font-family: NunitoSans; src: url(a) }
      @font-face { font-family: NunitoSans; src: url(b); unicode-range: U+00B2-00B3 }
      @font-face { font-family: NunitoSans; font-weight: 700; src: url(c) }
      @font-face { font-family: NunitoSans; font-style: italic; src: url(d) }
      @font-face { font-family: A\\110000 B; src: url(e) }
      /* each @font-face {} above names a file of its own */
      /* left open, as all that follows: @font-face { font-family: NunitoSans; src: url(f) }
    </style>`);
    assert.equal(result.status, 0, result.stderr);
  });

  it('reports a face written twice in other notation once, as its first declaration names it', () => {
    const result = check(`<style>
      @font-face { font-family: 'KaTeX\\5F Main'; font-weight: 700; src: url(a); unicode-range: U+002B, U+00D7 }
      @FONT-FACE /* bold */ { font-family: ka\\tex\\_main; font-weight: bold; font-stretch: normal; src: url(a);
        unicode-range: U+D7,U+2B }
    </style>`);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /declares a font face more than once/);
    assert.match(result.stderr, /^ {2}2x KaTeX_Main \| normal \| 700 \| 100% \| U\+2B,U\+D7$/m);
  });

  it('takes the last of a descriptor declared twice in one rule, as CSS does', () => {
    const repeated = '@font-face { font-family: F; font-weight: 400; font-weight: 700; src: url(a) }';
    assert.equal(check(`<style>${repeated} @font-face { font-family: F; font-weight: 700; src: url(b) }</style>`)
      .status, 1);
    assert.equal(check(`<style>${repeated} @font-face { font-family: F; src: url(b) }</style>`).status, 0);
  });

  it('reads a rule in string text of the code like CSS, and leaves out one the code puts together', () => {
    const iconsInCode = String.raw`"@font-face {\n  /* { } */\n  font-family: \"\u0049CONS\";`
      + String.raw`\n  font-feature-settings: \"liga\",\"kern\";\n  src: url(a)\n}"`;
    const boldIconsInCode = String.raw`'@font-face{font-family:\'\x49c\\6Fns\';src:url(a\u{2F}b);font-weight:bold}'`;
    const inStrings = check(`<script>const a = ${iconsInCode}, b = ${boldIconsInCode};</script>
      <style>@font-face { font-family: Icons; src: url(a) }</style>
      <style>@font-face { font-family: Icons; font-weight: 700; src: url(b) }</style>`);
    assert.equal(inStrings.status, 1);
    assert.match(inStrings.stderr, /^ {2}2x ICONS \| normal \| 400 \|/m);
    assert.match(inStrings.stderr, /^ {2}2x Icons \| normal \| 700 \|/m);

    const joined = '"@font-face{font-family:" + name + ";src:url(" + file + ")}"';
    const concatenated = '"@font-face{font-family:".concat(name, ";src:url(").concat(file, ")}")';
    const placeholderFirst = '`@font-face{font-display:${display};font-family:${name};src:url(${file})}`';
    const literalFamily = '`@font-face{font-family:Icons;src:url(${file});font-weight:700}`';
    const listed = '["@font-face{font-family:", name, ";src:url(a)}"].join("")';
    const joinedTemplates = '`@font-face{font-family:` + name + `;src:url(a)}`';
    const singleQuoted = "'@font-face{font-family:\"' + name + '\";src:url(a)}'";
    const searched = 'if (/^@font-face\\{/.test(css)) { n = 1; }';
    const styleElement = '"<style>@font-face{font-family:" + name + ";src:url(a)}</style>"';
    const atRuntime = check(`<style>@font-face { font-family: Icons; src: url(a) }</style>
      <script>const a = ${joined}, b = ${joined}, c = ${concatenated}, d = ${concatenated},
        e = ${placeholderFirst}, f = ${placeholderFirst}, g = ${literalFamily}, h = ${listed}, i = ${listed},
        j = ${joinedTemplates}, k = ${joinedTemplates}, l = ${styleElement}, m = ${styleElement},
        o = ${singleQuoted}, p = ${singleQuoted}; ${searched}</script>`);
    assert.equal(atRuntime.status, 0, atRuntime.stderr);
  });

  it('reads the style elements as CSS, where a plus beside a quote joins nothing', () => {
    const result = check(`<STYLE type="text/css">@font-face { font-family: '+Plus'; src: url(a) }</STYLE >
      <style media="all">@font-face { font-family: "+Plus"; src: url(b) }</style
      >`);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /^ {2}2x \+Plus \|/m);
  });

  it('fails when it finds no rule, and on a rule whose family it cannot read', () => {
    const none = check('<html><body>no styles</body></html>');
    assert.equal(none.status, 1);
    assert.match(none.stderr, /declares no font face/);

    for (const withoutFamily of [
      '<style>@font-face { src: url(a) }</style>',
      '<style>@font-face { font-family: A; src: url(a) }</style><script>const a = "@font-face{src:url(b)}";</script>'
    ]) {
      const result = check(withoutFamily);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /family the check cannot read/);
    }
  });

  it('takes linear time on a rule of megabytes, on many rules before one brace, on many comments', () => {
    const data = 'A'.repeat(9 * 2 ** 20);
    const big = check(`<style>@font-face { font-family: Big; src: url(data:font/woff2;base64,${data}) }</style>`);
    assert.equal(big.status, 0, big.stderr);

    const opened = check(`<style>${'@font-face { font-family: A; '.repeat(40000)}}</style>`);
    assert.equal(opened.error, undefined, 'the check did not finish within 10 s');
    assert.equal(opened.status, 0, opened.stderr);

    const comments = '/* a */ x'.repeat(5000);
    for (const open of [`<style>@font-face {${comments}`, `<script>"@font-face {${comments}`]) {
      const result = check(open);
      assert.equal(result.error, undefined, 'the check did not finish within 10 s');
      assert.equal(result.status, 1);
    }
  });
});
