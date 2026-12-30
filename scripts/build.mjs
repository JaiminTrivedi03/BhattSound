// Bhatt Sound: production build for speed (PageSpeed / Core Web Vitals).
// Runs in GitHub Actions on the folder that gets published (node scripts/build.mjs _site).
// The files in the repository stay readable; only the published copy is optimised:
//   1. each page's stylesheet (assets/css/style.css) is minified and put inline in the page, so there is no
//      render-blocking stylesheet request; url(...) paths inside it are rewritten to work from the page's folder.
//      The heading font (Rozha One, Latin) is embedded in that CSS so headings paint in the right font at once.
//   2. every .js file under assets/js is minified.
//   3. every page's HTML is minified (comments removed, whitespace collapsed safely).
// It also handles the /preview/ copy, which has its own assets.
// Usage: npm install --prefix scripts && node scripts/build.mjs <folder>

import { readFile, writeFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { transform as cssTransform } from 'lightningcss';
import { minify as jsMinify } from 'terser';
import { minify as htmlMinify } from 'html-minifier-terser';

const ROOT = path.resolve(process.argv[2] || '_site');
const EMBED = ['rozha-one-latin-400-normal.woff2'];
const TARGETS = { chrome: 100 << 16, safari: 14 << 16, firefox: 100 << 16, edge: 100 << 16 };

async function walk(dir, out = []) {
  for (const name of await readdir(dir)) {
    const p = path.join(dir, name);
    if ((await stat(p)).isDirectory()) await walk(p, out); else out.push(p);
  }
  return out;
}
const files = await walk(ROOT);
const slash = p => p.split(path.sep).join('/');

// 1. stylesheets: minified once each, with the heading font embedded
const cssCache = new Map();
async function cssFor(cssAbs) {
  if (cssCache.has(cssAbs)) return cssCache.get(cssAbs);
  const src = await readFile(cssAbs, 'utf8');
  let css = cssTransform({ filename: 'style.css', code: Buffer.from(src), minify: true, targets: TARGETS }).code.toString();
  await writeFile(cssAbs, css); // the file itself stays available, minified
  for (const font of EMBED) {
    const fontFile = path.resolve(path.dirname(cssAbs), '../fonts', font);
    const b64 = (await readFile(fontFile)).toString('base64');
    css = css.split(`../fonts/${font}`).join(`data:font/woff2;base64,${b64}`);
  }
  // an embedded font is ready almost at once, so never paint a fallback first (no swap, no layout shift)
  css = css.replace(/@font-face\{[^}]*data:font\/woff2[^}]*\}/g, r => r.replace(/font-display:\s*swap/, 'font-display:block'));
  const out = { css, dir: path.dirname(cssAbs) };
  cssCache.set(cssAbs, out);
  return out;
}
function relocate({ css, dir }, htmlFile) {
  // url(...) is written relative to assets/css/; make it relative to the page that inlines it
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => {
    if (/^(data:|https?:|\/|#)/.test(u)) return m;
    return `url(${slash(path.relative(path.dirname(htmlFile), path.resolve(dir, u)))})`;
  });
}

// 2. scripts
for (const f of files.filter(f => /\/assets\/js\/[^/]+\.js$/.test(slash(f)))) {
  const out = await jsMinify(await readFile(f, 'utf8'), { ecma: 2020, compress: { passes: 2 }, mangle: true, format: { comments: false } });
  await writeFile(f, out.code);
}

// 3. pages: inline CSS, drop the preload of embedded fonts, minify
let pages = 0;
for (const f of files.filter(f => f.endsWith('.html'))) {
  let html = await readFile(f, 'utf8');
  if (!/<html/i.test(html)) continue; // e.g. Google's verification file
  const m = html.match(/<link rel="stylesheet" href="([^"]*assets\/css\/style\.css)">/);
  if (m) {
    const css = await cssFor(path.resolve(path.dirname(f), m[1]));
    html = html.replace(m[0], () => `<style>${relocate(css, f)}</style>`);
    for (const font of EMBED) html = html.replace(new RegExp(`\\s*<link rel="preload" href="[^"]*${font.replace(/\./g, '\\.')}"[^>]*>`), '');
  }
  html = await htmlMinify(html, {
    collapseWhitespace: true, conservativeCollapse: true, removeComments: true,
    minifyJS: { ecma: 2020 }, minifyCSS: false, keepClosingSlash: true,
    removeRedundantAttributes: false, removeScriptTypeAttributes: false, sortAttributes: false,
  });
  await writeFile(f, html);
  pages++;
}
console.log(`build: ${pages} pages, ${cssCache.size} stylesheet(s) inlined, scripts minified`);
