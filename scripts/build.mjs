// Renders the static site into dist/ for GitHub Pages.
//
// Template syntax (src/templates/*.html):
//   {{> name}}      include src/templates/name.html
//   {{t.key}}       translation from src/i18n/<lang>.json (inserted raw, may contain HTML)
//   {{var}}         page variable (lang, home, altLang, ...)
//   {{!-- ... --}}  build-time comment, removed from the output
//
// Any unknown include, translation key or variable fails the build.

import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

// Public origin of the site, used for canonical/hreflang links.
const SITE_URL = 'https://victoria-scheer.de';

// German visitors (or anyone who explicitly chose a language) stay on /,
// everyone else is sent to the English page.
const REDIRECT = `    <script>
      (function () {
        try {
          var chosen = localStorage.getItem('lang');
          if (chosen === 'en') { location.replace('/en/' + location.hash); return; }
          if (chosen) return;
        } catch (e) {}
        var langs = navigator.languages || [navigator.language || ''];
        if (!/^de\\b/i.test(langs[0] || '')) location.replace('/en/' + location.hash);
      })();
    </script>`;

const pages = [
  {
    out: 'index.html',
    vars: {
      lang: 'de', home: '/', redirect: REDIRECT,
      altLang: 'en', altHome: '/en/', altLabel: 'EN', altTitle: 'English',
    },
  },
  {
    out: 'en/index.html',
    vars: {
      lang: 'en', home: '/en/', redirect: '',
      altLang: 'de', altHome: '/', altLabel: 'DE', altTitle: 'Deutsch',
    },
  },
];

function template(name) {
  const file = join(root, 'src/templates', `${name}.html`);
  if (!existsSync(file)) throw new Error(`Unknown include: ${name}`);
  return readFileSync(file, 'utf8');
}

function render(source, vars, t, stack = []) {
  return source
    .replace(/\{\{!--[\s\S]*?--\}\}\n?/g, '')
    .replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) => {
      if (stack.includes(name)) throw new Error(`Recursive include: ${[...stack, name].join(' > ')}`);
      return render(template(name), vars, t, [...stack, name]).replace(/\n$/, '');
    })
    .replace(/\{\{\s*t\.([\w-]+)\s*\}\}/g, (_, key) => {
      if (!(key in t)) throw new Error(`Missing translation "${key}" for "${vars.lang}"`);
      return t[key];
    })
    .replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => {
      if (!(key in vars)) throw new Error(`Unknown variable "${key}"`);
      return vars[key];
    });
}

rmSync(dist, { recursive: true, force: true });

for (const page of pages) {
  const t = JSON.parse(readFileSync(join(root, 'src/i18n', `${page.vars.lang}.json`), 'utf8'));
  const html = render(template('base'), { siteUrl: SITE_URL, ...page.vars }, t, ['base']);
  const leftover = html.match(/\{\{|\{%/);
  if (leftover) throw new Error(`Unrendered template syntax in ${page.out}`);
  const target = join(dist, page.out);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
  console.log(`wrote dist/${page.out}`);
}

// Only ship what the pages need; sources (scss/ts) stay out of the artifact.
for (const dir of ['css', 'fonts', 'img', 'js', 'vendor']) {
  cpSync(join(root, 'static', dir), join(dist, 'static', dir), {
    recursive: true,
    filter: (src) => !src.endsWith('.DS_Store') && !/\/css\/[^/]+\.js$/.test(src),
  });
}
writeFileSync(join(dist, '.nojekyll'), '');
console.log('copied static assets');
