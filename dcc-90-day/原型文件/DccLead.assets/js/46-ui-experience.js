/* Shared desktop interaction layer. Business validation remains in page-owned handlers. */
(() => {
  'use strict';
  const modalSelector = 'dialog,.modal-overlay,.sd-modal-mask,.sd-modal-overlay,.modal-backdrop,.nt-filter-overlay,.nt-visit-rule-mask,.nt-outbound-modal-mask,[id$="Modal"],[id$="Drawer"],[class*="modal-mask"],[class*="modal-overlay"],[class*="modal-backdrop"],[role="dialog"],[role="alertdialog"]';
  const modalState = new Map();
  const bypassClose = new WeakSet();
  let serial = 0, scheduled = false, lastAction = null, feedbackTimer;
  const visible = e => e instanceof HTMLElement && !e.hidden && !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  const setAttr = (e, name, value) => { if (e.getAttribute(name) !== value) e.setAttribute(name, value); };
  const focusable = root => [...root.querySelectorAll('button,input:not([type=hidden]),select,textarea,a[href],[tabindex]')]
    .filter(e => visible(e) && !e.disabled && e.tabIndex >= 0 && !e.closest('[inert]'));
  function candidates() {
    return [...document.querySelectorAll(modalSelector)].filter(e => visible(e) && (e.tagName !== 'DIALOG' || e.open))
      .filter(e => !e.parentElement?.closest(modalSelector));
  }
  function topModal() {
    const modals = candidates();
    const native = modals.filter(e => e.tagName === 'DIALOG' && e.matches(':modal'));
    return native.at(-1) || modals.sort((a,b) => (Number(getComputedStyle(a).zIndex)||0) - (Number(getComputedStyle(b).zIndex)||0)).at(-1);
  }
  function snapshot(root) {
    const values = [...root.querySelectorAll('input,select,textarea')].filter(e => e.type !== 'hidden' && e.type !== 'search' && !e.matches('.transfer-left-cb,#transferLeftSelectAll') && !/Search|Filter|Keyword/i.test(e.id)).map(e =>
      [e.id || e.name || e.type, ['checkbox','radio'].includes(e.type) ? e.checked : e.value]);
    const selection = root.querySelector('#transferRightList');
    if (selection) values.push(['selected-accounts',root.dataset.uxSelectedAccounts ?? selection.innerText]);
    return JSON.stringify(values);
  }
  const dirty = modal => modalState.has(modal) && snapshot(modal) !== modalState.get(modal).baseline;
  function notice(message, tone = 'info') {
    let box = document.getElementById('uxFeedback');
    if (!box) {box = document.createElement('div');box.id='uxFeedback';box.className='ux-feedback';document.body.append(box);}
    box.dataset.tone=tone;box.setAttribute('role',tone==='error'?'alert':'status');box.textContent=String(message);box.hidden=false;
    clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>{box.hidden=true;},tone==='error'?6500:3500);
  }
  function fieldError(target, message) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return false;
    const id = el.dataset.uxErrorId || `ux-field-error-${++serial}`;
    el.dataset.uxErrorId=id;setAttr(el,'aria-invalid','true');
    const described = new Set((el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));described.add(id);
    setAttr(el,'aria-describedby',[...described].join(' '));el.classList.add('ux-invalid');
    let error=document.getElementById(id);
    if(!error){error=document.createElement('div');error.id=id;error.className='ux-field-error';error.setAttribute('role','alert');el.insertAdjacentElement('afterend',error);}
    error.textContent=message;
    if(!el.matches('input,select,textarea,button'))el.tabIndex=-1;
    el.scrollIntoView({block:'nearest'});el.focus({preventScroll:true});return true;
  }
  function clearFieldError(target) {
    const el=typeof target==='string'?document.querySelector(target):target;if(!el?.dataset.uxErrorId)return;
    const id=el.dataset.uxErrorId;document.getElementById(id)?.remove();el.classList.remove('ux-invalid');el.removeAttribute('aria-invalid');
    const ids=(el.getAttribute('aria-describedby')||'').split(' ').filter(x=>x!==id);if(ids.length)el.setAttribute('aria-describedby',ids.join(' '));else el.removeAttribute('aria-describedby');delete el.dataset.uxErrorId;
    const root=el.closest(modalSelector) || el.closest('form,.card');if(root&&!root.querySelector('[aria-invalid=true]'))root.querySelector('.ux-form-error')?.remove();
  }
  function errorRoot() {
    return topModal() || lastAction?.closest('form,.nt-visit-form-section,.card,.lead-page,.sd-assignment-page') || [...document.querySelectorAll('.content > *')].find(visible);
  }
  function presentError(message) {
    const root=errorRoot();if(!root || root.classList.contains('ux-confirm'))return;
    const body=root.querySelector('.modal-body,.sd-modal-body') || root;
    let box=body.querySelector(':scope > .ux-form-error');
    if(!box){box=document.createElement('div');box.className='ux-form-error';box.tabIndex=-1;box.setAttribute('role','alert');body.prepend(box);}
    box.textContent=message;
    const invalid=[...root.querySelectorAll('input,select,textarea')].find(e=>visible(e)&&!e.disabled&&!e.validity.valid);
    if(invalid){fieldError(invalid,message);return;}
    if(String(message).includes('请完整填写必填项')){
      const group=[...root.querySelectorAll('.form-group,.nt-form-item')].find(group=>group.querySelector('label')?.textContent.includes('*') && [...group.querySelectorAll('input,select,textarea')].some(e=>visible(e)&&!e.disabled&&!e.value));
      const missing=group&&[...group.querySelectorAll('input,select,textarea')].find(e=>visible(e)&&!e.disabled&&!e.value);
      if(missing)fieldError(missing,'请填写此必填项。');else {box.scrollIntoView({block:'nearest'});box.focus({preventScroll:true});}
      return;
    }
    const mapped=[['坐席账号','#transferLeftList'],['最大接收量','#newSeatDailyMax'],['最小接收量','#newSeatDailyMin'],['业绩评分','#newSeatScore'],['AliCti','#newSeatAliCti']].find(([label,selector])=>String(message).includes(label)&&root.querySelector(selector));
    if(mapped){fieldError(root.querySelector(mapped[1]),message);return;}
    const labels=[...root.querySelectorAll('label,.form-label,.nt-form-item > label')];
    const label=labels.find(e=>{const text=e.textContent.trim().replace(/[：:*\s]/g,'');return text.length>1&&text.length<16&&String(message).includes(text)});
    const control=label&&(label.control || label.querySelector('input,select,textarea,button') || label.parentElement.querySelector('input,select,textarea,button'));
    if(control)fieldError(control,message);else {box.scrollIntoView({block:'nearest'});box.focus({preventScroll:true});}
  }
  function ask(message, options={}) {
    return new Promise(resolve=>{
      const previous=document.activeElement;
      const dialog=document.createElement('dialog');dialog.className='ux-confirm';dialog.setAttribute('aria-labelledby',`ux-confirm-title-${++serial}`);
      const header=document.createElement('header'),title=document.createElement('h2');title.id=dialog.getAttribute('aria-labelledby');title.textContent=options.title || '确认操作';header.append(title);
      const copy=document.createElement('p');copy.id=`ux-confirm-copy-${serial}`;copy.textContent=message;dialog.setAttribute('aria-describedby',copy.id);
      const footer=document.createElement('footer');
      const choices=options.choices || [[false,'取消'],[true,options.confirmText || '确认']];
      let finished=false;
      const finish=value=>{if(finished)return;finished=true;dialog.close();dialog.remove();if(previous?.isConnected)previous.focus({preventScroll:true});resolve(value);};
      choices.forEach(([value,label],i)=>{const button=document.createElement('button');button.type='button';button.textContent=label;if(i===choices.length-1)button.className='ux-primary';if(options.danger&&value===true)button.classList.add('ux-danger');button.addEventListener('click',()=>finish(value));footer.append(button);});
      dialog.append(header,copy,footer);dialog.addEventListener('cancel',e=>{e.preventDefault();finish(options.cancelValue ?? false)});
      document.body.append(dialog);dialog.showModal();footer.querySelector('button').focus();
    });
  }
  async function requestClose(modal, perform) {
    if(!dirty(modal)){perform();return;}
    const save=[...modal.querySelectorAll('button')].find(e=>visible(e)&&!e.disabled&&/^(保存|确定保存|确认保存)$/.test(e.textContent.trim()));
    const choices=[['keep','继续编辑'],['discard','放弃修改']];if(save)choices.push(['save','保存并关闭']);
    const answer=await ask('当前内容尚未保存。你可以继续编辑，或放弃本次修改。',{title:'有未保存的修改',choices,cancelValue:'keep'});
    if(answer==='discard')perform();else if(answer==='save')save.click();
  }
  function closeButton(modal) {
    return [...modal.querySelectorAll('button')].find(e=>visible(e)&&e.matches('.modal-close,.sd-modal-close,.nt-modal-close,[data-close],[data-dialog-close],[data-return-list]')) ||
      [...modal.querySelectorAll('button')].find(e=>visible(e)&&/^(取消|关闭|返回|×|✕)$/.test(e.textContent.trim()));
  }
  function closeModal(modal) {
    const button=closeButton(modal);
    if(button){button.click();return;}
    requestClose(modal,()=>{if(modal.tagName==='DIALOG')modal.close();else {modal.classList.remove('show','open','active');modal.hidden=true;}});
  }
  function enhanceModals() {
    const current=candidates();
    for(const [modal,state] of modalState){
      if(!current.includes(modal)){modalState.delete(modal);if(state.trigger?.isConnected&&visible(state.trigger)&&!topModal())state.trigger.focus({preventScroll:true});}
    }
    for(const modal of current){
      if(modalState.has(modal))continue;
      const trigger=lastAction?.isConnected && !modal.contains(lastAction) ? lastAction : document.activeElement;
      const title=modal.querySelector('.modal-title,.sd-modal-title,.nt-modal-title,h2,h3');
      if(!modal.hasAttribute('role'))setAttr(modal,'role','dialog');setAttr(modal,'aria-modal','true');
      if(title&&!modal.hasAttribute('aria-labelledby')){if(!title.id)title.id=`ux-modal-title-${++serial}`;setAttr(modal,'aria-labelledby',title.id);}
      if(!modal.hasAttribute('aria-label')&&!title)setAttr(modal,'aria-label','操作窗口');
      const x=modal.querySelector('.modal-close,.sd-modal-close');if(x&&!x.hasAttribute('aria-label'))setAttr(x,'aria-label','关闭');
      modalState.set(modal,{trigger,baseline:snapshot(modal)});
      // Native dialogs handle the top layer; give legacy overlays equivalent focus behavior.
      if(modal===topModal()&&!modal.contains(document.activeElement)){
        const target=focusable(modal).find(e=>!e.matches('.modal-close,.sd-modal-close')) || focusable(modal)[0] || modal;
        if(target===modal)modal.tabIndex=-1;target.focus({preventScroll:true});
      }
    }
  }
  function compactNotes() {
    document.querySelectorAll('[data-assignment-note],.sd-assignment-page .assignment-scope-note').forEach(note=>{
      if(note.closest('.ux-rule-note'))return;
      const box=document.createElement('details');box.className='ux-rule-note';const summary=document.createElement('summary');summary.textContent='分配与转派规则';
      note.before(box);box.append(summary,note);note.classList.add('ux-rule-copy');
    });
  }
  function pinTables() {
    document.querySelectorAll('.mw-report-table,.recording-table,.batch-table').forEach(table=>{
      const headers=[...table.querySelectorAll('thead tr:first-child th')].filter(e=>getComputedStyle(e).display!=='none');
      if(!headers.length)return;
      const right=headers.find(h=>/^(操作|转派状态\s*\/\s*操作)$/.test(h.textContent.trim()));
      const left=headers.find(h=>h.textContent.trim()==='客户姓名') || headers.find(h=>/^(任务编码|任务编号|外呼任务编号)$/.test(h.textContent.trim()));
      if(!right&&!left)return;if(!table.classList.contains('ux-pinned-table'))table.classList.add('ux-pinned-table');
      const head=[...table.querySelectorAll('thead tr:first-child th')];
      for(const [header,cls] of [[right,'ux-pin-right'],[left,'ux-pin-left']])if(header){
        const index=head.indexOf(header);if(!header.classList.contains(cls))header.classList.add(cls);
        table.querySelectorAll('tbody tr').forEach(row=>{if(row.cells.length===head.length){const cell=row.cells[index];if(cell&&!cell.classList.contains(cls))cell.classList.add(cls);}});
      }
      const wrap=table.closest('.mw-report-table-scroll,.recording-table-wrap,.batch-table-wrap');if(wrap){if(!wrap.classList.contains('ux-scroll-region'))wrap.classList.add('ux-scroll-region');if(!wrap.hasAttribute('tabindex'))wrap.tabIndex=0;if(!wrap.hasAttribute('aria-label'))wrap.setAttribute('aria-label','数据列表，可横向滚动');}
    });
  }
  function workbenchActions() {
    document.querySelectorAll('.nt-center-panel').forEach(panel=>{
      if(panel.querySelector(':scope > .ux-workbench-actions'))return;
      const actionSets=[...panel.querySelectorAll('.nt-form-actions')];
      const actions=actionSets.find(e=>e.querySelector('[data-action="submit"],[data-action="drive-submit"],button[type="submit"]'));
      if(!actions)return;
      const originalForm=actions.closest('form');
      if(originalForm){if(!originalForm.id)originalForm.id=`ux-visit-form-${++serial}`;actions.querySelectorAll('button[type=submit]').forEach(b=>b.setAttribute('form',originalForm.id));}
      const scroll=document.createElement('div');scroll.className='ux-workbench-scroll';
      const footer=document.createElement('div');footer.className='ux-workbench-actions';footer.setAttribute('aria-label','当前任务操作');
      footer.append(actions);while(panel.firstChild)scroll.append(panel.firstChild);panel.append(scroll,footer);panel.classList.add('ux-workbench');
    });
  }
  function navigation() {
    document.querySelectorAll('.sidebar-item,nav .strategy-nav-item').forEach(item=>{
      if(item.classList.contains('active'))setAttr(item,'aria-current','page');else if(item.hasAttribute('aria-current'))item.removeAttribute('aria-current');
    });
  }
  function enhance() {scheduled=false;enhanceModals();compactNotes();pinTables();workbenchActions();navigation();}
  function schedule() {if(!scheduled){scheduled=true;requestAnimationFrame(enhance);}}
  document.addEventListener('click',event=>{
    const button=event.target.closest('button,[role=button],a');if(!button){const modal=topModal();if(modal&&event.target===modal&&dirty(modal)&&!modal.classList.contains('ux-confirm')){event.preventDefault();event.stopImmediatePropagation();closeModal(modal);}return;}
    if(!button.closest('.ux-confirm'))lastAction=button;
    const modal=[...modalState.keys()].find(root=>root.contains(button)) || button.closest(modalSelector);if(!modal||modal.classList.contains('ux-confirm'))return;
    const isClose=button.matches('.modal-close,.sd-modal-close,.nt-modal-close,[data-close],[data-dialog-close]') || /^(取消|关闭|返回|×|✕)$/.test(button.textContent.trim());
    if(!isClose||bypassClose.has(button)){bypassClose.delete(button);return;}
    if(!dirty(modal))return;
    event.preventDefault();event.stopImmediatePropagation();requestClose(modal,()=>{bypassClose.add(button);button.click();});
  },true);
  document.addEventListener('keydown',event=>{
    const modal=topModal();if(!modal||modal.classList.contains('ux-confirm'))return;
    if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();closeModal(modal);return;}
    if(event.key==='Tab'){
      const list=focusable(modal);if(!list.length){event.preventDefault();modal.focus();return;}
      const index=list.indexOf(document.activeElement);
      if(event.shiftKey&&(index<=0)){event.preventDefault();list.at(-1).focus();}
      else if(!event.shiftKey&&(index<0||index===list.length-1)){event.preventDefault();list[0].focus();}
    }
  },true);
  document.addEventListener('cancel',event=>{
    const modal=event.target;if(modal.classList.contains('ux-confirm'))return;
    if(dirty(modal)){event.preventDefault();closeModal(modal);}
  },true);
  document.addEventListener('input',event=>clearFieldError(event.target),true);
  document.addEventListener('invalid',event=>{if(event.target.closest('.content,.modal-overlay,dialog')){event.preventDefault();fieldError(event.target,event.target.validationMessage);}},true);
  window.addEventListener('beforeunload',event=>{if([...modalState.keys()].some(dirty)){event.preventDefault();event.returnValue='';}});
  const originalToast=window.showToast;
  window.showToast=(message,success=true)=>{notice(message,success?'success':'error');if(!success)presentError(String(message));};
  // Legacy alerts are informational guards, not blocking confirmation decisions.
  window.alert=message=>{const error=/失败|错误|请|不能|不可/.test(String(message));notice(String(message),error?'error':'info');if(error)presentError(String(message));};
  window.DccUI={confirm:(message,options={})=>ask(message,{danger:/删除|移除/.test(message),...options}),notice,fieldError,clearFieldError,presentError,refresh:schedule,originalToast};
  new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden','open']});
  schedule();
})();
