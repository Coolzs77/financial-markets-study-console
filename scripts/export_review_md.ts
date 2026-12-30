import fs from 'node:fs';
import path from 'node:path';
import {
  chapters,
  recitationQuestions,
  homeworkQuestions,
  terminologyQuestions,
  singleChoiceQuestions,
  multiChoiceQuestions,
  trueFalseQuestions,
  calculationQuestions,
  essayQuestions,
  QUESTION_SOURCE_LABELS,
} from '../src/data';

function convertMathForMarkdown(raw: string): string {
  // Replace inline \(...\) with $...$ while escaping any literal currency $ outside math blocks
  const blocks: string[] = [];
  let text = raw.replace(/\$\$([\s\S]*?)\$\$/g, (m) => {
    const idx = blocks.length;
    blocks.push(m);
    return `__MATH_BLOCK_${idx}__`;
  });
  const inlines: string[] = [];
  text = text.replace(/\\\(([\s\S]*?)\\\)/g, (_m, inner: string) => {
    const idx = inlines.length;
    inlines.push(`$${inner.trim()}$`);
    return `__MATH_INLINE_${idx}__`;
  });
  // Escape stray literal dollar signs (e.g. $100)
  text = text.replace(/\$/g, '\\$');
  text = text.replace(/__MATH_INLINE_(\d+)__/g, (_m, i) => inlines[Number(i)]);
  text = text.replace(/__MATH_BLOCK_(\d+)__/g, (_m, i) => blocks[Number(i)]);
  // Strip any accidental ==N== markers
  text = text.replace(/==\d+==/g, '');
  return text;
}

function buildMarkdown(): string {
  const lines: string[] = [];
  lines.push('# 《金融市场学》期末复习全书汇总（第 1–7 章）');
  lines.push('');
  lines.push('> 数据单一来源：彭艳玲老师授课课件 `ch0`–`ch7`（共 365 页），参考张亦春等《金融市场学（第 6 版）》补足客观题辨析。');
  lines.push('> **考纲边界**：严格排除第 8 章《利率的决定》（不考）；考场可携带计算器。');
  lines.push('');
  lines.push('## 一、期末试卷结构（总分 100 分）');
  lines.push('');
  lines.push('| 题型 | 题量 | 单题分值 | 小计 | 评分规则 |');
  lines.push('| :--- | :---: | :---: | :---: | :--- |');
  lines.push('| 名词解释 | 5 题 | 4 分 | 20 分 | 约每章 1 题 |');
  lines.push('| 单选题 | 6 题 | 2 分 | 12 分 | 唯一正确项 |');
  lines.push('| 多选题 | 4 题 | 2 分 | 8 分 | 全对 2 分，漏选无错选得 1 分，错选 0 分 |');
  lines.push('| 判断题 | 15 题 | 2 分 | 30 分 | 全卷权重最高（30%） |');
  lines.push('| 计算题 | 2 题 | 7 + 8 分 | 15 分 | 写明公式、代入步骤与最终结果 |');
  lines.push('| 论述题 | 1 题 | 3 小问 | 15 分 | 结合材料论述 + 个人观点 |');
  lines.push('');

  lines.push('## 二、全书速记（7 章共 ' + recitationQuestions.length + ' 题）');
  lines.push('');
  for (const ch of chapters) {
    lines.push(`### ${ch.title}`);
    lines.push('');
    const qs = recitationQuestions.filter((q) => q.chapterId === ch.id);
    qs.forEach((q, idx) => {
      lines.push(`#### ${idx + 1}. ${q.title}${q.isCore ? '（核心）' : ''}`);
      lines.push('');
      lines.push(convertMathForMarkdown(q.content));
      lines.push('');
    });
  }

  lines.push('## 三、精选必练作业（共 ' + homeworkQuestions.length + ' 题，每章 2 题）');
  lines.push('');
  homeworkQuestions.forEach((hw, idx) => {
    const src = hw.sourceCategory ? `${QUESTION_SOURCE_LABELS[hw.sourceCategory]} · ${hw.sourceLabel || ''}` : '';
    lines.push(`### 作业 ${idx + 1}. [${hw.chapterTitle}]（${hw.points} 分${src ? '，' + src : ''}）`);
    lines.push('');
    lines.push('**题目**：' + convertMathForMarkdown(hw.question));
    lines.push('');
    lines.push('**参考解答**：');
    lines.push('');
    lines.push(convertMathForMarkdown(hw.answer));
    lines.push('');
  });

  lines.push('## 四、名词解释专项（共 ' + terminologyQuestions.length + ' 题）');
  lines.push('');
  terminologyQuestions.forEach((t, idx) => {
    lines.push(`### ${idx + 1}. ${t.term}（第 ${t.chapterId} 章，${t.totalPoints || 4} 分）`);
    lines.push('');
    lines.push(`- **定义**：${convertMathForMarkdown(t.definition)}`);
    if (t.nature) lines.push(`- **属性/本质**：${convertMathForMarkdown(t.nature)}`);
    if (t.functionOrFeature) lines.push(`- **功能/特征**：${convertMathForMarkdown(t.functionOrFeature)}`);
    lines.push('');
  });

  lines.push('## 五、单选题专项（共 ' + singleChoiceQuestions.length + ' 题）');
  lines.push('');
  singleChoiceQuestions.forEach((q, idx) => {
    lines.push(`**${idx + 1}.** ${convertMathForMarkdown(q.stem)}（第 ${q.chapterId} 章）`);
    lines.push(`- A. ${convertMathForMarkdown(q.options.A)}`);
    lines.push(`- B. ${convertMathForMarkdown(q.options.B)}`);
    lines.push(`- C. ${convertMathForMarkdown(q.options.C)}`);
    lines.push(`- D. ${convertMathForMarkdown(q.options.D)}`);
    lines.push(`- **答案**：${q.correctKey}；**解析**：${convertMathForMarkdown(q.rationale)}`);
    lines.push('');
  });

  lines.push('## 六、多选题专项（共 ' + multiChoiceQuestions.length + ' 题）');
  lines.push('');
  multiChoiceQuestions.forEach((q, idx) => {
    lines.push(`**${idx + 1}.** ${convertMathForMarkdown(q.stem)}（第 ${q.chapterId} 章）`);
    (['A', 'B', 'C', 'D', 'E'] as const).forEach((k) => {
      if (q.options[k]) lines.push(`- ${k}. ${convertMathForMarkdown(q.options[k]!)}`);
    });
    lines.push(`- **答案**：${q.correctKeys.join('')}；**解析**：${convertMathForMarkdown(q.rationale)}`);
    lines.push('');
  });

  lines.push('## 七、判断题专项（共 ' + trueFalseQuestions.length + ' 题）');
  lines.push('');
  trueFalseQuestions.forEach((q, idx) => {
    lines.push(`**${idx + 1}.** ${convertMathForMarkdown(q.stem)}（第 ${q.chapterId} 章）`);
    lines.push(`- **答案**：${q.isTrue ? '√ 正确' : '× 错误'}；**解析**：${convertMathForMarkdown(q.rationale)}`);
    lines.push('');
  });

  lines.push('## 八、计算题专项（共 ' + calculationQuestions.length + ' 题）');
  lines.push('');
  calculationQuestions.forEach((q, idx) => {
    lines.push(`### 计算 ${idx + 1}. ${q.title || ''}（第 ${q.chapterId} 章，${q.totalPoints} 分）`);
    lines.push('');
    lines.push(convertMathForMarkdown(q.question));
    lines.push('');
    lines.push('**解答**：');
    lines.push('');
    lines.push(convertMathForMarkdown(q.sampleAnswer));
    lines.push('');
  });

  lines.push('## 九、材料论述题专项（共 ' + essayQuestions.length + ' 题，每题 3 小问 = 15 分）');
  lines.push('');
  essayQuestions.forEach((q, idx) => {
    lines.push(`### 论述 ${idx + 1}. ${q.title}（${q.chapterRange}，${q.totalPoints} 分）`);
    lines.push('');
    lines.push(convertMathForMarkdown(q.question));
    lines.push('');
    lines.push('**参考要点**：');
    lines.push('');
    lines.push(convertMathForMarkdown(q.sampleAnswer));
    lines.push('');
  });

  return lines.join('\n').trim() + '\n';
}

function assertCleanMarkdown(md: string) {
  if (md.includes('\\(') || md.includes('\\)')) {
    throw new Error('Export failed: leftover \\( or \\) found in Markdown!');
  }
  if (/==\d+==/.test(md)) {
    throw new Error('Export failed: leftover ==N== marker found in Markdown!');
  }
  // Check odd unescaped single $ outside $$...$$ blocks
  const strippedBlocks = md.replace(/\$\$[\s\S]*?\$\$/g, '');
  const singleDollars = strippedBlocks.match(/(?<!\\)\$/g) || [];
  if (singleDollars.length % 2 !== 0) {
    throw new Error(`Export failed: odd count (${singleDollars.length}) of unescaped single $ in Markdown!`);
  }
}

const md = buildMarkdown();
assertCleanMarkdown(md);

const outDocs = path.resolve(process.cwd(), 'docs', '金融市场学_期末复习全书汇总.md');
fs.mkdirSync(path.dirname(outDocs), { recursive: true });
fs.writeFileSync(outDocs, md, 'utf-8');
console.log(`[EXPORT] Wrote ${outDocs} (${md.length} chars)`);

const obsidianDir = 'E:\\Markdown\\Obsidian\\二学位\\05 金融市场学';
if (fs.existsSync(obsidianDir)) {
  const outObs = path.join(obsidianDir, '金融市场学_期末复习全书汇总.md');
  fs.writeFileSync(outObs, md, 'utf-8');
  console.log(`[EXPORT] Synced copy to ${outObs} (original 金融市场学.md untouched)`);
}
console.log('[EXPORT] Assertions passed: 0 leftover \\(/\\), 0 ==N==, balanced $ delimiters.');
