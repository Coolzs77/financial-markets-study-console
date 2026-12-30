// Style 1 Zero-Base Handbook Content: intro + ch1..ch4

export const HANDBOOK_SECTIONS_A = [
  {
    id: 'intro',
    kicker: 'Syllabus & Guide · 考纲导读',
    title: '考纲导读与 100 分题型攻略',
    lead: '本讲义严格依据彭艳玲老师《金融市场与机构》ch0–ch7 授课课件（共 365 页）与课堂划重点笔记整理，排除不考的第 8 章《利率的决定》，面向零基础快速梳理概念、公式与答题踩分点。',
    outline: [
      { id: 'sec-0-1', label: '00.1 期末 100 分题型结构' },
      { id: 'sec-0-2', label: '00.2 七章权重与复习优先级' },
      { id: 'sec-0-3', label: '00.3 课件 7 处笔误勘误总表' },
    ],
    bodyHtml: `
<div class="part-marker"><span>第一部分 · 考纲与复习策略</span></div>

<section class="chapter-sec" id="sec-0-1">
  <div class="sec-head"><span class="sec-num">00.1</span><h2>期末 100 分题型结构与考场规则</h2></div>
  <p>根据课堂笔记与课程介绍（ch0 P7），总评成绩由平时成绩（30%）与期末考试（70%，百分制）构成。<strong>考场可携带计算器</strong>，计算题务必写清公式、完整代入步骤与最终结果。<strong>第 8 章《利率的决定》明确不考</strong>，本控制台与讲义已全站严格剔除该章全部内容。</p>
  <aside class="intuition-note" data-label="说明">
    复习投入要对齐分值权重：<strong>判断题（30 分）+ 名词解释（20 分）</strong>就占了整张卷子的一半；而单选（12 分）与多选（8 分）合计 20 分，多选题采用“<strong>漏选得 1 分、错选不得分</strong>”的宽容规则，拿不准的选项宁缺毋滥。
  </aside>
  <div class="table-wrap">
    <table class="spec-table">
      <thead><tr><th>题型</th><th>题量</th><th>单题分值</th><th>小计</th><th>备考抓手</th></tr></thead>
      <tbody>
        <tr><td>名词解释</td><td>5 题</td><td>4 分</td><td><strong>20 分</strong></td><td>约每章 1 题；答出“定义 + 属性/本质 + 功能/代表”三要素</td></tr>
        <tr><td>单选题</td><td>6 题</td><td>2 分</td><td><strong>12 分</strong></td><td>重概念归类、经典例题数值与标价方向</td></tr>
        <tr><td>多选题</td><td>4 题</td><td>2 分</td><td><strong>8 分</strong></td><td>错选 0 分，漏选无错选得 1 分；优先背清“三/四/五大特征”</td></tr>
        <tr><td>判断题</td><td>15 题</td><td>2 分</td><td><strong>30 分</strong></td><td>全卷最高权重！专攻主客体反转、方向颠倒、前提偷换</td></tr>
        <tr><td>计算题</td><td>2 题</td><td>7 + 8 分</td><td><strong>15 分</strong></td><td>集中于第 2–7 章：复利/YTM、国库券三种收益率、债券估值、保证金/DDM/PE、三角套汇、FRA/期货β对冲/期权/互换</td></tr>
        <tr><td>论述题</td><td>1 题</td><td>3 小问</td><td><strong>15 分</strong></td><td>结合材料回答 2 个理论分析小问 + 第 3 问给出合理个人观点</td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="chapter-sec" id="sec-0-2">
  <div class="sec-head"><span class="sec-num">00.2</span><h2>七章范围与复习优先级</h2></div>
  <div class="table-wrap">
    <table class="spec-table">
      <thead><tr><th>章节</th><th>PPT 页数</th><th>核心高频考点</th><th>计算权重</th></tr></thead>
      <tbody>
        <tr><td>第 1 章 金融市场概论</td><td>31 页</td><td>实物/金融资产、六大主体资金供需、五大市场分类、直接/间接融资、逆向选择与道德风险</td><td>无</td></tr>
        <tr><td>第 2 章 利率概述</td><td>37 页</td><td>单利/复利、72 法则、连续复利、YTM 四类工具与缺陷、名义与实际利率（费雪式）</td><td><strong>高</strong></td></tr>
        <tr><td>第 3 章 货币市场</td><td>50 页</td><td>同业拆借与 Shibor、正/逆回购与买断/质押、本/汇/支票、银行承兑汇票、CD、国库券三种收益率</td><td><strong>高</strong></td></tr>
        <tr><td>第 4 章 资本市场（债券）</td><td>64 页</td><td>四阶段里程碑、债券形态、外国债（熊猫/扬基/武士）vs 欧洲债（龙债）、垃圾债、三类债券估值</td><td><strong>高</strong></td></tr>
        <tr><td>第 5 章 资本市场（股票）</td><td>85 页</td><td>普通股/优先股、做市商 vs 竞价、保证金买空卖空、多层次市场、代表性股指、DDM 与 PE</td><td><strong>极高</strong></td></tr>
        <tr><td>第 6 章 外汇市场</td><td>27 页</td><td>直接/间接标价法、点位、基本/套算汇率、三角套汇、掉期与套利、四大汇率决定理论</td><td><strong>高</strong></td></tr>
        <tr><td>第 7 章 衍生品市场</td><td>64 页</td><td>风险转移三方式、FRA、期货逐日盯市与 β 对冲、期权四方损益与期权费因素、利率互换</td><td><strong>极高</strong></td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="chapter-sec" id="sec-0-3">
  <div class="sec-head"><span class="sec-num">00.3</span><h2>原课件 7 处已核验笔误勘误总表</h2></div>
  <p>在阶段 0 递归抽取 PPT 与 Python 数值重算过程中，共核验出 7 处原课件笔误或标注疏漏，以下在各章正文及题库中均已修正并附注说明：</p>
  <aside class="errata-note" data-label="原资料勘误">
    <ol class="clean-list">
      <li><strong>ch4 P02 目录编号</strong>：后两节均误标为“4.4”，实际应为“4.4 中国债券市场介绍”与“4.5 债券价值分析”。</li>
      <li><strong>ch4 P62 估值不等式</strong>：原页误写“净现值 &gt; 0，P &gt; V，债券价格低估”，正确应为 <strong>NPV = V − P &gt; 0，即 P &lt; V（市价低于内在价值）时低估买入</strong>。</li>
      <li><strong>ch5 P73 市盈率公式标注</strong>：OMML 公式分母将中文误标为“r(盈利增速) − g(贴现率)”，正确含义是 <strong>r(贴现率) − g(盈利增速)</strong>。</li>
      <li><strong>ch5 P74–77 例题文字混淆</strong>：题干写“盈利增速由 18% 降至 16%”，但实际算式变化的是贴现率 r（0.20 → 0.18，g 保持 0.16 不变），导致 PE 从 10 倍升至 20 倍。</li>
      <li><strong>ch7 P30 多头套保措辞</strong>：原句“利用多头头寸规避资产出售价格波动风险”，其中“出售”应为“<strong>采购/购买</strong>”（对应后文电力供应商担心油价上涨而做多）。</li>
      <li><strong>ch2 P16 表 2-1 行标题</strong>：写“每季/每月/每周/每天连续复利”，实际数值是对应计息频率下的<strong>有效年利率</strong>（例如 20% 按季为 21.551%，真正连续复利应为 22.140%）。</li>
      <li><strong>ch3 P49 定存利率对比</strong>：原句“高于 1 年期定存基准利率 3% 和 1 年期定存基准利率 4.25%”，后者应为 <strong>3 年期</strong>定存基准利率 4.25%。</li>
    </ol>
  </aside>
</section>
`,
  },

  {
    id: 'ch1',
    kicker: 'Chapter 01 · 第 1 章（ch1 P1–P31）',
    title: '第 1 章 金融市场概论',
    lead: '本章搭建全书框架：区分实物资产与金融资产，认清六大参与者谁出钱谁借钱，掌握五大市场分类、金融市场基本功能，以及银行等金融中介为何能够缓解逆向选择与道德风险。',
    outline: [
      { id: 'sec-1-1', label: '01.1 金融市场的概念与主体' },
      { id: 'sec-1-2', label: '01.2 金融市场的分类维度' },
      { id: 'sec-1-3', label: '01.3 功能与宏观经济作用' },
      { id: 'sec-1-4', label: '01.4 金融中介与监管动因' },
      { id: 'ch1-examples', label: '例题与术语精讲' },
    ],
    bodyHtml: `
<div class="part-marker"><span>第一部分 · 正文精讲</span></div>

<section class="chapter-sec" id="sec-1-1">
  <div class="sec-head"><span class="sec-num">01.1</span><h2>金融市场的概念、交易机制与六大主体</h2></div>
  <aside class="intuition-note" data-label="比喻">
    把金融市场想象成“<strong>钱的调度站</strong>”：房子、机器、土地是真正干活的<strong>实物资产</strong>；股票、债券、存单则是写明“未来谁给谁分多少钱”的<strong>纸面契约（金融资产）</strong>。
  </aside>
  <p><strong>金融资产</strong>本质上是契约安排，赋予持有者在付出一定货币代价后获取未来收益或利益的权利（p1_3）。广义市场微观结构包含<strong>技术、规则、信息、市场参与者、金融工具</strong>五部分；交易机制则包含六个方面，其中<strong>交易委托方式、价格形成机制、委托匹配原则</strong>前三项是证券交易制度必备的基本要素（p1_7）。</p>
  <p>金融市场的主体按动机分为五类：投资者、筹资者、套期保值者、套利者、调控和监管者（p1_8）。按身份划分为六大类参与者，其中资金供需角色是高频判断题考点：</p>
  <div class="table-wrap">
    <table class="spec-table">
      <thead><tr><th>参与者类型</th><th>主要资金角色</th><th>典型代表</th></tr></thead>
      <tbody>
        <tr><td>居民个人（家庭）</td><td><strong>主要资金供给者</strong></td><td>家庭储蓄、购买基金/债券/股票</td></tr>
        <tr><td>政府部门</td><td><strong>主要资金需求者</strong></td><td>发行国债弥补赤字、地方基建筹资</td></tr>
        <tr><td>工商企业</td><td><strong>主要资金需求者</strong></td><td>短期周转借款、长期扩产发债/上市</td></tr>
        <tr><td>存款性金融机构</td><td>信用中介</td><td>商业银行、储蓄机构、信用合作社</td></tr>
        <tr><td>非存款性金融机构</td><td>契约/投资中介</td><td>保险公司、养老基金、投资银行、投资基金</td></tr>
        <tr><td>中央银行</td><td>调控与监管者</td><td>中国人民银行</td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="chapter-sec" id="sec-1-2">
  <div class="sec-head"><span class="sec-num">01.2</span><h2>金融市场的四大分类维度</h2></div>
  <p>考试最常把“按标的物”“按中介特征”“按发行流通”“按定价机制”四个维度混在一起出选择与判断。先用一句话记清每个维度切分什么，再看对照总表：</p>
  <ul class="clean-list">
    <li><strong>货币市场 vs 资本市场</strong>：唯一切分线是<strong>1 年</strong>（≤1 年叫货币市场，&gt;1 年叫资本市场；资本市场专指股票市场和中长期债券市场）。</li>
    <li><strong>直接融资 vs 间接融资</strong>：看钱有没有先经过<strong>银行等信用中介</strong>的资产负债表；券商帮企业发股票属于直接融资。</li>
    <li><strong>一级市场 vs 二级市场</strong>：一手新发叫一级市场（支持投融资），二手转让叫二级市场（提供流动性）。</li>
    <li><strong>公开市场 vs 议价市场</strong>：众人公开竞价叫公开市场；私下协商叫议价市场（<strong>做市商是议价市场的特例</strong>）。</li>
  </ul>
  <div class="table-wrap">
    <table class="spec-table">
      <thead><tr><th>分类标准</th><th>子市场</th><th>核心特征与代表工具</th></tr></thead>
      <tbody>
        <tr><td rowspan="2">按标的物</td><td>货币市场 / 资本市场</td><td>货币（≤1年）：国库券、CP、BA、CD、回购、同业拆借；资本（&gt;1年）：股票、中长期债券</td></tr>
        <tr><td>外汇 / 大宗商品 / 衍生品</td><td>外汇（跨币种短期兑换）、大宗（能源/原材料/农产品/贵金属）、衍生品（远期/期货/期权/互换）</td></tr>
        <tr><td>按中介特征</td><td>直接金融市场 / 间接金融市场</td><td>直接市场中介为信息与服务中介；间接市场中介为信用中介并承担违约风险</td></tr>
        <tr><td>按发行流通</td><td>一级市场 / 二级市场</td><td>一级市场分公募和私募；二级市场分场内和场外</td></tr>
        <tr><td>按定价机制</td><td>公开市场 / 议价市场</td><td>公开市场集中竞价；议价市场私下协商（含做市商）</td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="chapter-sec" id="sec-1-3">
  <div class="sec-head"><span class="sec-num">01.3</span><h2>金融市场的五大功能与经济作用</h2></div>
  <p>金融市场最基本的功能是<strong>在时间和空间上进行资源配置</strong>（p1_20），具体分解为五大功能：价格发现功能、风险管理功能、提供流动性、信息生产功能、交易成本节约（p1_21）。对宏观经济的两大作用在于<strong>提高经济福利</strong>（平滑跨期消费）与<strong>提高经济效率</strong>（引导资金流向高效率生产性投资机会）。</p>
</section>

<section class="chapter-sec" id="sec-1-4">
  <div class="sec-head"><span class="sec-num">01.4</span><h2>金融中介、信息不对称与金融监管</h2></div>
  <p>金融中介按课件三分法可分为：存款类金融机构（银行、信用社）、契约类储蓄机构（保险公司、养老基金——现金流可预测，可投长期证券）、投资类中介机构（财务公司、共同基金、证券公司）。</p>
  <aside class="intuition-note" data-label="比喻">
    <strong>逆向选择</strong>发生在“签合同前”（坏借款人最着急找贷款，容易混进来）；<strong>道德风险</strong>发生在“签合同后”（借到手后乱花钱或偷懒冒险）。口诀：<strong>前逆后道</strong>。
  </aside>
  <p>银行等中介通过<strong>规模经济</strong>与<strong>风险分散</strong>降低交易成本，通过贷前<strong>甄别资质</strong>降低逆向选择，通过贷后<strong>持续监督</strong>降低道德风险。金融体系受严格监管的三大原因是：① 提高投资者可获得的信息；② 确保金融体系稳健、防止金融恐慌（六种方式：准入限制、公开披露、资产投资限制、存款保险、限制竞争、利率限制）；③ 提高货币政策控制力（法定准备金）。</p>
</section>

<section class="examples-section" id="ch1-examples">
  <div class="part-marker examples-marker"><span>第二部分 · 本章例题与术语精讲</span></div>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">课堂原题</span><span class="ex-stem">ch1 P15：资本市场指的是（ ）。A. 货币市场和债券市场 B. 股票市场和货币市场 C. 债券市场和股票市场 D. 外汇市场和货币市场</span></div>
    <div class="ex-solution"><div class="ex-step"><span class="step-tag">解析</span><div>排除所有含“货币市场”的选项，选 <strong>C</strong>（中长期债券市场和股票市场）。</div></div></div>
  </article>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">课堂判断</span><span class="ex-stem">ch1 P23：家庭和政府是金融市场上主要的资金供给者，而企业是金融市场上主要的资金需求者。</span></div>
    <div class="ex-solution"><div class="ex-step"><span class="step-tag">解析</span><div><strong>错误（×）</strong>。家庭（居民个人）是主要供给者，而<strong>政府与企业都是主要需求者</strong>。</div></div></div>
  </article>
</section>
`,
  },

  {
    id: 'ch2',
    kicker: 'Chapter 02 · 第 2 章（ch2 P1–P37）',
    title: '第 2 章 利率概述',
    lead: '利率是资金的时间价格。本章掌握单利与复利、72 法则、连续复利、现值贴现、四类金融工具的到期收益率（YTM），以及剔除通胀影响的名义利率与实际利率（费雪方程式）。',
    outline: [
      { id: 'sec-2-1', label: '02.1 利息与利率定义' },
      { id: 'sec-2-2', label: '02.2 单复利、连续复利与现值终值' },
      { id: 'sec-2-3', label: '02.3 到期收益率（YTM）' },
      { id: 'sec-2-4', label: '02.4 名义利率与实际利率' },
      { id: 'ch2-examples', label: '例题与术语精讲' },
    ],
    bodyHtml: `
<div class="part-marker"><span>第一部分 · 正文精讲</span></div>

<section class="chapter-sec" id="sec-2-1">
  <div class="sec-head"><span class="sec-num">02.1</span><h2>利息与利率的定义</h2></div>
  <p><strong>利息</strong>是债权人因贷出货币而从债务人处获得的报酬，常称为货币的时间价值；<strong>利率</strong>是一定时期内利息额与借贷本金的比率（p2_4）。</p>
</section>

<section class="chapter-sec" id="sec-2-2">
  <div class="sec-head"><span class="sec-num">02.2</span><h2>单利、复利、连续复利与现值贴现</h2></div>
  <p><strong>单利</strong>只按初始本金计息（线性增长），<strong>复利</strong>把前期利息并入本金继续计息（几何增长，“回利为本”）。记本金为 \\(A\\)、年名义利率为 \\(r\\)、年数为 \\(n\\)、每年计息次数为 \\(m\\)：</p>
  <div class="eq-key">$$V_{\\text{单利}} = (1 + r \\cdot n)A, \\qquad V_{\\text{复利}} = (1 + r)^n A$$</div>
  <div class="eq-key">$$1 + r' = \\left(1 + \\frac{r}{m}\\right)^m, \\qquad 1 + r'_\\infty = \\lim_{m\\to\\infty}\\left(1 + \\frac{r}{m}\\right)^m = e^r$$</div>
  <p><strong>角标拆解</strong>：\\(r'\\) 为有效年利率（把年内多次计息折算成相当于一年一次的真实年利率）。例如 \\(r=8\\%\\) 按季计息（\\(m=4\\)）时，\\(r' = 1.02^4 - 1 = 8.24\\%\\)；连续复利时，\\(r' = e^{0.08} - 1 = 8.33\\%\\)。</p>
  <p><strong>72 法则</strong>：对于低于 20% 的年利率，翻番所需年数约为 \\(72 / i\\)（注意 \\(i\\) 取百分号前的数，如 10% 取 10，约 7.2 年）。<strong>现值贴现</strong>则是把未来的钱倒推回今天：</p>
  <div class="eq-plain">$$PV = \\sum_{k=0}^{n} \\frac{x_k}{(1+r)^k}, \\qquad PV_{\\text{连续}} = \\sum_{k=0}^{n} x(t_k) e^{-r t_k}$$</div>
  <aside class="errata-note" data-label="原资料勘误">
    原课件 ch2 P16 表 2-1 行标题误写为“每季/每月/每周/每天连续复利”，实际表中数值为对应计息频率下的有效年利率（如 20% 按季复利 21.551%，而严格连续复利为 22.140%）。
  </aside>
</section>

<section class="chapter-sec" id="sec-2-3">
  <div class="sec-head"><span class="sec-num">02.3</span><h2>到期收益率（YTM）与四类工具</h2></div>
  <p><strong>到期收益率（YTM）</strong>是使未来全部现金流现值恰好等于当前市场价格的贴现率，是利率最精确的测度。四类常见工具按现金流节奏分组：</p>
  <div class="table-wrap">
    <table class="spec-table">
      <thead><tr><th>现金流特征</th><th>工具类型</th><th>计算公式</th></tr></thead>
      <tbody>
        <tr><td>仅到期日有现金流</td><td>简单贷款 / 贴现债券</td><td>1 年期贴现债券：\\(y = (F - P) / P\\)（分母为买入价 \\(P\\)）</td></tr>
        <tr><td>到期前有定期现金流</td><td>固定支付贷款 / 附息债券</td><td>\\(PV = \\sum_{t=1}^{n} \\frac{FP}{(1+y)^t}\\)；平价附息债券 \\(y = \\text{息票率}\\)</td></tr>
      </tbody>
    </table>
  </div>
  <p><strong>YTM 的局限（承诺收益率）</strong>：只有同时满足两个前提才能真正实现——① 投资未提前结束（持有至到期）；② 投资期内所有中间现金流都按相同的 YTM 成功再投资（p2_32）。</p>
</section>

<section class="chapter-sec" id="sec-2-4">
  <div class="sec-head"><span class="sec-num">02.4</span><h2>名义利率与实际利率（费雪方程式）</h2></div>
  <p>不考虑通货膨胀的报价叫<strong>名义利率</strong> \\(r\\)；剔除通胀率 \\(f\\) 后反映真实购买力的叫<strong>实际利率</strong> \\(r_0\\)：</p>
  <div class="eq-key">$$1 + r_0 = \\frac{1 + r}{1 + f} \\implies r_0 = \\frac{r - f}{1 + f} \\approx r - f$$</div>
  <p>当实际利率较低（甚至为负）时，借款的真实成本很低，经济中<strong>借款动机增强、放贷动机减弱</strong>。</p>
</section>

<section class="examples-section" id="ch2-examples">
  <div class="part-marker examples-marker"><span>第二部分 · 本章例题与术语精讲</span></div>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">例 2.5</span><span class="ex-stem">住房按揭贷款 100,000 元，年利率 7%，期限 20 年，每年等额还款多少？</span></div>
    <div class="ex-solution"><div class="ex-step"><span class="step-tag">代入</span><div>\\(FP = \\frac{100{,}000 \\times 0.07}{1 - 1.07^{-20}} = \\) <span class="hl-bg-purple"><strong>9,439.29 元</strong></span>。</div></div></div>
  </article>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">费雪例题</span><span class="ex-stem">名义利率 8%，通胀率 10%，分别求精确与近似实际利率。</span></div>
    <div class="ex-solution"><div class="ex-step"><span class="step-tag">精确</span><div>\\(r_0 = \\frac{0.08-0.10}{1+0.10} = \\) <span class="hl-bg-purple"><strong>−1.82%</strong></span>；近似值为 <strong>−2.00%</strong>。</div></div></div>
  </article>
</section>
`,
  },

  {
    id: 'ch3',
    kicker: 'Chapter 03 · 第 3 章（ch3 P1–P50）',
    title: '第 3 章 货币市场',
    lead: '货币市场交易 1 年及以内的“准货币”短期批发工具。本章梳理七大子市场（同业拆借、回购、商业票据、银行承兑汇票、CD、短期国债、货币市场基金），重点拿下 Shibor 规则与国库券三种收益率计算。',
    outline: [
      { id: 'sec-3-1', label: '03.1 货币市场总览' },
      { id: 'sec-3-2', label: '03.2 同业拆借与 Shibor' },
      { id: 'sec-3-3', label: '03.3 回购市场' },
      { id: 'sec-3-4', label: '03.4–3.6 票据、承兑汇票与 CD' },
      { id: 'sec-3-7', label: '03.7–3.8 短期国债三种收益率与对比' },
      { id: 'ch3-examples', label: '例题与术语精讲' },
    ],
    bodyHtml: `
<div class="part-marker"><span>第一部分 · 正文精讲</span></div>

<section class="chapter-sec" id="sec-3-1">
  <div class="sec-head"><span class="sec-num">03.1</span><h2>货币市场的特征与参与目的</h2></div>
  <p>货币市场交易对象期限在 <strong>1 年及 1 年以下</strong>（多小于 120 天），违约风险低、流动性强、单笔面额大（批发市场），通常无固定交易场所。参与者投资货币市场<strong>并非为了追求高收益</strong>，而是降低闲置现金和活期存款的机会成本。</p>
</section>

<section class="chapter-sec" id="sec-3-2">
  <div class="sec-head"><span class="sec-num">03.2</span><h2>同业拆借市场与 Shibor 算法</h2></div>
  <p>同业拆借因<strong>存款准备金政策</strong>而产生：银行临时缺头寸时偏好在同业间借入。仅限金融机构参与，基本为信用拆借，利率一般低于央行再贴现利率。支付工具中，央行资金支付凭证当日抵补称“<strong>今日货币</strong>”，支票次日抵补称“<strong>明日货币</strong>”。</p>
  <p><strong>Shibor（上海银行间同业拆放利率）</strong>：由 <strong>18 家</strong>高信用等级商业银行组团报价，每个交易日<strong>剔除最高、最低各 4 家</strong>报价后，对其余 10 家做<strong>算术平均</strong>，于 11:00 对外发布（覆盖 O/N、1W、2W、1M、3M、6M、9M、1Y）。</p>
</section>

<section class="chapter-sec" id="sec-3-3">
  <div class="sec-head"><span class="sec-num">03.3</span><h2>回购市场（正/逆回购与质押/买断）</h2></div>
  <p><strong>回购协议</strong>本质上是以证券（主要是国债）作抵押品的短期抵押贷款：卖券方（正回购）借入资金，买券方（逆回购）融出资金，且银行通过回购融入的资金<strong>无需缴纳法定存款准备金</strong>。</p>
  <div class="eq-plain">$$I = PP \\times RR \\times \\frac{T}{360}, \\qquad RP = PP + I$$</div>
  <p><strong>质押式 vs 买断式</strong>：质押式回购债券被冻结、<strong>所有权不转移</strong>；买断式回购（开放式回购）<strong>所有权转移</strong>，买方可在协议期内自由支配再买卖，故买断式回购利率通常<strong>低于</strong>质押式回购。</p>
</section>

<section class="chapter-sec" id="sec-3-4">
  <div class="sec-head"><span class="sec-num">03.4</span><h2>票据、商业票据、银行承兑汇票与 CD</h2></div>
  <ul class="clean-list">
    <li><strong>票据五大特征</strong>：完全有价证券（绝对证券）、设权证券、无因证券、流通证券、返还证券。</li>
    <li><strong>汇票 / 本票 / 支票</strong>：汇票三方有承兑制度；本票两方无承兑（<strong>中国本票仅指银行本票，且仅见票即付</strong>）；支票见票即付替代现金。</li>
    <li><strong>商业票据（CP）</strong>：大公司发行的短期<strong>无担保</strong>承诺凭证（美国偏本票、英国偏汇票），二级市场<strong>不发达</strong>；发行价格公式：\\(P = \\frac{F}{1 + r \\cdot t/360}\\)。</li>
    <li><strong>银行承兑汇票（BA）</strong>：经银行承兑信用担保，国际贸易中消除买卖双方互信障碍且让进口商本币付款规避外汇风险；我国占比远超商业承兑汇票。</li>
    <li><strong>大额可转让定期存单（CD）</strong>：1961 年花旗银行因 Q 条例首创，<strong>不记名、到期前可转让</strong>；我国个人认购起点后调至 <strong>20 万元</strong>，机构 1000 万元，利率略高于国库券。</li>
  </ul>
</section>

<section class="chapter-sec" id="sec-3-7">
  <div class="sec-head"><span class="sec-num">03.7</span><h2>短期政府债券三种收益率与工具对比</h2></div>
  <p>国库券贴现发行，无违约风险、流动性风险小、通胀风险小。设面值 \\(F\\)、买入价 \\(P\\)、距到期日 \\(t\\) 天：</p>
  <div class="eq-key">$$\\begin{aligned}
y_D &= \\frac{F-P}{F}\\times\\frac{360}{t}\\times 100\\% \\\\
y_{BE} &= \\frac{F-P}{P}\\times\\frac{365}{t}\\times 100\\% \\\\
y_E &= \\left(1 + \\frac{F-P}{P}\\right)^{365/t} - 1
\\end{aligned}$$</div>
  <p><strong>大小铁律</strong>：\\(y_D &lt; y_{BE} &lt; y_E\\)。等价收益率改用更小的投资额 \\(P\\) 作分母且按 365 天计，故高于贴现收益率；未考虑复利滚动，故低于真实收益率。</p>
  <div class="table-wrap">
    <table class="spec-table">
      <thead><tr><th>货币市场工具</th><th>主要发行人</th><th>常见期限</th><th>二级市场活跃度</th></tr></thead>
      <tbody>
        <tr><td>国库券</td><td>政府</td><td>13周、26周、1年</td><td><strong>很发达</strong></td></tr>
        <tr><td>同业拆借</td><td>银行</td><td>1–7天</td><td><strong>无</strong></td></tr>
        <tr><td>回购协议</td><td>银行、大公司</td><td>1–15天</td><td>发达</td></tr>
        <tr><td>大额可转让定期存单（CD）</td><td>大银行</td><td>14–120天</td><td>发达</td></tr>
        <tr><td>商业票据（CP）</td><td>财务公司、大公司</td><td>1–270天（多20–40天）</td><td><strong>不发达</strong></td></tr>
        <tr><td>银行承兑汇票（BA）</td><td>银行</td><td>30–180天</td><td>发达</td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="examples-section" id="ch3-examples">
  <div class="part-marker examples-marker"><span>第二部分 · 本章例题与术语精讲</span></div>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">例 3.1</span><span class="ex-stem">央票面值 100 元、报价 97.43 元、剩 323 天到期，计算三种收益率。</span></div>
    <div class="ex-solution">
      <div class="ex-step"><span class="step-tag">贴现率</span><div>\\(y_D = \\frac{2.57}{100}\\times\\frac{360}{323} = \\) <span class="hl-bg-purple"><strong>2.86%</strong></span></div></div>
      <div class="ex-step"><span class="step-tag">等价率</span><div>\\(y_{BE} = \\frac{2.57}{97.43}\\times\\frac{365}{323} = \\) <span class="hl-bg-purple"><strong>2.98%</strong></span></div></div>
      <div class="ex-step"><span class="step-tag">真实率</span><div>\\(y_E = (1 + 2.57/97.43)^{365/323} - 1 = \\) <span class="hl-bg-purple"><strong>2.99%</strong></span></div></div>
    </div>
  </article>
</section>
`,
  },

  {
    id: 'ch4',
    kicker: 'Chapter 04 · 第 4 章（ch4 P1–P64）',
    title: '第 4 章 资本市场（债券）',
    lead: '本章涵盖中国资本市场四阶段演进、债券多维分类（重点区分外国债券与欧洲债券）、信用评级与垃圾债券、我国“三市场+三托管”债市架构，以及三类债券内在价值计算。',
    outline: [
      { id: 'sec-4-1', label: '04.1–4.2 中国资本市场历程' },
      { id: 'sec-4-3', label: '04.3 债券分类与国际债券' },
      { id: 'sec-4-4', label: '04.4 中国债券市场架构' },
      { id: 'sec-4-5', label: '04.5 债券价值分析与判断' },
      { id: 'ch4-examples', label: '例题与术语精讲' },
    ],
    bodyHtml: `
<div class="part-marker"><span>第一部分 · 正文精讲</span></div>

<section class="chapter-sec" id="sec-4-1">
  <div class="sec-head"><span class="sec-num">04.1</span><h2>资本市场概述与中国发展四阶段</h2></div>
  <p>资本市场是期限 1 年以上的中长期市场，基本功能是优化投资与消费的跨期选择。<strong>中央和地方政府不能发行股票</strong>，只能发行债券；家庭是最大资金购买者。</p>
  <ul class="clean-list">
    <li><strong>第一阶段（1978–1992，萌芽）</strong>：1981 恢复发行国债、1984 金融债、1990.12 上交所与 1991.4 深交所开业。</li>
    <li><strong>第二阶段（1993–1998，全国性形成）</strong>：以 <strong>1992 年中国证监会成立</strong> 统一监管为标志，设立 B 股市场。</li>
    <li><strong>第三阶段（1999–2007，进一步规范）</strong>：以 <strong>1999 年首部《证券法》实施</strong> 为标志，推出中小板、可转债与资产证券化。</li>
    <li><strong>第四阶段（2008–至今，多层次成熟）</strong>：创业板、科创板、北交所陆续落地，<strong>2023 年 2 月全面注册制实施</strong>。</li>
  </ul>
</section>

<section class="chapter-sec" id="sec-4-3">
  <div class="sec-head"><span class="sec-num">04.3</span><h2>债券形态、国际债券与垃圾债券</h2></div>
  <p>债券具备<strong>固定到期日、利息税前支付、求偿等级高于股票</strong>三大区别于股票的属性。按形态区分：<strong>实物债券</strong>（不记名、不挂失、可流通）、<strong>凭证式债券</strong>（可记名、可挂失、<strong>不可上市流通</strong>）、<strong>记账式债券</strong>（无纸化、可上市流通）。</p>
  <aside class="intuition-note" data-label="口诀">
    判断国际债券只看“<strong>发、地、币</strong>”三国关系：<strong>外国债券</strong>是“发行地 = 货币国”（客场用东道主钱）；<strong>欧洲债券</strong>是“发行人、发行地、货币分属三国”（与欧洲地理无关）。
  </aside>
  <div class="table-wrap">
    <table class="spec-table">
      <thead><tr><th>品种名称</th><th>类别</th><th>发行地与计价货币</th></tr></thead>
      <tbody>
        <tr><td>扬基债券（Yankee）</td><td>外国债券</td><td>非美国居民在美国发行的<strong>美元</strong>债</td></tr>
        <tr><td>武士债券（Samurai）</td><td>外国债券</td><td>非日本居民在日本发行的<strong>日元</strong>债</td></tr>
        <tr><td>熊猫债券（Panda）</td><td>外国债券</td><td>境外机构在中国发行的<strong>人民币</strong>债（2005.9 首获批）</td></tr>
        <tr><td>龙债券（Dragon）</td><td><strong>欧洲债券特征</strong></td><td>除日本外亚洲发行、多以<strong>美元</strong>标价</td></tr>
      </tbody>
    </table>
  </div>
  <p><strong>限制条款与垃圾债券</strong>：限制性条款越多，安全性越高、发行利率越低。信用评级在 <strong>BBB（Baa）以下</strong>的投机级债券称为<strong>垃圾债券</strong>，流动性差且缺少做市商。</p>
</section>

<section class="chapter-sec" id="sec-4-4">
  <div class="sec-head"><span class="sec-num">04.4</span><h2>中国债券市场“三市场 + 三托管”架构</h2></div>
  <p>依据课件 ch4 P40–42 图表，2023 年末全市场债券存量达 157.68 万亿元，三大子市场格局如下：</p>
  <div class="table-wrap">
    <table class="spec-table">
      <thead><tr><th>子市场</th><th>市场属性与托管人</th><th>交易机制</th><th>主要投资者</th></tr></thead>
      <tbody>
        <tr><td>银行间债券市场（主力）</td><td>场外 · 中央结算公司（总托管）</td><td>询价谈判</td><td>各类机构投资者</td></tr>
        <tr><td>商业银行柜台市场</td><td>场外 · 商业银行（二级托管）</td><td>双边报价</td><td>个人与非金融机构</td></tr>
        <tr><td>沪深交易所债券市场</td><td>场内 · 中证登（分托管）</td><td>竞价撮合</td><td>个人与非银行机构</td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="chapter-sec" id="sec-4-5">
  <div class="sec-head"><span class="sec-num">04.5</span><h2>债券价值分析（收入资本化法）</h2></div>
  <div class="eq-key">$$V_{\\text{贴现}} = \\frac{A}{(1+y)^T}, \\qquad V_{\\text{统一}} = \\frac{C}{y}$$</div>
  <div class="eq-key">$$V_{\\text{直接}} = \\sum_{t=1}^{T} \\frac{C}{(1+y)^t} + \\frac{F}{(1+y)^T}$$</div>
  <aside class="errata-note" data-label="原资料勘误">
    原课件 ch4 P02 目录将本节误标为 4.4；ch4 P62 将低估条件误写为“NPV &gt; 0，P &gt; V”。正确判断为：<strong>NPV = V − P &gt; 0（即 P &lt; V，且 YTM &gt; 市场贴现率）时债券被低估，应买入</strong>。
  </aside>
</section>

<section class="examples-section" id="ch4-examples">
  <div class="part-marker examples-marker"><span>第二部分 · 本章例题与术语精讲</span></div>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">例 4-3</span><span class="ex-stem">面值 1,000 美元、息票率 13%、半年付息一次、剩 4 年（8 期）、年预期收益率 10%，求内在价值。</span></div>
    <div class="ex-solution"><div class="ex-step"><span class="step-tag">折算</span><div>半期息票 \\(C=65\\)，半期贴现率 \\(y=5\\%\\)，期数 \\(T=8\\)；\\(V = 65\\times 6.4632 + 1000/1.05^8 = \\) <span class="hl-bg-purple"><strong>1,096.95 美元</strong></span>（溢价）。</div></div></div>
  </article>
</section>
`,
  },
];
