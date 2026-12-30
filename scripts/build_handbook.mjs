import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';
import { HANDBOOK_SECTIONS_A } from './handbook_chapters_a.mjs';
import { HANDBOOK_SECTIONS_B } from './handbook_chapters_b.mjs';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'handbook');
const SEC_DIR = path.join(OUT_DIR, 'sections');
fs.mkdirSync(SEC_DIR, { recursive: true });

const ALL_SECTIONS = [...HANDBOOK_SECTIONS_A, ...HANDBOOK_SECTIONS_B];
const TOTAL = ALL_SECTIONS.length;

const hbNavTemplate = fs.readFileSync(path.join(ROOT, 'scripts', 'hb_nav.js'), 'utf-8');
const hbRuntime = fs.readFileSync(path.join(ROOT, 'scripts', 'hb_runtime.js'), 'utf-8');

// 10-color semantic highlighting dictionary (longest phrases first)
const HIGHLIGHT_RULES = [
  // 5 background highlights
  { cls: 'hl-bg-yellow', words: ['在时间和空间上进行资源配置', '承诺收益率', '到期收益率', '全面注册制', '维持担保比例', '戈登增长模型', '比较优势', '逐日盯市'] },
  { cls: 'hl-bg-blue', words: ['货币市场', '资本市场', '外汇市场', '衍生品市场', '金融资产', '实物资产', 'Shibor', '回购协议', '商业票据', '银行承兑汇票', '大额可转让定期存单', '外国债券', '欧洲债券', '熊猫债券', '垃圾债券', '市盈率', '远期利率协议'] },
  { cls: 'hl-bg-red', words: ['违约风险', '逆向选择', '道德风险', '不发达', '不可上市流通', '不能上市流通', '无二级市场', '不能发行股票', '严格剔除', '明显不考', '高杠杆', '潜在亏损无限'] },
  { cls: 'hl-bg-green', words: ['无违约风险', '免缴法定存款准备金', '规模经济', '风险分散', '流动性强', '提供流动性', '持有至到期', '低估', '值得买入', '安全'] },
  { cls: 'hl-bg-purple', words: ['9,439.29', '31.50', '68,750', '1,096.95'] },
  // 5 foreground text highlights
  { cls: 'hl-fg-blue', words: ['费雪方程式', '购买力平价说', '利率平价说', '国际收支说', '资产市场说', '收入资本化法', '72 法则'] },
  { cls: 'hl-fg-teal', words: ['名义利率', '实际利率', '贴现收益率', '等价收益率', '真实收益率', '息票率', '执行价格', '期权费'] },
  { cls: 'hl-fg-green', words: ['有效年利率', '连续复利', '北交所', '科创板', '创业板', '银行间债券市场'] },
  { cls: 'hl-fg-orange', words: ['价格发现', '风险管理', '直接融资', '间接融资', '套期保值', '掉期交易', '多头套保', '空头套保'] },
  { cls: 'hl-fg-magenta', words: ['直接标价法', '间接标价法', '质押式回购', '买断式回购', '欧式期权', '美式期权', '代销', '包销', '委托驱动', '报价驱动'] },
].flatMap((g) => g.words.map((w) => ({ word: w, cls: g.cls })))
 .sort((a, b) => b.word.length - a.word.length);

function buildLegendHtml() {
  return `<details class="hl-legend">
  <summary>十色语义高亮图例（点击展开）</summary>
  <div class="hl-legend-grid">
    <div class="hl-legend-item"><span class="hl-chip hl-bg-yellow">必背结论</span>核心得分词</div>
    <div class="hl-legend-item"><span class="hl-chip hl-bg-blue">核心概念</span>市场与术语</div>
    <div class="hl-legend-item"><span class="hl-chip hl-bg-red">易错红线</span>否定/陷阱</div>
    <div class="hl-legend-item"><span class="hl-chip hl-bg-green">成立条件</span>优势/前提</div>
    <div class="hl-legend-item"><span class="hl-chip hl-bg-purple">例题答案</span>最终数值</div>
    <div class="hl-legend-item"><span class="hl-fg-blue">■</span> 理论/方法名</div>
    <div class="hl-legend-item"><span class="hl-fg-teal">■</span> 核心变量</div>
    <div class="hl-legend-item"><span class="hl-fg-green">■</span> 关键市场/指标</div>
    <div class="hl-legend-item"><span class="hl-fg-orange">■</span> 功能与传导</div>
    <div class="hl-legend-item"><span class="hl-fg-magenta">■</span> 对比辨析</div>
  </div>
</details>`;
}

function unescapeMathEntities(tex) {
  return tex.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
}

function renderStaticMath(html) {
  // Display math $$...$$ first
  let out = html.replace(/\$\$([\s\S]*?)\$\$/g, (_m, tex) =>
    katex.renderToString(unescapeMathEntities(tex), { displayMode: true, throwOnError: true })
  );
  // Inline math \(...\)
  out = out.replace(/\\\(([\s\S]*?)\\\)/g, (_m, tex) =>
    katex.renderToString(unescapeMathEntities(tex), { displayMode: false, throwOnError: true })
  );
  return out;
}

// Highlight plain text tokens while skipping tags, headings, summaries, katex, code, and pre-highlighted spans
function applySemanticHighlights(html) {
  // Split into HTML tags vs text nodes, tracking skip stack
  const tokens = html.split(/(<[^>]+>)/g);
  const skipTags = new Set(['h1', 'h2', 'h3', 'h4', 'summary', 'code', 'a', 'script', 'style']);
  let skipDepth = 0;
  let katexDepth = 0;
  let hlDepth = 0;
  const seenInBlock = new Set();

  return tokens
    .map((tok) => {
      if (tok.startsWith('<')) {
        const lower = tok.toLowerCase();
        const isClose = lower.startsWith('</');
        const m = lower.match(/^<\/?([a-z0-9]+)/);
        const tag = m ? m[1] : '';
        if (!isClose && (tag === 'p' || tag === 'li' || tag === 'tr' || tag === 'section')) {
          seenInBlock.clear();
        }
        if (skipTags.has(tag)) {
          if (isClose) skipDepth = Math.max(0, skipDepth - 1);
          else if (!tok.endsWith('/>')) skipDepth++;
        }
        if (tag === 'span') {
          if (isClose) {
            if (katexDepth > 0) katexDepth--;
            if (hlDepth > 0) hlDepth--;
          } else {
            if (lower.includes('class="katex') || katexDepth > 0) katexDepth++;
            if (lower.includes('class="hl-') || hlDepth > 0) hlDepth++;
          }
        }
        return tok;
      }
      if (skipDepth > 0 || katexDepth > 0 || hlDepth > 0 || !tok.trim()) {
        return tok;
      }
      let txt = tok;
      // Tokenize replacements to avoid nested matches
      const placeholders = [];
      for (const rule of HIGHLIGHT_RULES) {
        if (seenInBlock.has(rule.word)) continue;
        if (txt.includes(rule.word)) {
          seenInBlock.add(rule.word);
          const idx = placeholders.length;
          placeholders.push(`<span class="${rule.cls}">${rule.word}</span>`);
          txt = txt.replace(rule.word, `__HL_TOK_${idx}__`);
        }
      }
      if (placeholders.length > 0) {
        txt = txt.replace(/__HL_TOK_(\d+)__/g, (_m, i) => placeholders[Number(i)]);
      }
      return txt;
    })
    .join('');
}

function buildSectionHtml(sec, idx) {
  const prev = idx > 0 ? ALL_SECTIONS[idx - 1] : null;
  const next = idx < TOTAL - 1 ? ALL_SECTIONS[idx + 1] : null;
  const pageText = `${idx + 1} / ${TOTAL}`;
  const navScript = hbNavTemplate.replace(/const SECTION_ID = "[^"]*";/, `const SECTION_ID = "${sec.id}";`);

  const outlineHtml = sec.outline
    .map((o) => `<a href="#${o.id}">${o.label}</a>`)
    .join('\n      ');

  const processedBody = applySemanticHighlights(renderStaticMath(sec.bodyHtml));

  const prevBtn = prev
    ? `<button type="button" class="sec-nav-btn" data-nav-section="${prev.id}">← 上一节：${prev.title}</button>`
    : `<span class="sec-nav-btn disabled" aria-disabled="true">← 已是首节</span>`;
  const nextBtn = next
    ? `<button type="button" class="sec-nav-btn" data-nav-section="${next.id}">下一节：${next.title} →</button>`
    : `<span class="sec-nav-btn disabled" aria-disabled="true">已是末节 →</span>`;

  return `<!DOCTYPE html>
<html lang="zh-CN" data-paper="default" data-font="system" data-dark="false" data-hb-theme="hobonichi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${sec.title} · 金融市场学讲义</title>
<link rel="icon" href="data:," />
<link rel="stylesheet" href="../handbook-section.css" />
<link rel="stylesheet" href="../handbook-themes.css" />
<link rel="stylesheet" href="../handbook-annotations.css" />
</head>
<body>
<div class="sec-wrap">
  <div class="sec-shell" id="sec-shell">
    <div class="sec-eyebrow">
      <span class="sec-eyebrow-title">《金融市场学》零基础精讲</span>
      <span class="sec-eyebrow-idx">${pageText}</span>
    </div>
    <header class="chapter-header" id="${sec.id}">
      <div class="chapter-kicker">${sec.kicker}</div>
      <h1 class="chapter-title">${sec.title}</h1>
      <p class="chapter-lead">${sec.lead}</p>
      <nav class="chapter-outline" aria-label="本节目录">
      ${outlineHtml}
      </nav>
    </header>
    ${buildLegendHtml()}
    <div class="sec-body">
      ${processedBody}
    </div>
    <nav class="sec-nav" aria-label="章节翻页">
      ${prevBtn}
      ${nextBtn}
    </nav>
  </div>
</div>
<script>${navScript}</script>
<script>${hbRuntime}</script>
<script src="../handbook-themes.js"></script>
<script src="../handbook-annotations.js"></script>
</body>
</html>
`;
}

function buildFullBookHtml() {
  const tocLinks = ALL_SECTIONS.map(
    (s, idx) => `<li><a href="#${s.id}">${idx + 1}. ${s.title}</a></li>`
  ).join('\n        ');

  const bodySections = ALL_SECTIONS.map((sec) => {
    const processedBody = applySemanticHighlights(renderStaticMath(sec.bodyHtml));
    return `<article class="hb-full-section" id="book-${sec.id}">
  <header class="chapter-header" id="${sec.id}">
    <div class="chapter-kicker">${sec.kicker}</div>
    <h2 class="chapter-title">${sec.title}</h2>
    <p class="chapter-lead">${sec.lead}</p>
  </header>
  ${processedBody}
</article>`;
  }).join('\n\n<hr class="chapter-sep" />\n\n');

  const navScript = hbNavTemplate.replace(/const SECTION_ID = "[^"]*";/, `const SECTION_ID = "index";`);

  return `<!DOCTYPE html>
<html lang="zh-CN" data-paper="default" data-font="system" data-dark="false" data-hb-theme="hobonichi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>《金融市场学》全本零基础讲义（第 1–7 章）</title>
<link rel="icon" href="data:," />
<link rel="stylesheet" href="./handbook-section.css" />
<link rel="stylesheet" href="./handbook-themes.css" />
<link rel="stylesheet" href="./handbook-annotations.css" />
</head>
<body>
<div class="sec-wrap">
  <div class="doc-shell" id="doc-shell">
    <header class="chapter-header">
      <div class="chapter-kicker">Full Handbook · 全本合并版（第 1–7 章，排除第 8 章）</div>
      <h1 class="chapter-title">《金融市场学》零基础复习讲义</h1>
      <p class="chapter-lead">完整收录考纲导读、第 1–7 章正文与例题精讲、核心公式速查表以及六大题型模板与高频判断易错清单。全部公式本地 KaTeX 静态预渲染，零外部 CDN 依赖。</p>
    </header>
    ${buildLegendHtml()}
    <nav class="full-toc" aria-label="全书目录">
      <ol class="clean-list">
        ${tocLinks}
      </ol>
    </nav>
    ${bodySections}
  </div>
</div>
<script>${navScript}</script>
<script>${hbRuntime}</script>
<script src="./handbook-themes.js"></script>
<script src="./handbook-annotations.js"></script>
</body>
</html>
`;
}

// Generate all 10 section HTMLs
for (let i = 0; i < TOTAL; i++) {
  const sec = ALL_SECTIONS[i];
  const html = buildSectionHtml(sec, i);
  const outPath = path.join(SEC_DIR, `${sec.id}.html`);
  fs.writeFileSync(outPath, html, 'utf-8');
  console.log(`[HANDBOOK] Built sections/${sec.id}.html (${i + 1} / ${TOTAL}, ${html.length} bytes)`);
}

// Generate full-book index.html
const indexHtml = buildFullBookHtml();
fs.writeFileSync(path.join(OUT_DIR, 'index.html'), indexHtml, 'utf-8');
console.log(`[HANDBOOK] Built index.html (${indexHtml.length} bytes)`);
