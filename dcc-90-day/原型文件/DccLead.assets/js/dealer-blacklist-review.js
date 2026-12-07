(() => {
  'use strict';
  const page = document.getElementById('blacklistDealerListPage');
  if (!page) return;
  const tools = document.getElementById('dealerReviewToolbar');
  const drawer = document.getElementById('dealerReviewRules');
  const status = document.getElementById('dealerReviewStatus');
  const reference = document.getElementById('dealerReviewReference');
  const pick = tools.querySelector('[data-review="pick"]');
  const badges = tools.querySelector('[data-review="badges"]');
  const rules = tools.querySelector('[data-review="rules"]');
  const drawerHeader = drawer.querySelector('header');
  let selectedMarker;
  let selectedRule;
  let highlighted;
  let statusTimer;

  const active = () => page.classList.contains('show') &&
    !document.body.matches('.login-active, .dcc-docs-viewing');

  function buttons(button, pressed, label) {
    button.setAttribute('aria-pressed', String(pressed));
    if (label) button.textContent = label;
  }

  function clearHighlight() {
    highlighted?.classList.remove('dealer-review-highlight');
    highlighted = undefined;
  }

  function setPick(on) {
    page.classList.toggle('dealer-review-picking', on);
    buttons(pick, on, on ? '退出点选' : '点选引用');
    if (!on) clearHighlight();
  }

  function setDrawer(open) {
    drawer.hidden = !open;
    rules.setAttribute('aria-expanded', String(open));
    rules.textContent = open ? '收起规则栏' : '展开规则栏';
    if (!open) {
      selectedMarker?.removeAttribute('aria-current');
      selectedRule?.classList.remove('is-current');
      selectedMarker = undefined;
      selectedRule = undefined;
    }
  }

  function closeDrawer() {
    const returnTo = selectedMarker?.getClientRects().length ? selectedMarker : rules;
    setDrawer(false);
    returnTo.focus({ preventScroll:true });
  }

  function showRule(marker) {
    const item = document.getElementById(marker.getAttribute('aria-controls'));
    if (!drawer.contains(item)) return;
    selectedMarker?.removeAttribute('aria-current');
    selectedRule?.classList.remove('is-current');
    selectedMarker = marker;
    selectedRule = item;
    marker.setAttribute('aria-current', 'true');
    item.classList.add('is-current');
    setDrawer(true);
    item.focus({ preventScroll:true });
    const top = item.getBoundingClientRect().top - drawerHeader.getBoundingClientRect().bottom;
    drawer.scrollTop += top - 8;
  }

  function announce(message) {
    clearTimeout(statusTimer);
    status.textContent = message;
    statusTimer = setTimeout(() => { status.textContent = ''; }, 3200);
  }

  function pickTarget(target) {
    const element = target.closest('button, input:not([type=hidden]), select, td, th, .summary-card, .section-title, .page-title');
    if (!element || !page.contains(element) || element.matches('.dealer-note-trigger')) return null;
    return element;
  }

  function locator(element) {
    if (element.id) return '#' + CSS.escape(element.id);
    if (element.dataset.anno) return '[data-anno=' + JSON.stringify(element.dataset.anno) + ']';
    if (element.dataset.uiAction) {
      const action = '[data-ui-action=' + JSON.stringify(element.dataset.uiAction) + ']';
      if (page.querySelectorAll(action).length === 1) return action;
    }
    const row = element.closest('#blacklistDealerTableBody tr');
    if (row) {
      const record = row.cells[1].textContent.trim();
      const cell = element.closest('td');
      const heading = page.querySelector('#blacklistDealerTable thead tr').cells[cell.cellIndex].textContent.trim();
      return '#blacklistDealerTableBody 记录 ' + record + ' / ' + heading;
    }
    const action = element.getAttribute('onclick');
    if (action) return element.tagName.toLowerCase() + '[onclick=' + JSON.stringify(action) + ']';
    return element.tagName.toLowerCase() + (element.classList.length ? '.' + CSS.escape(element.classList[0]) : '');
  }

  function copyFallback(text) {
    reference.hidden = false;
    reference.value = text;
    reference.select();
    if (document.execCommand('copy')) {
      reference.hidden = true;
      return true;
    }
    return false;
  }

  async function copyReference(element) {
    const label = element.getAttribute('aria-label') || element.innerText ||
      element.getAttribute('placeholder') || element.value || element.id;
    const selector = locator(element);
    const source = '原型文件/DccLead.html';
    const behavior = element.closest('button, input, select, #blacklistDealerTable') ?
      '\n- 交互脚本：原型文件/DccLead.assets/js/13f-blacklist-dealer-management.js' : '';
    const text = '[原型修改引用] DCC培育 · 经销商黑名单\n- 元素：' +
      String(label).trim().replace(/\s+/g, ' ').slice(0, 100) +
      '\n- HTML：' + source + '\n- 定位：#blacklistDealerListPage → ' + selector + behavior;
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = copyFallback(text);
    }
    announce(copied ? '已复制原型引用' : '请复制已选中的原型引用');
  }

  tools.addEventListener('click', event => {
    const action = event.target.closest('[data-review]')?.dataset.review;
    reference.hidden = true;
    if (action === 'pick') {
      const on = !page.classList.contains('dealer-review-picking');
      setPick(on);
      if (on) announce('点击页面元素复制定位，按 Esc 退出');
    } else if (action === 'badges') {
      const hidden = page.classList.toggle('dealer-review-badges-hidden');
      buttons(badges, hidden, hidden ? '显示角标' : '隐藏角标');
    } else if (action === 'rules') {
      setDrawer(drawer.hidden);
    }
  });

  page.addEventListener('pointerover', event => {
    if (!page.classList.contains('dealer-review-picking')) return;
    clearHighlight();
    highlighted = pickTarget(event.target);
    highlighted?.classList.add('dealer-review-highlight');
  });
  page.addEventListener('pointerleave', clearHighlight);
  page.addEventListener('click', event => {
    if (!page.classList.contains('dealer-review-picking')) return;
    const target = pickTarget(event.target);
    if (!target) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    setPick(false);
    copyReference(target);
  }, true);

  page.addEventListener('click', event => {
    const marker = event.target.closest('.dealer-note-trigger');
    if (!marker) return;
    if (page.classList.contains('dealer-review-picking')) setPick(false);
    showRule(marker);
  });
  drawer.querySelector('[data-review-close]').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !active()) return;
    if (page.classList.contains('dealer-review-picking')) {
      setPick(false);
      pick.focus();
    } else if (!drawer.hidden && drawer.contains(document.activeElement)) {
      closeDrawer();
    }
  });
  function syncVisibility() {
    const visible = active();
    if (tools.hidden === visible) tools.hidden = !visible;
    if (visible) return;
    setPick(false);
    setDrawer(false);
    reference.hidden = true;
    clearTimeout(statusTimer);
    status.textContent = '';
  }

  // The toolbar belongs to the review shell, above the business header.
  const observer = new MutationObserver(syncVisibility);
  observer.observe(page, { attributes:true, attributeFilter:['class'] });
  observer.observe(document.body, { attributes:true, attributeFilter:['class'] });
  const resize = new ResizeObserver(() => {
    document.body.style.setProperty('--dealer-review-height', tools.offsetHeight + 'px');
  });
  resize.observe(tools);
  syncVisibility();
})();
