const renderCallerNumberSyncPage = (() => {
  const group = 'DEMO_HQ_call_center';
  const operator = 'admin（演示）';
  let syncedLandlines = ['010-66666331'];
  const batches = [];
  let pending = null;
  let uploadVersion = 0;

  function table(headers, caption) {
    return `<div class="caller-sync-scroll"><table aria-label="${caption}"><thead><tr>${headers.map(header => `<th scope="col">${header}</th>`).join('')}</tr></thead><tbody></tbody></table></div>`;
  }

  function showRows(target, rows, columns, emptyMessage) {
    const body = target.querySelector('tbody');
    body.replaceChildren();
    if (!rows.length) {
      const cell = body.insertRow().insertCell();
      cell.colSpan = columns;
      cell.textContent = emptyMessage;
      return;
    }
    rows.forEach(values => {
      const row = body.insertRow();
      values.forEach(value => { row.insertCell().textContent = value; });
    });
  }

  return function render() {
    const page = document.getElementById('callerNumberSyncPage');
    if (page.childElementCount) return;
    page.innerHTML = `
      <div class="caller-sync-card">
        <h2>主叫号码同步</h2>
        <p>导入总部 DCC 实际用于外呼的手机号或座机号，同步到指定抖音呼叫中心分组。</p>
        <p class="caller-sync-note">原型演示 · 使用模拟回执，刷新页面后清除演示数据。</p>
        <div class="caller-sync-actions" role="group" aria-label="主叫号码页面" id="callerSyncNav">
          <button type="button" class="btn-save" data-panel="list" aria-pressed="true">号码清单</button>
          <button type="button" class="btn-cancel" data-panel="audit" aria-pressed="false">操作记录</button>
        </div>
      </div>
      <section id="callerSyncList">
        <div class="caller-sync-card">
          <h3>导入号码</h3>
          <div class="caller-sync-actions">
            <label>呼叫中心分组 <input value="${group}" readonly></label>
            <label>上传号码文件 <input id="callerSyncFile" type="file" accept=".csv,text/csv"></label>
            <button type="button" class="btn-cancel" id="callerSyncTemplate">下载 CSV 模板</button>
          </div>
          <p class="caller-sync-note">每行一个号码。座机须包含区号与连字符。接口按清单覆盖更新，手机号与座机合计最多 1,000 项。</p>
          <p id="callerSyncError" class="caller-sync-error" role="alert"></p>
          <div id="callerSyncPreview" hidden>
            <h4>校验预览</h4>
            <label id="callerSyncLandlineOption">文件未包含座机时
              <select id="callerSyncLandlineMode">
                <option value="preserve">保留已同步座机</option>
                <option value="clear">明确清空座机清单</option>
              </select>
            </label>
            <p id="callerSyncPreviewNote"></p>
            ${table(['主叫号码', '号码类型', '来源'], '待同步号码')}
            <div class="caller-sync-actions"><button type="button" class="btn-save" id="callerSyncSubmit">确认同步</button></div>
          </div>
          <p id="callerSyncStatus" role="status"></p>
        </div>
        <div class="caller-sync-card">
          <h3>同步结果</h3>
          <div class="caller-sync-actions">
            <label>主叫号码 <input id="callerSyncNumberFilter" type="search" placeholder="输入号码"></label>
            <label>批次号 <input id="callerSyncBatchFilter" type="search" placeholder="输入批次号"></label>
            <label>状态 <select id="callerSyncResultFilter"><option value="">全部状态</option><option>同步成功</option><option>同步失败</option></select></label>
          </div>
          <div id="callerSyncResults">${table(['主叫号码', '号码类型', '批次号', '同步状态', '对方回执'], '同步结果')}</div>
        </div>
      </section>
      <section id="callerSyncAudit" class="caller-sync-card" hidden>
        <h3>操作记录</h3>
        <div class="caller-sync-actions">
          <label>操作账号 <input id="callerSyncOperatorFilter" type="search" placeholder="输入账号"></label>
          <label>批次号 <input id="callerSyncAuditFilter" type="search" placeholder="输入批次号"></label>
        </div>
        <div id="callerSyncAudits">${table(['操作时间', '操作账号', '批次号', '操作', '涉及号码', '执行结果', '操作详情'], '操作记录')}</div>
      </section>`;

    const find = id => page.querySelector('#callerSync' + id);
    function refreshTables() {
      const number = find('NumberFilter').value.trim();
      const batchNumber = find('BatchFilter').value.trim().toUpperCase();
      const status = find('ResultFilter').value;
      const results = batches.flatMap(batch => batch.results.map(result => ({ ...result, batch: batch.id })));
      showRows(find('Results'), results
        .filter(row => row.phone.includes(number) && row.batch.includes(batchNumber) && (!status || status === row.status))
        .map(row => [row.phone, row.type, row.batch, row.status, row.message]), 5, '暂无匹配的同步结果。');
      const account = find('OperatorFilter').value.trim().toLowerCase();
      const auditBatch = find('AuditFilter').value.trim().toUpperCase();
      const auditEntries = batches
        .filter(batch => batch.id.includes(auditBatch) && operator.toLowerCase().includes(account))
        .flatMap(batch => batch.events.map(event => ({ batch, event })));
      showRows(find('Audits'), auditEntries.map(({ batch, event }) =>
        [event.time, operator, batch.id, event.name, event.numbers, event.summary, '—']),
        7, '暂无匹配的操作记录。');
      auditEntries.forEach(({ batch, event }, index) => {
        if (!event.name.startsWith('提交同步')) return;
        const link = document.createElement('button');
        link.type = 'button';
        link.className = 'btn-cancel';
        link.textContent = '查看号码结果';
        link.addEventListener('click', () => {
          find('NumberFilter').value = '';
          find('BatchFilter').value = batch.id;
          find('ResultFilter').value = '';
          find('Nav').querySelector('[data-panel="list"]').click();
          refreshTables();
          find('BatchFilter').focus();
        });
        find('Audits').querySelector('tbody').rows[index].cells[6].replaceChildren(link);
      });
    }

    function payloadRows() {
      const keepSeats = !pending.rows.some(row => row.type === '座机') && find('LandlineMode').value === 'preserve';
      return keepSeats
        ? [...pending.rows, ...syncedLandlines.map(phone => ({ type: '座机', phone, source: '已同步清单' }))]
        : pending.rows;
    }

    function refreshPreview() {
      const rows = payloadRows();
      const seats = rows.filter(row => row.type === '座机').length;
      find('PreviewNote').textContent = `将提交 ${rows.length - seats} 个手机号、${seats} 个座机号。${seats ? '' : '本次将清空座机清单。'}`;
      showRows(find('Preview'), rows.map(row => [row.phone, row.type, row.source]), 3, '暂无有效号码。');
      find('Submit').disabled = rows.length > 1000;
      find('Error').textContent = rows.length > 1000 ? '提交清单合计超过 1,000 项，请调整文件后重新上传。' : '';
    }

    find('Nav').addEventListener('click', event => {
      const tab = event.target.closest('button[data-panel]');
      if (!tab) return;
      const inList = tab.dataset.panel === 'list';
      find('List').hidden = !inList;
      find('Audit').hidden = inList;
      for (const button of find('Nav').querySelectorAll('button')) {
        const active = button === tab;
        button.setAttribute('aria-pressed', String(active));
        button.className = active ? 'btn-save' : 'btn-cancel';
      }
    });
    for (const field of ['NumberFilter', 'BatchFilter', 'ResultFilter', 'OperatorFilter', 'AuditFilter']) {
      find(field).addEventListener('input', refreshTables);
    }
    find('Template').addEventListener('click', () => {
      const csv = '\ufeff主叫号码,号码类型\r\n19900000001,手机号\r\n19900000002,手机号\r\n010-66666333,座机\r\n';
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = '主叫号码导入模板.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    find('File').addEventListener('change', async event => {
      const version = ++uploadVersion;
      const file = event.target.files[0];
      event.target.value = '';
      pending = null;
      find('Preview').hidden = true;
      find('Error').textContent = '';
      find('Status').textContent = '';
      if (!file) return;
      const batch = { id: `CALLER-DEMO-${String(batches.length + 1).padStart(3, '0')}`, events: [], results: [] };
      batches.unshift(batch);
      try {
        if (!/\.csv$/i.test(file.name)) throw new Error('请使用 CSV 导入模板。');
        const csv = await file.text();
        if (version !== uploadVersion) {
          batch.events.push({ time: new Date().toLocaleString('zh-CN'), name: '上传校验', numbers: '—', summary: '已换用其他文件' });
          refreshTables();
          return;
        }
        const [header, ...records] = parseStrategyConfiguratorImportCsv(csv.replace(/^\ufeff/, ''));
        if (header?.join(',') !== '主叫号码,号码类型') throw new Error('表头应为「主叫号码,号码类型」。');
        if (records.length < 1 || records.length > 1000) throw new Error('每批须包含 1 至 1,000 个号码。');
        const seen = new Set();
        const rows = records.map(([phone, type, ...extra], index) => {
          const validPhone = type === '手机号' ? /^1[3-9]\d{9}$/.test(phone) : type === '座机' && /^0\d{2,3}-\d{7,8}$/.test(phone);
          if (extra.length || !validPhone) throw new Error(`第 ${index + 2} 行号码或类型无效。`);
          if (seen.has(phone)) throw new Error(`第 ${index + 2} 行号码重复。`);
          seen.add(phone);
          return { phone, type, source: '导入文件' };
        });
        batch.events.push({ time: new Date().toLocaleString('zh-CN'), name: '上传校验', numbers: rows.map(row => row.phone).join('、'), summary: `通过 ${rows.length} 项` });
        pending = { batch, rows };
        find('LandlineOption').hidden = rows.some(row => row.type === '座机');
        find('LandlineMode').value = 'preserve';
        find('Preview').hidden = false;
        refreshPreview();
      } catch (error) {
        batch.events.push({ time: new Date().toLocaleString('zh-CN'), name: '上传校验', numbers: '—', summary: error.message });
        if (version === uploadVersion) find('Error').textContent = error.message;
      }
      refreshTables();
    });
    find('LandlineMode').addEventListener('change', refreshPreview);
    find('Submit').addEventListener('click', () => {
      if (!pending) return;
      const rows = payloadRows();
      if (rows.length > 1000) return;
      const { batch } = pending;
      const body = {
        call_center_group_id: group,
        sales_phones: rows.filter(row => row.type === '手机号').map(row => row.phone),
        tele_phones: rows.filter(row => row.type === '座机').map(row => row.phone),
        operation_type: 1
      };
      // Match the interface's per-number response shape using demo data only.
      batch.results = rows.map(row => {
        const failed = row.phone === '19900000002';
        return { ...row, status: failed ? '同步失败' : '同步成功', message: failed ? '模拟回执 · 号码已被其他经销商使用' : '模拟回执 · 处理成功' };
      });
      syncedLandlines = body.tele_phones;
      const success = batch.results.filter(result => result.status === '同步成功').length;
      const summary = `同步成功 ${success} 项，失败 ${rows.length - success} 项。`;
      batch.events.push({ time: new Date().toLocaleString('zh-CN'), name: '提交同步 · 新增/恢复', numbers: rows.map(row => row.phone).join('、'), summary });
      pending = null;
      find('Preview').hidden = true;
      find('Status').textContent = `${batch.id} · ${summary}`;
      find('NumberFilter').value = '';
      find('BatchFilter').value = batch.id;
      find('ResultFilter').value = '';
      refreshTables();
    });
    refreshTables();
  };
})();
