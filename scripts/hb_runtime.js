
(function() {
  const TARGET_EL = document.getElementById('sec-shell') || document.getElementById('doc-shell');
  if (!TARGET_EL) return;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const STORAGE_KEY = 'fm_stylus_v1:handbook:' + "ch1";
  const COLORS = ['#dc2626', '#2563eb', '#059669', '#d97706', '#1e293b'];
  const MAX_STROKES = 600;

  let strokes = [];
  let active = false;
  let tool = 'pen';
  let color = COLORS[0];
  let drawing = null;
  let activePathEl = null;
  let activePointerId = null;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) strokes = parsed;
    }
  } catch (_) {}

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'hb-stylus-svg idle-empty');
  svg.setAttribute('viewBox', '0 0 1000 1000');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  TARGET_EL.appendChild(svg);

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'hb-stylus-fab';
  fab.textContent = '✎ 批注';
  fab.title = '开启/关闭手写批注（笔迹保存在本机浏览器）';
  document.body.appendChild(fab);

  const bar = document.createElement('div');
  bar.className = 'hb-stylus-bar';
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', '手写批注工具栏');
  bar.innerHTML = [
    '<button type="button" class="hb-st-btn active" data-st-tool="pen">细笔</button>',
    '<button type="button" class="hb-st-btn" data-st-tool="pen-med">中笔</button>',
    '<button type="button" class="hb-st-btn" data-st-tool="highlighter">荧光</button>',
    '<button type="button" class="hb-st-btn" data-st-tool="eraser">橡皮</button>',
    '<span class="hb-st-sep"></span>',
    COLORS.map((c, idx) => '<button type="button" class="hb-st-color' + (idx === 0 ? ' active' : '') + '" data-st-color="' + c + '" style="background:' + c + '" aria-label="画笔颜色 ' + c + '"></button>').join(''),
    '<span class="hb-st-sep"></span>',
    '<button type="button" class="hb-st-btn" data-st-act="undo">撤销</button>',
    '<button type="button" class="hb-st-btn" data-st-act="clear">清空</button>',
    '<button type="button" class="hb-st-btn done" data-st-act="done">完成</button>'
  ].join('');
  document.body.appendChild(bar);

  function pointsToPathD(pts) {
    if (!pts || !pts.length) return '';
    const p0 = pts[0];
    const x0 = (p0[0] * 1000).toFixed(2);
    const y0 = (p0[1] * 1000).toFixed(2);
    if (pts.length === 1) {
      return 'M ' + x0 + ' ' + y0 + ' L ' + (p0[0] * 1000 + 0.05).toFixed(2) + ' ' + (p0[1] * 1000 + 0.05).toFixed(2);
    }
    let d = 'M ' + x0 + ' ' + y0;
    for (let i = 1; i < pts.length; i++) {
      d += ' L ' + (pts[i][0] * 1000).toFixed(2) + ' ' + (pts[i][1] * 1000).toFixed(2);
    }
    return d;
  }

  function createStrokePath(s) {
    const el = document.createElementNS(SVG_NS, 'path');
    el.setAttribute('d', pointsToPathD(s.pts));
    el.setAttribute('stroke', s.color || (s.tool === 'highlighter' ? '#d97706' : '#dc2626'));
    el.setAttribute('stroke-width', String(s.width || (s.tool === 'highlighter' ? 16 : 2.2)));
    if (s.tool === 'highlighter') {
      el.setAttribute('stroke-opacity', '0.28');
      el.setAttribute('class', 'hb-hl');
    } else {
      el.setAttribute('stroke-opacity', '0.92');
    }
    return el;
  }

  function syncVisibility() {
    const hasInk = strokes.length > 0 || !!drawing;
    svg.classList.toggle('idle-empty', !active && !hasInk);
    svg.classList.toggle('active', active);
    svg.classList.toggle('eraser', active && tool === 'eraser');
    fab.classList.toggle('has-ink', strokes.length > 0);
  }

  function saveStrokes() {
    try {
      if (strokes.length === 0) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, JSON.stringify(strokes.slice(-MAX_STROKES)));
    } catch (_) {}
    syncVisibility();
  }

  function renderAll() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[i];
      if (!s || !Array.isArray(s.pts) || s.pts.length === 0) continue;
      svg.appendChild(createStrokePath(s));
    }
    if (drawing && drawing.pts && drawing.pts.length > 0) {
      activePathEl = createStrokePath(drawing);
      svg.appendChild(activePathEl);
    } else {
      activePathEl = null;
    }
    syncVisibility();
  }

  function setStylusActive(next, notifyParent) {
    active = !!next;
    bar.classList.toggle('open', active);
    fab.style.display = active ? 'none' : 'inline-flex';
    syncVisibility();
    if (notifyParent && window.parent && window.parent !== window) {
      try { window.parent.postMessage({ type: 'HANDBOOK_STYLUS_STATE', active }, '*'); } catch (_) {}
    }
  }

  function eraseNear(rx, ry) {
    const rect = svg.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const tolSq = 18 * 18;
    const before = strokes.length;
    strokes = strokes.filter((s) => {
      if (!s || !Array.isArray(s.pts)) return false;
      for (let i = 0; i < s.pts.length; i++) {
        const dx = (s.pts[i][0] - rx) * w;
        const dy = (s.pts[i][1] - ry) * h;
        if (dx * dx + dy * dy <= tolSq) return false;
      }
      return true;
    });
    if (strokes.length !== before) {
      saveStrokes();
      renderAll();
    }
  }

  function getRelPoint(e) {
    const rect = svg.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    return [
      Math.max(0, Math.min(1, Number(((e.clientX - rect.left) / w).toFixed(5)))),
      Math.max(0, Math.min(1, Number(((e.clientY - rect.top) / h).toFixed(5)))),
    ];
  }

  svg.addEventListener('pointerdown', (e) => {
    if (!active) return;
    e.preventDefault();
    try { svg.setPointerCapture(e.pointerId); } catch (_) {}
    activePointerId = e.pointerId;
    const pt = getRelPoint(e);
    if (tool === 'eraser') {
      eraseNear(pt[0], pt[1]);
      return;
    }
    const width = tool === 'highlighter' ? 16 : (tool === 'pen-med' ? 4.2 : 2.2);
    drawing = { tool: tool === 'highlighter' ? 'highlighter' : 'pen', color, width, pts: [pt] };
    activePathEl = createStrokePath(drawing);
    svg.appendChild(activePathEl);
    syncVisibility();
  });

  svg.addEventListener('pointermove', (e) => {
    if (!active || activePointerId !== e.pointerId) return;
    e.preventDefault();
    const pt = getRelPoint(e);
    if (tool === 'eraser') {
      eraseNear(pt[0], pt[1]);
      return;
    }
    if (!drawing || !activePathEl) return;
    drawing.pts.push(pt);
    activePathEl.setAttribute('d', pointsToPathD(drawing.pts));
  });

  function finishStroke(e) {
    if (activePointerId !== e.pointerId) return;
    activePointerId = null;
    try { svg.releasePointerCapture(e.pointerId); } catch (_) {}
    if (drawing && drawing.pts.length > 0) {
      strokes.push(drawing);
      drawing = null;
      activePathEl = null;
      saveStrokes();
    }
  }
  svg.addEventListener('pointerup', finishStroke);
  svg.addEventListener('pointercancel', finishStroke);

  fab.addEventListener('click', () => setStylusActive(true, true));
  bar.querySelectorAll('[data-st-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      tool = btn.getAttribute('data-st-tool');
      bar.querySelectorAll('[data-st-tool]').forEach((b) => b.classList.toggle('active', b === btn));
      syncVisibility();
    });
  });
  bar.querySelectorAll('[data-st-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      color = btn.getAttribute('data-st-color');
      bar.querySelectorAll('[data-st-color]').forEach((b) => b.classList.toggle('active', b === btn));
      if (tool === 'eraser') {
        tool = 'pen';
        bar.querySelectorAll('[data-st-tool]').forEach((b) => b.classList.toggle('active', b.getAttribute('data-st-tool') === 'pen'));
        syncVisibility();
      }
    });
  });
  bar.querySelector('[data-st-act="undo"]').addEventListener('click', () => {
    if (strokes.length > 0) {
      strokes.pop();
      saveStrokes();
      renderAll();
    }
  });
  bar.querySelector('[data-st-act="clear"]').addEventListener('click', () => {
    if (strokes.length > 0 && confirm('确定清空本页所有手写批注吗？')) {
      strokes = [];
      saveStrokes();
      renderAll();
    }
  });
  bar.querySelector('[data-st-act="done"]').addEventListener('click', () => setStylusActive(false, true));

  window.addEventListener('message', (e) => {
    const d = e && e.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'HANDBOOK_STYLUS_TOGGLE') {
      const next = typeof d.active === 'boolean' ? d.active : !active;
      setStylusActive(next, false);
    }
  });

  renderAll();
})();
