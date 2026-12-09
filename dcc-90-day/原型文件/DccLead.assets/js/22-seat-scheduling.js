// ===== 任务排班模块 - 坐席管理/短信模板/分配规则/排班管理 =====

// 模拟数据
const seatData = [
  { id: 1, account: '1005641', aliCtiEmployeeId: 'ALI-1005641', e3sPlusAccount: 'E3S_1005641', name: '张伟', phone: '138****1234', status: '在岗', skillLevel: '高级', score: 95, team: '电销一组', createTime: '2026-01-15' },
  { id: 2, account: '1005642', aliCtiEmployeeId: 'ALI-1005642', e3sPlusAccount: 'E3S_1005642', name: '李娜', phone: '139****5678', status: '在岗', skillLevel: '中级', score: 88, team: '电销一组', createTime: '2026-02-20' },
  { id: 3, account: '1005643', aliCtiEmployeeId: '', e3sPlusAccount: '', name: '王强', phone: '137****9012', status: '休息', skillLevel: '高级', score: 92, team: '电销二组', createTime: '2026-01-10' },
  { id: 4, account: '1005644', aliCtiEmployeeId: 'ALI-1005644', e3sPlusAccount: 'E3S_1005644', name: '刘芳', phone: '136****3456', status: '在岗', skillLevel: '初级', score: 76, team: '电销二组', createTime: '2026-03-01' },
  { id: 5, account: '1005645', aliCtiEmployeeId: '', e3sPlusAccount: '', name: '陈明', phone: '135****7890', status: '离岗', skillLevel: '中级', score: 82, team: '电销一组', createTime: '2026-02-05' },
  { id: 6, account: '1005646', aliCtiEmployeeId: 'ALI-1005646', e3sPlusAccount: 'E3S_1005646', name: '赵丽', phone: '134****2345', status: '在岗', skillLevel: '高级', score: 96, team: '电销三组', createTime: '2026-01-20' },
  { id: 7, account: '1005647', aliCtiEmployeeId: 'ALI-1005647', e3sPlusAccount: 'E3S_1005647', name: '孙鹏', phone: '133****6789', status: '在岗', skillLevel: '中级', score: 85, team: '电销三组', createTime: '2026-02-15' },
  { id: 8, account: '1005648', aliCtiEmployeeId: '', e3sPlusAccount: 'E3S_1005648', name: '周婷', phone: '132****0123', status: '在岗', skillLevel: '初级', score: 78, team: '电销二组', createTime: '2026-03-10' }
];

// AliCti座席列表接口的原型映射数据，正式接入时由后端按接口返回值注入。
const aliCtiSeatOptions = [
  { employeeId: 'ALI-1005641', name: '张伟', status: '在岗', type: '电话座席', identity: '普通坐席' },
  { employeeId: 'ALI-1005642', name: '李娜', status: '在岗', type: '电话座席', identity: '普通坐席' },
  { employeeId: 'ALI-1005644', name: '刘芳', status: '在岗', type: '电话座席', identity: '普通坐席' },
  { employeeId: 'ALI-1005646', name: '赵丽', status: '在岗', type: '电话座席', identity: '班长席' },
  { employeeId: 'ALI-1005647', name: '孙鹏', status: '在岗', type: '电话座席', identity: '普通坐席' },
  { employeeId: 'ALI-1005648', name: '周婷', status: '在岗', type: '电话座席', identity: '普通坐席' }
];

function renderAliCtiSeatOptions(selected, currentSeatId) {
  return '<option value="">请选择AliCti工号</option>' + aliCtiSeatOptions.map(function (option) {
    var label = option.name + '｜' + option.employeeId + '｜' + option.status + '｜' + option.type + '｜' + option.identity;
    var isBound = seatData.some(function (seat) { return seat.id !== currentSeatId && (seat.aliCtiEmployeeId || '') === option.employeeId; });
    return '<option value="' + option.employeeId + '"' + (option.employeeId === (selected || '') ? ' selected' : '') + (isBound ? ' disabled' : '') + '>' + label + (isBound ? '（已关联）' : '') + '</option>';
  }).join('');
}

function getAliCtiSeatOption(employeeId) {
  return aliCtiSeatOptions.find(function (option) { return option.employeeId === employeeId; }) || null;
}

const smsTemplateData = [
  { id: 5, name: '通用跟进关怀模板', content: '【东风日产】您好，感谢您关注东风日产。如需了解车型、购车权益或预约试驾，欢迎联系您的服务顾问。退订回T', type: '回访短信', status: '启用', createTime: '2026-12-07' },
  { id: 1, name: '到店提醒模板', content: '尊敬的客户，您预约的试驾时间为{time}，地址：{address}，期待您的光临！', type: '提醒短信', status: '启用', createTime: '2026-01-10' },
  { id: 2, name: '跟进回访模板', content: '您好{name}，我是您的专属顾问{agent}，请问您对车型还有什么疑问吗？', type: '回访短信', status: '启用', createTime: '2026-01-15' },
  { id: 3, name: '活动邀约模板', content: '尊敬的客户，{date}我们将举办{event}活动，诚邀您参加，回复1报名。', type: '营销短信', status: '启用', createTime: '2026-02-01' },
  { id: 4, name: '生日祝福模板', content: '尊敬的{name}先生/女士，在您生日来临之际，祝您生日快乐！到店可领取精美礼品一份。', type: '关怀短信', status: '停用', createTime: '2026-02-20' }
];

const allocationRuleData = [
  { id: 1, name: '按能力分配', desc: '高难度线索优先分配给高级坐席', priority: 1, status: '启用', condition: '线索评分>=80分', target: '高级坐席', weight: 60 },
  { id: 2, name: '轮询分配', desc: '新线索平均分配给在岗坐席', priority: 2, status: '启用', condition: '新线索', target: '所有在岗坐席', weight: 100 },
  { id: 3, name: '老客户回归', desc: '历史跟进过的客户优先分配给原坐席', priority: 3, status: '启用', condition: '30天内有跟进记录', target: '原跟进坐席', weight: 80 },
  { id: 4, name: '区域分配', desc: '按客户所在区域分配给对应团队', priority: 4, status: '停用', condition: '客户区域匹配', target: '对应区域团队', weight: 70 }
];

function generateScheduleData(year, month) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const shifts = ['早班', '中班', '晚班', '休息'];
  const schedule = {};
  seatData.forEach(seat => {
    schedule[seat.account] = {};
    for (let d = 1; d <= daysInMonth; d++) {
      if (seat.status === '离岗') {
        schedule[seat.account][d] = '休息';
      } else {
        const rand = Math.random();
        schedule[seat.account][d] = rand < 0.6 ? shifts[Math.floor(Math.random() * 3)] : '休息';
      }
    }
  });
  return schedule;
}

let currentScheduleYear = 2026;
let currentScheduleMonth = 9;
let currentScheduleData = generateScheduleData(currentScheduleYear, currentScheduleMonth);
const scheduleMonthCache = { [currentScheduleYear + '-' + currentScheduleMonth]: currentScheduleData };
let schedulePageIndex = 1;
let schedulePageSize = 20;
let shiftTypes = [
  { name: '早班', time: '09:00-18:00', color: '#dbeafe' },
  { name: '中班', time: '12:00-21:00', color: '#f1f5f9' },
  { name: '晚班', time: '14:00-23:00', color: '#cbd5e1' }
];

function setSchedulingNavVisible(visible) {
  document.querySelector('.scheduling-nav')?.classList.toggle('show', visible);
}

function showSchedulingPage(defaultTab) {
  defaultTab = defaultTab || 'seat-management';
  hideLeadPages();
  setStrategyConfigTabsVisible(false);
  setManualAiConfigTabsVisible(false);
  setExcellentConfigManageTabsVisible(false);
  document.querySelector('nav[aria-label="培育策略三级菜单"]')?.classList.add('hidden');
  document.querySelector('.leads-nav')?.classList.remove('show');
  document.querySelector('.reports-nav')?.classList.remove('show');
  document.querySelector('.ops-nav')?.classList.remove('show');
  document.querySelector('.settings-nav')?.classList.remove('show');
  setSchedulingNavVisible(true);
  document.querySelectorAll('.scheduling-nav .strategy-nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.tab === defaultTab);
  });
  setSidebarActiveByName('任务排班');
  setPolicyContentVisible(false);
  document.getElementById('designStage')?.classList.remove('show');
  switchSchedulingTab(defaultTab);
}

function switchSchedulingTab(tab) {
  // 同步三级菜单状态，避免内容已经切换但仍高亮上一个菜单。
  document.querySelectorAll('.scheduling-nav .strategy-nav-item').forEach(function(item) {
    item.classList.toggle('active', item.dataset.tab === tab);
  });
  document.querySelectorAll('#seatManagementPage,#smsTemplatePage,#allocationRulesPage,#scheduleManagementPage').forEach(p => p.classList.remove('show'));
  const labels = {
    'seat-management': '坐席管理',
    'sms-template': '短信模板',
    'allocation-rules': '分配规则',
    'schedule-management': '排班管理'
  };
  setPageName('任务排班 / ' + (labels[tab] || '坐席管理'));
  if (tab === 'seat-management') {
    document.getElementById('seatManagementPage').classList.add('show');
    renderSeatManagementPage();
  } else if (tab === 'sms-template') {
    document.getElementById('smsTemplatePage').classList.add('show');
    renderSmsTemplatePage();
  } else if (tab === 'allocation-rules') {
    document.getElementById('allocationRulesPage').classList.add('show');
    renderAllocationRulesPage();
  } else if (tab === 'schedule-management') {
    document.getElementById('scheduleManagementPage').classList.add('show');
    renderScheduleManagementPage();
  }
}

function renderSeatManagementPage() {
  var page = document.getElementById('seatManagementPage');
  page.innerHTML = '<div class="page-hero"><div><div class="page-title">坐席管理</div><div class="page-desc">管理电销坐席账号信息、技能等级、在岗状态，支持新增、编辑、启用/停用坐席账号。</div></div><div class="summary-strip"><div class="summary-card"><div class="summary-label">坐席总数</div><div class="summary-value">' + seatData.length + '</div></div><div class="summary-card"><div class="summary-label">在岗人数</div><div class="summary-value" style="color:#52c41a">' + seatData.filter(function(s){return s.status==='在岗'}).length + '</div></div><div class="summary-card"><div class="summary-label">休息人数</div><div class="summary-value" style="color:#faad14">' + seatData.filter(function(s){return s.status==='休息'}).length + '</div></div><div class="summary-card"><div class="summary-label">离岗人数</div><div class="summary-value" style="color:#ff4d4f">' + seatData.filter(function(s){return s.status==='离岗'}).length + '</div></div><div class="summary-card"><div class="summary-label">平均评分</div><div class="summary-value" style="color:#1890ff">' + Math.round(seatData.reduce(function(a,b){return a+b.score},0)/seatData.length) + '</div></div></div></div>' +
    '<div class="filter-row"><span class="filter-label">关键字：</span><input class="lead-input" style="width:140px" id="seatKeywordFilter" placeholder="账号/姓名" oninput="filterSeatTable()" /><span class="filter-label" style="margin-left:8px">状态：</span><select class="filter-select" id="seatStatusFilter" onchange="filterSeatTable()"><option value="">全部</option><option value="在岗">在岗</option><option value="休息">休息</option><option value="离岗">离岗</option></select><span class="filter-label" style="margin-left:8px">技能等级：</span><select class="filter-select" id="seatSkillFilter" onchange="filterSeatTable()"><option value="">全部</option><option value="高级">高级</option><option value="中级">中级</option><option value="初级">初级</option></select><span class="filter-label" style="margin-left:8px">所属团队：</span><select class="filter-select" id="seatTeamFilter" onchange="filterSeatTable()"><option value="">全部</option><option value="电销一组">电销一组</option><option value="电销二组">电销二组</option><option value="电销三组">电销三组</option></select><button class="btn-secondary" type="button" onclick="resetSeatFilter()">重置</button></div>' +
    '<div class="card"><div class="section-header"><div class="section-title">坐席列表</div><div><button class="btn-secondary" style="margin-right:8px" onclick="showToast(\'已导出坐席数据\', true)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right:4px;vertical-align:middle"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>导出</button><button class="btn-add" onclick="openSeatModal()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-right:4px;vertical-align:middle"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>新增坐席</button></div></div><div class="policy-table-wrap"><table class="data-table policy-table"><thead><tr><th class="col-num">#</th><th>坐席账号</th><th>姓名</th><th>手机号</th><th>所属团队</th><th>技能等级</th><th>业绩评分</th><th>状态</th><th>入职时间</th><th>操作</th></tr></thead><tbody id="seatTableBody"></tbody></table></div></div>' +
    '<div class="modal-overlay" id="seatModal"><div class="modal-card" style="width:520px"><div class="modal-header"><div class="modal-title" id="seatModalTitle">新增坐席</div><button class="modal-close" onclick="closeSeatModal()">×</button></div><div class="modal-body"><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px"><div class="form-group"><label class="form-label">坐席账号 <span style="color:#ff4d4f">*</span></label><input class="form-input" id="seatFormAccount" placeholder="请输入坐席账号" /></div><div class="form-group"><label class="form-label">姓名 <span style="color:#ff4d4f">*</span></label><input class="form-input" id="seatFormName" placeholder="请输入姓名" /></div><div class="form-group"><label class="form-label">手机号</label><input class="form-input" id="seatFormPhone" placeholder="请输入手机号" /></div><div class="form-group"><label class="form-label">所属团队 <span style="color:#ff4d4f">*</span></label><select class="form-select" id="seatFormTeam"><option value="电销一组">电销一组</option><option value="电销二组">电销二组</option><option value="电销三组">电销三组</option></select></div><div class="form-group"><label class="form-label">技能等级</label><select class="form-select" id="seatFormSkill"><option value="初级">初级</option><option value="中级">中级</option><option value="高级">高级</option></select></div><div class="form-group"><label class="form-label">初始状态</label><select class="form-select" id="seatFormStatus"><option value="在岗">在岗</option><option value="休息">休息</option><option value="离岗">离岗</option></select></div></div></div><div class="modal-footer"><button class="btn-secondary" onclick="closeSeatModal()">取消</button><button class="btn-primary" onclick="saveSeat()">确定</button></div></div></div>';
  renderSeatTable(seatData);
}

function renderSeatTable(data) {
  var tbody = document.getElementById('seatTableBody');
  if (!tbody) return;
  tbody.innerHTML = data.map(function(seat, i) {
    var scoreColor = seat.score >= 90 ? '#52c41a' : seat.score >= 80 ? '#1890ff' : '#faad14';
    var statusTag = seat.status === '在岗' ? 'tag-success' : seat.status === '休息' ? 'tag-warning' : 'tag-danger';
    var skillTag = seat.skillLevel === '高级' ? 'tag-success' : seat.skillLevel === '中级' ? 'tag-processing' : 'tag-default';
    return '<tr><td class="col-num">' + (i+1) + '</td><td><strong>' + seat.account + '</strong></td><td>' + seat.name + '</td><td>' + seat.phone + '</td><td>' + seat.team + '</td><td><span class="tag ' + skillTag + '">' + seat.skillLevel + '</span></td><td><div style="display:flex;align-items:center;gap:8px"><div style="flex:1;height:6px;background:#f0f0f0;border-radius:3px;overflow:hidden"><div style="width:' + seat.score + '%;height:100%;background:' + scoreColor + ';border-radius:3px"></div></div><span style="font-weight:600;color:' + scoreColor + '">' + seat.score + '</span></div></td><td><span class="tag ' + statusTag + '">' + seat.status + '</span></td><td style="color:#8c8c8c">' + seat.createTime + '</td><td><a href="javascript:void(0)" class="action-link" onclick="editSeat(' + seat.id + ')">编辑</a><a href="javascript:void(0)" class="action-link" style="color:' + (seat.status === '在岗' ? '#ff4d4f' : '#52c41a') + '" onclick="toggleSeatStatus(' + seat.id + ')">' + (seat.status === '在岗' ? '停用' : '启用') + '</a><a href="javascript:void(0)" class="action-link" style="color:#ff4d4f" onclick="deleteSeat(' + seat.id + ')">删除</a></td></tr>';
  }).join('');
}

function filterSeatTable() {
  var keyword = (document.getElementById('seatKeywordFilter')?.value || '').toLowerCase();
  var status = document.getElementById('seatStatusFilter')?.value || '';
  var skill = document.getElementById('seatSkillFilter')?.value || '';
  var team = document.getElementById('seatTeamFilter')?.value || '';
  var filtered = seatData.filter(function(s) {
    return (!keyword || s.account.includes(keyword) || s.name.toLowerCase().includes(keyword)) &&
      (!status || s.status === status) && (!skill || s.skillLevel === skill) && (!team || s.team === team);
  });
  renderSeatTable(filtered);
}

function resetSeatFilter() {
  document.getElementById('seatKeywordFilter').value = '';
  document.getElementById('seatStatusFilter').value = '';
  document.getElementById('seatSkillFilter').value = '';
  document.getElementById('seatTeamFilter').value = '';
  renderSeatTable(seatData);
}

var editingSeatId = null;
function openSeatModal() {
  editingSeatId = null;
  document.getElementById('seatModalTitle').textContent = '新增坐席';
  document.getElementById('seatFormAccount').value = '';
  document.getElementById('seatFormName').value = '';
  document.getElementById('seatFormPhone').value = '';
  document.getElementById('seatFormTeam').value = '电销一组';
  document.getElementById('seatFormSkill').value = '初级';
  document.getElementById('seatFormStatus').value = '在岗';
  document.getElementById('seatModal').classList.add('show');
}

function closeSeatModal() {
  document.getElementById('seatModal').classList.remove('show');
}

function editSeat(id) {
  var seat = seatData.find(function(s){return s.id===id});
  if (!seat) return;
  editingSeatId = id;
  document.getElementById('seatModalTitle').textContent = '编辑坐席';
  document.getElementById('seatFormAccount').value = seat.account;
  document.getElementById('seatFormName').value = seat.name;
  document.getElementById('seatFormPhone').value = seat.phone;
  document.getElementById('seatFormTeam').value = seat.team;
  document.getElementById('seatFormSkill').value = seat.skillLevel;
  document.getElementById('seatFormStatus').value = seat.status;
  document.getElementById('seatModal').classList.add('show');
}

function saveSeat() {
  var account = document.getElementById('seatFormAccount').value.trim();
  var name = document.getElementById('seatFormName').value.trim();
  if (!account || !name) { showToast('请填写必填项', false); return; }
  if (editingSeatId) {
    var seat = seatData.find(function(s){return s.id===editingSeatId});
    if (seat) {
      seat.account = account; seat.name = name;
      seat.phone = document.getElementById('seatFormPhone').value.trim();
      seat.team = document.getElementById('seatFormTeam').value;
      seat.skillLevel = document.getElementById('seatFormSkill').value;
      seat.status = document.getElementById('seatFormStatus').value;
    }
    showToast('坐席信息已更新', true);
  } else {
    var maxId = Math.max.apply(null, seatData.map(function(s){return s.id}));
    seatData.push({ id: maxId+1, account: account, name: name, phone: document.getElementById('seatFormPhone').value.trim() || '-',
      team: document.getElementById('seatFormTeam').value, skillLevel: document.getElementById('seatFormSkill').value,
      score: 75, status: document.getElementById('seatFormStatus').value, createTime: new Date().toISOString().split('T')[0]
    });
    showToast('坐席已添加', true);
  }
  closeSeatModal();
  renderSeatManagementPage();
}

function toggleSeatStatus(id) {
  var seat = seatData.find(function(s){return s.id===id});
  if (!seat) return;
  seat.status = seat.status === '在岗' ? '休息' : '在岗';
  showToast('坐席已' + (seat.status === '在岗' ? '启用' : '停用'), true);
  renderSeatTable(seatData);
}

async function deleteSeat(id) {
  if (!await window.DccUI.confirm('确定要删除该坐席吗？')) return;
  var idx = seatData.findIndex(function(s){return s.id===id});
  if (idx > -1) { seatData.splice(idx, 1); showToast('坐席已删除', true); renderSeatManagementPage(); }
}

function renderSmsTemplatePage() {
  var page = document.getElementById('smsTemplatePage');
  if (!page) return;
  page.innerHTML = '<div class="page-hero"><div><div class="page-title">短信模板</div><div class="page-desc">管理外呼跟进、到店提醒、活动邀约等短信模板，支持变量插入、预览和启用/停用。</div></div><div class="summary-strip"><div class="summary-card"><div class="summary-label">模板总数</div><div class="summary-value" id="smsTemplateTotal">' + smsTemplateData.length + '</div></div><div class="summary-card"><div class="summary-label">启用模板</div><div class="summary-value" id="smsTemplateEnabled" style="color:#52c41a">' + smsTemplateData.filter(function(t){return t.status==='启用'}).length + '</div></div><div class="summary-card"><div class="summary-label">停用模板</div><div class="summary-value" id="smsTemplateDisabled" style="color:#ff4d4f">' + smsTemplateData.filter(function(t){return t.status==='停用'}).length + '</div></div></div></div>' +
    '<section class="card sms-filter-card" aria-label="筛选查询"><div class="sms-filter-title">筛选查询</div><div class="sms-filter-grid"><label class="sms-filter-field">模板名称<input class="form-input" id="smsKeywordFilter" placeholder="请输入模板名称" onkeydown="if(event.key===&quot;Enter&quot;)filterSmsTable()"></label><label class="sms-filter-field">模板类型<select class="form-input" id="smsTypeFilter"><option value="">全部类型</option><option value="提醒短信">提醒短信</option><option value="回访短信">回访短信</option><option value="营销短信">营销短信</option><option value="关怀短信">关怀短信</option></select></label><label class="sms-filter-field">状态<select class="form-input" id="smsStatusFilter"><option value="">全部状态</option><option value="启用">启用</option><option value="停用">停用</option></select></label><div class="sms-filter-actions"><button class="btn-primary" type="button" onclick="filterSmsTable()">查询</button><button class="btn-secondary" type="button" onclick="resetSmsFilter()">重置</button></div></div></section>' +
    '<div class="card"><div class="section-header"><div class="section-title">短信模板列表</div><button class="btn-add" onclick="openSmsModal()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-right:4px;vertical-align:middle"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>新增模板</button></div><div class="policy-table-wrap"><table class="data-table policy-table"><thead><tr><th class="col-num">#</th><th>模板名称</th><th>模板类型</th><th>模板内容</th><th>状态</th><th>创建时间</th><th>操作</th></tr></thead><tbody id="smsTableBody"></tbody></table></div></div>' +
    '<div class="modal-overlay" id="smsModal"><div class="modal-card" style="width:600px"><div class="modal-header"><div class="modal-title" id="smsModalTitle">新增短信模板</div><button class="modal-close" onclick="closeSmsModal()">×</button></div><div class="modal-body"><div class="form-group"><label class="form-label">模板名称 <span style="color:#ff4d4f">*</span></label><input class="form-input" id="smsFormName" placeholder="请输入模板名称" /></div><div class="sms-template-meta-fields"><div class="form-group"><label class="form-label">模板类型 <span style="color:#ff4d4f">*</span></label><select class="form-select" id="smsFormType"><option value="提醒短信">提醒短信</option><option value="回访短信">回访短信</option><option value="营销短信">营销短信</option><option value="关怀短信">关怀短信</option></select></div><div class="form-group"><label class="form-label">状态</label><select class="form-select" id="smsFormStatus"><option value="启用">启用</option><option value="停用">停用</option></select></div></div><div class="form-group" style="margin-top:16px"><label class="form-label">模板内容 <span style="color:#ff4d4f">*</span></label><textarea class="form-textarea" id="smsFormContent" rows="4" placeholder="请输入短信内容，可插入下方指定变量"></textarea><div class="sms-variable-hint">仅支持：{name} 客户姓名；{time} 预约时间；{address} 门店地址；{agent} 跟进顾问；{date} 活动日期；{event} 活动名称。其他变量无法保存。</div></div></div><div class="modal-footer"><button class="btn-secondary" onclick="closeSmsModal()">取消</button><button class="btn-primary" onclick="saveSmsTemplate()">确定</button></div></div></div>' +
    '<div class="modal-overlay" id="smsPreviewModal"><div class="modal-card" style="width:420px"><div class="modal-header"><div class="modal-title">短信预览</div><button class="modal-close" onclick="document.getElementById(\'smsPreviewModal\').classList.remove(\'show\')">×</button></div><div class="modal-body"><div style="background:#f5f5f5;border-radius:12px;padding:20px"><div style="background:#fff;border-radius:8px;padding:12px 16px;box-shadow:0 2px 8px rgba(0,0,0,.08)"><div style="font-size:12px;color:#8c8c8c;margin-bottom:6px">10658000</div><div id="smsPreviewContent" style="font-size:14px;line-height:1.6;color:#333"></div></div></div></div><div class="modal-footer"><button class="btn-primary" onclick="document.getElementById(\'smsPreviewModal\').classList.remove(\'show\')">关闭</button></div></div></div>';
  page.querySelector('.section-title').innerHTML = '短信模板列表 <span class="sms-result-count" id="smsResultCount"></span>';
  page.querySelector('.policy-table-wrap').insertAdjacentHTML('afterend', '<div class="sms-list-footer" id="smsListFooter"></div>');
  renderSmsTable(smsTemplateData);
  if (typeof mountSmsImport === "function") mountSmsImport();
}

function escapeSmsHtml(value) {
  return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function(character) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
  });
}

function refreshSmsTemplateSummary() {
  var total = document.getElementById('smsTemplateTotal');
  var enabled = document.getElementById('smsTemplateEnabled');
  var disabled = document.getElementById('smsTemplateDisabled');
  if (total) total.textContent = smsTemplateData.length;
  if (enabled) enabled.textContent = smsTemplateData.filter(function(t){ return t.status === '启用'; }).length;
  if (disabled) disabled.textContent = smsTemplateData.filter(function(t){ return t.status === '停用'; }).length;
}

function renderSmsTable(data) {
  var tbody = document.getElementById('smsTableBody');
  if (!tbody) return;
  var count = document.getElementById('smsResultCount');
  if (count) count.textContent = '共 ' + data.length + ' 条';
  var footer = document.getElementById('smsListFooter');
  if (footer) footer.textContent = '共 ' + data.length + ' 条记录';
  if (!data.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="sms-empty">暂无符合条件的短信模板，请调整筛选条件</td></tr>';
    return;
  }
  tbody.innerHTML = data.map(function(tpl, i) {
    var statusTag = tpl.status === '启用' ? 'tag-success' : 'tag-default';
    return '<tr><td class="col-num">' + (i+1) + '</td><td><strong>' + escapeSmsHtml(tpl.name) + '</strong></td><td><span class="tag tag-processing">' + escapeSmsHtml(tpl.type) + '</span></td><td><span class="sms-content-snippet" title="' + escapeSmsHtml(tpl.content) + '">' + escapeSmsHtml(tpl.content) + '</span></td><td><span class="tag ' + statusTag + '">' + escapeSmsHtml(tpl.status) + '</span></td><td class="sms-create-time">' + escapeSmsHtml(tpl.createTime) + '</td><td><div class="sms-template-actions"><button type="button" class="sms-action" onclick="previewSms(' + tpl.id + ')">预览</button><button type="button" class="sms-action" onclick="editSms(' + tpl.id + ')">编辑</button><button type="button" class="sms-action" onclick="toggleSmsStatus(' + tpl.id + ')">' + (tpl.status === '启用' ? '停用' : '启用') + '</button><button type="button" class="sms-action sms-action-danger" onclick="deleteSms(' + tpl.id + ')">删除</button></div></td></tr>';
  }).join('');
}

function getFilteredSmsTemplates() {
  var keyword = (document.getElementById('smsKeywordFilter')?.value || '').toLowerCase();
  var type = document.getElementById('smsTypeFilter')?.value || '';
  var status = document.getElementById('smsStatusFilter')?.value || '';
  var filtered = smsTemplateData.filter(function(t) {
    return (!keyword || t.name.toLowerCase().includes(keyword)) && (!type || t.type === type) && (!status || t.status === status);
  });
  return filtered;
}

function filterSmsTable() {
  renderSmsTable(getFilteredSmsTemplates());
}

function resetSmsFilter() {
  document.getElementById('smsKeywordFilter').value = '';
  document.getElementById('smsTypeFilter').value = '';
  document.getElementById('smsStatusFilter').value = '';
  renderSmsTable(smsTemplateData);
}

var editingSmsId = null;
function openSmsModal() {
  editingSmsId = null;
  document.getElementById('smsModalTitle').textContent = '新增短信模板';
  document.getElementById('smsFormName').value = '';
  document.getElementById('smsFormType').value = '提醒短信';
  document.getElementById('smsFormStatus').value = '启用';
  document.getElementById('smsFormContent').value = '';
  document.getElementById('smsModal').classList.add('show');
}

function closeSmsModal() { document.getElementById('smsModal').classList.remove('show'); }

function editSms(id) {
  var tpl = smsTemplateData.find(function(t){return t.id===id});
  if (!tpl) return;
  editingSmsId = id;
  document.getElementById('smsModalTitle').textContent = '编辑短信模板';
  document.getElementById('smsFormName').value = tpl.name;
  document.getElementById('smsFormType').value = tpl.type;
  document.getElementById('smsFormStatus').value = tpl.status;
  document.getElementById('smsFormContent').value = tpl.content;
  document.getElementById('smsModal').classList.add('show');
}

function saveSmsTemplate() {
  var name = document.getElementById('smsFormName').value.trim();
  var content = document.getElementById('smsFormContent').value.trim();
  if (!name || !content) { showToast('请填写必填项', false); return; }
  var duplicate = smsTemplateData.some(function(t) {
    return t.id !== editingSmsId && t.name.trim().toLowerCase() === name.toLowerCase();
  });
  if (duplicate) { showToast('模板名称已存在，请修改后保存', false); return; }
  var allowedVariables = ['name', 'time', 'address', 'agent', 'date', 'event'];
  var invalidVariables = [];
  content.replace(/\{([^{}]+)\}/g, function(match, variable) {
    if (allowedVariables.indexOf(variable) === -1 && invalidVariables.indexOf(variable) === -1) invalidVariables.push(variable);
    return match;
  });
  if (invalidVariables.length) { showToast('存在不支持的变量：{' + invalidVariables.join('}、{') + '}', false); return; }
  if (editingSmsId) {
    var tpl = smsTemplateData.find(function(t){return t.id===editingSmsId});
    if (tpl) { tpl.name = name; tpl.type = document.getElementById('smsFormType').value; tpl.status = document.getElementById('smsFormStatus').value; tpl.content = content; }
    showToast('模板已更新', true);
  } else {
    var maxId = smsTemplateData.reduce(function(max, t){ return Math.max(max, t.id); }, 0);
    smsTemplateData.push({ id: maxId+1, name: name, type: document.getElementById('smsFormType').value, status: document.getElementById('smsFormStatus').value, content: content, createTime: new Date().toISOString().split('T')[0] });
    showToast('模板已添加', true);
  }
  closeSmsModal();
  refreshSmsTemplateSummary();
  filterSmsTable();
}

function previewSms(id) {
  var tpl = smsTemplateData.find(function(t){return t.id===id});
  if (!tpl) return;
  var preview = tpl.content.replace(/\{name\}/g, '张三').replace(/\{time\}/g, '2026-09-15 14:00').replace(/\{address\}/g, 'XX汽车4S店').replace(/\{agent\}/g, '李顾问').replace(/\{date\}/g, '9月20日').replace(/\{event\}/g, '新品试驾会');
  document.getElementById('smsPreviewContent').textContent = preview;
  document.getElementById('smsPreviewModal').classList.add('show');
}

function toggleSmsStatus(id) {
  var tpl = smsTemplateData.find(function(t){return t.id===id});
  if (!tpl) return;
  tpl.status = tpl.status === '启用' ? '停用' : '启用';
  showToast('模板已' + (tpl.status === '启用' ? '启用' : '停用'), true);
  refreshSmsTemplateSummary();
  filterSmsTable();
}

async function deleteSms(id) {
  if (!await window.DccUI.confirm('确定要删除该模板吗？')) return;
  var idx = smsTemplateData.findIndex(function(t){return t.id===id});
  if (idx > -1) { smsTemplateData.splice(idx, 1); showToast('模板已删除', true); refreshSmsTemplateSummary(); filterSmsTable(); }
}

// 现网分配规则配置数据模型 (1:1现网规范)
var currentAllocationConfig = {
  workTimeStart: '09:00',
  workTimeEnd: '20:55',
  baseRule: 'random', // 'load' | 'daily' | 'performance' | 'random'
  unfulfilledTestDriveAssignMode: 'autoRule', // 'autoRule' | 'supervisor'
  selectedChannels: ['R11'], // 用户当前选中的 R 渠道队列，按从上到下优先级排序
  availableChannels: ['R11', 'R10', 'R9', 'R8', 'R7', 'R6', 'R5', 'R4', 'R3', 'R2', 'R1']
};

var allocationRuleMeta = {
  load: { title: '按当前负载优先分配', desc: '优先照顾当前待处理任务较少的在岗坐席' },
  daily: { title: '按当日接待优先补齐分配', desc: '优先补齐当日累计接待量较少的坐席' },
  performance: { title: '按业绩排名优先分配', desc: '优先分配给综合业绩评分较高的坐席' },
  random: { title: '随机（按顺序轮流分配）', desc: '按坐席账号顺序循环分配，尽量均衡分配机会' }
};

function renderAllocationRulesPage() {
  var page = document.getElementById('allocationRulesPage');
  if (!page) return;

  var baseRules = [
    {
      id: 'load',
      title: '按当前负载优先分配',
      desc: '优先分配给当前待处理任务量较少的在岗坐席，及时平衡团队工作量'
    },
    {
      id: 'daily',
      title: '按当日接待优先补齐分配',
      desc: '优先分配给当日累计接待量较少的坐席，逐步拉齐团队日接待量'
    },
    {
      id: 'performance',
      title: '按业绩排名优先分配',
      desc: '优先分配给综合业绩评分较高的坐席，提升高价值线索的跟进效率'
    },
    {
      id: 'random',
      title: '随机(按顺序轮流分配)',
      desc: '按坐席账号顺序循环分配，尽量让每位坐席均衡获得线索'
    }
  ];

  var radioHtml = baseRules.map(function(item) {
    var checked = currentAllocationConfig.baseRule === item.id ? 'checked' : '';
    return '<label class="alloc-choice-card" onclick="selectBaseAllocationRule(\'' + item.id + '\')">' +
      '<input type="radio" name="baseAllocRule" value="' + item.id + '" ' + checked + ' />' +
      '<div class="alloc-radio-text">' +
        '<div class="alloc-radio-title">' + item.title + '</div>' +
        '<div class="alloc-radio-desc">' + item.desc + '</div>' +
      '</div>' +
    '</label>';
  }).join('');

  var unfulfilledModeHtml = [
    {
      id: 'autoRule',
      title: '按现有规则自动分配',
      desc: '沿用上方分配规则，依次校验工作时间、坐席状态和剩余配额后自动派发'
    },
    {
      id: 'supervisor',
      title: '转试驾排程工单主管分配',
      desc: '进入人工分配待办池，由电销主管选择坐席并完成派发'
    }
  ].map(function(item) {
    var checked = currentAllocationConfig.unfulfilledTestDriveAssignMode === item.id ? 'checked' : '';
    return '<label class="alloc-choice-card" onclick="selectUnfulfilledAssignmentMode(\'' + item.id + '\')">' +
      '<input type="radio" name="unfulfilledTestDriveAssignMode" value="' + item.id + '" ' + checked + ' />' +
      '<div class="alloc-radio-text"><div class="alloc-radio-title">' + item.title + '</div><div class="alloc-radio-desc">' + item.desc + '</div></div>' +
    '</label>';
  }).join('');

  page.innerHTML = 
    '<div class="page-hero">' +
      '<div>' +
        '<div class="page-title">分配规则</div>' +
        '<div class="page-desc">统一配置待跟进线索的分配时段、分配策略和渠道优先级，帮助系统在坐席有可用接待量时更均衡地派发任务。</div>' +
      '</div>' +
    '</div>' +

    '<div class="card alloc-config-card">' +
      '<div class="alloc-rule-header-title">' +
        '系统会在坐席当日仍有可用接待量（大于 0）时，按照以下配置分配待跟进线索：' +
      '</div>' +

      '<!-- 工作时间 -->' +
      '<div class="alloc-form-row">' +
        '<div class="alloc-form-label"><span class="required">*</span>工作时间：</div>' +
        '<div class="alloc-form-content">' +
          '<div class="alloc-time-picker-wrap" id="allocTimePickerWrap" onclick="toggleTimePickerPopover(event)">' +
            '<input type="text" class="alloc-time-input" id="allocWorkTimeStart" value="' + currentAllocationConfig.workTimeStart + '" placeholder="09:00" onclick="event.stopPropagation()" oninput="syncTimePickerFromInputs()" onblur="validateTimeFormat(this, \'09:00\')" />' +
            '<span class="alloc-time-sep">—</span>' +
            '<input type="text" class="alloc-time-input" id="allocWorkTimeEnd" value="' + currentAllocationConfig.workTimeEnd + '" placeholder="20:55" onclick="event.stopPropagation()" oninput="syncTimePickerFromInputs()" onblur="validateTimeFormat(this, \'20:55\')" />' +
            '<span class="alloc-time-icon" title="点击展开时间范围选择浮层">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#bfbfbf" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
                '<circle cx="12" cy="12" r="10"></circle>' +
                '<polyline points="12 6 12 12 16 14"></polyline>' +
              '</svg>' +
            '</span>' +
            '<!-- 时间选择浮层 -->' +
            '<div class="alloc-time-popover" id="allocTimePopover" onclick="event.stopPropagation()">' +
              '<div class="alloc-time-preset-title">常用时间段预设</div>' +
              '<div class="alloc-time-presets">' +
                '<button type="button" class="alloc-time-preset-btn" onclick="applyTimePreset(\'09:00\', \'20:55\', event)">09:00 — 20:55 (现网推荐)</button>' +
                '<button type="button" class="alloc-time-preset-btn" onclick="applyTimePreset(\'09:00\', \'18:00\', event)">09:00 — 18:00 (常规白班)</button>' +
                '<button type="button" class="alloc-time-preset-btn" onclick="applyTimePreset(\'08:30\', \'21:30\', event)">08:30 — 21:30 (全勤轮班)</button>' +
              '</div>' +
              '<div class="alloc-time-cols-container">' +
                '<div class="alloc-time-col-block">' +
                  '<div class="alloc-time-col-label">开始时间</div>' +
                  '<div class="alloc-time-col-selects">' +
                    '<select id="allocStartHour" class="alloc-time-select" onchange="updateTimeFromSelectors()"></select>' +
                    '<span class="alloc-time-colon">:</span>' +
                    '<select id="allocStartMin" class="alloc-time-select" onchange="updateTimeFromSelectors()"></select>' +
                  '</div>' +
                '</div>' +
                '<div class="alloc-time-col-block">' +
                  '<div class="alloc-time-col-label">结束时间</div>' +
                  '<div class="alloc-time-col-selects">' +
                    '<select id="allocEndHour" class="alloc-time-select" onchange="updateTimeFromSelectors()"></select>' +
                    '<span class="alloc-time-colon">:</span>' +
                    '<select id="allocEndMin" class="alloc-time-select" onchange="updateTimeFromSelectors()"></select>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="alloc-time-popover-footer">' +
                '<div class="alloc-time-current-text" id="allocTimePreview">当前: ' + currentAllocationConfig.workTimeStart + ' — ' + currentAllocationConfig.workTimeEnd + '</div>' +
                '<div class="alloc-popover-actions">' +
                  '<button type="button" class="alloc-popover-btn alloc-popover-btn-cancel" onclick="closeTimePickerPopover(event)">取消</button>' +
                  '<button type="button" class="alloc-popover-btn alloc-popover-btn-confirm" onclick="confirmTimePicker(event)">确定</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="alloc-sub-hint">超出工作时间的任务将进入【人工分配】待办池，由电销主管统一安排。</div>' +
        '</div>' +
      '</div>' +

      '<!-- 基础分配规则 -->' +
      '<div class="alloc-form-row">' +
        '<div class="alloc-form-label label-top-align"><span class="required">*</span>基础分配规则：</div>' +
        '<div class="alloc-form-content">' +
          '<div class="alloc-choice-cards alloc-base-choice-cards">' +
            radioHtml +
          '</div>' +
          '<div class="alloc-selection-summary" id="allocBaseRuleSummary">' +
            '<span class="alloc-summary-label">当前生效策略</span>' +
            '<strong>' + allocationRuleMeta[currentAllocationConfig.baseRule].title + '</strong>' +
            '<span>' + allocationRuleMeta[currentAllocationConfig.baseRule].desc + '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<!-- AI未履约试驾回访任务分配方式（F21） -->' +
      '<div class="alloc-form-row alloc-special-row">' +
        '<div class="alloc-form-label label-top-align"><span class="required">*</span>特定业务配置：</div>' +
        '<div class="alloc-form-content">' +
          '<div class="alloc-special-title">AI 未履约试驾任务处理方式</div>' +
          '<div class="alloc-special-note">仅适用于 AI 生成的未履约试驾回访任务，不影响普通线索的分配策略。</div>' +
          '<div class="alloc-choice-cards">' + unfulfilledModeHtml + '</div>' +
          '<div class="alloc-selection-summary alloc-selection-summary-special" id="allocUnfulfilledSummary">' +
            '<span class="alloc-summary-label">当前处理方式</span>' +
            '<strong>' + (currentAllocationConfig.unfulfilledTestDriveAssignMode === 'supervisor' ? '转试驾排程工单主管分配' : '按现有规则自动分配') + '</strong>' +
          '</div>' +
          '<div class="alloc-sub-hint">人工建单任务继续由原创建坐席负责；AI 建单任务按此配置处理。配置仅对保存后新生成的任务生效。</div>' +
        '</div>' +
      '</div>' +

      '<!-- R渠道分配 -->' +
      '<div class="alloc-form-row alloc-channel-section" style="margin-bottom:28px;">' +
        '<div class="alloc-form-label">R 渠道优先级：</div>' +
        '<div class="alloc-form-content">' +
          '<div class="alloc-channel-row">' +
            '<div class="alloc-channel-dropdown-container">' +
              '<div class="alloc-channel-input-box" id="allocChannelBox" onclick="toggleAllocChannelDropdown(event)">' +
                '<div class="alloc-channel-tags-wrap" id="allocChannelTagsWrap"></div>' +
                '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto;margin-left:6px;">' +
                  '<circle cx="11" cy="11" r="8"></circle>' +
                  '<line x1="21" y1="21" x2="16.65" y2="16.65"></line>' +
                '</svg>' +
              '</div>' +
              '<div class="alloc-channel-dropdown-menu" id="allocChannelMenu" onclick="event.stopPropagation()">' +
                '<div class="alloc-channel-menu-header">' +
                  '<input type="text" class="alloc-channel-search-input" id="allocChannelSearchInput" placeholder="搜索 R 渠道，例如 R10" oninput="filterAllocChannels(this.value)" />' +
                  '<div class="alloc-channel-quick-actions">' +
                    '<button type="button" class="alloc-channel-link-btn" onclick="clearAllocChannels(event)">清空</button>' +
                    '<button type="button" class="alloc-channel-link-btn" onclick="selectAllAllocChannels(event)">全选</button>' +
                  '</div>' +
                '</div>' +
                '<div class="alloc-channel-options-list" id="allocChannelOptionsList"></div>' +
              '</div>' +
            '</div>' +
            '<div class="alloc-channel-hint">可设置多个渠道的处理顺序，系统将按列表从上到下依次匹配，排在前面的渠道优先分配。</div>' +
            '<div class="alloc-channel-meta" id="allocChannelMeta"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<!-- 保存按钮 -->' +
      '<div class="alloc-form-row" style="margin-bottom:0">' +
        '<div class="alloc-form-label"></div>' +
        '<div class="alloc-form-content">' +
          '<button type="button" class="alloc-btn-save" onclick="saveAllocationConfig()">保存配置</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  initTimePickerSelectors();
  renderAllocChannelTags();
  renderAllocChannelOptions();
}

function selectBaseAllocationRule(ruleId) {
  currentAllocationConfig.baseRule = ruleId;
  var radios = document.querySelectorAll('input[name="baseAllocRule"]');
  radios.forEach(function(r) {
    r.checked = (r.value === ruleId);
  });
  var summary = document.getElementById('allocBaseRuleSummary');
  var meta = allocationRuleMeta[ruleId] || allocationRuleMeta.random;
  if (summary) {
    summary.innerHTML = '<span class="alloc-summary-label">当前生效策略</span><strong>' + meta.title + '</strong><span>' + meta.desc + '</span>';
  }
}

function selectUnfulfilledAssignmentMode(mode) {
  currentAllocationConfig.unfulfilledTestDriveAssignMode = mode === 'supervisor' ? 'supervisor' : 'autoRule';
  document.querySelectorAll('input[name="unfulfilledTestDriveAssignMode"]').forEach(function(radio) {
    radio.checked = radio.value === currentAllocationConfig.unfulfilledTestDriveAssignMode;
  });
  var summary = document.getElementById('allocUnfulfilledSummary');
  if (summary) {
    summary.innerHTML = '<span class="alloc-summary-label">当前处理方式</span><strong>' + (currentAllocationConfig.unfulfilledTestDriveAssignMode === 'supervisor' ? '转试驾排程工单主管分配' : '按现有规则自动分配') + '</strong>';
  }
}

// ==================== 时间选择浮层交互 ====================
function initTimePickerSelectors() {
  var sHour = document.getElementById('allocStartHour');
  var sMin = document.getElementById('allocStartMin');
  var eHour = document.getElementById('allocEndHour');
  var eMin = document.getElementById('allocEndMin');
  if (!sHour || !sMin || !eHour || !eMin) return;

  var hoursHtml = '';
  for (var h = 0; h < 24; h++) {
    var val = (h < 10 ? '0' : '') + h;
    hoursHtml += '<option value="' + val + '">' + val + ' 时</option>';
  }
  var minsHtml = '';
  for (var m = 0; m < 60; m += 5) {
    var valM = (m < 10 ? '0' : '') + m;
    minsHtml += '<option value="' + valM + '">' + valM + ' 分</option>';
  }
  minsHtml += '<option value="59">59 分</option>';

  sHour.innerHTML = hoursHtml;
  eHour.innerHTML = hoursHtml;
  sMin.innerHTML = minsHtml;
  eMin.innerHTML = minsHtml;

  syncTimeSelectorsFromInputs();
}

function syncTimeSelectorsFromInputs() {
  var sVal = document.getElementById('allocWorkTimeStart')?.value || currentAllocationConfig.workTimeStart || '09:00';
  var eVal = document.getElementById('allocWorkTimeEnd')?.value || currentAllocationConfig.workTimeEnd || '20:55';
  
  var sParts = sVal.split(':');
  var eParts = eVal.split(':');
  
  var sHour = document.getElementById('allocStartHour');
  var sMin = document.getElementById('allocStartMin');
  var eHour = document.getElementById('allocEndHour');
  var eMin = document.getElementById('allocEndMin');

  if (sHour && sParts[0]) sHour.value = sParts[0].padStart(2, '0');
  if (sMin && sParts[1]) {
    var sMinuteStr = sParts[1].padStart(2, '0');
    if (!Array.from(sMin.options).some(function(o){ return o.value === sMinuteStr; })) {
      sMin.insertAdjacentHTML('beforeend', '<option value="' + sMinuteStr + '">' + sMinuteStr + ' 分</option>');
    }
    sMin.value = sMinuteStr;
  }
  if (eHour && eParts[0]) eHour.value = eParts[0].padStart(2, '0');
  if (eMin && eParts[1]) {
    var eMinuteStr = eParts[1].padStart(2, '0');
    if (!Array.from(eMin.options).some(function(o){ return o.value === eMinuteStr; })) {
      eMin.insertAdjacentHTML('beforeend', '<option value="' + eMinuteStr + '">' + eMinuteStr + ' 分</option>');
    }
    eMin.value = eMinuteStr;
  }

  updateTimePreviewText();
}

function syncTimePickerFromInputs() {
  syncTimeSelectorsFromInputs();
}

function updateTimePreviewText() {
  var sHour = document.getElementById('allocStartHour')?.value || '09';
  var sMin = document.getElementById('allocStartMin')?.value || '00';
  var eHour = document.getElementById('allocEndHour')?.value || '20';
  var eMin = document.getElementById('allocEndMin')?.value || '55';
  var preview = document.getElementById('allocTimePreview');
  if (preview) {
    preview.textContent = '当前: ' + sHour + ':' + sMin + ' — ' + eHour + ':' + eMin;
  }
}

function updateTimeFromSelectors() {
  var sHour = document.getElementById('allocStartHour')?.value || '09';
  var sMin = document.getElementById('allocStartMin')?.value || '00';
  var eHour = document.getElementById('allocEndHour')?.value || '20';
  var eMin = document.getElementById('allocEndMin')?.value || '55';

  var sInp = document.getElementById('allocWorkTimeStart');
  var eInp = document.getElementById('allocWorkTimeEnd');
  if (sInp) sInp.value = sHour + ':' + sMin;
  if (eInp) eInp.value = eHour + ':' + eMin;

  updateTimePreviewText();
}

function toggleTimePickerPopover(e) {
  if (e) e.stopPropagation();
  var channelMenu = document.getElementById('allocChannelMenu');
  var channelBox = document.getElementById('allocChannelBox');
  if (channelMenu) channelMenu.classList.remove('show');
  if (channelBox) channelBox.classList.remove('active');

  var popover = document.getElementById('allocTimePopover');
  if (!popover) return;
  var isOpen = popover.classList.contains('show');
  if (isOpen) {
    popover.classList.remove('show');
  } else {
    syncTimeSelectorsFromInputs();
    popover.classList.add('show');
  }
}

function closeTimePickerPopover(e) {
  if (e) e.stopPropagation();
  var popover = document.getElementById('allocTimePopover');
  if (popover) popover.classList.remove('show');
}

function applyTimePreset(start, end, e) {
  if (e) e.stopPropagation();
  var sInp = document.getElementById('allocWorkTimeStart');
  var eInp = document.getElementById('allocWorkTimeEnd');
  if (sInp) sInp.value = start;
  if (eInp) eInp.value = end;
  currentAllocationConfig.workTimeStart = start;
  currentAllocationConfig.workTimeEnd = end;
  syncTimeSelectorsFromInputs();
}

function confirmTimePicker(e) {
  if (e) e.stopPropagation();
  updateTimeFromSelectors();
  var sInp = document.getElementById('allocWorkTimeStart');
  var eInp = document.getElementById('allocWorkTimeEnd');
  if (sInp) currentAllocationConfig.workTimeStart = sInp.value;
  if (eInp) currentAllocationConfig.workTimeEnd = eInp.value;
  closeTimePickerPopover();
  showToast('工作时间已设定为 ' + currentAllocationConfig.workTimeStart + ' — ' + currentAllocationConfig.workTimeEnd, true);
}

function validateTimeFormat(input, fallback) {
  if (!input) return;
  var val = (input.value || '').trim();
  var match = val.match(/^([01]?[0-9]|2[0-3]):([0-5]?[0-9])$/);
  if (!match) {
    input.value = fallback;
  } else {
    var h = match[1].padStart(2, '0');
    var m = match[2].padStart(2, '0');
    input.value = h + ':' + m;
  }
  syncTimeSelectorsFromInputs();
}

// ==================== R渠道多选与优先级交互 ====================
function renderAllocChannelTags() {
  var wrap = document.getElementById('allocChannelTagsWrap');
  if (!wrap) return;

  var channels = currentAllocationConfig.selectedChannels || [];
  var meta = document.getElementById('allocChannelMeta');
  if (meta) {
    meta.innerHTML = channels.length ? '<span class="alloc-channel-count">已选 ' + channels.length + ' 个渠道</span><span>按编号顺序依次匹配，序号越小优先级越高</span>' : '<span class="alloc-channel-count is-empty">尚未选择渠道</span><span>建议至少选择一个渠道，系统将按顺序匹配</span>';
  }
  if (channels.length === 0) {
    wrap.innerHTML = '<span class="alloc-channel-placeholder">请选择R渠道</span>';
    return;
  }

  wrap.innerHTML = channels.map(function(ch, idx) {
    return '<span class="alloc-channel-chip">' +
      '<span class="alloc-channel-chip-index">' + (idx + 1) + '</span>' +
      ch +
      '<span class="alloc-channel-chip-del" onclick="removeAllocChannelTag(\'' + ch + '\', event)" title="移除此优先级渠道">×</span>' +
    '</span>';
  }).join('');
}

function renderAllocChannelOptions(query) {
  var list = document.getElementById('allocChannelOptionsList');
  if (!list) return;

  var q = (query || '').trim().toUpperCase();
  var available = currentAllocationConfig.availableChannels || [];
  var selected = currentAllocationConfig.selectedChannels || [];

  var filtered = available.filter(function(ch) {
    return !q || ch.toUpperCase().indexOf(q) > -1;
  });

  if (filtered.length === 0) {
    list.innerHTML = '<div style="padding:10px 14px;color:#94a3b8;font-size:12px;text-align:center">未找到匹配渠道</div>';
    return;
  }

  list.innerHTML = filtered.map(function(ch) {
    var selIdx = selected.indexOf(ch);
    var isSel = selIdx > -1;
    return '<div class="alloc-channel-option ' + (isSel ? 'selected' : '') + '" onclick="toggleAllocChannel(\'' + ch + '\', event)">' +
      '<div class="alloc-channel-opt-left">' +
        '<span class="alloc-channel-checkbox">' + (isSel ? '✓' : '') + '</span>' +
        '<span>' + ch + '</span>' +
      '</div>' +
      (isSel ? '<span class="alloc-channel-rank-badge">优先级 ' + (selIdx + 1) + '</span>' : '') +
    '</div>';
  }).join('');
}

function toggleAllocChannel(channel, e) {
  if (e) e.stopPropagation();
  var selected = currentAllocationConfig.selectedChannels || [];
  var idx = selected.indexOf(channel);
  if (idx > -1) {
    selected.splice(idx, 1);
  } else {
    selected.push(channel);
  }
  currentAllocationConfig.selectedChannels = selected;
  renderAllocChannelTags();
  var q = document.getElementById('allocChannelSearchInput')?.value || '';
  renderAllocChannelOptions(q);
}

function removeAllocChannelTag(channel, e) {
  if (e) e.stopPropagation();
  var selected = currentAllocationConfig.selectedChannels || [];
  var idx = selected.indexOf(channel);
  if (idx > -1) {
    selected.splice(idx, 1);
    currentAllocationConfig.selectedChannels = selected;
    renderAllocChannelTags();
    var q = document.getElementById('allocChannelSearchInput')?.value || '';
    renderAllocChannelOptions(q);
  }
}

function clearAllocChannels(e) {
  if (e) e.stopPropagation();
  currentAllocationConfig.selectedChannels = [];
  renderAllocChannelTags();
  var q = document.getElementById('allocChannelSearchInput')?.value || '';
  renderAllocChannelOptions(q);
}

function selectAllAllocChannels(e) {
  if (e) e.stopPropagation();
  currentAllocationConfig.selectedChannels = currentAllocationConfig.availableChannels.slice();
  renderAllocChannelTags();
  var q = document.getElementById('allocChannelSearchInput')?.value || '';
  renderAllocChannelOptions(q);
}

function filterAllocChannels(val) {
  renderAllocChannelOptions(val);
}

function toggleAllocChannelDropdown(e) {
  if (e) e.stopPropagation();
  closeTimePickerPopover();

  var menu = document.getElementById('allocChannelMenu');
  var box = document.getElementById('allocChannelBox');
  if (!menu || !box) return;
  var isOpen = menu.classList.contains('show');
  if (isOpen) {
    menu.classList.remove('show');
    box.classList.remove('active');
  } else {
    menu.classList.add('show');
    box.classList.add('active');
    var sInp = document.getElementById('allocChannelSearchInput');
    if (sInp) {
      sInp.value = '';
      renderAllocChannelOptions('');
      setTimeout(function(){ sInp.focus(); }, 50);
    }
  }
}

function saveAllocationConfig() {
  var btn = document.querySelector('.alloc-btn-save');
  if (btn) {
    btn.classList.add('is-saving');
    btn.innerHTML = '<svg style="width:14px;height:14px;margin-right:6px;animation:spin 1s linear infinite;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle><path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round"></path></svg>保存中...';
  }

  var startVal = document.getElementById('allocWorkTimeStart')?.value.trim() || '09:00';
  var endVal = document.getElementById('allocWorkTimeEnd')?.value.trim() || '20:55';
  currentAllocationConfig.workTimeStart = startVal;
  currentAllocationConfig.workTimeEnd = endVal;
  var checkedRadio = document.querySelector('input[name="baseAllocRule"]:checked');
  if (checkedRadio) {
    currentAllocationConfig.baseRule = checkedRadio.value;
  }
  var checkedUnfulfilledMode = document.querySelector('input[name="unfulfilledTestDriveAssignMode"]:checked');
  if (checkedUnfulfilledMode) {
    currentAllocationConfig.unfulfilledTestDriveAssignMode = checkedUnfulfilledMode.value === 'supervisor' ? 'supervisor' : 'autoRule';
  }

  setTimeout(function() {
    if (btn) {
      btn.classList.remove('is-saving');
      btn.innerHTML = '保存配置';
    }
    showToast('分配规则已保存', true);
  }, 350);
}

// 点击页面其他位置自动收起下拉框与浮层
document.addEventListener('click', function(e) {
  var channelContainer = document.querySelector('.alloc-channel-dropdown-container');
  if (channelContainer && !channelContainer.contains(e.target)) {
    var menu = document.getElementById('allocChannelMenu');
    var box = document.getElementById('allocChannelBox');
    if (menu) menu.classList.remove('show');
    if (box) box.classList.remove('active');
  }
  var timeWrap = document.getElementById('allocTimePickerWrap');
  if (timeWrap && !timeWrap.contains(e.target)) {
    var timePopover = document.getElementById('allocTimePopover');
    if (timePopover) timePopover.classList.remove('show');
  }
});

function renderScheduleManagementPage() {
  var page = document.getElementById('scheduleManagementPage');
  var daysInMonth = new Date(currentScheduleYear, currentScheduleMonth, 0).getDate();
  var today = new Date();
  var isCurrentMonth = today.getFullYear() === currentScheduleYear && today.getMonth() + 1 === currentScheduleMonth;
  var dayHeaders = '';
  for (var d = 1; d <= daysInMonth; d++) {
    var isToday = isCurrentMonth && d === today.getDate();
    dayHeaders += '<th style="min-width:52px;text-align:center;padding:8px 4px;font-weight:600;font-size:13px;' + (isToday ? 'background:#e6f7ff;color:#1890ff' : '') + '">' + d + (isToday ? '<div style="font-size:10px">今</div>' : '') + '</th>';
  }
  var previousSeatFilter = document.getElementById('scheduleSeatFilter')?.value || '';
  var seatOptions = seatData.filter(function(s){return s.status !== '离岗'}).map(function(s){return '<option value="' + escapeSmsHtml(s.account + ' ' + s.name) + '"></option>'}).join('');
  var shiftLegend = shiftTypes.map(function(s){return '<span class="schedule-legend-item"><span class="schedule-legend-swatch" style="background:' + s.color + '"></span>' + s.name + ' (' + s.time + ')</span>'}).join('');
  page.innerHTML = '<div class="page-hero"><div><div class="page-title">排班管理</div><div class="page-desc">管理坐席月度排班表，支持按月份查看、点击日期单元格排班、班次管理和Excel导入导出。</div></div><div class="summary-strip"><div class="summary-card"><div class="summary-label">值班月份</div><div class="summary-value" style="font-size:18px">' + currentScheduleYear + '年' + currentScheduleMonth + '月</div></div><div class="summary-card"><div class="summary-label">应排班天数</div><div class="summary-value">' + daysInMonth + '</div></div><div class="summary-card"><div class="summary-label">早班</div><div class="summary-value" style="color:#1890ff">' + shiftTypes[0].time + '</div></div><div class="summary-card"><div class="summary-label">中班</div><div class="summary-value" style="color:#52c41a">' + shiftTypes[1].time + '</div></div><div class="summary-card"><div class="summary-label">晚班</div><div class="summary-value" style="color:#722ed1">' + shiftTypes[2].time + '</div></div></div></div>' +
    '<div class="filter-row"></div>' +
    '<div style="margin-bottom:12px;display:flex;gap:16px;align-items:center;padding:12px 16px;background:#fafafa;border-radius:8px;flex-wrap:wrap"><span style="font-size:13px;color:#595959">图例：</span>' + shiftLegend + '<span style="display:inline-flex;align-items:center;gap:6px;font-size:13px"><span style="width:20px;height:20px;border-radius:4px;background:#f5f5f5;border:1px solid #d9d9d9;display:inline-block"></span>休息</span><div style="flex:1"></div><span style="font-size:12px;color:#8c8c8c">提示：点击日期单元格可快速切换班次</span></div>' +
    '<div class="card"><div class="schedule-table-scroll"><table class="data-table" style="min-width:1200px"><thead><tr style="background:#fafafa"><th style="width:50px;text-align:center">序号</th><th style="min-width:100px">坐席账号</th><th style="min-width:100px">姓名</th><th style="min-width:80px;text-align:center">业绩评分</th><th style="min-width:90px;text-align:center">值班月份</th>' + dayHeaders + '</tr></thead><tbody id="scheduleTableBody"></tbody></table></div></div>';
  var filter = page.querySelector('.filter-row');
  if (filter) {
    filter.classList.add('schedule-filter');
    filter.innerHTML = '<div class="schedule-filter-heading">筛选查询</div><div class="schedule-filter-grid"><label class="schedule-filter-field">值班月份<input type="month" class="form-input" id="scheduleMonthPicker" value="' + currentScheduleYear + '-' + String(currentScheduleMonth).padStart(2, '0') + '" onchange="changeScheduleMonth(this.value)"></label><label class="schedule-filter-field">坐席账号或姓名<input type="search" class="form-input" id="scheduleSeatFilter" list="scheduleSeatOptions" value="' + escapeSmsHtml(previousSeatFilter) + '" placeholder="输入账号或姓名" oninput="applyScheduleFilter()" onkeydown="if(event.key===&quot;Enter&quot;)applyScheduleFilter()"><datalist id="scheduleSeatOptions">' + seatOptions + '</datalist></label><div class="schedule-filter-actions"><button class="btn-primary" type="button" onclick="applyScheduleFilter()">查询</button><button class="btn-secondary" type="button" onclick="resetScheduleFilter()">重置</button></div><div class="schedule-toolbar-actions"><button class="btn-secondary" type="button" onclick="openShiftManagement()">班次管理</button><button class="btn-secondary" type="button" onclick="openScheduleImport()">导入排班</button><button class="btn-secondary" type="button" onclick="exportScheduleWorkbook()">导出排班</button></div></div>';
  }
  var legend = filter?.nextElementSibling;
  if (legend) legend.classList.add('schedule-legend');
  var tableCard = page.querySelector('.card:last-child');
  if (tableCard) { tableCard.classList.add('schedule-table-card'); tableCard.insertAdjacentHTML('afterbegin', '<div class="schedule-table-heading">月度排班表 <span id="scheduleResultCount"></span><span class="schedule-table-hint">横向滚动查看整月 · 点击班次切换</span></div>'); tableCard.insertAdjacentHTML('beforeend', '<div class="schedule-pagination" id="schedulePagination"></div>'); }
  renderScheduleTable();
}

function renderScheduleTable() {
  var tbody = document.getElementById('scheduleTableBody');
  if (!tbody) return;
  var daysInMonth = new Date(currentScheduleYear, currentScheduleMonth, 0).getDate();
  var seatFilter = (document.getElementById('scheduleSeatFilter')?.value || '').trim().toLowerCase();
  var seats = seatData.filter(function(seat) { return seat.status !== '离岗' && (!seatFilter || (seat.account + ' ' + seat.name).toLowerCase().includes(seatFilter)); });
  var pageCount = Math.max(1, Math.ceil(seats.length / schedulePageSize));
  schedulePageIndex = Math.max(1, Math.min(schedulePageIndex, pageCount));
  var pageStart = (schedulePageIndex - 1) * schedulePageSize;
  var visibleSeats = seats.slice(pageStart, pageStart + schedulePageSize);
  var today = new Date();
  var isCurrentMonth = today.getFullYear() === currentScheduleYear && today.getMonth() + 1 === currentScheduleMonth;
  var count = document.getElementById('scheduleResultCount');
  if (count) count.textContent = '共 ' + seats.length + ' 位坐席';
  tbody.innerHTML = visibleSeats.map(function(seat, i) {
    var dayCells = '';
    for (var d = 1; d <= daysInMonth; d++) {
      var shift = (currentScheduleData[seat.account] && currentScheduleData[seat.account][d]) || '休息';
      var isToday = isCurrentMonth && d === today.getDate();
      var shiftInfo = shiftTypes.find(function(s){return s.name === shift});
      var bgColor = shiftInfo ? shiftInfo.color : '#f5f5f5';
      var textColor = shiftInfo ? '#334155' : '#64748b';
      dayCells += '<td class="schedule-day-cell" style="padding:4px;text-align:center' + (isToday ? ';box-shadow:inset 0 0 0 2px #1890ff' : '') + '" title="' + seat.name + ' ' + d + '日 ' + shift + '"><button type="button" class="schedule-shift-badge" data-schedule-account="' + seat.account + '" data-schedule-day="' + d + '" aria-label="' + seat.name + ' ' + d + '日 ' + shift + '，点击切换班次" style="background:' + bgColor + ';color:' + textColor + '" onclick="toggleScheduleDay(\'' + seat.account + '\',' + d + ')">' + (shift === '休息' ? '休' : shift.substring(0,1)) + '</button></td>';
    }
    var scoreColor = seat.score >= 90 ? '#52c41a' : seat.score >= 80 ? '#1890ff' : '#faad14';
    return '<tr><td style="text-align:center;color:#8c8c8c">' + (pageStart+i+1) + '</td><td><strong>' + escapeSmsHtml(seat.account) + '</strong></td><td>' + escapeSmsHtml(seat.name) + '</td><td style="text-align:center"><span style="font-weight:600;color:' + scoreColor + '">' + seat.score + '</span></td><td style="text-align:center;color:#8c8c8c;font-size:13px">' + currentScheduleMonth + '月</td>' + dayCells + '</tr>';
  }).join('');
  if (!visibleSeats.length) tbody.innerHTML = '<tr><td class="schedule-empty" colspan="' + (daysInMonth + 5) + '">未找到匹配的坐席，请调整账号或姓名后重试</td></tr>';
  var pagination = document.getElementById('schedulePagination');
  if (pagination) {
    pagination.classList.add('prototype-pagination');
    pagination.innerHTML = '<span class="schedule-page-summary prototype-pagination-summary">共 ' + seats.length + ' 条记录，当前第 ' + schedulePageIndex + ' / ' + pageCount + ' 页</span><div class="prototype-pagination-controls">' +
      '<select class="prototype-pagination-select" aria-label="每页显示条数" onchange="changeSchedulePageSize(this.value)">' + [5, 10, 20, 50].map(function (size) { return '<option value="' + size + '"' + (schedulePageSize === size ? ' selected' : '') + '>每页 ' + size + ' 条</option>'; }).join('') + '</select>' +
      '<button type="button" class="schedule-page-btn prototype-pagination-arrow" onclick="changeSchedulePage(-1)"' + (schedulePageIndex === 1 ? ' disabled' : '') + ' aria-label="上一页"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>' +
      '<select class="prototype-pagination-select" aria-label="选择页码" onchange="selectSchedulePage(this.value)">' + Array.from({ length: pageCount }, function (_, index) { var p = index + 1; return '<option value="' + p + '"' + (p === schedulePageIndex ? ' selected' : '') + '>第 ' + p + ' 页</option>'; }).join('') + '</select>' +
      '<button type="button" class="schedule-page-btn prototype-pagination-arrow" onclick="changeSchedulePage(1)"' + (schedulePageIndex === pageCount ? ' disabled' : '') + ' aria-label="下一页"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></button></div>';
  }
}

function applyScheduleFilter() { schedulePageIndex = 1; renderScheduleTable(); }
function resetScheduleFilter() { document.getElementById('scheduleSeatFilter').value = ''; applyScheduleFilter(); }
function changeSchedulePage(offset) { schedulePageIndex += offset; renderScheduleTable(); }
function selectSchedulePage(value) { schedulePageIndex = Number(value) || 1; renderScheduleTable(); }
function changeSchedulePageSize(value) { schedulePageSize = Number(value) || 20; schedulePageIndex = 1; renderScheduleTable(); }

function changeScheduleMonth(value) {
  if (!value) return;
  var parts = value.split('-').map(Number);
  currentScheduleYear = parts[0];
  currentScheduleMonth = parts[1];
  var monthKey = currentScheduleYear + '-' + currentScheduleMonth;
  currentScheduleData = scheduleMonthCache[monthKey] || (scheduleMonthCache[monthKey] = generateScheduleData(currentScheduleYear, currentScheduleMonth));
  renderScheduleManagementPage();
  showToast('已切换到' + currentScheduleYear + '年' + currentScheduleMonth + '月', true);
}

function toggleScheduleDay(account, day) {
  var current = (currentScheduleData[account] && currentScheduleData[account][day]) || '休息';
  var allOptions = shiftTypes.map(function(s){return s.name}).concat(['休息']);
  var currentIdx = allOptions.indexOf(current);
  var nextIdx = (currentIdx + 1) % allOptions.length;
  if (!currentScheduleData[account]) currentScheduleData[account] = {};
  currentScheduleData[account][day] = allOptions[nextIdx];
  var currentCell = document.querySelector('#scheduleTableBody [data-schedule-account="' + account + '"][data-schedule-day="' + day + '"]');
  if (currentCell) {
    var shiftInfo = shiftTypes.find(function(s){ return s.name === allOptions[nextIdx]; });
    currentCell.textContent = allOptions[nextIdx] === '休息' ? '休' : allOptions[nextIdx].charAt(0);
    currentCell.style.background = shiftInfo ? shiftInfo.color : '#f1f5f9';
    currentCell.style.color = shiftInfo ? '#fff' : '#64748b';
    currentCell.setAttribute('aria-label', account + '，' + day + '日，' + allOptions[nextIdx] + '，点击切换班次');
    currentCell.parentElement.title = account + ' ' + day + '日 ' + allOptions[nextIdx];
  } else renderScheduleTable();
}

function openShiftManagement() {
  var existing = document.getElementById('scheduleShiftModal');
  if (existing) existing.remove();
  var overlay = document.createElement('div');
  overlay.className = 'modal-overlay show';
  overlay.id = 'scheduleShiftModal';
  overlay.innerHTML = '<div class="modal-card schedule-modal-card"><div class="modal-header"><div class="modal-title">班次管理</div><button type="button" class="modal-close" onclick="closeScheduleModal(\'scheduleShiftModal\')" aria-label="关闭">×</button></div><div class="modal-body"><p class="schedule-modal-note">调整班次时间后，排班表中的班次名称及图例会同步更新。</p>' + shiftTypes.map(function(shift, index) { return '<label class="schedule-shift-row"><span class="schedule-legend-swatch" style="background:' + shift.color + '"></span><strong>' + shift.name + '</strong><input type="time" class="form-input" id="shiftStart' + index + '" value="' + shift.time.split('-')[0] + '"><span>至</span><input type="time" class="form-input" id="shiftEnd' + index + '" value="' + shift.time.split('-')[1] + '"></label>'; }).join('') + '</div><div class="modal-footer"><button type="button" class="btn-secondary" onclick="closeScheduleModal(\'scheduleShiftModal\')">取消</button><button type="button" class="btn-primary" onclick="saveShiftManagement()">保存</button></div></div>';
  overlay.addEventListener('click', function(event) { if (event.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
}

function closeScheduleModal(id) { document.getElementById(id)?.remove(); }

function saveShiftManagement() {
  var values = shiftTypes.map(function(_, index) { return [document.getElementById('shiftStart' + index).value, document.getElementById('shiftEnd' + index).value]; });
  if (values.some(function(pair) { return !pair[0] || !pair[1] || pair[0] >= pair[1]; })) { showToast('请填写有效的班次起止时间', false); return; }
  values.forEach(function(pair, index) { shiftTypes[index].time = pair.join('-'); });
  closeScheduleModal('scheduleShiftModal');
  renderScheduleManagementPage();
  showToast('班次时间已更新', true);
}

function exportScheduleWorkbook() {
  var days = new Date(currentScheduleYear, currentScheduleMonth, 0).getDate();
  var columns = Array.from({ length: days }, function(_, index) { return '<th>' + (index + 1) + '</th>'; }).join('');
  var rows = seatData.filter(function(seat) { return seat.status !== '离岗'; }).map(function(seat) {
    var cells = Array.from({ length: days }, function(_, index) { return '<td>' + ((currentScheduleData[seat.account] || {})[index + 1] || '休息') + '</td>'; }).join('');
    return '<tr><td>' + escapeSmsHtml(seat.account) + '</td><td>' + escapeSmsHtml(seat.name) + '</td>' + cells + '</tr>';
  }).join('');
  var html = '<html><head><meta charset="utf-8"></head><body><table><thead><tr><th>坐席账号</th><th>姓名</th>' + columns + '</tr></thead><tbody>' + rows + '</tbody></table></body></html>';
  var link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff', html], { type: 'application/vnd.ms-excel;charset=utf-8' }));
  link.download = '坐席排班_' + currentScheduleYear + '-' + String(currentScheduleMonth).padStart(2, '0') + '.xls';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(function() { URL.revokeObjectURL(link.href); }, 1000);
}

function openScheduleImport() {
  var existing = document.getElementById('scheduleImportModal');
  if (existing) existing.remove();
  var overlay = document.createElement('div');
  overlay.className = 'modal-overlay show';
  overlay.id = 'scheduleImportModal';
  overlay.innerHTML = '<div class="modal-card schedule-modal-card"><div class="modal-header"><div class="modal-title">导入排班</div><button type="button" class="modal-close" onclick="closeScheduleModal(\'scheduleImportModal\')" aria-label="关闭">×</button></div><div class="modal-body"><p class="schedule-modal-note">先导出当前月份的 Excel 排班表，修改日期对应的班次，再导入该 .xls 文件。可填写早班、中班、晚班或休息；仅更新已存在的坐席。</p><label class="schedule-import-field">选择排班文件<input type="file" id="scheduleImportFile" accept=".xls,.html,.htm" /></label><div class="schedule-modal-note">当前导入适用于本页导出的 Excel 97-2003（.xls）表格。</div></div><div class="modal-footer"><button type="button" class="btn-secondary" onclick="closeScheduleModal(\'scheduleImportModal\')">取消</button><button type="button" class="btn-primary" onclick="importScheduleWorkbook()">确认导入</button></div></div>';
  overlay.addEventListener('click', function(event) { if (event.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
}

function importScheduleWorkbook() {
  var file = document.getElementById('scheduleImportFile')?.files[0];
  if (!file) { showToast('请选择排班文件', false); return; }
  file.text().then(function(source) {
    var parsed = new DOMParser().parseFromString(source, 'text/html');
    var rows = Array.from(parsed.querySelectorAll('table tr'));
    var headers = rows.shift()?.querySelectorAll('th,td');
    if (!headers || headers[0]?.textContent.trim() !== '坐席账号' || headers[1]?.textContent.trim() !== '姓名') throw new Error('文件表头不符合排班模板');
    var days = new Date(currentScheduleYear, currentScheduleMonth, 0).getDate();
    if (headers.length !== days + 2 || Array.from(headers).slice(2).some(function(cell, index) { return cell.textContent.trim() !== String(index + 1); })) throw new Error('文件日期列与当前月份不一致');
    var validShifts = shiftTypes.map(function(shift) { return shift.name; }).concat(['休息']);
    var changes = [];
    rows.forEach(function(row) {
      var cells = Array.from(row.querySelectorAll('td,th')).map(function(cell) { return cell.textContent.trim(); });
      var seat = seatData.find(function(item) { return item.account === cells[0] && item.status !== '离岗'; });
      if (!seat) return;
      for (var day = 1; day <= days; day++) {
        var value = cells[day + 1];
        if (!validShifts.includes(value)) throw new Error(seat.name + '第' + day + '日的班次无效');
        changes.push({ account: seat.account, day: day, value: value });
      }
    });
    if (!changes.length) throw new Error('文件中没有可导入的坐席');
    changes.forEach(function(change) { currentScheduleData[change.account][change.day] = change.value; });
    closeScheduleModal('scheduleImportModal');
    renderScheduleTable();
    showToast('已导入 ' + new Set(changes.map(function(change) { return change.account; })).size + ' 位坐席的排班', true);
  }).catch(function(error) { showToast(error.message || '导入失败，请检查文件格式', false); });
}

registerUiActionCallback('scheduling-tab-switch', function(tab) {
  switchSchedulingTab(tab);
});

// 坐席维护字段以运营确认的“编辑坐席”表单为准。
(function () {
  const renderSeatManagementPageBase = renderSeatManagementPage;

  function seatModalMarkup() {
    return '<div class="modal-card" style="width:680px"><div class="modal-header"><div class="modal-title" id="seatModalTitle">新增坐席</div><button class="modal-close" onclick="closeSeatModal()">×</button></div><div class="modal-body"><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px 20px"><div class="form-group"><label class="form-label">坐席账号</label><input class="form-input" id="seatFormAccount" placeholder="请输入坐席账号" /></div><div class="form-group"><label class="form-label">坐席名称</label><input class="form-input" id="seatFormName" placeholder="请输入坐席名称" /></div><div class="form-group"><label class="form-label">AliCti工号</label><input class="form-input" id="seatFormAliCti" placeholder="请输入 AliCti 工号" /><div class="form-hint">用于关联 AliCti 外呼坐席，需保持唯一。</div></div><div class="form-group"><label class="form-label"><span style="color:#ff4d4f">*</span> 技能值</label><select class="form-select" id="seatFormSkillValue"><option value="">请选择技能值</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option></select><div class="form-hint">数值越大，技能值越大</div></div><div class="form-group"><label class="form-label"><span style="color:#ff4d4f">*</span> 业绩评分</label><input class="form-input" id="seatFormScore" type="number" min="1" max="100" step="1" placeholder="输入值，正整数" /><div class="form-hint">正整数，1-100分。</div></div><div class="form-group"><label class="form-label"><span style="color:#ff4d4f">*</span> 当日任务最大接收量</label><input class="form-input" id="seatFormDailyMax" type="number" min="1" step="1" placeholder="输入值，正整数" /><div class="form-hint">包含当天新增任务量＋继续跟进任务量</div></div><div class="form-group"><label class="form-label"><span style="color:#ff4d4f">*</span> 当日新任务最小接收量</label><input class="form-input" id="seatFormDailyMin" type="number" min="1" step="1" placeholder="输入值，正整数" /><div class="form-hint">坐席保底接待新增任务量</div></div><div class="form-group"><label class="form-label">企微员工号</label><input class="form-input" id="seatFormWechatId" placeholder="请输入企微员工号" /></div><div class="form-group"><label class="form-label"><span style="color:#ff4d4f">*</span> 所属团队</label><select class="form-select" id="seatFormTeam"><option value="">请选择所属团队</option><option value="电销一组">电销一组</option><option value="电销二组">电销二组</option><option value="电销三组">电销三组</option></select></div><div class="form-group" style="grid-column:1 / -1"><label class="form-label"><span style="color:#ff4d4f">*</span> 状态</label><select class="form-select" id="seatFormStatus"><option value="在岗">在岗</option><option value="休息">休息</option><option value="离岗">离岗</option></select></div></div></div><div class="modal-footer"><button class="btn-secondary" onclick="closeSeatModal()">取消</button><button class="btn-primary" onclick="saveSeat()">保存</button></div></div>';
  }

  function setSeatForm(seat) {
    document.getElementById('seatFormAccount').value = seat?.account || '';
    document.getElementById('seatFormName').value = seat?.name || '';
    document.getElementById('seatFormAliCti').value = seat?.aliCtiEmployeeId || '';
    document.getElementById('seatFormSkillValue').value = seat?.skillValue || (seat?.skillLevel === '高级' ? '5' : seat?.skillLevel === '中级' ? '3' : seat?.skillLevel === '初级' ? '1' : '');
    document.getElementById('seatFormScore').value = seat?.score || '';
    document.getElementById('seatFormDailyMax').value = seat?.dailyMax || '';
    document.getElementById('seatFormDailyMin').value = seat?.dailyMin || '';
    document.getElementById('seatFormWechatId').value = seat ? (seat.wechatEmployeeId || ('WX' + seat.account)) : '';
    document.getElementById('seatFormTeam').value = seat?.team || '';
    document.getElementById('seatFormStatus').value = (seat?.status === '离岗' || seat?.status === '停用') ? '离岗' : '在岗';
  }

  function setSeatFormMode(isEditing) {
    const modal = document.getElementById('seatModal');
    if (!modal) return;
    modal.dataset.mode = isEditing ? 'edit' : 'create';
    ['seatFormAccount', 'seatFormName', 'seatFormWechatId'].forEach(function (id) {
      const field = document.getElementById(id);
      if (!field) return;
      field.readOnly = isEditing;
      field.classList.toggle('is-autofill-readonly', isEditing);
      const group = field.closest('.form-group');
      let hint = group.querySelector('.seat-autofill-hint');
      if (isEditing && !hint) {
        hint = document.createElement('div');
        hint.className = 'form-hint form-autofill-hint seat-autofill-hint';
        hint.textContent = '由坐席基础资料自动回填，暂不支持修改。';
        group.appendChild(hint);
      }
      if (!isEditing) hint?.remove();
    });
    const skill = document.getElementById('seatFormSkillValue');
    if (skill && skill.options.length < 11) {
      for (let value = 6; value <= 10; value += 1) skill.insertAdjacentHTML('beforeend', '<option value="' + value + '">' + value + '</option>');
    }
    if (skill) skill.closest('.form-group').querySelector('.form-hint').textContent = '技能值范围为 1–10，数值越高代表可承接的业务复杂度越高。';
    const score = document.getElementById('seatFormScore');
    const dailyMax = document.getElementById('seatFormDailyMax');
    const dailyMin = document.getElementById('seatFormDailyMin');
    [score, dailyMax, dailyMin].forEach(function (field) {
      if (!field) return;
      field.type = 'text';
      field.inputMode = 'numeric';
      field.removeAttribute('max');
      field.oninput = function () { this.value = this.value.replace(/\D/g, ''); };
    });
    if (score) score.closest('.form-group').querySelector('.form-hint').textContent = '仅支持正整数；未填写时默认按 100 分计算。';
    if (dailyMax) dailyMax.closest('.form-group').querySelector('.form-hint').textContent = '当天可接收的任务总量，包含新增任务及继续跟进任务。';
    if (dailyMin) dailyMin.closest('.form-group').querySelector('.form-hint').textContent = '当天需保障接收的新增任务下限。';
    const team = document.getElementById('seatFormTeam');
    if (team) team.closest('.form-group').querySelector('.form-label').innerHTML = '<span style="color:#ff4d4f">*</span> 所属团队';
  }

  renderSeatManagementPage = function () {
    renderSeatManagementPageBase();
    const overlay = document.getElementById('seatModal');
    if (overlay) {
      overlay.innerHTML = seatModalMarkup();
      overlay.querySelector('.modal-card')?.classList.replace('modal-card', 'modal');
      overlay.querySelector('.modal')?.classList.add('seat-form-modal');
      const aliCtiInput = overlay.querySelector('#seatFormAliCti');
      if (aliCtiInput && aliCtiInput.tagName !== 'SELECT') {
        const aliCtiSelect = document.createElement('select');
        aliCtiSelect.className = 'form-select';
        aliCtiSelect.id = 'seatFormAliCti';
        aliCtiSelect.innerHTML = renderAliCtiSeatOptions();
        aliCtiInput.replaceWith(aliCtiSelect);
        const hint = aliCtiSelect.parentElement.querySelector('.form-hint');
        if (hint) hint.textContent = '数据来源于 AliCti 座席列表；已关联工号会置灰不可选。';
      }
    }
    if (!document.getElementById('seat-form-modal-css')) document.head.insertAdjacentHTML('beforeend', '<style id="seat-form-modal-css">#seatModal .seat-form-modal{width:min(680px,calc(100vw - 48px));max-height:86vh;display:flex;flex-direction:column;overflow:hidden;border-radius:12px;background:#fff}#seatModal .seat-form-modal .modal-body{flex:1;overflow-y:auto;padding:22px 28px}#seatModal .seat-form-modal .modal-body>div{grid-template-columns:1fr!important;gap:14px!important}#seatModal .seat-form-modal .form-group{margin:0}#seatModal .seat-form-modal .modal-footer{flex:0 0 auto;padding:14px 28px;background:#fff}#seatModal .seat-form-modal .form-hint{line-height:1.5}#seatModal .seat-form-modal .form-input,#seatModal .seat-form-modal .form-select{width:100%!important;box-sizing:border-box!important;height:38px!important;padding:0 12px!important;border:1px solid #d9d9d9!important;border-radius:6px!important;font-size:13px!important;color:#1e293b!important;background-color:#fff!important;outline:none!important}#seatModal .seat-form-modal .form-input.is-autofill-readonly,#seatModal .seat-form-modal .form-select.is-autofill-readonly{background-color:#f6f8fb!important;border-color:#dce4ef!important;color:#64748b!important}</style>');
    document.getElementById('seatFormEnabled')?.addEventListener('change', function () { setEnabled(this.checked); });
  };

  var candidatePool = [
    { account: '1005649', name: '张伟' },
    { account: '1005650', name: '李娜' },
    { account: '1005651', name: '王强' },
    { account: '1005652', name: '陈杰' },
    { account: '1005653', name: '刘洋' },
    { account: '1005654', name: '黄勇' },
    { account: '1005655', name: '周明' }
  ];
  var selectedNewCandidateAccounts = [];

  window.closeNewSeatModal = function () {
    const modal = document.getElementById('newSeatModal');
    if (modal) modal.remove();
  };

  window.toggleAllLeftCandidates = function (mainCheckbox) {
    const checkboxes = document.querySelectorAll('.transfer-left-cb');
    checkboxes.forEach(function (cb) { cb.checked = mainCheckbox.checked; });
  };

  window.transferLeftToRight = function () {
    const checked = document.querySelectorAll('.transfer-left-cb:checked');
    if (!checked.length) return;
    checked.forEach(function (cb) {
      const acc = cb.value;
      if (!selectedNewCandidateAccounts.includes(acc)) {
        selectedNewCandidateAccounts.push(acc);
      }
    });
    window.renderTransferPanels();
    window.DccUI?.clearFieldError('#transferLeftList');
  };

  window.removeFromRightPanel = function (acc) {
    selectedNewCandidateAccounts = selectedNewCandidateAccounts.filter(function (a) { return a !== acc; });
    window.renderTransferPanels();
  };

  window.renderTransferPanels = function () {
    document.getElementById('newSeatModal')?.setAttribute('data-ux-selected-accounts', selectedNewCandidateAccounts.slice().sort().join(','));
    const leftSearch = (document.getElementById('transferLeftSearch')?.value || '').trim().toLowerCase();
    const rightSearch = (document.getElementById('transferRightSearch')?.value || '').trim().toLowerCase();

    const available = candidatePool.filter(function (c) {
      const matchAcc = !selectedNewCandidateAccounts.includes(c.account);
      const matchText = !leftSearch || (c.account + ' ' + c.name).toLowerCase().includes(leftSearch);
      return matchAcc && matchText;
    });

    const selectedList = candidatePool.filter(function (c) {
      const isSel = selectedNewCandidateAccounts.includes(c.account);
      const matchText = !rightSearch || (c.account + ' ' + c.name).toLowerCase().includes(rightSearch);
      return isSel && matchText;
    });

    const leftContainer = document.getElementById('transferLeftList');
    const rightContainer = document.getElementById('transferRightList');
    const leftCountEl = document.getElementById('transferLeftCount');
    const rightCountEl = document.getElementById('transferRightCount');

    if (leftCountEl) leftCountEl.textContent = available.length;
    if (rightCountEl) rightCountEl.textContent = selectedNewCandidateAccounts.length;

    if (leftContainer) {
      if (!available.length) {
        leftContainer.innerHTML = '<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#cbd5e1;font-size:12px"><svg style="width:36px;height:36px;margin-bottom:6px;color:#cbd5e1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7m16 0v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5m16 0h-4l-2 3h-4l-2-3H4"/></svg><div>暂无数据</div></div>';
      } else {
        leftContainer.innerHTML = available.map(function (c) {
          return '<label style="display:flex;align-items:center;gap:10px;padding:8px 14px;cursor:pointer;font-size:13px;color:#334155;transition:background .15s" onmouseover="this.style.background=\'#f8fafc\'" onmouseout="this.style.background=\'transparent\'"><input type="checkbox" class="transfer-left-cb" value="' + c.account + '"> <span>' + c.account + ' (' + c.name + ')</span></label>';
        }).join('');
      }
    }

    if (rightContainer) {
      if (!selectedList.length) {
        rightContainer.innerHTML = '<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#cbd5e1;font-size:12px"><svg style="width:36px;height:36px;margin-bottom:6px;color:#cbd5e1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7m16 0v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5m16 0h-4l-2 3h-4l-2-3H4"/></svg><div>暂无数据</div></div>';
      } else {
        rightContainer.innerHTML = selectedList.map(function (c) {
          return '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 14px;font-size:13px;color:#334155;transition:background .15s" onmouseover="this.style.background=\'#f8fafc\'" onmouseout="this.style.background=\'transparent\'"><span>' + c.account + ' (' + c.name + ')</span><button type="button" onclick="removeFromRightPanel(\'' + c.account + '\')" style="border:none;background:none;color:#94a3b8;cursor:pointer;font-size:16px">×</button></div>';
        }).join('');
      }
    }
  };

  openSeatModal = function () {
    selectedNewCandidateAccounts = [];
    closeNewSeatModal();
    document.body.insertAdjacentHTML('beforeend',
      '<div class="modal-overlay show" id="newSeatModal">' +
        '<div class="modal new-seat-modal" style="width:min(680px,calc(100vw - 40px));padding:24px 32px;border-radius:12px;background:#fff;max-height:90vh;display:flex;flex-direction:column">' +
          '<div class="modal-header" style="border-bottom:none;padding:0 0 16px 0;display:flex;align-items:center;justify-content:space-between">' +
            '<div class="modal-title" style="font-size:18px;font-weight:700;color:#1e293b">新增坐席</div>' +
            '<button class="modal-close" onclick="closeNewSeatModal()" style="font-size:20px;color:#94a3b8;border:none;background:none;cursor:pointer">×</button>' +
          '</div>' +
          '<div class="modal-body" style="flex:1;overflow-y:auto;padding:0 0 20px 0">' +
            '<div style="display:flex;align-items:center;font-size:15px;font-weight:700;color:#1e293b;margin-bottom:14px"><span style="display:inline-block;width:3px;height:14px;background:#1677ff;border-radius:2px;margin-right:8px"></span>1. 添加坐席账号</div>' +
            '<div class="transfer-box-wrap" style="display:flex;align-items:center;gap:12px;margin-bottom:24px">' +
              '<div class="transfer-panel" style="flex:1;min-width:0;border:1px solid #cbd5e1;border-radius:8px;overflow:hidden;background:#fff">' +
                '<div class="transfer-panel-header" style="padding:10px 14px;background:#f8fafc;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;font-size:13px;color:#334155">' +
                  '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;margin:0"><input type="checkbox" id="transferLeftSelectAll" onchange="toggleAllLeftCandidates(this)"> <span><span id="transferLeftCount">0</span> 项</span></label>' +
                  '<span style="font-weight:600">可选坐席账号</span>' +
                '</div>' +
                '<div style="padding:8px 12px;border-bottom:1px solid #f1f5f9">' +
                  '<input type="text" id="transferLeftSearch" class="form-input" placeholder="请输入搜索内容" oninput="renderTransferPanels()" style="width:100%;height:32px;padding:0 12px;font-size:12px;border-radius:6px;border:1px solid #cbd5e1;box-sizing:border-box">' +
                '</div>' +
                '<div id="transferLeftList" style="height:200px;overflow-y:auto;padding:4px 0"></div>' +
              '</div>' +
              '<button type="button" class="transfer-arrow-btn" onclick="transferLeftToRight()" style="width:36px;height:36px;border-radius:6px;border:1px solid #cbd5e1;background:#f8fafc;color:#64748b;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center">></button>' +
              '<div class="transfer-panel" style="flex:1;min-width:0;border:1px solid #cbd5e1;border-radius:8px;overflow:hidden;background:#fff">' +
                '<div class="transfer-panel-header" style="padding:10px 14px;background:#f8fafc;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;font-size:13px;color:#334155">' +
                  '<span style="font-size:13px;color:#334155"><span id="transferRightCount">0</span> 项</span>' +
                  '<span style="font-weight:600">已选坐席账号</span>' +
                '</div>' +
                '<div style="padding:8px 12px;border-bottom:1px solid #f1f5f9">' +
                  '<input type="text" id="transferRightSearch" class="form-input" placeholder="请输入搜索内容" oninput="renderTransferPanels()" style="width:100%;height:32px;padding:0 12px;font-size:12px;border-radius:6px;border:1px solid #cbd5e1;box-sizing:border-box">' +
                '</div>' +
                '<div id="transferRightList" style="height:200px;overflow-y:auto;padding:4px 0"></div>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;align-items:center;font-size:15px;font-weight:700;color:#1e293b;margin-bottom:18px"><span style="display:inline-block;width:3px;height:14px;background:#1677ff;border-radius:2px;margin-right:8px"></span>2. 初始化账号配置</div>' +
            '<div class="seat-batch-form">' +
              '<div class="seat-batch-form-row"><label class="seat-batch-form-label"><span class="seat-batch-required">*</span>技能值：</label><div class="seat-batch-form-content"><select class="form-select" id="newSeatSkill" style="width:100%;height:36px"><option value="">请选择技能值</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option><option value="7">7</option><option value="8">8</option><option value="9">9</option><option value="10">10</option></select><div class="seat-batch-hint">数值越大，技能值越大</div></div></div>' +
              '<div class="seat-batch-form-row"><label class="seat-batch-form-label">AliCti工号：</label><div class="seat-batch-form-content"><input class="form-input" id="newSeatAliCti" placeholder="请输入 AliCti 工号" style="width:100%;height:36px"><div class="seat-batch-hint">操作人手动填写，用于关联 AliCti 外呼坐席；需保持唯一。</div></div></div>' +
              '<div class="seat-batch-form-row"><label class="seat-batch-form-label"><span class="seat-batch-required">*</span>业绩评分：</label><div class="seat-batch-form-content"><input class="form-input" id="newSeatScore" inputmode="numeric" placeholder="输入值，正整数" oninput="this.value=this.value.replace(/\\D/g,\'\')" style="width:100%;height:36px"><div class="seat-batch-hint">说明：正整数（1-100）。</div></div></div>' +
              '<div class="seat-batch-form-row"><label class="seat-batch-form-label"><span class="seat-batch-required">*</span>当日任务最大接收量：</label><div class="seat-batch-form-content"><input class="form-input" id="newSeatDailyMax" inputmode="numeric" placeholder="输入值，正整数" oninput="this.value=this.value.replace(/\\D/g,\'\')" style="width:100%;height:36px"><div class="seat-batch-hint">说明：包含当天新增任务量+继续跟进任务量</div></div></div>' +
              '<div class="seat-batch-form-row"><label class="seat-batch-form-label"><span class="seat-batch-required">*</span>当日新任务最小接收量：</label><div class="seat-batch-form-content"><input class="form-input" id="newSeatDailyMin" inputmode="numeric" placeholder="输入值，正整数" oninput="this.value=this.value.replace(/\\D/g,\'\')" style="width:100%;height:36px"><div class="seat-batch-hint">说明：坐席保底接待新增任务量</div></div></div>' +
              '<div class="seat-batch-form-row"><label class="seat-batch-form-label"><span class="seat-batch-required">*</span>所属团队：</label><div class="seat-batch-form-content"><select class="form-select" id="newSeatTeam" style="width:100%;height:36px"><option value="">请选择所属团队</option><option value="电销一组">电销一组</option><option value="电销二组">电销二组</option><option value="电销三组">电销三组</option></select></div></div>' +
              '<div class="seat-batch-form-row"><label class="seat-batch-form-label"><span class="seat-batch-required">*</span>状态：</label><div class="seat-batch-form-content"><select class="form-select" id="newSeatStatus" style="width:100%;height:36px"><option value="在岗">在岗</option><option value="休息">休息</option><option value="离岗">离岗</option></select></div></div>' +
            '</div>' +
          '</div>' +
          '<div class="modal-footer" style="border-top:none;padding:16px 0 0 0;display:flex;justify-content:flex-end;gap:12px">' +
            '<button class="btn-secondary" onclick="closeNewSeatModal()" style="min-width:72px;height:36px;border-radius:6px">取消</button>' +
            '<button class="btn-primary" onclick="saveNewSeats()" style="min-width:72px;height:36px;border-radius:6px;background:#2563eb;color:#fff;border:none">保存</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
    if (!document.getElementById('new-seat-modal-scroll-css')) {
      document.head.insertAdjacentHTML('beforeend', '<style id="new-seat-modal-scroll-css">#newSeatModal .new-seat-modal{padding:0!important;overflow:hidden}#newSeatModal .modal-header{flex:0 0 auto;padding:18px 28px!important;border-bottom:1px solid #e5eaf2!important}#newSeatModal .modal-header .modal-title{font-size:16px!important}#newSeatModal .modal-header .modal-close{width:28px;height:28px;padding:0!important;border:0!important;border-radius:50%!important;display:inline-flex;align-items:center;justify-content:center;font-size:20px!important;line-height:1;background:transparent!important;color:#64748b!important}#newSeatModal .modal-header .modal-close:hover{background:#f1f5f9!important;color:#334155!important}#newSeatModal .modal-body{min-height:0;padding:24px 28px 20px!important;scrollbar-width:thin;scrollbar-color:#b8c4d6 transparent}#newSeatModal .modal-footer{flex:0 0 auto;padding:16px 28px!important}#newSeatModal .modal-body::-webkit-scrollbar{width:6px}#newSeatModal .modal-body::-webkit-scrollbar-track{background:transparent}#newSeatModal .modal-body::-webkit-scrollbar-thumb{background:#b8c4d6;border-radius:8px;border:1px solid transparent;background-clip:padding-box}#newSeatModal .modal-body::-webkit-scrollbar-thumb:hover{background:#91a0b7;background-clip:padding-box}</style>');
    }
    const newAliCtiInput = document.getElementById('newSeatAliCti');
    if (newAliCtiInput) {
      const newAliCtiSelect = document.createElement('select');
      newAliCtiSelect.className = 'form-select';
      newAliCtiSelect.id = 'newSeatAliCti';
      newAliCtiSelect.style.cssText = 'width:100%;height:36px';
      newAliCtiSelect.innerHTML = renderAliCtiSeatOptions();
      newAliCtiInput.replaceWith(newAliCtiSelect);
      const hint = newAliCtiSelect.parentElement.querySelector('.seat-batch-hint');
      if (hint) hint.textContent = '数据来源于 AliCti 座席列表；已关联工号会置灰不可选。';
    }
    renderTransferPanels();
  };

  window.saveNewSeats = function () {
    if (!selectedNewCandidateAccounts.length) {
      showToast('请在“添加坐席账号”中选择至少一个坐席账号', false);
      window.DccUI?.fieldError('#transferLeftList', '请选择坐席账号，并添加到右侧已选列表。');
      return;
    }
    const team = document.getElementById('newSeatTeam').value;
    const dailyMax = Number(document.getElementById('newSeatDailyMax').value);
    const dailyMin = Number(document.getElementById('newSeatDailyMin').value);
    const scoreVal = document.getElementById('newSeatScore').value;
    const score = Number(scoreVal);
    const aliCtiEmployeeId = (document.getElementById('newSeatAliCti')?.value || '').trim();
    const aliCtiSeat = getAliCtiSeatOption(aliCtiEmployeeId);
    const skillValue = document.getElementById('newSeatSkill').value;
    const status = document.getElementById('newSeatStatus').value || '在岗';

    if (!skillValue || scoreVal === '' || !team || !Number.isInteger(dailyMax) || dailyMax < 1 || !Number.isInteger(dailyMin) || dailyMin < 1 || !Number.isInteger(score) || score < 1 || score > 100) {
      showToast('请完整填写必填项；业绩评分须为1-100正整数，任务接收量须为正整数', false);
      const invalidTarget = !skillValue ? '#newSeatSkill' : !team ? '#newSeatTeam' :
        !Number.isInteger(score) || score < 1 || score > 100 || scoreVal === '' ? '#newSeatScore' :
        !Number.isInteger(dailyMax) || dailyMax < 1 ? '#newSeatDailyMax' : '#newSeatDailyMin';
      window.DccUI?.fieldError(invalidTarget, '请填写有效值：评分为1–100整数，任务接收量为正整数。');
      return;
    }
    if (dailyMin > dailyMax) {
      showToast('当日新任务最小接收量不能大于最大接收量', false);
      window.DccUI?.fieldError('#newSeatDailyMin', '最小接收量不能大于最大接收量。');
      return;
    }
    if (aliCtiEmployeeId && selectedNewCandidateAccounts.length > 1) {
      showToast('填写 AliCti 工号时请只选择一个坐席；批量新增可留空后逐个编辑', false);
      return;
    }
    if (aliCtiEmployeeId && seatData.some(function (item) { return (item.aliCtiEmployeeId || '').toLowerCase() === aliCtiEmployeeId.toLowerCase(); })) {
      showToast('该 AliCti 工号已被其他坐席关联，请重新选择未关联工号', false);
      return;
    }

    let createdCount = 0;
    selectedNewCandidateAccounts.forEach(function (acc) {
      const cand = candidatePool.find(function (c) { return c.account === acc; });
      const name = cand ? cand.name : '坐席' + acc;
      const maxId = Math.max.apply(null, seatData.map(function (item) { return item.id; }));
      const skillLevel = skillValue >= 4 ? '高级' : skillValue >= 2 ? '中级' : '初级';
      seatData.push({
        id: maxId + 1,
        account: acc,
        name: name,
        aliCtiEmployeeId: aliCtiEmployeeId,
        aliCtiSeatName: aliCtiSeat ? aliCtiSeat.name : '',
        aliCtiSeatStatus: aliCtiSeat ? aliCtiSeat.status : '',
        aliCtiSeatType: aliCtiSeat ? aliCtiSeat.type : '',
        aliCtiSeatIdentity: aliCtiSeat ? aliCtiSeat.identity : '',
        team: team,
        skillValue: skillValue,
        skillLevel: skillLevel,
        score: score,
        dailyMax: dailyMax,
        dailyMin: dailyMin,
        wechatEmployeeId: 'WX' + acc,
        e3sPlusAccount: 'E3S_' + acc,
        status: status,
        phone: '-',
        createTime: new Date().toISOString().split('T')[0]
      });
      createdCount++;
    });

    showToast('已成功新建 ' + createdCount + ' 位坐席', true);
    closeNewSeatModal();
    window.renderSeatTable(seatData);
  };

  editSeat = function (id) {
    const seat = seatData.find(function (item) { return item.id === id; });
    if (!seat) return;
    editingSeatId = id;
    document.getElementById('seatModalTitle').textContent = '编辑坐席';
    setSeatForm(seat);
    const aliCtiSelect = document.getElementById('seatFormAliCti');
    if (aliCtiSelect) aliCtiSelect.innerHTML = renderAliCtiSeatOptions(seat.aliCtiEmployeeId, id);
    setSeatFormMode(true);
    document.getElementById('seatModal').classList.add('show');
  };

  saveSeat = function () {
    const account = document.getElementById('seatFormAccount').value.trim();
    const name = document.getElementById('seatFormName').value.trim();
    const team = document.getElementById('seatFormTeam').value;
    const dailyMax = Number(document.getElementById('seatFormDailyMax').value);
    const dailyMin = Number(document.getElementById('seatFormDailyMin').value);
    const scoreValue = document.getElementById('seatFormScore').value;
    const score = scoreValue === '' ? 100 : Number(scoreValue);
    if (!account || !name || !team || !Number.isInteger(dailyMax) || dailyMax < 1 || !Number.isInteger(dailyMin) || dailyMin < 1) {
      showToast('请完整填写必填项；任务接收量须为正整数', false); return;
    }
    if (dailyMin > dailyMax) { showToast('当日新任务最小接收量不能大于最大接收量', false); return; }
    if (!Number.isInteger(score) || score < 1) { showToast('业绩评分须为正整数', false); return; }
    const skillValue = document.getElementById('seatFormSkillValue').value;
    const skillLevel = skillValue >= 4 ? '高级' : skillValue >= 2 ? '中级' : '初级';
    const aliCtiEmployeeId = document.getElementById('seatFormAliCti').value.trim();
    const aliCtiSeat = getAliCtiSeatOption(aliCtiEmployeeId);
    const duplicateAliCti = aliCtiEmployeeId && seatData.some(function (item) { return item.id !== editingSeatId && (item.aliCtiEmployeeId || '').toLowerCase() === aliCtiEmployeeId.toLowerCase(); });
    if (duplicateAliCti) { showToast('该 AliCti 工号已被其他坐席关联，请重新选择未关联工号', false); return; }
    const fields = { account: account, name: name, aliCtiEmployeeId: aliCtiEmployeeId, aliCtiSeatName: aliCtiSeat ? aliCtiSeat.name : '', aliCtiSeatStatus: aliCtiSeat ? aliCtiSeat.status : '', aliCtiSeatType: aliCtiSeat ? aliCtiSeat.type : '', aliCtiSeatIdentity: aliCtiSeat ? aliCtiSeat.identity : '', team: team, skillValue: skillValue, skillLevel: skillLevel, score: score, dailyMax: dailyMax, dailyMin: dailyMin, wechatEmployeeId: document.getElementById('seatFormWechatId').value.trim(), status: document.getElementById('seatFormStatus').value };
    if (editingSeatId) {
      const seat = seatData.find(function (item) { return item.id === editingSeatId; });
      if (seat) Object.assign(seat, fields);
      showToast('坐席信息已更新', true);
    } else {
      const maxId = Math.max.apply(null, seatData.map(function (item) { return item.id; }));
      seatData.push(Object.assign({ id: maxId + 1, phone: '-', createTime: new Date().toISOString().split('T')[0] }, fields));
      showToast('坐席已添加', true);
    }
    closeSeatModal();
    renderSeatManagementPage();
  };
})();

// 坐席管理列表：查询维度与可维护字段保持一致，避免展示无关信息。
(function () {
  let selectedSeatIds = new Set();

  function skillValueOf(seat) {
    if (seat.skillValue !== undefined && seat.skillValue !== '') return Number(seat.skillValue);
    return seat.skillLevel === '高级' ? 5 : seat.skillLevel === '中级' ? 3 : 1;
  }

  function skillLevelOf(value) {
    return Number(value) >= 4 ? '高级' : Number(value) >= 2 ? '中级' : '初级';
  }

  function statusTag(seat) {
    const isActive = seat.status === '在岗' || seat.status === '启用';
    const statusText = isActive ? '启用' : (seat.status === '休息' ? '休息' : '停用');
    const cls = isActive ? 'on' : 'off';
    return '<span class="dictionary-status ' + cls + '">● ' + statusText + '</span>';
  }

  window.renderSeatTable = function (data) {
    const tbody = document.getElementById('seatTableBody');
    if (!tbody) return;
    tbody.innerHTML = data.map(function (seat, index) {
      const scoreColor = seat.score >= 90 ? '#22a06b' : seat.score >= 80 ? '#1677ff' : '#d97706';
      const skillValue = skillValueOf(seat);
      const e3s = seat.e3sPlusAccount ? seat.e3sPlusAccount : '<span style="color:#94a3b8">未映射</span>';
      const wechat = seat.wechatEmployeeId || ('WX' + seat.account);
      const checked = selectedSeatIds.has(seat.id) ? ' checked' : '';
      const isActive = seat.status === '在岗' || seat.status === '启用';
      const toggleText = isActive ? '停用' : '启用';
      return '<tr><td class="col-num"><input type="checkbox" aria-label="选择' + seat.name + '" value="' + seat.id + '"' + checked + ' onchange="toggleSeatSelection(this)"></td><td><strong>' + seat.name + '</strong><span class="seat-identity-sub">坐席账号：' + seat.account + '</span></td><td>' + (seat.aliCtiEmployeeId || '<span style="color:#94a3b8">未填写</span>') + '</td><td>' + e3s + '</td><td>' + wechat + '</td><td>' + seat.team + '</td><td><span class="seat-skill-value">' + skillValue + '</span><span class="seat-identity-sub">' + skillLevelOf(skillValue) + '</span></td><td>' + (seat.dailyMax || '—') + ' / ' + (seat.dailyMin || '—') + '<span class="seat-identity-sub">最大 / 新任务最小</span></td><td><span style="font-weight:700;color:' + scoreColor + '">' + seat.score + '</span></td><td>' + statusTag(seat) + '</td><td><div class="action-btns"><button class="action-btn edit" type="button" onclick="editSeat(' + seat.id + ')">编辑</button><button class="action-btn toggle-btn" type="button" onclick="toggleSeatStatus(' + seat.id + ')">' + toggleText + '</button><button class="action-btn delete" type="button" onclick="deleteSeat(' + seat.id + ')">删除</button></div></td></tr>';
    }).join('');
    const selectAll = document.getElementById('seatSelectAll');
    if (selectAll) selectAll.checked = data.length > 0 && data.every(function (seat) { return selectedSeatIds.has(seat.id); });
    const count = document.getElementById('seatSelectedCount');
    if (count) count.textContent = selectedSeatIds.size ? '已选 ' + selectedSeatIds.size + ' 人' : '';
  };

  window.filterSeatTable = function () {
    const keyword = (document.getElementById('seatKeywordFilter')?.value || '').trim().toLowerCase();
    const status = document.getElementById('seatStatusFilter')?.value || '';
    const skillValue = document.getElementById('seatSkillFilter')?.value || '';
    const team = document.getElementById('seatTeamFilter')?.value || '';
    const filtered = seatData.filter(function (seat) {
      const identity = [seat.account, seat.name, seat.aliCtiEmployeeId || '', seat.e3sPlusAccount || '', seat.wechatEmployeeId || ('WX' + seat.account)].join(' ').toLowerCase();
      return (!keyword || identity.includes(keyword)) && (!status || seat.status === status) && (!skillValue || String(skillValueOf(seat)) === skillValue) && (!team || seat.team === team);
    });
    window.renderSeatTable(filtered);
  };

  window.resetSeatFilter = function () {
    ['seatKeywordFilter', 'seatStatusFilter', 'seatSkillFilter', 'seatTeamFilter'].forEach(function (id) {
      const field = document.getElementById(id);
      if (field) field.value = '';
    });
    selectedSeatIds = new Set();
    window.renderSeatTable(seatData);
  };

  window.toggleSeatSelection = function (checkbox) {
    const id = Number(checkbox.value);
    if (checkbox.checked) selectedSeatIds.add(id); else selectedSeatIds.delete(id);
    window.filterSeatTable();
  };

  window.toggleAllSeatSelection = function (checkbox) {
    const visible = Array.from(document.querySelectorAll('#seatTableBody input[type="checkbox"]'));
    visible.forEach(function (input) {
      const id = Number(input.value);
      if (checkbox.checked) selectedSeatIds.add(id); else selectedSeatIds.delete(id);
    });
    window.filterSeatTable();
  };

  window.openSeatBatchEditModal = function () {
    if (!selectedSeatIds.size) { showToast('请先勾选需要批量修改的坐席', false); return; }
    document.getElementById('seatBatchModal')?.remove();
    const skillOptions = Array.from({ length: 10 }, function (_, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + '</option>'; }).join('');
    document.body.insertAdjacentHTML('beforeend', '<div class="modal-overlay show" id="seatBatchModal"><div class="modal seat-batch-modal" style="width:min(580px,calc(100vw - 40px));padding:24px 32px"><div class="modal-header" style="border-bottom:none;padding:0 0 16px 0"><div class="modal-title" style="font-size:18px;font-weight:700;color:#1e293b">批量修改坐席</div><button class="modal-close" onclick="closeSeatBatchEditModal()" style="font-size:20px;color:#94a3b8">×</button></div><div class="modal-body" style="padding:10px 0 20px 0"><div class="seat-batch-form"><div class="seat-batch-form-row"><label class="seat-batch-form-label"><span class="seat-batch-required">*</span>技能值：</label><div class="seat-batch-form-content"><select class="form-select" id="seatBatchSkill" style="width:100%;height:36px"><option value="">请选择技能值</option>' + skillOptions + '</select><div class="seat-batch-hint">数值越大，技能值越大</div></div></div><div class="seat-batch-form-row"><label class="seat-batch-form-label"><span class="seat-batch-required">*</span>业绩评分：</label><div class="seat-batch-form-content"><input class="form-input" id="seatBatchScore" inputmode="numeric" placeholder="输入值，正整数" oninput="this.value=this.value.replace(/\\D/g,\'\')" style="width:100%;height:36px"><div class="seat-batch-hint">说明：正整数（1-100）。</div></div></div><div class="seat-batch-form-row"><label class="seat-batch-form-label"><span class="seat-batch-required">*</span>当日任务最大接收量：</label><div class="seat-batch-form-content"><input class="form-input" id="seatBatchDailyMax" inputmode="numeric" placeholder="输入值，正整数" oninput="this.value=this.value.replace(/\\D/g,\'\')" style="width:100%;height:36px"><div class="seat-batch-hint">说明：包含当天新增任务量+继续跟进任务量</div></div></div><div class="seat-batch-form-row"><label class="seat-batch-form-label"><span class="seat-batch-required">*</span>当日新任务最小接收量：</label><div class="seat-batch-form-content"><input class="form-input" id="seatBatchDailyMin" inputmode="numeric" placeholder="输入值，正整数" oninput="this.value=this.value.replace(/\\D/g,\'\')" style="width:100%;height:36px"><div class="seat-batch-hint">说明：坐席保底接待新增任务量</div></div></div><div class="seat-batch-form-row"><label class="seat-batch-form-label"><span class="seat-batch-required">*</span>所属团队：</label><div class="seat-batch-form-content"><select class="form-select" id="seatBatchTeam" style="width:100%;height:36px"><option value="">请选择所属团队</option><option>电销一组</option><option>电销二组</option><option>电销三组</option></select></div></div><div class="seat-batch-form-row"><label class="seat-batch-form-label"><span class="seat-batch-required">*</span>状态：</label><div class="seat-batch-form-content"><select class="form-select" id="seatBatchStatus" style="width:100%;height:36px"><option value="">请选择状态</option><option value="在岗">在岗</option><option value="休息">休息</option><option value="离岗">离岗</option></select></div></div></div></div><div class="modal-footer" style="border-top:none;padding:16px 0 0 0;display:flex;justify-content:flex-end;gap:12px"><button class="btn-secondary" onclick="closeSeatBatchEditModal()" style="min-width:72px;height:36px;border-radius:6px">取消</button><button class="btn-primary" onclick="saveSeatBatchEdit()" style="min-width:72px;height:36px;border-radius:6px;background:#2563eb;color:#fff;border:none">保存</button></div></div></div>');
  };

  window.closeSeatBatchEditModal = function () { document.getElementById('seatBatchModal')?.remove(); };

  window.saveSeatBatchEdit = function () {
    const team = document.getElementById('seatBatchTeam').value;
    const skillValue = document.getElementById('seatBatchSkill').value;
    const score = document.getElementById('seatBatchScore')?.value;
    const maxValue = document.getElementById('seatBatchDailyMax').value;
    const minValue = document.getElementById('seatBatchDailyMin').value;
    const status = document.getElementById('seatBatchStatus')?.value || '';

    if (score && (!/^[1-9]\d*$/.test(score) || Number(score) > 100)) { showToast('业绩评分请输入1-100的正整数', false); return; }
    if ((maxValue && !/^[1-9]\d*$/.test(maxValue)) || (minValue && !/^[1-9]\d*$/.test(minValue))) { showToast('任务接收量仅支持正整数', false); return; }
    for (const seat of seatData.filter(function (item) { return selectedSeatIds.has(item.id); })) {
      const nextMax = maxValue ? Number(maxValue) : seat.dailyMax;
      const nextMin = minValue ? Number(minValue) : seat.dailyMin;
      if (nextMax && nextMin && nextMin > nextMax) { showToast('新任务最小接收量不能大于最大接收量', false); return; }
    }
    seatData.forEach(function (seat) {
      if (!selectedSeatIds.has(seat.id)) return;
      if (team) seat.team = team;
      if (skillValue) { seat.skillValue = skillValue; seat.skillLevel = skillLevelOf(skillValue); }
      if (score) seat.score = Number(score);
      if (maxValue) seat.dailyMax = Number(maxValue);
      if (minValue) seat.dailyMin = Number(minValue);
      if (status) seat.status = status;
    });
    closeSeatBatchEditModal();
    showToast('已批量更新 ' + selectedSeatIds.size + ' 名坐席', true);
    window.filterSeatTable();
  };

  window.openE3sPlusMappingModal = function () {
    document.getElementById('e3sPlusMappingDrawerOverlay')?.remove();

    window.renderE3sMappingRows = function (filteredSeats) {
      const tbody = document.getElementById('e3sMappingTableBody');
      if (!tbody) return;
      if (!filteredSeats || !filteredSeats.length) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:32px;color:#94a3b8">暂无匹配的坐席数据</td></tr>';
        return;
      }
      tbody.innerHTML = filteredSeats.map(function (seat, index) {
        return '<tr>' +
          '<td style="text-align:center;color:#64748b;font-size:13px;padding:10px 12px">' + (index + 1) + '</td>' +
          '<td style="padding:10px 12px"><strong style="color:#1e293b;font-size:13px">' + seat.account + '</strong></td>' +
          '<td style="color:#334155;font-size:13px;padding:10px 12px">' + seat.name + '</td>' +
          '<td style="padding:8px 12px"><input class="form-input" data-e3s-seat="' + seat.id + '" value="' + (seat.e3sPlusAccount || '') + '" placeholder="请输入" oninput="const s=seatData.find(function(item){return item.id===' + seat.id + ';});if(s)s.e3sPlusAccount=this.value.trim()" style="width:100%;height:34px;padding:0 12px;border:1px solid #cbd5e1;border-radius:6px;box-sizing:border-box;font-size:13px"></td>' +
          '</tr>';
      }).join('');
    };

    window.filterE3sMappingTable = function () {
      const selectedAcc = document.getElementById('e3sSearchAccount')?.value || '';
      if (!selectedAcc) {
        window.renderE3sMappingRows(seatData);
      } else {
        const filtered = seatData.filter(function (s) { return s.account === selectedAcc || s.name === selectedAcc; });
        window.renderE3sMappingRows(filtered);
      }
    };

    window.resetE3sMappingFilter = function () {
      const sel = document.getElementById('e3sSearchAccount');
      if (sel) sel.value = '';
      window.renderE3sMappingRows(seatData);
    };

    const accountOptions = seatData.map(function (s) {
      return '<option value="' + s.account + '">' + s.account + ' (' + s.name + ')</option>';
    }).join('');

    if (!document.getElementById('e3s-mapping-table-css')) {
      document.head.insertAdjacentHTML('beforeend',
        '<style id="e3s-mapping-table-css">' +
          '#e3sPlusMappingDrawer .e3s-mapping-table{table-layout:fixed!important;width:100%!important;border-collapse:collapse}' +
          '#e3sPlusMappingDrawer .e3s-mapping-table th,#e3sPlusMappingDrawer .e3s-mapping-table td{box-sizing:border-box!important}' +
          '#e3sPlusMappingDrawer .e3s-mapping-table th:nth-child(1),#e3sPlusMappingDrawer .e3s-mapping-table td:nth-child(1){width:65px!important;text-align:center!important}' +
          '#e3sPlusMappingDrawer .e3s-mapping-table th:nth-child(2),#e3sPlusMappingDrawer .e3s-mapping-table td:nth-child(2){width:140px!important;text-align:left!important}' +
          '#e3sPlusMappingDrawer .e3s-mapping-table th:nth-child(3),#e3sPlusMappingDrawer .e3s-mapping-table td:nth-child(3){width:130px!important;text-align:left!important}' +
          '#e3sPlusMappingDrawer .e3s-mapping-table th:nth-child(4),#e3sPlusMappingDrawer .e3s-mapping-table td:nth-child(4){width:auto!important;text-align:left!important}' +
        '</style>'
      );
    }

    document.body.insertAdjacentHTML('beforeend',
      '<div id="e3sPlusMappingDrawerOverlay" onclick="if(event.target===this)closeE3sPlusMappingModal()">' +
        '<div id="e3sPlusMappingDrawer">' +
          '<div style="padding:20px 24px;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between">' +
            '<div>' +
              '<div style="font-size:18px;font-weight:700;color:#1e293b">e3sPlus 帐号映射</div>' +
              '<div style="font-size:12px;color:#64748b;margin-top:4px">维护坐席与 e3sPlus 帐号的对应关系，保存后用于相关数据匹配。</div>' +
            '</div>' +
            '<button type="button" onclick="closeE3sPlusMappingModal()" style="font-size:22px;color:#94a3b8;border:none;background:none;cursor:pointer;padding:0 4px;line-height:1">×</button>' +
          '</div>' +
          '<div style="flex:1;overflow-y:auto;padding:20px 24px;display:flex;flex-direction:column">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:12px">' +
              '<div style="display:flex;align-items:center;gap:8px">' +
                '<span style="font-size:14px;color:#334155;font-weight:500;white-space:nowrap">帐号名称：</span>' +
                '<select class="form-select" id="e3sSearchAccount" style="width:200px;height:36px;border-radius:6px;border:1px solid #cbd5e1;padding:0 10px;font-size:13px;color:#334155">' +
                  '<option value="">请选择</option>' + accountOptions +
                '</select>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:10px">' +
                '<button class="btn-secondary" type="button" onclick="resetE3sMappingFilter()" style="height:34px;padding:0 18px;border-radius:6px;font-size:13px;border:1px solid #cbd5e1;background:#fff;color:#475569;cursor:pointer">重 置</button>' +
                '<button class="btn-primary" type="button" onclick="filterE3sMappingTable()" style="height:34px;padding:0 18px;border-radius:6px;font-size:13px;background:#2563eb;color:#fff;border:none;cursor:pointer">查 询</button>' +
              '</div>' +
            '</div>' +
            '<div class="policy-table-wrap" style="flex:1;min-height:0;overflow-y:auto;border:1px solid #e2e8f0;border-radius:8px">' +
              '<table class="data-table e3s-mapping-table" style="table-layout:fixed;width:100%;margin:0">' +
                '<thead>' +
                  '<tr>' +
                    '<th style="width:65px;text-align:center;background:#f8fafc;padding:10px 12px;font-weight:600;color:#475569">序号</th>' +
                    '<th style="width:140px;background:#f8fafc;padding:10px 12px;font-weight:600;color:#475569">坐席账号</th>' +
                    '<th style="width:130px;background:#f8fafc;padding:10px 12px;font-weight:600;color:#475569">坐席名称</th>' +
                    '<th style="background:#f8fafc;padding:10px 12px;font-weight:600;color:#475569">e3sPlus帐号</th>' +
                  '</tr>' +
                '</thead>' +
                '<tbody id="e3sMappingTableBody"></tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +
          '<div style="padding:16px 24px;border-top:1px solid #e2e8f0;display:flex;justify-content:flex-end;gap:12px;background:#fff">' +
            '<button class="btn-secondary" onclick="closeE3sPlusMappingModal()" style="min-width:76px;height:36px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#475569;font-size:13px;cursor:pointer">取消</button>' +
            '<button class="btn-primary" onclick="saveE3sPlusMapping()" style="min-width:76px;height:36px;border-radius:6px;background:#2563eb;color:#fff;border:none;font-size:13px;cursor:pointer">确定</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );

    const overlay = document.getElementById('e3sPlusMappingDrawerOverlay');
    requestAnimationFrame(function () {
      overlay?.classList.add('show');
    });

    window.renderE3sMappingRows(seatData);
  };

  window.closeE3sPlusMappingModal = function () {
    const overlay = document.getElementById('e3sPlusMappingDrawerOverlay');
    if (overlay) {
      overlay.classList.remove('show');
      setTimeout(function () { overlay.remove(); }, 300);
    }
  };

  window.saveE3sPlusMapping = function () {
    document.querySelectorAll('#e3sPlusMappingDrawerOverlay [data-e3s-seat]').forEach(function (input) {
      const seat = seatData.find(function (item) { return item.id === Number(input.dataset.e3sSeat); });
      if (seat) seat.e3sPlusAccount = input.value.trim();
    });
    closeE3sPlusMappingModal();
    showToast('e3sPlus 帐号映射已保存', true);
    window.filterSeatTable();
  };

  const renderSeatManagementPageWithForm = renderSeatManagementPage;
  renderSeatManagementPage = window.renderSeatManagementPage = function () {
    renderSeatManagementPageWithForm();
    const page = document.getElementById('seatManagementPage');
    const filter = page?.querySelector('.filter-row');
    if (filter) filter.outerHTML = '<div class="filter-row policy-content unified-filter-query" id="seatFilterQuery">' +
      '<span class="filter-label">关键字：</span><input class="lead-input" style="width:280px;margin-right:12px;" id="seatKeywordFilter" placeholder="坐席账号/姓名/AliCti工号/企微/e3sPlus" oninput="filterSeatTable()">' +
      '<span class="filter-label">状态：</span><select class="filter-select" id="seatStatusFilter" onchange="filterSeatTable()"><option value="">全部</option><option value="在岗">在岗</option><option value="休息">休息</option><option value="离岗">离岗</option></select>' +
      '<span class="filter-label">技能值：</span><select class="filter-select" id="seatSkillFilter" onchange="filterSeatTable()"><option value="">全部</option>' + Array.from({ length: 10 }, function (_, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + '</option>'; }).join('') + '</select>' +
      '<span class="filter-label">所属团队：</span><select class="filter-select" id="seatTeamFilter" onchange="filterSeatTable()"><option value="">全部</option><option value="电销一组">电销一组</option><option value="电销二组">电销二组</option><option value="电销三组">电销三组</option></select>' +
      '<button class="btn-secondary" type="button" onclick="resetSeatFilter()">重置</button>' +
      '</div>';
    const card = page?.querySelector('.policy-table-wrap')?.closest('.card');
    if (card) card.innerHTML = '<div class="section-header"><div><div class="section-title">坐席列表 <span id="seatSelectedCount" class="seat-selected-count"></span></div><div class="seat-list-desc">展示坐席身份、AliCti 工号、账号映射、团队、技能、任务容量与状态，可按上方条件查询核对。</div></div><div class="seat-toolbar"><button class="btn-secondary" type="button" onclick="openSeatBatchEditModal()">批量修改</button><button class="btn-secondary" type="button" onclick="openE3sPlusMappingModal()">e3sPlus 帐号映射</button><button class="btn-add" type="button" onclick="openSeatModal()">＋ 新增坐席</button></div></div><div class="policy-table-wrap"><table class="data-table policy-table seat-data-table"><thead><tr><th class="col-num"><input id="seatSelectAll" type="checkbox" aria-label="全选" onchange="toggleAllSeatSelection(this)"></th><th>坐席</th><th>AliCti工号</th><th>e3sPlus 帐号</th><th>企微员工号</th><th>所属团队</th><th>技能值</th><th>任务接收量</th><th>业绩评分</th><th>状态</th><th>操作</th></tr></thead><tbody id="seatTableBody"></tbody></table></div>';
    if (!document.getElementById('seat-list-refine-css')) document.head.insertAdjacentHTML('beforeend', '<style id="seat-list-refine-css">#seatManagementPage .seat-data-table{table-layout:fixed;width:100%}#seatManagementPage .seat-data-table th,#seatManagementPage .seat-data-table td{padding:12px 10px;vertical-align:middle;box-sizing:border-box}#seatManagementPage .seat-data-table th:nth-child(1),#seatManagementPage .seat-data-table td:nth-child(1){width:44px;text-align:center}#seatManagementPage .seat-data-table th:nth-child(2),#seatManagementPage .seat-data-table td:nth-child(2){width:135px}#seatManagementPage .seat-data-table th:nth-child(3),#seatManagementPage .seat-data-table td:nth-child(3){width:135px}#seatManagementPage .seat-data-table th:nth-child(4),#seatManagementPage .seat-data-table td:nth-child(4){width:125px}#seatManagementPage .seat-data-table th:nth-child(5),#seatManagementPage .seat-data-table td:nth-child(5){width:100px}#seatManagementPage .seat-data-table th:nth-child(6),#seatManagementPage .seat-data-table td:nth-child(6){width:80px}#seatManagementPage .seat-data-table th:nth-child(7),#seatManagementPage .seat-data-table td:nth-child(7){width:135px}#seatManagementPage .seat-data-table th:nth-child(8),#seatManagementPage .seat-data-table td:nth-child(8){width:80px}#seatManagementPage .seat-data-table th:nth-child(9),#seatManagementPage .seat-data-table td:nth-child(9){width:80px}#seatManagementPage .seat-data-table th:nth-child(10),#seatManagementPage .seat-data-table td:nth-child(10){width:165px;padding-right:16px}#seatManagementPage .seat-data-table .action-btns{display:flex;align-items:center;justify-content:flex-start;gap:12px}#seatManagementPage .seat-data-table .action-btn.edit,#seatManagementPage .seat-data-table .action-btn.toggle-btn{color:#2563eb;background:transparent;border:none;padding:0;font-size:13px;font-weight:500;cursor:pointer;line-height:1;height:auto}#seatManagementPage .seat-data-table .action-btn.edit:hover,#seatManagementPage .seat-data-table .action-btn.toggle-btn:hover{color:#1d4ed8;background:transparent}#seatManagementPage .seat-data-table .action-btn.delete{color:#fff;background:#ff4d4f;border:none;border-radius:4px;padding:4px 10px;font-size:12px;font-weight:400;cursor:pointer;line-height:1;flex-shrink:0;height:26px;display:inline-flex;align-items:center;justify-content:center}#seatManagementPage .seat-data-table .action-btn.delete:hover{background:#ff7875}#seatManagementPage .seat-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}#seatManagementPage .seat-list-desc{margin-top:5px;color:#8291a8;font-size:12px}#seatManagementPage .seat-identity-sub{display:block;margin-top:3px;color:#8a99ad;font-size:12px;font-weight:400;white-space:nowrap}#seatManagementPage .seat-skill-value{display:block;color:#1e293b;font-size:16px;font-weight:700}#seatManagementPage .seat-selected-count{margin-left:8px;color:#2563eb;font-size:12px;font-weight:600}#seatBatchModal .seat-batch-form-row,#newSeatModal .seat-batch-form-row{display:flex;align-items:flex-start;margin-bottom:18px}#seatBatchModal .seat-batch-form-label,#newSeatModal .seat-batch-form-label{width:180px;text-align:right;padding-right:12px;font-size:14px;font-weight:600;color:#334155;line-height:36px;box-sizing:border-box}#seatBatchModal .seat-batch-form-content,#newSeatModal .seat-batch-form-content{flex:1;min-width:0}#seatBatchModal .seat-batch-hint,#newSeatModal .seat-batch-hint{margin-top:4px;font-size:12px;color:#94a3b8;line-height:1.4}#seatBatchModal .seat-batch-required,#newSeatModal .seat-batch-required{color:#ef4444;margin-right:3px;font-weight:700}#seatBatchModal .switch,#newSeatModal .switch{position:relative;display:inline-block;width:44px;height:24px;cursor:pointer;margin-top:6px}#seatBatchModal .switch input,#newSeatModal .switch input{opacity:0;width:0;height:0}#seatBatchModal .switch .slider,#newSeatModal .switch .slider{position:absolute;top:0;left:0;right:0;bottom:0;background-color:#cbd5e1;transition:.3s;border-radius:24px}#seatBatchModal .switch input:checked+.slider,#newSeatModal .switch input:checked+.slider{background-color:#2563eb}#seatBatchModal .switch .slider:before,#newSeatModal .switch .slider:before{position:absolute;content:"";height:18px;width:18px;left:3px;bottom:3px;background-color:#fff;transition:.3s;border-radius:50%}#seatBatchModal .switch input:checked+.slider:before,#newSeatModal .switch input:checked+.slider:before{transform:translateX(20px)}.e3splus-modal{width:min(720px,calc(100vw - 40px))}#e3sPlusMappingDrawerOverlay{position:fixed;inset:0;background:rgba(15,23,42,0.4);z-index:1050;opacity:0;transition:opacity .3s ease;display:flex;justify-content:flex-end}#e3sPlusMappingDrawerOverlay.show{opacity:1}#e3sPlusMappingDrawer{width:min(760px,92vw);height:100%;background:#fff;box-shadow:-6px 0 24px rgba(15,23,42,.15);display:flex;flex-direction:column;transform:translateX(100%);transition:transform .3s cubic-bezier(.16,1,.3,1);box-sizing:border-box}#e3sPlusMappingDrawerOverlay.show #e3sPlusMappingDrawer{transform:translateX(0)}@media(max-width:640px){#seatManagementPage .seat-toolbar{justify-content:flex-start}}</style>');
    if (!document.getElementById('seat-alicti-table-css')) document.head.insertAdjacentHTML('beforeend', '<style id="seat-alicti-table-css">#seatManagementPage .seat-data-table th:nth-child(1),#seatManagementPage .seat-data-table td:nth-child(1){width:38px}#seatManagementPage .seat-data-table th:nth-child(2),#seatManagementPage .seat-data-table td:nth-child(2){width:132px}#seatManagementPage .seat-data-table th:nth-child(3),#seatManagementPage .seat-data-table td:nth-child(3){width:125px}#seatManagementPage .seat-data-table th:nth-child(4),#seatManagementPage .seat-data-table td:nth-child(4){width:125px}#seatManagementPage .seat-data-table th:nth-child(5),#seatManagementPage .seat-data-table td:nth-child(5){width:112px}#seatManagementPage .seat-data-table th:nth-child(6),#seatManagementPage .seat-data-table td:nth-child(6){width:95px}#seatManagementPage .seat-data-table th:nth-child(7),#seatManagementPage .seat-data-table td:nth-child(7){width:70px}#seatManagementPage .seat-data-table th:nth-child(8),#seatManagementPage .seat-data-table td:nth-child(8){width:120px}#seatManagementPage .seat-data-table th:nth-child(9),#seatManagementPage .seat-data-table td:nth-child(9){width:70px}#seatManagementPage .seat-data-table th:nth-child(10),#seatManagementPage .seat-data-table td:nth-child(10){width:70px}#seatManagementPage .seat-data-table th:nth-child(11),#seatManagementPage .seat-data-table td:nth-child(11){width:155px;padding-right:12px}#seatManagementPage .seat-data-table td:nth-child(3){font-size:12px;color:#475569;white-space:nowrap}</style>');
    window.renderSeatTable(seatData);
  };
})();
