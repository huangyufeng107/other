(() => {
  const pages = JSON.parse(document.getElementById('prototype-sources').textContent);
  const routes = new Map(Object.entries(pages).map(([key, page]) => [page.filename, key]));
  routes.set('抖音掩码改造_文档合集_v2.html', 'overview');
  const panel = document.getElementById('prototype-panel');
  const frame = document.getElementById('prototype-frame');
  const picker = document.getElementById('prototype-picker');
  const section = document.getElementById('interface-prototype');
  const index = [...document.querySelectorAll('.plan-index a')];

  function highlightChapter(chapter) {
    for (const link of index) {
      if (link.hash === '#' + chapter?.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function revealAnchor() {
    let target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); }
    catch { return; }
    highlightChapter(target?.closest('.journey,.plan-chapter'));
    if (!target) return;
    let opened = false;
    for (let detail = target.closest('details'); detail; detail = detail.parentElement.closest('details')) {
      if (!detail.open) {
        detail.open = true;
        opened = true;
      }
    }
    if (opened) target.scrollIntoView({block:'start'});
  }

  function internalLink(href) {
    const [path, ...parts] = href.split('#');
    let filename;
    try { filename = decodeURIComponent(path.split('/').pop()); }
    catch { return null; }
    const key = routes.get(filename);
    if (!key) return null;
    if (key === 'overview') return '#interface-prototype';
    const fragment = parts.join('#');
    return '#demo/' + key + (fragment ? '/' + encodeURIComponent(fragment) : '');
  }

  function documentFor(key, hash = '') {
    const value = JSON.stringify(hash).replaceAll('<', '\\u003c');
    const bridge = `<script>
const plan90Hash = ${value};
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const destination = window.top.Plan90.internalLink(link.getAttribute('href'));
  if (!destination) return;
  event.preventDefault();
  window.top.Plan90.navigate(destination, true);
});
document.addEventListener('DOMContentLoaded', () => {
  if (plan90Hash === '#phone-verification') document.getElementById('phone-verification')?.scrollIntoView();
});
<\/script>`;
    return pages[key].html.replace(/<meta charset="[^"]+"\s*\/?\s*>/i, meta => meta + bridge);
  }

  function renderRoute() {
    const [prefix, key, fragment = ''] = location.hash.slice(1).split('/');
    if (prefix !== 'demo' || !Object.hasOwn(pages, key)) {
      panel.hidden = true;
      picker.querySelector('[aria-current]')?.removeAttribute('aria-current');
      revealAnchor();
      return;
    }
    let hash;
    try { hash = fragment ? '#' + decodeURIComponent(fragment) : ''; }
    catch { return; }
    if (frame.dataset.route !== location.hash) {
      frame.dataset.route = location.hash;
      frame.title = pages[key].label;
      frame.srcdoc = documentFor(key, hash);
    }
    picker.querySelector('[aria-current]')?.removeAttribute('aria-current');
    picker.querySelector(`[data-prototype="${key}"]`).setAttribute('aria-current', 'page');
    panel.hidden = false;
    highlightChapter(section.closest('.plan-chapter'));
    section.scrollIntoView({block:'start'});
  }

  function navigate(destination, fromPrototype = false) {
    if (location.hash !== destination) history.pushState(null, '', destination);
    renderRoute();
    if (fromPrototype && destination === '#interface-prototype') section.scrollIntoView();
  }

  window.Plan90 = { internalLink, navigate, documentFor, get storage() { return window.localStorage; } };
  document.querySelectorAll('main a[href]').forEach(link => {
    const destination = internalLink(link.getAttribute('href'));
    if (!destination) return;
    link.setAttribute('href', destination);
    link.removeAttribute('target');
  });
  window.addEventListener('hashchange', renderRoute);
  for (const wrapper of document.querySelectorAll('.plan-chapter .table')) {
    const heading = wrapper.closest('section')?.querySelector('h3');
    if (!heading) continue;
    wrapper.tabIndex = 0;
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', heading.textContent + '表格');
  }
  renderRoute();
})();
