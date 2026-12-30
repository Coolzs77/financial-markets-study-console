export interface HandbookSectionMeta {
  id: string;
  label: string;
  shortLabel: string;
  badge: string;
  group: string;
}

export const HANDBOOK_SECTIONS: HandbookSectionMeta[] = [
  { id: 'intro', label: '考纲导读与 100 分题型攻略', shortLabel: '考纲导读', badge: '导读', group: '开篇与复习策略' },
  { id: 'ch1', label: '第 1 章 金融市场概论', shortLabel: '第1章 概论', badge: 'Ch1', group: '七章零基础精讲' },
  { id: 'ch2', label: '第 2 章 利率概述', shortLabel: '第2章 利率', badge: 'Ch2', group: '七章零基础精讲' },
  { id: 'ch3', label: '第 3 章 货币市场', shortLabel: '第3章 货币市场', badge: 'Ch3', group: '七章零基础精讲' },
  { id: 'ch4', label: '第 4 章 资本市场（债券）', shortLabel: '第4章 债券', badge: 'Ch4', group: '七章零基础精讲' },
  { id: 'ch5', label: '第 5 章 资本市场（股票）', shortLabel: '第5章 股票', badge: 'Ch5', group: '七章零基础精讲' },
  { id: 'ch6', label: '第 6 章 外汇市场', shortLabel: '第6章 外汇', badge: 'Ch6', group: '七章零基础精讲' },
  { id: 'ch7', label: '第 7 章 衍生品市场', shortLabel: '第7章 衍生品', badge: 'Ch7', group: '七章零基础精讲' },
  { id: 'formulas', label: '高频计算公式与计算器速查', shortLabel: '公式速查', badge: '公式', group: '考前冲刺与模板' },
  { id: 'exam-guide', label: '六大题型模板与高频判断易错清单', shortLabel: '题型攻略', badge: '冲刺', group: '考前冲刺与模板' },
];

export const HANDBOOK_GROUPS: string[] = Array.from(
  new Set(HANDBOOK_SECTIONS.map((s) => s.group))
);

const VALID_IDS = new Set(HANDBOOK_SECTIONS.map((s) => s.id));

export function resolveHandbookTarget(rawAnchor?: string): { sectionId: string; hash: string } {
  const cleaned = (rawAnchor || '').trim().replace(/^#/, '');
  if (!cleaned) return { sectionId: 'intro', hash: '' };
  if (cleaned.includes('#')) {
    const [sec, h] = cleaned.split('#', 2);
    if (VALID_IDS.has(sec)) return { sectionId: sec, hash: h || '' };
  }
  if (VALID_IDS.has(cleaned)) return { sectionId: cleaned, hash: '' };
  const m = cleaned.match(/^sec-(\d+)/);
  if (m) {
    const chId = `ch${m[1]}`;
    if (VALID_IDS.has(chId)) return { sectionId: chId, hash: cleaned };
  }
  return { sectionId: 'intro', hash: '' };
}
