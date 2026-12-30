import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
let passed = 0;
let failed = 0;

function check(cond, msg) {
  if (cond) {
    console.log(`  [PASS] ${msg}`);
    passed++;
  } else {
    console.error(`  [FAIL] ${msg}`);
    failed++;
  }
}

console.log('=== verify_suite.mjs (Static Handbook & Theme/Annotation Audit) ===\n');

const expectedPages = {
  'intro.html': '1 / 10',
  'ch1.html': '2 / 10',
  'ch2.html': '3 / 10',
  'ch3.html': '4 / 10',
  'ch4.html': '5 / 10',
  'ch5.html': '6 / 10',
  'ch6.html': '7 / 10',
  'ch7.html': '8 / 10',
  'formulas.html': '9 / 10',
  'exam-guide.html': '10 / 10',
};

const secDir = path.join(ROOT, 'public', 'handbook', 'sections');
const files = fs.readdirSync(secDir).filter((f) => f.endsWith('.html')).sort();
check(
  files.length === 10 && Object.keys(expectedPages).every((k) => files.includes(k)),
  `Exactly 10 section HTML files exist (${files.length})`
);

const cdnPattern = /cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com/i;
const oldBoxPattern = /class="(?:story-box|math-prep|proof-box|example-box|pitfall-box|math-box|volume-banner)"/;
const greenCardPattern = /#f2fbf5|#15803d|class="formula-card"/i;
const tenHlClasses = [
  'hl-bg-yellow', 'hl-bg-blue', 'hl-bg-red', 'hl-bg-green', 'hl-bg-purple',
  'hl-fg-blue', 'hl-fg-teal', 'hl-fg-green', 'hl-fg-orange', 'hl-fg-magenta',
];

const seenHl = new Set();
const errs = [];
let eqKeyTotal = 0;
let eqPlainTotal = 0;

for (const f of files) {
  const html = fs.readFileSync(path.join(secDir, f), 'utf-8');
  if (cdnPattern.test(html)) errs.push(`${f}: external CDN found`);
  if (/<canvas|createElement\(['"]canvas['"]\)/.test(html)) errs.push(`${f}: contains <canvas>`);
  if (html.includes('katex-error')) errs.push(`${f}: katex-error found`);
  if (oldBoxPattern.test(html)) errs.push(`${f}: legacy box class found`);
  if (greenCardPattern.test(html)) errs.push(`${f}: forbidden green formula-card style found`);
  if (!html.includes('hb-stylus-svg')) errs.push(`${f}: missing hb-stylus-svg`);
  if (!html.includes('fm_stylus_v1:')) errs.push(`${f}: missing fm_stylus_v1: storage prefix`);
  if (!html.includes('chapter-header') || !html.includes('hl-legend')) errs.push(`${f}: missing chapter-header or hl-legend`);
  if (!html.includes('handbook-themes.css') || !html.includes('handbook-themes.js')) errs.push(`${f}: missing handbook-themes assets`);
  if (!html.includes('handbook-annotations.css') || !html.includes('handbook-annotations.js')) errs.push(`${f}: missing handbook-annotations assets`);
  if (!html.includes(expectedPages[f])) errs.push(`${f}: missing page badge ${expectedPages[f]}`);
  if (/^ch[1-7]\.html$/.test(f) && !html.includes('examples-section')) errs.push(`${f}: missing examples-section`);
  if (/可贷资金|流动性偏好理论|市场分割理论/.test(html)) errs.push(`${f}: leaked ch8 content`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dups = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dups.length > 0) errs.push(`${f}: duplicate ids (${[...new Set(dups)].join(',')})`);
  eqKeyTotal += (html.match(/class="eq-key"/g) || []).length;
  eqPlainTotal += (html.match(/class="eq-plain"/g) || []).length;
  for (const c of tenHlClasses) {
    if (html.includes(c)) seenHl.add(c);
  }
}

check(errs.length === 0, `All 10 section HTMLs pass Style 1 & zero-defect audit (${errs.join('; ')})`);
check(eqKeyTotal > 0 && eqPlainTotal > 0, `Two-tier transparent formula framing active (eq-key=${eqKeyTotal}, eq-plain=${eqPlainTotal})`);
check(tenHlClasses.every((c) => seenHl.has(c)), `All 10 semantic highlight classes active (${seenHl.size}/10)`);

// Check index.html
const idxHtml = fs.readFileSync(path.join(ROOT, 'public', 'handbook', 'index.html'), 'utf-8');
check(
  !cdnPattern.test(idxHtml) &&
    !/<canvas/.test(idxHtml) &&
    !idxHtml.includes('katex-error') &&
    idxHtml.includes('handbook-themes.js') &&
    idxHtml.includes('handbook-annotations.js') &&
    idxHtml.includes('fm_stylus_v1:'),
  'public/handbook/index.html passes offline, SVG stylus, themes & annotations audit'
);

// Check handbook-themes.css orthogonality (outside @media print)
const themesCss = fs.readFileSync(path.join(ROOT, 'public', 'handbook', 'handbook-themes.css'), 'utf-8');
const themesNoPrint = themesCss.replace(/@media print[\s\S]*$/i, '');
check(
  !/(?:--hb-bg|--hb-page|--hb-paper-pattern|--hb-font|font-family)\s*:/.test(themesNoPrint),
  'handbook-themes.css stays strictly orthogonal (zero paper/font declarations outside @media print)'
);

// Check handbook-annotations.css /animate compliance
const annoCss = fs.readFileSync(path.join(ROOT, 'public', 'handbook', 'handbook-annotations.css'), 'utf-8');
check(
  !annoCss.includes('transition: all') &&
    !annoCss.includes('transition:all') &&
    !annoCss.includes('scale(0)') &&
    annoCss.includes('cubic-bezier(0.23, 1, 0.32, 1)') &&
    annoCss.includes('cubic-bezier(0.32, 0.72, 0, 1)') &&
    annoCss.includes('@media (prefers-reduced-motion: reduce)'),
  'handbook-annotations.css passes /animate motion rules'
);

const annoJs = fs.readFileSync(path.join(ROOT, 'public', 'handbook', 'handbook-annotations.js'), 'utf-8');
check(
  annoJs.includes("COURSE_ID = 'financial-markets'") && annoJs.includes('hb_text_anno_v1:'),
  'handbook-annotations.js scopes storage key to financial-markets'
);

// Check offline fonts (20 .woff2)
const fontCount = fs.readdirSync(path.join(ROOT, 'public', 'handbook', 'fonts')).filter((f) => f.endsWith('.woff2')).length;
check(fontCount === 20, `Exactly 20 local KaTeX .woff2 fonts bundled (got ${fontCount})`);

// Check offline Markdown summary
check(
  fs.existsSync(path.join(ROOT, 'docs', '金融市场学_期末复习全书汇总.md')),
  'docs/金融市场学_期末复习全书汇总.md exists'
);

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
