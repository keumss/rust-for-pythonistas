import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function read(rel) {
  return fs.readFileSync(path.join(rootDir, rel), 'utf8');
}

/**
 * Strip only top-level ES module relative imports (`import ... from './...';`)
 * and top-level `export ` modifiers without touching code inside template literals.
 */
function stripModuleSyntax(code) {
  return code
    .replace(/^import\s+[^\n]+?\s+from\s+['"]\.[^'"]+['"];?\s*$/gm, '')
    .replace(/^export\s+(?=(?:const|let|var|function|class)\b)/gm, '');
}

const htmlTemplate = read('index.html');
const cssBundle = [
  read('styles/tokens.css'),
  read('styles/syntax.css'),
  read('styles/main.css')
].join('\n\n');

const jsBundle = [
  '(() => {',
  '"use strict";',
  stripModuleSyntax(read('src/highlighter.js')),
  stripModuleSyntax(read('src/data/curriculum-basics.js')),
  stripModuleSyntax(read('src/data/curriculum-intermediate.js')),
  stripModuleSyntax(read('src/data/curriculum-practical.js')),
  stripModuleSyntax(read('src/data/cheatsheet.js')),
  stripModuleSyntax(read('src/app.js')),
  '})();'
].join('\n\n');

// Validate bundled JavaScript syntax before writing HTML
new vm.Script(jsBundle, { filename: 'dist/index.html (inline script)' });

// Escape closing script tags safely inside inline <script>
const safeJs = jsBundle.replace(/<\/script>/gi, '<\\/script>');

// IMPORTANT: Use replacer functions () => ... so `$&`, `$'`, `$$` in code/CSS are never interpreted
const standaloneHtml = htmlTemplate
  .replace(/<link rel="stylesheet" href="\.\/styles\/tokens\.css"\s*\/>\s*/i, () => '')
  .replace(/<link rel="stylesheet" href="\.\/styles\/syntax\.css"\s*\/>\s*/i, () => '')
  .replace(
    /<link rel="stylesheet" href="\.\/styles\/main\.css"\s*\/>/i,
    () => `<style>\n${cssBundle}\n  </style>`
  )
  .replace(
    /<script type="module" src="\.\/src\/app\.js(?:\?[^"]*)?"><\/script>/i,
    () => `<script>\n${safeJs}\n  </script>`
  );

const distDir = path.join(rootDir, 'dist');
fs.mkdirSync(distDir, { recursive: true });
const outPath = path.join(distDir, 'index.html');
fs.writeFileSync(outPath, standaloneHtml, 'utf8');

console.log(`Built & syntax-verified standalone bundle: ${outPath} (${(standaloneHtml.length / 1024).toFixed(1)} KB)`);
