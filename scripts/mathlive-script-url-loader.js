/**
 * Webpack loader for MathLive: drops the lookup of MathLive's own script address that runs as soon as
 * the module loads (`gScriptUrl = document.currentScript?.src || getFileUrl()`, from
 * `src/common/script-url.ts`).
 *
 * The packed editor and player run as inline scripts in a srcdoc iframe, so there is no script address.
 * `getFileUrl()` then writes two errors to the console and returns "". The address only serves to load
 * fonts and sounds from a folder, and both are switched off (`fontsDirectory` and `soundsDirectory` are
 * null, see math-keyboard-adapter.ts). The call is therefore replaced by "", the value it returns there.
 *
 * If the lookup is not found exactly once, the build stops: a MathLive update has changed it. If MathLive
 * no longer runs the lookup on load, this loader and its rule in webpack.mathlive.config.js can go.
 */
const MESSAGE = 'Can\'t use relative paths to specify assets location';

module.exports = function stripMathLiveScriptUrlLookup(source) {
  const definition = /function\s+([\w$]+)\s*\(\)\s*\{\s*(?:const|let|var)\s+[\w$]+\s*=\s*String\(\s*\(?\s*new Error\(\)\s*\)?\.stack\s*\)/
    .exec(source);
  if (!definition || !source.includes(MESSAGE, definition.index)) {
    throw new Error(`${this.resourcePath}: MathLive's lookup of its script address was not found`);
  }
  const name = definition[1];
  const call = new RegExp(`\\|\\|\\s*${name.replace(/\$/g, '\\$')}\\(\\)`, 'g');
  const calls = source.match(call)?.length ?? 0;
  if (calls !== 1) {
    throw new Error(`${this.resourcePath}: expected one call of ${name}() after "||", found ${calls}`);
  }
  return source.replace(call, '|| ""');
};
