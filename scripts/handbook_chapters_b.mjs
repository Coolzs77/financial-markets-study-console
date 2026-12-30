// Style 1 Zero-Base Handbook Content: ch5..ch7 + formulas + exam-guide

export const HANDBOOK_SECTIONS_B = [
  {
    id: 'ch5',
    kicker: 'Chapter 05 · 第 5 章（ch5 P1–P85）',
    title: '第 5 章 资本市场（股票）',
    lead: '本章是全书篇幅最大、计算最集中的章节：掌握普通股/优先股、做市商与竞价制度、两融杠杆与追缴线、中国多层次资本市场、代表性股指、DDM（尤其是戈登模型）以及市盈率模型。',
    outline: [
      { id: 'sec-5-1', label: '05.1 股票类型与一二级市场' },
      { id: 'sec-5-2', label: '05.2 融资融券与追缴线' },
      { id: 'sec-5-3', label: '05.3–5.4 多层次市场与股指' },
      { id: 'sec-5-5', label: '05.5 股息贴现模型（DDM）' },
      { id: 'sec-5-6', label: '05.6 市盈率模型与股利政策' },
      { id: 'ch5-examples', label: '例题与术语精讲' },
    ],
    bodyHtml: `
<div class="part-marker"><span>第一部分 · 正文精讲</span></div>

<section class="chapter-sec" id="sec-5-1">
  <div class="sec-head"><span class="sec-num">05.1</span><h2>股票种类、承销与交易制度</h2></div>
  <h3>一、普通股 vs 优先股</h3>
  <p><strong>普通股</strong>享有剩余索取权、剩余控制权（一股一票）与<strong>优先认股权</strong>；<strong>优先股</strong>具备“固定收益、先派息、先清偿、权利小（无表决权）”四特征，介于股债之间。A 股用人民币买卖，B 股以人民币标面值、外币买卖。</p>
  <h3>二、一级承销与二级四级市场</h3>
  <p>一级市场承销分<strong>代销</strong>（不担滞销风险）、<strong>包销</strong>（买下全部或剩余并担责）与<strong>私募</strong>；我国 2005 年起 IPO 采用<strong>询价方式</strong>。二级市场对比：交易所实行<strong>竞价交易（委托驱动）</strong>，透明度高；OTC（如 NASDAQ）实行<strong>做市商（报价驱动）</strong>，大额成交效率高。第三市场是上市股票场外交易，第四市场是机构绕开经纪人直接通过电子网络交易。</p>
</section>

<section class="chapter-sec" id="sec-5-2">
  <div class="sec-head"><span class="sec-num">05.2</span><h2>融资融券与维持担保比例</h2></div>
  <p>沪深交易所硬性底线：期限 ≤ 6 个月，初始保证金比例均 <strong>≥ 50%</strong>，维持担保比例 <strong>≥ 130%</strong>（低于时触发追加担保物通知）。</p>
  <div class="eq-key">$$\\text{维持担保比例} = \\frac{\\text{现金} + \\text{信用账户内证券市值}}{\\text{融资买入额} + \\text{融券卖出数量}\\times\\text{市价} + \\text{利息及费用}}$$</div>
  <aside class="intuition-note" data-label="符号">
    <strong>分子</strong>是账户里“全部值钱的东西（自有现金 + 借钱买来的股票）”，<strong>分母</strong>是“欠券商的总债（本金 + 利息费用）”。追缴线就是令比值恰好等于 130% 反解出来的警戒股价 \\(P^*\\)。
  </aside>
</section>

<section class="chapter-sec" id="sec-5-3">
  <div class="sec-head"><span class="sec-num">05.3</span><h2>多层次资本市场与代表性股价指数</h2></div>
  <div class="table-wrap">
    <table class="spec-table">
      <thead><tr><th class="nowrap">层次/板块</th><th class="nowrap">交易所/代码</th><th>核心定位与门槛</th></tr></thead>
      <tbody>
        <tr><td class="nowrap">主板</td><td class="nowrap">沪 60 / 深 00</td><td>成熟传统企业（2021.4 深市中小板 002/003 并入深市主板）</td></tr>
        <tr><td class="nowrap">创业板（二板）</td><td class="nowrap">深 300</td><td>成长型创新创业企业（10 万资产 + 24 个月经验）</td></tr>
        <tr><td class="nowrap">科创板</td><td class="nowrap">沪 688</td><td>硬科技战略新兴企业（2019 设立，50 万资产 + 24 个月）</td></tr>
        <tr><td class="nowrap">北交所</td><td class="nowrap">京（公司制）</td><td>2021.9 注册成立，我国第一家<strong>公司制</strong>交易所，服务创新型中小企业</td></tr>
        <tr><td class="nowrap">新三板 / 四板</td><td class="nowrap">400/430/830 等</td><td>新三板（基础层+创新层）；四板为区域性股权私募孵化市场</td></tr>
      </tbody>
    </table>
  </div>
  <p><strong>高频股指归属</strong>：美国有<strong>道指 DJIA</strong>（30 家：27 纽交所 + 3 纳斯达克）、<strong>标普 500（SPX）</strong>、<strong>纳斯达克综合（IXIC）</strong>；中国有上证综指/科创 50（<strong>中证指数</strong>为沪深合资）、深证成指（399001，500 家）/创业板指（<strong>国证指数</strong>为深交所子公司）、北证 50（899050）。</p>
</section>

<section class="chapter-sec" id="sec-5-5">
  <div class="sec-head"><span class="sec-num">05.5</span><h2>股息贴现模型（DDM）</h2></div>
  <p>满足横截性条件 \\(\\lim_{t\\to\\infty} S_t/(1+r)^t = 0\\) 后，股票内在价值等于未来所有预期红利的现值之和：</p>
  <div class="eq-plain">$$V_{\\text{单期}} = \\frac{D_1 + P_1}{1+r}, \\qquad V_{\\text{零增长}} = \\frac{D_1}{r}$$</div>
  <div class="eq-key">$$V_{\\text{戈登}} = \\frac{D_1}{r - g} = \\frac{D_0(1+g)}{r - g} \\qquad (g &lt; r)$$</div>
  <details class="derivation" open>
    <summary><span>推导 · 戈登增长模型与市盈率公式联立推导</span></summary>
    <div class="derivation-body">
      <p>假设股息每年以恒定速率 \\(g &lt; r\\) 增长，则 \\(D_t = D_1 (1+g)^{t-1}\\)。代入无限期贴现求和得等比级数（公比 \\(\\frac{1+g}{1+r} &lt; 1\\)）：</p>
      <div class="eq-plain">$$V = \\frac{D_1}{1+r}\\sum_{t=0}^{\\infty}\\left(\\frac{1+g}{1+r}\\right)^t = \\frac{D_1/(1+r)}{1 - (1+g)/(1+r)} = \\frac{D_1}{r-g}$$</div>
      <p>再将 \\(D_1 = b \\cdot E_1\\)（\\(b\\) 为股利支付率）及可持续增长率 \\(g = ROE(1-b)\\) 代入并两边同除 \\(E_1\\)，立即得到理论市盈率公式 \\(\\frac{P_0}{E_1} = \\frac{b}{r - ROE(1-b)}\\)。</p>
    </div>
  </details>
  <aside class="intuition-note" data-label="提醒">
    计算题最容易丢分的坑就是<strong>分子用错 D₀ 还是 D₁</strong>：题目写“刚刚支付/上期/初期股息为 1.8”说明是 \\(D_0\\)，必须乘 \\((1+g)\\) 得到 \\(D_1\\)！
  </aside>
</section>

<section class="chapter-sec" id="sec-5-6">
  <div class="sec-head"><span class="sec-num">05.6</span><h2>市盈率模型与股利政策影响</h2></div>
  <div class="eq-key">$$\\frac{P_0}{E_1} = \\frac{b}{r - g} = \\frac{b}{r - ROE(1 - b)}$$</div>
  <aside class="errata-note" data-label="原资料勘误">
    原课件 ch5 P73 将分母中文误标为“r(盈利增速) − g(贴现率)”，正确含义为 <strong>r(贴现率) − g(盈利增速)</strong>；ch5 P75–77 算式中 0.20→0.18 变动的实际是贴现率 r。
  </aside>
  <p>在有效定价且贴现率相同时，无论买高 PE 还是低 PE 股票，<strong>预期回报率都等于贴现率 r</strong>。分红政策对即时股价影响（其他不变）：<strong>现金分红</strong>和<strong>股票股利</strong>导致股价立刻下跌，<strong>股票回购</strong>使股价保持不变。</p>
</section>

<section class="examples-section" id="ch5-examples">
  <div class="part-marker examples-marker"><span>第二部分 · 本章例题与术语精讲</span></div>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">例 5-1</span><span class="ex-stem">自有 1 万借 1 万（利率 6%）以 10 元买入 2,000 股，维持担保 130%。求跌至 9.5 元的收益率、担保比例及含息追缴线。</span></div>
    <div class="ex-solution">
      <div class="ex-step"><span class="step-tag">盈亏</span><div>市值 \\(19{,}000\\)，还本息 \\(10{,}600\\)，净资产 \\(8{,}400\\)；收益率 \\((8400-10000)/10000 = \\mathbf{-16\\%}\\)。</div></div>
      <div class="ex-step"><span class="step-tag">比例</span><div>维持担保比例 \\(19000 / 10600 = \\mathbf{179.25\\%}\\)。</div></div>
      <div class="ans-block">含息追缴线：\\(2000P / 10600 = 1.3 \\implies P = \\) <span class="hl-bg-purple"><strong>6.89 元</strong></span>。</div>
    </div>
  </article>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">例 5-3</span><span class="ex-stem">D₀ = 1.8 美元，g = 5%，r = 11%，求内在价值。</span></div>
    <div class="ex-solution"><div class="ex-step"><span class="step-tag">结果</span><div>\\(V = \\frac{1.8\\times 1.05}{0.11 - 0.05} = \\) <span class="hl-bg-purple"><strong>31.50 美元</strong></span>。</div></div></div>
  </article>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">例 5-PE</span><span class="ex-stem">股利支付率 b = 40%，ROE = 20%，贴现率 r = 18%，求理论预期市盈率 P₀/E₁。</span></div>
    <div class="ex-solution">
      <div class="ex-step"><span class="step-tag">增速</span><div>\\(g = ROE(1-b) = 0.20 \\times 0.60 = 12\\%\\)。</div></div>
      <div class="ans-block">理论市盈率：\\(P_0/E_1 = \\frac{0.40}{0.18 - 0.12} = \\) <strong>6.67 倍</strong>。</div>
    </div>
  </article>
</section>
`,
  },

  {
    id: 'ch6',
    kicker: 'Chapter 06 · 第 6 章（ch6 P1–P27）',
    title: '第 6 章 外汇市场',
    lead: '本章聚焦汇率标价法与点位、三角套汇计算（高频大题）、四层次市场参与者、四种交易方式（即期/远期/套利/掉期）、四大经典汇率决定理论以及与股票/期货的对比。',
    outline: [
      { id: 'sec-6-1', label: '06.1 外汇、标价法与三角套汇' },
      { id: 'sec-6-2', label: '06.2–6.3 市场参与者与交易方式' },
      { id: 'sec-6-4', label: '06.4–6.5 汇率理论、因素与对比' },
      { id: 'ch6-examples', label: '例题与术语精讲' },
    ],
    bodyHtml: `
<div class="part-marker"><span>第一部分 · 正文精讲</span></div>

<section class="chapter-sec" id="sec-6-1">
  <div class="sec-head"><span class="sec-num">06.1</span><h2>外汇特性、标价法与三角套汇</h2></div>
  <h3>一、外汇四特性与标价法</h3>
  <p>外汇具备<strong>外币性、可偿性、可兑换性、普遍接受性</strong>四大特性。标价法判断：</p>
  <ul class="clean-list">
    <li><strong>直接标价法（价格标价法）</strong>：本币表示外币（人民币、日元、瑞郎、加元）；数值↑ ⇒ <strong>外币升值、本币贬值</strong>。</li>
    <li><strong>间接标价法（数量标价法）</strong>：外币表示本币（欧元、英镑、澳元）；数值↑ ⇒ <strong>本币升值、外币贬值</strong>。</li>
    <li><strong>汇率点位</strong>：五位有效数字最末位为 1 点（0.0001），1.3300 → 1.3330 为上涨 30 点。</li>
  </ul>
  <h3>二、三角套汇判定公式</h3>
  <div class="eq-key">$$M = r_{A\\to B} \\times r_{B\\to C} \\times r_{C\\to A} \\neq 1 \\implies \\text{存在套汇机会，顺套盈利} = \\text{本金}\\times(M - 1)$$</div>
  <details class="derivation" open>
    <summary><span>推导 · 怎么快速确定顺套还是逆套？</span></summary>
    <div class="derivation-body">
      <p>把每组报价写成“1 单位左币 = 若干右币”并连乘形成闭环 \\(A\\to B\\to C\\to A\\)：若 \\(M &gt; 1\\)，说明沿着 \\(A\\to B\\to C\\to A\\) 换回来的 \\(A\\) 变多了，直接<strong>顺套</strong>；若 \\(M &lt; 1\\)，反向沿 \\(A\\to C\\to B\\to A\\) 换回倍率就是 \\(1/M &gt; 1\\)，即<strong>逆套</strong>。</p>
    </div>
  </details>
</section>

<section class="chapter-sec" id="sec-6-2">
  <div class="sec-head"><span class="sec-num">06.2</span><h2>市场构成与四大交易方式</h2></div>
  <p><strong>四层次参与者</strong>：客户（进出口商）→ <strong>外汇银行（最重要参与者）</strong> → 外汇经纪商（赚佣金撮合）→ 中央银行（干预稳定）。<strong>全球三大中心</strong>：伦敦（交易量最大）、纽约（最活跃）、东京（亚太最大）。</p>
  <ul class="clean-list">
    <li><strong>即期交易</strong>：两个营业日内交割（电汇、信汇、票汇）。</li>
    <li><strong>远期交易</strong>：3 个月最常见，很少超 1 年。</li>
    <li><strong>套利交易</strong>：低利国调往高利国赚取利差。</li>
    <li><strong>掉期交易（时间套汇）</strong>：同时买卖<strong>相同金额</strong>但<strong>交割期限不同</strong>的某种外汇。</li>
  </ul>
  <aside class="intuition-note" data-label="比喻">
    <strong>套汇</strong>是利用“不同地点同一时刻报价差”赚钱（空间）；<strong>掉期</strong>是“现在买进+未来卖出”锁定未来汇率风险（时间）；<strong>套利</strong>则是“借低息货币买高息货币”吃息差（利率）。
  </aside>
</section>

<section class="chapter-sec" id="sec-6-4">
  <div class="sec-head"><span class="sec-num">06.4</span><h2>四大汇率决定理论、影响因素与对比</h2></div>
  <ul class="clean-list">
    <li><strong>购买力平价说</strong>：由两国商品购买力（物价/通胀）决定汇率。</li>
    <li><strong>利率平价说</strong>：远期与即期汇率差价由两国<strong>利率差异</strong>决定。</li>
    <li><strong>国际收支说</strong>：汇率由国际借贷引发的外汇供求决定。</li>
    <li><strong>资产市场说</strong>：汇率是两国对外资产的相对价格。</li>
  </ul>
  <p><strong>五大影响因素</strong>：国民经济发展状况、相对通货膨胀率、相对利率、宏观经济政策、国际储备。与股票（T+1/单向/4h/100%资金）、期货（T+0/双向/5%–20%）相比，保证金外汇为 <strong>24 小时、T+0、双向、无涨跌停限制、资金占用约 1%</strong>。</p>
</section>

<section class="examples-section" id="ch6-examples">
  <div class="part-marker examples-marker"><span>第二部分 · 本章例题与术语精讲</span></div>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">例 6-1</span><span class="ex-stem">伦敦 100 GBP = 190 USD，纽约 100 USD = 90 EUR，巴黎 100 GBP = 160 EUR，100 万英镑如何套汇？</span></div>
    <div class="ex-solution">
      <div class="ex-step"><span class="step-tag">连乘</span><div>GBP→USD(1.90) × USD→EUR(0.90) × EUR→GBP(100/160) = <strong>1.06875 &gt; 1</strong>。</div></div>
      <div class="ans-block">结论：顺套（GBP→USD→EUR→GBP），100 万英镑净赚 <span class="hl-bg-purple"><strong>68,750 英镑</strong></span>。</div>
    </div>
  </article>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">标价法</span><span class="ex-stem">美元兑人民币由 7.1500 变为 7.2200，是人民币升值还是贬值？变化多少点？</span></div>
    <div class="ex-solution"><div class="ex-step"><span class="step-tag">解析</span><div>我国采用直接标价法，数值上升表示外币（美元）升值、本币（人民币）<strong>贬值</strong>，共上涨 <strong>700 点</strong>（0.0700 ÷ 0.0001）。</div></div></div>
  </article>
</section>
`,
  },

  {
    id: 'ch7',
    kicker: 'Chapter 07 · 第 7 章（ch7 P1–P64）',
    title: '第 7 章 衍生品市场',
    lead: '本章围绕风险管理与四大衍生工具：远期（FRA）、期货（盯市、多空与 β 对冲）、期权（权利义务不对称、四方损益、期权费因素、三种策略）和互换（利率互换比较优势与外汇互换）。',
    outline: [
      { id: 'sec-7-1', label: '07.1 风险转移三方式' },
      { id: 'sec-7-2', label: '07.2 金融远期与 FRA' },
      { id: 'sec-7-3', label: '07.3 期货与套期保值' },
      { id: 'sec-7-4', label: '07.4 期权损益与期权费因素' },
      { id: 'sec-7-5', label: '07.5 互换与比较优势' },
      { id: 'ch7-examples', label: '例题与术语精讲' },
    ],
    bodyHtml: `
<div class="part-marker"><span>第一部分 · 正文精讲</span></div>

<section class="chapter-sec" id="sec-7-1">
  <div class="sec-head"><span class="sec-num">07.1</span><h2>风险管理与三种风险转移方式</h2></div>
  <p>决策优劣应基于<strong>决策当时可获得的信息而非事后结果</strong>（p7_3）。三种风险转移方式：<strong>套期保值</strong>（消除不利风险并放弃潜在收益）、<strong>保险</strong>（付确定保费保留上行机会）、<strong>分散投资</strong>（持有风险不完全相关的资产）。</p>
</section>

<section class="chapter-sec" id="sec-7-2">
  <div class="sec-head"><span class="sec-num">07.2</span><h2>金融远期与远期利率协议（FRA）</h2></div>
  <p>远期合约是非标准化合约，优点是灵活，缺点是<strong>流动性差且有违约风险</strong>；签约时双方不付现金。1×4 FRA 代表 1 个月后起算、4 个月到期（合同期 3 个月）：</p>
  <div class="eq-key">$$\\text{结算金} = \\frac{(r_{\\text{ref}} - r_{\\text{contract}}) \\times \\frac{D}{360} \\times A}{1 + r_{\\text{ref}} \\times \\frac{D}{360}}$$</div>
  <aside class="intuition-note" data-label="直觉">
    为什么要除以 \\(1 + r_{\\text{ref}} \\cdot D/360\\)？因为利息差原本是在<strong>合同期末</strong>才产生的，但 FRA 在<strong>合同期初（结算日）</strong>就提前把钱付清了，所以必须用结算日参考利率折现！
  </aside>
</section>

<section class="chapter-sec" id="sec-7-3">
  <div class="sec-head"><span class="sec-num">07.3</span><h2>期货交易机制与套期保值对冲</h2></div>
  <p>期货是交易所<strong>标准化合约</strong>，经清算所集中清算并实行<strong>逐日盯市与双向保证金（5%–15%）</strong>，基本消除违约风险；多头利润 \\(P_T - F_0\\)，空头利润 \\(F_0 - P_T\\)，整体为<strong>零和博弈</strong>。</p>
  <aside class="errata-note" data-label="原资料勘误">
    原课件 ch7 P30 将多头套保对象误写为“出售”，正确为：未来计划<strong>出售</strong>资产怕跌 → <strong>空头套保</strong>；未来计划<strong>采购</strong>资产怕涨 → <strong>多头套保</strong>。
  </aside>
  <div class="eq-key">$$H = \\frac{\\text{资产组合价值的变化}}{\\text{1 份期货合约的利润变化}}$$</div>
  <details class="derivation" open>
    <summary><span>推导 · 股指期货 β 对冲合约份数</span></summary>
    <div class="derivation-body">
      <p>设股票组合价值 \\(V\\)、组合贝塔为 \\(\\beta\\)，当大盘下跌比例为 \\(x\\) 时，组合损失 \\(\\Delta V = V \\cdot \\beta \\cdot x\\)；1 份股指期货合约价值为 \\(F_0 \\times m\\)（\\(m\\) 为合约乘数），其盈利变化为 \\(F_0 \\cdot m \\cdot x\\)。两者相除，市场涨跌幅 \\(x\\) 恰好约去：</p>
      <div class="eq-plain">$$H = \\frac{V \\cdot \\beta}{F_0 \\cdot m}$$</div>
    </div>
  </details>
</section>

<section class="chapter-sec" id="sec-7-4">
  <div class="sec-head"><span class="sec-num">07.4</span><h2>期权损益矩阵与期权费三大因素</h2></div>
  <p><strong>欧式期权</strong>只能在到期日行权，<strong>美式期权</strong>可在到期日及之前任意交易日行权。四方到期损益对比：</p>
  <div class="table-wrap">
    <table class="spec-table">
      <thead><tr><th class="nowrap">头寸</th><th>到期损益公式</th><th class="nowrap">最大亏损</th><th class="nowrap">潜在收益</th></tr></thead>
      <tbody>
        <tr><td class="nowrap">买入看涨（Call 多头）</td><td>\\(\\max(S_T - X, 0) - C\\)</td><td class="nowrap"><strong>有限（C）</strong></td><td class="nowrap"><strong>无限</strong></td></tr>
        <tr><td class="nowrap">卖出看涨（Call 空头）</td><td>\\(C - \\max(S_T - X, 0)\\)</td><td class="nowrap"><strong>无限</strong></td><td class="nowrap">有限（C）</td></tr>
        <tr><td class="nowrap">买入看跌（Put 多头）</td><td>\\(\\max(X - S_T, 0) - P\\)</td><td class="nowrap"><strong>有限（P）</strong></td><td class="nowrap">有限（X−P）</td></tr>
        <tr><td class="nowrap">卖出看跌（Put 空头）</td><td>\\(P - \\max(X - S_T, 0)\\)</td><td class="nowrap">有限（X−P）</td><td class="nowrap">有限（P）</td></tr>
      </tbody>
    </table>
  </div>
  <p><strong>期权费影响因素</strong>：执行价越高，看涨<strong>越低</strong>、看跌<strong>越高</strong>；有效期限越长、标的波动率越大，看涨与看跌期权费<strong>均越高</strong>。</p>
</section>

<section class="chapter-sec" id="sec-7-5">
  <div class="sec-head"><span class="sec-num">07.5</span><h2>互换（利率互换与外汇互换）</h2></div>
  <p>互换本质上是<strong>一系列远期合约</strong>，签约时不交换本金、不提供新资金。利率互换总节约利差公式：</p>
  <div class="eq-key">$$\\text{总节约利差} = |\\Delta r_{\\text{固定}} - \\Delta r_{\\text{浮动}}|$$</div>
</section>

<section class="examples-section" id="ch7-examples">
  <div class="part-marker examples-marker"><span>第二部分 · 本章例题与术语精讲</span></div>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">例 7-5</span><span class="ex-stem">3,000 万美元组合 β=0.8，标普 500 指数 1,000 点（每点 250 美元），跌 2.5% 需做空多少份期货？</span></div>
    <div class="ex-solution">
      <div class="ex-step"><span class="step-tag">计算</span><div>组合损 \\(3000\\text{万}\\times 0.8\\times 2.5\\% = 60\\text{万}\\)，单份期货赚 \\(1000\\times 250\\times 2.5\\% = 6{,}250\\) 美元。</div></div>
      <div class="ans-block">结论：应做空 <span class="hl-bg-purple"><strong>96 份</strong></span> 期货合约（\\(600{,}000 / 6{,}250 = 96\\)）。</div>
    </div>
  </article>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">例 7-6</span><span class="ex-stem">A 固定 7% / 浮动 LIBOR，B 固定 9% / 浮动 LIBOR+0.5%，求互换总节约与均分后净成本。</span></div>
    <div class="ex-solution"><div class="ex-step"><span class="step-tag">计算</span><div>总节约 2%−0.5% = <strong>1.5%</strong>，均分各省 0.75%；A 得 <span class="hl-bg-purple"><strong>LIBOR−0.75%</strong></span>，B 得 <span class="hl-bg-purple"><strong>8.25%</strong></span>。</div></div></div>
  </article>
  <article class="example-item">
    <div class="ex-header"><span class="ex-badge">期权损益</span><span class="ex-stem">以 4 元期权费买入执行价 X = 50 元的看涨期权，到期股价分别为 45 元与 58 元时净盈亏多少？</span></div>
    <div class="ex-solution">
      <div class="ex-step"><span class="step-tag">S=45</span><div>放弃行权，净亏损全部期权费 <strong>−4 元</strong>。</div></div>
      <div class="ex-step"><span class="step-tag">S=58</span><div>行权毛利 \\(58 - 50 = 8\\) 元，扣除期权费后净赚 <strong>+4 元</strong>。</div></div>
    </div>
  </article>
</section>
`,
  },

  {
    id: 'formulas',
    kicker: 'Formula Sheet · 考前 10 分钟速查',
    title: '高频计算公式与计算器速查表',
    lead: '汇总第 2–7 章全部可考计算公式，逐条拆解排版并配套符号速查与计算器防错提示；细框公式（.eq-key）建议闭卷默写，无框公式（.eq-plain）掌握代入即可。',
    outline: [
      { id: 'sec-f-1', label: '09.1 第 2 章 利率与时间价值' },
      { id: 'sec-f-2', label: '09.2 第 3 章 货币市场收益率' },
      { id: 'sec-f-3', label: '09.3 第 4–5 章 债股估值与两融' },
      { id: 'sec-f-4', label: '09.4 第 6–7 章 外汇与衍生品' },
      { id: 'sec-f-5', label: '09.5 核心符号与计算器防错' },
    ],
    bodyHtml: `
<div class="part-marker"><span>第一部分 · 核心公式分章清单</span></div>

<section class="chapter-sec" id="sec-f-1">
  <div class="sec-head"><span class="sec-num">09.1</span><h2>第 2 章：利率、复利与费雪方程式</h2></div>
  <div class="eq-key">$$V_{\\text{单利}} = (1 + r n) A$$</div>
  <div class="eq-key">$$V_{\\text{复利}} = (1 + r)^n A$$</div>
  <div class="eq-key">$$1 + r' = \\left(1 + \\frac{r}{m}\\right)^m, \\qquad 1 + r'_\\infty = e^r$$</div>
  <div class="eq-plain">$$N_{\\text{翻番}} \\approx \\frac{72}{i} \\quad (i \\text{ 取百分号前的数，如 } 10\\% \\text{ 取 } 10)$$</div>
  <div class="eq-plain">$$PV = \\sum_{k=0}^{n} \\frac{x_k}{(1+r)^k}, \\qquad PV_{\\text{连续}} = \\sum_{k=0}^{n} x(t_k) e^{-r t_k}$$</div>
  <div class="eq-plain">$$FP = \\frac{PV \\cdot y}{1 - (1+y)^{-n}}, \\qquad y_{\\text{贴现债(1年)}} = \\frac{F-P}{P}$$</div>
  <div class="eq-key">$$1 + r_0 = \\frac{1 + r}{1 + f} \\implies r_0 = \\frac{r - f}{1 + f} \\approx r - f$$</div>
</section>

<section class="chapter-sec" id="sec-f-2">
  <div class="sec-head"><span class="sec-num">09.2</span><h2>第 3 章：回购、商业票据与国库券三种收益率</h2></div>
  <div class="eq-plain">$$I_{\\text{回购}} = PP \\times RR \\times \\frac{T}{360}, \\qquad RP = PP + I_{\\text{回购}}$$</div>
  <div class="eq-plain">$$P_{\\text{CP}} = \\frac{F}{1 + r \\cdot t/360}$$</div>
  <div class="eq-key">$$y_D = \\frac{F - P}{F} \\times \\frac{360}{t} \\times 100\\%$$</div>
  <div class="eq-key">$$y_{BE} = \\frac{F - P}{P} \\times \\frac{365}{t} \\times 100\\%$$</div>
  <div class="eq-key">$$y_E = \\left(1 + \\frac{F - P}{P}\\right)^{365/t} - 1 \\qquad (\\text{恒有 } y_D &lt; y_{BE} &lt; y_E)$$</div>
</section>

<section class="chapter-sec" id="sec-f-3">
  <div class="sec-head"><span class="sec-num">09.3</span><h2>第 4–5 章：债券估值、两融、DDM 与市盈率</h2></div>
  <div class="eq-key">$$V_{\\text{贴现债}} = \\frac{A}{(1+y)^T}, \\qquad V_{\\text{统一公债}} = \\frac{C}{y}$$</div>
  <div class="eq-key">$$V_{\\text{直接债}} = \\sum_{t=1}^{T} \\frac{C}{(1+y)^t} + \\frac{F}{(1+y)^T}, \\qquad NPV = V - P$$</div>
  <div class="eq-key">$$\\text{维持担保比例} = \\frac{\\text{现金} + \\text{证券市值}}{\\text{融资买入额} + \\text{融券数量}\\times\\text{市价} + \\text{利息及费用}} \\ge 130\\%$$</div>
  <div class="eq-plain">$$V_{\\text{单期}} = \\frac{D_1 + P_1}{1+r}, \\qquad V_{\\text{零增长}} = \\frac{D_1}{r}$$</div>
  <div class="eq-key">$$V_{\\text{戈登}} = \\frac{D_1}{r - g} = \\frac{D_0(1+g)}{r - g} \\qquad (g &lt; r)$$</div>
  <div class="eq-key">$$\\frac{P_0}{E_1} = \\frac{b}{r - g} = \\frac{b}{r - ROE(1 - b)}$$</div>
</section>

<section class="chapter-sec" id="sec-f-4">
  <div class="sec-head"><span class="sec-num">09.4</span><h2>第 6–7 章：外汇三角套汇与衍生品定价对冲</h2></div>
  <div class="eq-key">$$M = r_{A\\to B} \\times r_{B\\to C} \\times r_{C\\to A}, \\qquad \\text{顺套净利} = \\text{本金}\\times(M - 1)$$</div>
  <div class="eq-key">$$\\text{FRA 结算金} = \\frac{(r_{\\text{ref}} - r_{\\text{contract}}) \\times \\frac{D}{360} \\times A}{1 + r_{\\text{ref}} \\times \\frac{D}{360}}$$</div>
  <div class="eq-key">$$H = \\frac{\\Delta V_{\\text{组合}}}{\\Delta F_{\\text{单份}}} = \\frac{V \\cdot \\beta}{F_0 \\cdot m}$$</div>
  <div class="eq-plain">$$\\Pi_{\\text{Call多}} = \\max(S_T - X, 0) - C, \\qquad \\Pi_{\\text{Put多}} = \\max(X - S_T, 0) - P$$</div>
  <div class="eq-key">$$\\Delta_{\\text{互换总节约}} = |\\Delta r_{\\text{固定}} - \\Delta r_{\\text{浮动}}|$$</div>
</section>

<section class="chapter-sec" id="sec-f-5">
  <div class="sec-head"><span class="sec-num">09.5</span><h2>核心符号速查表与考场计算器防错</h2></div>
  <div class="table-wrap">
    <table class="spec-table">
      <thead><tr><th class="nowrap">符号</th><th class="nowrap">所属章节</th><th>标准含义与易混提醒</th></tr></thead>
      <tbody>
        <tr><td class="nowrap">\\(r / r' / r_0 / f\\)</td><td class="nowrap">第 2 章</td><td>名义年利率 / 有效年利率 / 实际利率 / 通货膨胀率</td></tr>
        <tr><td class="nowrap">\\(y_D / y_{BE} / y_E\\)</td><td class="nowrap">第 3 章</td><td>贴现收益率（÷F、360）/ 等价收益率（÷P、365）/ 真实年收益率（复利 365/t）</td></tr>
        <tr><td class="nowrap">\\(F / P / C / V\\)</td><td class="nowrap">第 3–4 章</td><td>面值 / 市场价格 / 每期息票额 / 内在价值（\\(V &gt; P\\) 低估买入）</td></tr>
        <tr><td class="nowrap">\\(D_0 / D_1 / g / b\\)</td><td class="nowrap">第 5 章</td><td>刚发放股息 / 下期预期股息 / 盈利与股息增速 / 股利支付率（留存率 \\(1-b\\)）</td></tr>
        <tr><td class="nowrap">\\(r_{\\text{ref}} / r_c / D\\)</td><td class="nowrap">第 7 章</td><td>结算日参考利率 / FRA 合同利率 / 合同天数（按 360 折算）</td></tr>
        <tr><td class="nowrap">\\(\\beta / m / H\\)</td><td class="nowrap">第 7 章</td><td>组合贝塔系数 / 股指期货每点乘数 / 所需对冲合约份数</td></tr>
      </tbody>
    </table>
  </div>
  <aside class="intuition-note" data-label="提醒">
    <strong>考场计算器 4 大防错口诀</strong>：① 半年付息债一定先做 <code>C÷2</code>、<code>y÷2</code>、<code>T×2</code>；② 72 法则输入 <code>10</code> 而不是 <code>0.1</code>；③ 看到“刚刚支付”就是 <code>D0</code>，分子别忘乘 <code>(1+g)</code>；④ FRA 结算金别忘除以折现分母 <code>1 + r_ref × D/360</code>。
  </aside>
</section>
`,
  },

  {
    id: 'exam-guide',
    kicker: 'Exam Guide · 冲刺答题模板',
    title: '六大题型模板与高频判断易错清单',
    lead: '围绕期末 100 分结构整理的临考避坑指南：专攻占 30 分的判断题反向陷阱，并提供计算题与 15 分三小问材料论述题的标准作答模板。',
    outline: [
      { id: 'sec-e-1', label: '10.1 判断题 12 条高频陷阱' },
      { id: 'sec-e-2', label: '10.2 计算与材料论述模板' },
    ],
    bodyHtml: `
<div class="part-marker"><span>第一部分 · 考前冲刺避坑</span></div>

<section class="chapter-sec" id="sec-e-1">
  <div class="sec-head"><span class="sec-num">10.1</span><h2>判断题（30 分）12 条高频反向陷阱</h2></div>
  <ol class="clean-list">
    <li>家庭和政府都是供给者？（<strong>×</strong>，政府和企业是需求者，居民个人是供给者。）</li>
    <li>一级市场提供流动性，二级市场首次融资？（<strong>×</strong>，说反了。）</li>
    <li>逆向选择在交易后，道德风险在交易前？（<strong>×</strong>，前逆后道。）</li>
    <li>72 法则中 10% 用 72 ÷ 0.1？（<strong>×</strong>，用 72 ÷ 10 = 7.2。）</li>
    <li>持有附息债到期必然实现 YTM？（<strong>×</strong>，还需中间现金流按 YTM 再投资。）</li>
    <li>Shibor 是 18 家报价行的几何平均？（<strong>×</strong>，剔除最高最低各 4 家后的算术平均。）</li>
    <li>质押式回购债券所有权转移给买方？（<strong>×</strong>，只有买断式才转移。）</li>
    <li>凭证式国债可以上市流通？（<strong>×</strong>，不可上市流通，可记名可挂失。）</li>
    <li>欧洲债券必须在欧洲发行？（<strong>×</strong>，发行人/发行地/货币分属三国即可，如龙债券。）</li>
    <li>NPV &gt; 0 说明债券高估？（<strong>×</strong>，NPV = V − P &gt; 0 说明低估，应买入。）</li>
    <li>美式期权只能到期日行权？（<strong>×</strong>，欧式才只能到期日行权。）</li>
    <li>波动率上升会压低看跌期权费？（<strong>×</strong>，看涨和看跌期权费都会上升。）</li>
  </ol>
</section>

<section class="chapter-sec" id="sec-e-2">
  <div class="sec-head"><span class="sec-num">10.2</span><h2>计算题与三小问论述题答题模板</h2></div>
  <p><strong>计算题三段式（15 分）</strong>：① 先写字母公式（即便计算器按错也能拿步骤分）；② 标出参数折算（半年付息要 ÷2 与 ×2；天数按 360 还是 365；股息用 D₀ 还是 D₁）；③ 写出保留 2–4 位小数的结果与单位/方向（做多/做空、顺套/逆套、低估/高估）。</p>
  <p><strong>材料论述题三步法（15 分，3 小问）</strong>：第 1 问定位材料涉及的基础定义与分类差异；第 2 问调用核心模型或历史阶段解释传导逻辑（如信息不对称、戈登模型分母 r−g、四类汇率决定理论）；第 3 问先写“我认为……”，紧扣“风险中性、分散配置、信息披露、算清真实年化成本”等落地观点作答。</p>
</section>
`,
  },
];
