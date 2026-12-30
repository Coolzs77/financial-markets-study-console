import { ChapterMeta } from './types';
import { recitationQuestions } from './recitation';

const CHAPTER_BASE: {
  id: number;
  title: string;
  sections: { id: string; title: string }[];
}[] = [
  {
    id: 1,
    title: '第1章 金融市场概论',
    sections: [
      { id: '1.1', title: '金融市场的概念' },
      { id: '1.2', title: '金融市场的类型' },
      { id: '1.3', title: '金融市场的功能' },
      { id: '1.4', title: '金融中介的功能' },
    ],
  },
  {
    id: 2,
    title: '第2章 利率概述',
    sections: [
      { id: '2.1', title: '利率的定义' },
      { id: '2.2', title: '单利、复利、现值、终值' },
      { id: '2.3', title: '到期收益率' },
      { id: '2.4', title: '名义利率和实际利率' },
    ],
  },
  {
    id: 3,
    title: '第3章 货币市场',
    sections: [
      { id: '3.1', title: '货币市场概述' },
      { id: '3.2', title: '同业拆借市场' },
      { id: '3.3', title: '回购市场' },
      { id: '3.4', title: '商业票据市场' },
      { id: '3.5', title: '银行承兑汇票市场' },
      { id: '3.6', title: '大额可转让定期存单市场' },
      { id: '3.7', title: '短期政府债券市场' },
      { id: '3.8', title: '货币市场共同基金' },
    ],
  },
  {
    id: 4,
    title: '第4章 资本市场（债券）',
    sections: [
      { id: '4.1', title: '资本市场概述' },
      { id: '4.2', title: '中国资本市场发展进程介绍' },
      { id: '4.3', title: '债券的概念及种类' },
      { id: '4.4', title: '中国债券市场介绍' },
      { id: '4.5', title: '债券价值分析' },
    ],
  },
  {
    id: 5,
    title: '第5章 资本市场（股票）',
    sections: [
      { id: '5.1', title: '股票的概念和种类' },
      { id: '5.2', title: '股票的一级市场和二级市场' },
      { id: '5.3', title: '中国股票市场介绍' },
      { id: '5.4', title: '股价指数' },
      { id: '5.5', title: '股息贴现模型' },
      { id: '5.6', title: '市盈率模型' },
    ],
  },
  {
    id: 6,
    title: '第6章 外汇市场',
    sections: [
      { id: '6.1', title: '外汇与汇率概述' },
      { id: '6.2', title: '外汇市场的构成' },
      { id: '6.3', title: '外汇市场的交易方式' },
      { id: '6.4', title: '汇率决定理论与影响因素' },
      { id: '6.5', title: '外汇和其他投资的对比' },
    ],
  },
  {
    id: 7,
    title: '第7章 衍生品市场',
    sections: [
      { id: '7.1', title: '风险管理' },
      { id: '7.2', title: '金融远期' },
      { id: '7.3', title: '期货' },
      { id: '7.4', title: '期权' },
      { id: '7.5', title: '互换' },
    ],
  },
];

export const chapters: ChapterMeta[] = CHAPTER_BASE.map((ch) => {
  const chQuestions = recitationQuestions.filter((q) => q.chapterId === ch.id);
  const sections = ch.sections.map((sec) => {
    const secQs = chQuestions.filter((q) => q.sectionId === sec.id);
    return {
      id: sec.id,
      title: sec.title,
      questionCount: secQs.length,
      points: secQs.reduce((sum, q) => sum + q.points, 0),
    };
  });
  return {
    id: ch.id,
    title: ch.title,
    totalQuestions: chQuestions.length,
    totalPoints: chQuestions.reduce((sum, q) => sum + q.points, 0),
    sections,
  };
});

export const chaptersMeta: ChapterMeta[] = chapters;
export default chapters;
