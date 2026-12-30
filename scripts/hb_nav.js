
(function() {
  const SECTION_ID = "ch1";
  const shell = document.getElementById('sec-shell') || document.getElementById('doc-shell');

  function applyTheme(data) {
    if (!data || typeof data !== 'object') return;
    const paper = data.paperTheme || data.paper;
    const font = data.fontTheme || data.font;
    if (paper) document.documentElement.setAttribute('data-paper', String(paper));
    if (font) document.documentElement.setAttribute('data-font', String(font));
    let darkVal = null;
    if (typeof data.isDark === 'boolean') darkVal = data.isDark;
    else if (typeof data.dark === 'boolean') darkVal = data.dark;
    else if (data.theme === 'dark' || data.theme === 'light') darkVal = data.theme === 'dark';
    if (darkVal !== null) {
      document.documentElement.setAttribute('data-dark', darkVal ? 'true' : 'false');
      document.documentElement.classList.toggle('dark', darkVal);
    }
    if (typeof data.fontSize === 'number' && data.fontSize >= 12 && data.fontSize <= 24 && shell) {
      const pt = Math.round(data.fontSize * 0.68 * 10) / 10;
      shell.querySelectorAll('.sec-body, .hb-full-section').forEach((el) => {
        el.style.fontSize = pt + 'pt';
      });
    }
  }

  function scrollToAnchor(rawId, behavior) {
    if (!rawId) return;
    let id = String(rawId).replace(/^#/, '').trim();
    if (!id) return;
    let el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: behavior || 'smooth', block: 'start' });
  }

  window.addEventListener('message', (e) => {
    const data = e && e.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'HANDBOOK_THEME_SYNC' || data.type === 'HANDBOOK_THEME_SYNC') applyTheme(data);
    else if (data.type === 'HANDBOOK_SCROLL_TO' || data.type === 'HANDBOOK_SCROLL_TO') scrollToAnchor(data.anchor || data.id || data.hash, 'smooth');
  });

  window.addEventListener('hashchange', () => {
    if (location.hash) scrollToAnchor(location.hash, 'smooth');
  });

  document.querySelectorAll('[data-nav-section]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-nav-section');
      if (!targetId) return;
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'HANDBOOK_NAV', sectionId: targetId }, '*');
      } else {
        location.href = './' + targetId + '.html';
      }
    });
  });

  window.addEventListener('DOMContentLoaded', () => {
    if (location.hash) setTimeout(() => scrollToAnchor(location.hash, 'auto'), 40);
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'HANDBOOK_SECTION_READY', sectionId: SECTION_ID }, '*');
      }
    } catch (_) {}
  });
})();
