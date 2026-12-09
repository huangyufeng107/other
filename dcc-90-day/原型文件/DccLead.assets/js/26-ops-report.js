/**
 * DCC培育平台 - 运营报表 (100% 完整复刻版)
 * 包含 8 大核心子报表模块：
 * 1. 总部培育报表 (renderOpsHqNurtureReportPage)
 * 2. 录音列表 (renderOpsRecordingListPage)
 * 3. 批量下发 (renderOpsBatchDispatchPage)
 * 4. 总部NEV日报 (renderOpsHqNevDailyPage)
 * 5. AI渠道质量日报 (renderOpsAiChannelQualityDailyPage)
 * 6. 人工坐席工单 (renderOpsManualWorkordersPage)
 * 7. 坐席业绩看板 (renderOpsSeatDashboard)
 * 8. 下载列表 (renderOpsDownloadListPage)
 */

/* ==================== 1. 总部培育报表 模块 ==================== */
let opsHqNurtureActiveTab = 'callTaskDetail';
let opsHqNurtureAdvancedExpanded = false;
const opsHqNurtureDraftFilters = {};
let opsHqNurtureFilter = {
  keyword: '',
  followStatus: '',
  assignType: '',
  agentAccount: '',
  seriesCode: '',
  initScore: '',
  startDate: '2026-08-01',
  endDate: '2026-09-16'
};

const opsManualCallTaskMockData = [
  {
    id: 1, taskCode: 'TASK20260916001', agentRating: 'H', clueCode: 'HDCLUE1883735719', rChannel: 'R6-总部新媒体', custName: '张先生', phone: '13812345678',
    series: '2026款探陆', latestSeries: '探陆 380T 旗舰版', followStatus: '跟进中', followCount: 4, taskType: '人工外呼', initialClueStatus: '培育中',
    initialLevel: 'H级', initScore: 85, assignType: '首次分配', assignTime: '2026-09-16 09:30:00', agentAccount: '电销D组张敏', assignRule: '按当前负载优先分配',
    lastReturnResult: '下次回访', lastTouchStatus: '正常接通', lastLevel: 'H级', lastResultReason: '关注购车补贴', nextReviewTime: '2026-09-18 10:00',
    receiveTime: '2026-09-16 09:15:00', lastFollowTime: '2026-09-16 09:45:12', isOverdue: '否', overdueStatus: '正常', timelyFirstTouch: '是',
    manualDispatch: '否', manualDispatchTime: '-', noConnectScene: '否', pushPreCallStatus: '已同步', driveSchedule: '是',
    initialClueSource: '微信公众号', isInfoNotFull: '否', newTaskType: '首次线索任务', taskExpReason: '-'
  },
  {
    id: 2, taskCode: 'TASK20260916002', agentRating: 'A', clueCode: 'HDCLUE1883735720', rChannel: 'R1-官网预约', custName: '李女士', phone: '15988889999',
    series: 'N6', latestSeries: 'N6 550km 智驭版', followStatus: '已完成', followCount: 6, taskType: '预外呼', initialClueStatus: '待分配',
    initialLevel: 'A级', initScore: 72, assignType: '首次分配', assignTime: '2026-09-16 10:15:20', agentAccount: '电销A组李雷', assignRule: '按当日接待优先分配',
    lastReturnResult: '试驾线索下发', lastTouchStatus: '正常接通', lastLevel: 'A级', lastResultReason: '已约专营店试驾', nextReviewTime: '-',
    receiveTime: '2026-09-16 10:00:00', lastFollowTime: '2026-09-16 10:20:45', isOverdue: '否', overdueStatus: '正常', timelyFirstTouch: '是',
    manualDispatch: '是', manualDispatchTime: '2026-09-16 10:22:00', noConnectScene: '否', pushPreCallStatus: '已收到反馈', driveSchedule: '是',
    initialClueSource: '官网预约页', isInfoNotFull: '否', newTaskType: '首次线索任务', taskExpReason: '-'
  },
  {
    id: 3, taskCode: 'TASK20260916003', agentRating: null, clueCode: 'HDCLUE1883735721', rChannel: 'R3-车展留资', custName: '王先生', phone: '18677776666',
    series: 'N7', latestSeries: 'N7 620km 旗舰版', followStatus: '待跟进', followCount: 1, taskType: '人工外呼', initialClueStatus: '待跟进',
    initialLevel: 'B级', initScore: 42, assignType: '二次分配', assignTime: '2026-09-16 11:00:15', agentAccount: '电销B组王五', assignRule: '随机分配',
    lastReturnResult: '无人接听下发', lastTouchStatus: '无人接听', lastLevel: 'B级', lastResultReason: '手机响铃无人接听', nextReviewTime: '2026-09-16 16:00',
    receiveTime: '2026-09-16 10:50:00', lastFollowTime: '2026-09-16 11:05:00', isOverdue: '是', overdueStatus: '临期', timelyFirstTouch: '否',
    manualDispatch: '否', manualDispatchTime: '-', noConnectScene: '是', pushPreCallStatus: '处理中', driveSchedule: '否',
    initialClueSource: '车展扫码', isInfoNotFull: '否', newTaskType: '重复线索任务', taskExpReason: '-'
  },
  {
    id: 4, taskCode: 'TASK20260916004', agentRating: 'B', clueCode: 'HDCLUE1883735722', rChannel: 'R2-垂媒引流', custName: '赵先生', phone: '13566665555',
    series: 'NX8', latestSeries: 'NX8 豪华版', followStatus: '已完成', followCount: 5, taskType: '预外呼', initialClueStatus: '培育中',
    initialLevel: 'H级', initScore: 95, assignType: '首次分配', assignTime: '2026-09-16 13:20:00', agentAccount: '电销C组赵六', assignRule: '按业绩排名优先分配',
    lastReturnResult: '意向线索下发', lastTouchStatus: '正常接通', lastLevel: 'H级', lastResultReason: '对比竞品汉EV后下发', nextReviewTime: '-',
    receiveTime: '2026-09-16 13:00:00', lastFollowTime: '2026-09-16 13:25:30', isOverdue: '否', overdueStatus: '正常', timelyFirstTouch: '是',
    manualDispatch: '否', manualDispatchTime: '-', noConnectScene: '否', pushPreCallStatus: '已同步', driveSchedule: '是',
    initialClueSource: '汽车之家API', isInfoNotFull: '否', newTaskType: '首次线索任务', taskExpReason: '-'
  },
  {
    id: 5, taskCode: 'TASK20260916005', agentRating: 'C', clueCode: 'HDCLUE1883735723', rChannel: 'R6-总部新媒体', custName: '陈女士', phone: '13911112222',
    series: '轩逸', latestSeries: '轩逸 超混电驱', followStatus: '暂缓', followCount: 2, taskType: '人工外呼', initialClueStatus: '暂缓',
    initialLevel: 'C级', initScore: 35, assignType: '首次分配', assignTime: '2026-09-16 14:45:00', agentAccount: '电销D组张敏', assignRule: '人工分配',
    lastReturnResult: '下次回访', lastTouchStatus: '忙音/出差', lastLevel: 'C级', lastResultReason: '客户出差约定下周回访', nextReviewTime: '2026-09-22 09:30',
    receiveTime: '2026-09-16 14:30:00', lastFollowTime: '2026-09-16 14:50:00', isOverdue: '否', overdueStatus: '正常', timelyFirstTouch: '是',
    manualDispatch: '否', manualDispatchTime: '-', noConnectScene: '否', pushPreCallStatus: '同步失败', driveSchedule: '否',
    initialClueSource: '抖音留资表单', isInfoNotFull: '是', newTaskType: '首次线索任务', taskExpReason: '手机关机拦截'
  },
  {
    id: 6, taskCode: 'TASK20260916006', clueCode: 'HDCLUE-DEMO-006', rChannel: 'R11-总部自媒体',
    custName: '钟先生（演示）', phone: '*******1051', series: 'NX8', latestSeries: 'NX8',
    followStatus: '任务终止', followCount: 3, taskType: '人工外呼', initialClueStatus: '培育中',
    initialLevel: 'H级', assignTime: '2026-09-14 14:48:36', agentAccount: '演示坐席E',
    lastReturnResult: '下次回访', lastTouchStatus: '无人接听', lastLevel: 'E级',
    nextReviewTime: '2026-09-18 19:00:00', receiveTime: '2026-09-10 15:55:11',
    lastFollowTime: '2026-09-16 14:20:48', isOverdue: '否', noConnectScene: '是',
    pushPreCallStatus: '已收到外呼反馈', driveSchedule: '否', newTaskType: '重复线索任务',
    initialClueSource: 'DNDC-车巴巴'
  }
];

function matchInitScoreFilter(itemScore, filterStr) {
  if (!filterStr || typeof filterStr !== 'string') return true;
  const str = filterStr.trim();
  if (!str) return true;
  if (itemScore === undefined || itemScore === null || isNaN(itemScore)) return false;
  const score = Number(itemScore);

  // 去除中文"分"字符和两端空格
  const cleanStr = str.replace(/分/g, '').trim();

  // 1. 范围区间匹配：0~50, 0-50, 0至50, 0到50 等
  const rangeMatch = cleanStr.match(/^(\d+)\s*(?:~|～|-|至|到)\s*(\d+)$/);
  if (rangeMatch) {
    const min = parseInt(rangeMatch[1], 10);
    const max = parseInt(rangeMatch[2], 10);
    const low = Math.min(min, max);
    const high = Math.max(min, max);
    return score >= low && score <= high;
  }

  // 2. 大于等于 / 大于：>=60, 60以上 等
  const gteMatch = cleanStr.match(/^(?:>=|≥|大于等于|>|大于)\s*(\d+)$/) || cleanStr.match(/^(\d+)\s*(?:以上|及以上)$/);
  if (gteMatch) {
    const min = parseInt(gteMatch[1], 10);
    return score >= min;
  }

  // 3. 小于等于 / 小于：<=50, 50以下 等
  const lteMatch = cleanStr.match(/^(?:<=|≤|小于等于|<|小于)\s*(\d+)$/) || cleanStr.match(/^(\d+)\s*(?:以下|及以下)$/);
  if (lteMatch) {
    const max = parseInt(lteMatch[1], 10);
    return score <= max;
  }

  // 4. 精确单个正整数匹配：如 50
  const singleMatch = cleanStr.match(/^(\d+)$/);
  if (singleMatch) {
    const target = parseInt(singleMatch[1], 10);
    return score === target;
  }

  return String(score).includes(cleanStr);
}

// 智能体评级引用回访工单录音分析结果，不从意向级别或预评分推算。
function getOpsManualTaskAgentRating(item) {
  return item.agentRating === undefined || item.agentRating === null || String(item.agentRating).trim() === '' ? '—' : String(item.agentRating).trim();
}
function getFilteredOpsManualCallTasks() {
  const filter = opsHqNurtureDraftFilters.callTaskDetail || {};
  return opsManualCallTaskMockData.filter(item => {
    if (!opsManualValueMatches(item.taskCode, filter.hqFilterTaskCode)
        || !opsManualValueMatches(item.clueCode, filter.hqFilterClueCode)
        || !opsManualValueMatches(item.custName, filter.hqFilterCustName)
        || (filter.hqFilterRChannel && filter.hqFilterRChannel !== item.rChannel)
        || !opsManualReportDateMatches(item.lastFollowTime?.slice(0, 10) || '', filter)) return false;
    if (!opsManualValueMatches(item.phone, filter.hqFilterCustTel)
        || (filter.hqFilterFollowStatus && item.followStatus !== filter.hqFilterFollowStatus)
        || !opsManualValueMatches(item.series, filter.hqFilterSeries)
        || (filter.hqFilterInitScore && !matchInitScoreFilter(item.initScore, filter.hqFilterInitScore))) return false;
    return true;
  });
}
const opsManualTaskExportColumns = [
  ['序号','id'],['任务编码','taskCode'],['线索编码','clueCode'],['线索R渠道','rChannel'],['客户姓名','custName'],['联系电话','phone'],['意向车系','series'],['最新留资车系','latestSeries'],['跟进状态','followStatus'],['跟进次数','followCount'],['任务类型','taskType'],['初始线索状态','initialClueStatus'],['初始意向级别','initialLevel'],['初始预评分','initScore'],['智能体评级','agentRating'],['分配类型','assignType'],['分配时间','assignTime'],['坐席账号','agentAccount'],['分配规则','assignRule'],['最新回访结果','lastReturnResult'],['最新接触状态','lastTouchStatus'],['最新意向级别','lastLevel'],['最新线索结果原因','lastResultReason'],['计划下次回访时间','nextReviewTime'],['接收时间','receiveTime'],['最新跟进时间','lastFollowTime'],['是否逾期','isOverdue'],['超期状态','overdueStatus'],['及时首触','timelyFirstTouch'],['人工手动下发','manualDispatch'],['人工手动下发更新时间','manualDispatchTime'],['人工外呼无人接通场景','noConnectScene'],['推送到预外呼状态','pushPreCallStatus'],['试驾排程','driveSchedule'],['初始线索来源','initialClueSource'],['是否留资未满','isInfoNotFull'],['新任务类型','newTaskType'],['任务异常原因','taskExpReason']
];

function getOpsHqNurtureRowCount(tabKey) {
  if (tabKey === 'messageRecord') return getFilteredOpsMessageRecords().length;
  if (tabKey === 'testDriveDetail' && typeof getSortedTestDriveData === 'function') return getSortedTestDriveData().length;
  return 5;
}

const opsHqNurtureMockData = [
  { index: 1, taskId: 'TASK20260916001', leadId: 'PYXS202605280001', channelR: 'R6-总部新媒体', customerName: '张先生', phone: '13812345678', intentSeries: '2026款探陆', latestSeries: '2026款探陆 旗舰版', followStatus: '跟进中', followCount: 4, taskType: '人工外呼', initialStatus: '培育中', initialLevel: 'H', assignType: '首次分配', assignTime: '2026-09-16 09:30:00', agentAccount: '电销D组张敏', store: '广州天河专营店', notes: '客户关注置换补贴及金融0息政策，预约本周六试驾。' },
  { index: 2, taskId: 'TASK20260916002', leadId: 'PYXS202605250118', channelR: 'R1-官网预约', customerName: '李女士', phone: '15988889999', intentSeries: 'N6', latestSeries: 'N6 智驾版', followStatus: '已完成', followCount: 6, taskType: '预外呼', initialStatus: '待分配', initialLevel: 'A', assignType: '首次分配', assignTime: '2026-09-16 10:15:20', agentAccount: '电销A组李雷', store: '上海浦东专营店', notes: '已协助下发意向专营店到店试驾，下发编号 DF2026091609.' },
  { index: 3, taskId: 'TASK20260916003', leadId: 'PYXS202605260045', channelR: 'R3-车展留资', customerName: '王先生', phone: '18677776666', intentSeries: 'N7', latestSeries: 'N7 旗舰款', followStatus: '待跟进', followCount: 1, taskType: '人工外呼', initialStatus: '待跟进', initialLevel: 'B', assignType: '重新分配', assignTime: '2026-09-16 11:00:15', agentAccount: '电销B组王五', store: '杭州滨江专营店', notes: '原坐席请假，系统重分至王五，计划今天下午二次外呼。' },
  { index: 4, taskId: 'TASK20260916004', leadId: 'PYXS202605240076', channelR: 'R2-垂媒引流', customerName: '赵先生', phone: '13566665555', intentSeries: 'NX8', latestSeries: 'NX8 豪华版', followStatus: '已完成', followCount: 5, taskType: '预外呼', initialStatus: '培育中', initialLevel: 'H', assignType: '首次分配', assignTime: '2026-09-16 13:20:00', agentAccount: '电销C组赵六', store: '成都高新专营店', notes: '客户对比竞品汉EV，重点沟通三电终身质保权益。' },
  { index: 5, taskId: 'TASK20260916005', leadId: 'PYXS202605270093', channelR: 'R6-总部新媒体', customerName: '陈女士', phone: '13911112222', intentSeries: '轩逸', latestSeries: '轩逸 超混电驱', followStatus: '暂缓', followCount: 2, taskType: '人工外呼', initialStatus: '暂缓', initialLevel: 'C', assignType: '首次分配', assignTime: '2026-09-16 14:45:00', agentAccount: '电销D组张敏', store: '深圳南山专营店', notes: '客户出差中，约定下周一再回访。' }
];

const testDriveAdvancedFilters = [
  ['driveStore', '预约专营店'], ['bookingDate', '预约试驾日期', 'date'],
  ['scheduleSubmitTime', '排程提交时间', 'date'], ['scheduleCreateTime', '系统排程建单时间', 'date'],
  ['latestRetainedSeries', '最新留资车系'], ['isRescheduled', '是否改期重排'],
  ['rescheduleSeriesName', '改期意向车系'], ['rescheduleDate', '改期试驾日期', 'date'],
  ['cancelTag', '取消发起方'], ['isOverdueCancel', '是否超时取消'], ['followAdvisor', '门店接待顾问', 'text'],
  ['isStoreFollowed', '门店是否跟进'], ['storeFollowStatus', '门店接待状态'],
  ['currentLeadLatestStatus', '线索当前状态'], ['storeFollowTime', '门店首次跟进时间', 'date'],
  ['agentAccount', '外呼坐席账号', 'text'], ['isHqFollowed', '总部是否跟进'],
  ['contactStatus', '外呼接通状态'], ['visitResult', '试驾后回访结果'], ['teleInitialStatus', '电销初始触达状态'],
  ['scheduleCode', '试驾排程编码', 'text'], ['leadCode', '培育线索编码', 'text'], ['manualTaskCode', '回访工单编码', 'text'],
  ['latestStoreFollowTime', '门店最后跟进时间', 'date'], ['driveVisitFollowStatus', '回访闭环状态']
];

function renderOpsHqTestDriveAdvancedFields() {
  const rows = getTestDriveWorkorders();
  return testDriveAdvancedFilters.map(([key, label, type]) => {
    const id = 'tdFilter_' + key;
    if (type === 'date') return `<div class="search-field"><label for="${id}From">${label}</label>
      <div style="display:flex;gap:4px;"><input class="form-input" type="date" id="${id}From" aria-label="${label}起始" style="min-width:0;width:50%;">
      <input class="form-input" type="date" id="${id}To" aria-label="${label}截止" style="min-width:0;width:50%;"></div></div>`;
    const options = [...new Set(rows.map(row => row[key]).filter(value => value && !['-', '—'].includes(value)))];
    return `<div class="search-field"><label for="${id}">${label}</label>
      ${type === 'text' ? `<input class="form-input" id="${id}" placeholder="请输入${label}">`
        : `<select class="form-input" id="${id}"><option value="">全部</option>${options.map(value =>
          `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('')}</select>`}</div>`;
  }).join('');
}

function renderOpsHqFilterFields(tabKey) {
  if (tabKey === 'aiCallTaskDetail') return renderOpsAiTaskFilters();
  if (tabKey === 'infoNotFullDetail') {
    return `
      <!-- 留资未满任务明细 4列全网格筛选条件 (28项字段 1:1 对齐) -->
      <!-- 第 1 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        任务编码：
        <input class="form-input" id="hqFilterNfTaskCode" placeholder="请输入任务编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        线索编码：
        <input class="form-input" id="hqFilterNfLeadCode" placeholder="请输入线索编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        客户姓名：
        <input class="form-input" id="hqFilterNfCustName" placeholder="请输入客户姓名" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        联系电话：
        <input class="form-input" id="hqFilterNfCustTel" placeholder="请输入联系电话" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>

      <!-- 第 2 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        线索R渠道：
        <select class="form-input" id="hqFilterNfChannel" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部渠道</option>
          <option value="R1-官网预约">R1-官网预约</option>
          <option value="R2-垂媒引流">R2-垂媒引流</option>
          <option value="R3-车展留资">R3-车展留资</option>
          <option value="R6-总部新媒体">R6-总部新媒体</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        意向车系：
        <select class="form-input" id="hqFilterNfSeries" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部车系</option>
          <option value="2026款探陆">2026款探陆</option>
          <option value="N6">N6</option>
          <option value="N7">N7</option>
          <option value="NX8">NX8</option>
          <option value="轩逸">轩逸</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        最新意向车系：
        <select class="form-input" id="hqFilterNfLatestSeries" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="探陆 380T 旗舰版">探陆 380T 旗舰版</option>
          <option value="N6 550km 智驭版">N6 550km 智驭版</option>
          <option value="N7 620km 激光雷达版">N7 620km 激光雷达版</option>
          <option value="NX8 旗舰四驱版">NX8 旗舰四驱版</option>
          <option value="轩逸 超混电驱 双擎版">轩逸 超混电驱 双擎版</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        跟进状态：
        <select class="form-input" id="hqFilterNfFollowStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部状态</option>
          <option value="跟进中">跟进中</option>
          <option value="已完成">已完成</option>
          <option value="待跟进">待跟进</option>
          <option value="暂缓">暂缓</option>
        </select>
      </label>

      <!-- 第 3 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        任务类型：
        <select class="form-input" id="hqFilterNfTaskType" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部类型</option>
          <option value="人工外呼">人工外呼</option>
          <option value="AI智能外呼">AI智能外呼</option>
          <option value="预外呼">预外呼</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        初始线索状态：
        <select class="form-input" id="hqFilterNfInitClueStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="待分配">待分配</option>
          <option value="待跟进">待跟进</option>
          <option value="培育中">培育中</option>
          <option value="暂缓">暂缓</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        初始意向级别：
        <select class="form-input" id="hqFilterNfInitLevel" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">请选择</option>
          ${DccLeadIntent.codes('report').map(lvl => `<option value="${lvl}">${lvl}级</option>`).join('')}
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        最新意向级别：
        <select class="form-input" id="hqFilterNfLatestLevel" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">请选择</option>
          ${DccLeadIntent.codes('report').map(lvl => `<option value="${lvl}">${lvl}级</option>`).join('')}
        </select>
      </label>

      <!-- 第 4 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        分配类型：
        <select class="form-input" id="hqFilterNfAssignType" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="首次分配">首次分配</option>
          <option value="重新分配">重新分配</option>
          <option value="自动分配">自动分配</option>
          <option value="手动分配">手动分配</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        分配账号：
        <input class="form-input" id="hqFilterNfAssignAccount" placeholder="请输入坐席工号/姓名" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        分配时间：
        <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
          <input class="form-input" type="date" value="2026-09-01" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
          <span style="color:#94a3b8; font-size:12px;">→</span>
          <input class="form-input" type="date" value="2026-09-16" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        </div>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        最新跟进时间：
        <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
          <input class="form-input" type="date" value="2026-09-01" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
          <span style="color:#94a3b8; font-size:12px;">→</span>
          <input class="form-input" type="date" value="2026-09-16" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        </div>
      </label>

      <!-- 第 5 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        接收时间：
        <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
          <input class="form-input" type="date" value="2026-09-01" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
          <span style="color:#94a3b8; font-size:12px;">→</span>
          <input class="form-input" type="date" value="2026-09-16" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        </div>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        计划下次回访时间：
        <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
          <input class="form-input" type="date" value="2026-09-01" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
          <span style="color:#94a3b8; font-size:12px;">→</span>
          <input class="form-input" type="date" value="2026-09-30" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        </div>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        最新接触状态：
        <select class="form-input" id="hqFilterNfTouchStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="用户接通">用户接通</option>
          <option value="无人接听">无人接听</option>
          <option value="忙音/拒接">忙音/拒接</option>
          <option value="关机/停机">关机/停机</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        最新回访结果：
        <select class="form-input" id="hqFilterNfReturnResult" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部结果</option>
          <option value="成功补全信息并预约试驾">成功补全信息并预约试驾</option>
          <option value="补全姓名车系-意向推进">补全姓名车系-意向推进</option>
          <option value="仅补全电话-待二次回访">仅补全电话-待二次回访</option>
          <option value="预约到店试驾">预约到店试驾</option>
          <option value="客户暂无购车意愿">客户暂无购车意愿</option>
        </select>
      </label>

      <!-- 第 6 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        是否逾期：
        <select class="form-input" id="hqFilterNfIsOverdue" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="是">是</option>
          <option value="否">否</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        超期状态：
        <select class="form-input" id="hqFilterNfOverdueStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="正常">正常</option>
          <option value="临期">临期</option>
          <option value="超期">超期</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        及时首触：
        <select class="form-input" id="hqFilterNfPromptFirstTouch" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="是">是</option>
          <option value="否">否</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        人工手动下发：
        <select class="form-input" id="hqFilterNfManualDispatch" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="是">是</option>
          <option value="否">否</option>
        </select>
      </label>

      <!-- 第 7 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        推送到预外呼状态：
        <select class="form-input" id="hqFilterNfPushPreCall" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="已收到外呼反馈">已收到外呼反馈</option>
          <option value="待推送">待推送</option>
          <option value="推送中">推送中</option>
          <option value="推送失败">推送失败</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        试驾排程：
        <select class="form-input" id="hqFilterNfTestDriveScheduled" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="已预约">已预约</option>
          <option value="未预约">未预约</option>
          <option value="排程下发">排程下发</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        初始线索来源：
        <select class="form-input" id="hqFilterNfInitialSource" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部来源</option>
          <option value="抖音留资表单">抖音留资表单</option>
          <option value="微信公众号">微信公众号</option>
          <option value="官网预约页">官网预约页</option>
          <option value="车展扫码">车展扫码</option>
          <option value="懂车帝App">懂车帝App</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        线索来源平台：
        <select class="form-input" id="hqFilterNfLeadPlatform" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部平台</option>
          <option value="总部新媒体平台">总部新媒体平台</option>
          <option value="东风日产官网">东风日产官网</option>
          <option value="车展营销系统">车展营销系统</option>
          <option value="懂车帝平台">懂车帝平台</option>
        </select>
      </label>
    `;
  }

  if (tabKey === 'messageRecord') return renderOpsSmsRecordFilterFields(false) + renderOpsSmsRecordFilterFields(true);

  if (tabKey === 'testDriveDetail') {
    return `
      <!-- 预约试驾明细 4列全网格筛选条件 (30项字段 1:1 对齐) -->
      <!-- 第 1 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        预约单号：
        <input class="form-input" id="hqFilterBookingNo" placeholder="请输入预约单号" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        客户姓名：
        <input class="form-input" id="hqFilterCustName" placeholder="请输入客户姓名" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        联系电话：
        <input class="form-input" id="hqFilterCustTel" placeholder="请输入联系电话" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>

      <!-- 第 2 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        预约专营店：
        <select class="form-input" id="hqFilterTdStore" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部专营店</option>
          <option value="广州天河专营店">广州天河专营店</option>
          <option value="上海浦东专营店">上海浦东专营店</option>
          <option value="北京朝阳专营店">北京朝阳专营店</option>
          <option value="深圳福田专营店">深圳福田专营店</option>
          <option value="成都高新专营店">成都高新专营店</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        预约车系：
        <select class="form-input" id="hqFilterTdSeries" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部车系</option>
          <option value="2026款探陆">2026款探陆</option>
          <option value="N6">N6</option>
          <option value="N7">N7</option>
          <option value="NX8">NX8</option>
          <option value="轩逸">轩逸</option>
          <option value="天籁">天籁</option>
          <option value="奇骏">奇骏</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        预约试驾日期：
        <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
          <input class="form-input" type="date" value="2026-09-01" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
          <span style="color:#94a3b8; font-size:12px;">→</span>
          <input class="form-input" type="date" value="2026-09-30" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        </div>
      </label>

      <!-- 第 3 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        回访工单编码：
        <input class="form-input" id="hqFilterManualTaskCode" placeholder="请输入回访工单编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        培育线索编码：
        <input class="form-input" id="hqFilterClueCode" placeholder="请输入培育线索编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        试驾排程编码：
        <input class="form-input" id="hqFilterScheduleCode" placeholder="请输入试驾排程编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        最新留资车系：
        <select class="form-input" id="hqFilterTdLastSeries" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">请选择</option>
          <option value="探陆 380T 旗舰版">探陆 380T 旗舰版</option>
          <option value="N6 550km 智驭版">N6 550km 智驭版</option>
          <option value="N7 620km 激光雷达版">N7 620km 激光雷达版</option>
          <option value="NX8 旗舰四驱版">NX8 旗舰四驱版</option>
          <option value="轩逸 超混电驱 双擎版">轩逸 超混电驱 双擎版</option>
        </select>
      </label>

      <!-- 第 4 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        试驾履约状态：
        <select class="form-input" id="hqFilterDriveStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部状态</option>
          <option value="待履约">待履约</option>
          <option value="已履约">已履约</option>
          <option value="已取消">已取消</option>
          <option value="履约中">履约中</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        是否改期重排：
        <select class="form-input" id="hqFilterIsRescheduled" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="是">是</option>
          <option value="否">否</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        改期试驾日期：
        <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
          <input class="form-input" type="date" value="2026-09-01" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
          <span style="color:#94a3b8; font-size:12px;">→</span>
          <input class="form-input" type="date" value="2026-09-30" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        </div>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        改期意向车系：
        <select class="form-input" id="hqFilterRescheduleSeries" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部车系</option>
          <option value="2026款探陆">2026款探陆</option>
          <option value="N6">N6</option>
          <option value="N7">N7</option>
          <option value="NX8">NX8</option>
        </select>
      </label>

      <!-- 第 5 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        排程提交时间：
        <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
          <input class="form-input" type="date" value="2026-09-01" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
          <span style="color:#94a3b8; font-size:12px;">→</span>
          <input class="form-input" type="date" value="2026-09-16" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        </div>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        系统排程建单时间：
        <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
          <input class="form-input" type="date" value="2026-09-01" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
          <span style="color:#94a3b8; font-size:12px;">→</span>
          <input class="form-input" type="date" value="2026-09-16" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        </div>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        是否超时取消：
        <select class="form-input" id="hqFilterIsOverdueCancel" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="是">是</option>
          <option value="否">否</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        取消发起方：
        <select class="form-input" id="hqFilterCancelTag" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="系统取消">系统取消</option>
          <option value="用户取消">用户取消</option>
          <option value="门店取消">门店取消</option>
        </select>
      </label>

      <!-- 第 6 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        门店接待顾问：
        <input class="form-input" id="hqFilterAdvisor" placeholder="请输入门店接待顾问姓名" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        门店是否跟进：
        <select class="form-input" id="hqFilterIsStoreFollowed" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="是">是</option>
          <option value="否">否</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        门店接待状态：
        <select class="form-input" id="hqFilterStoreFollowStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="待联系">待联系</option>
          <option value="已联系邀约">已联系邀约</option>
          <option value="重排已确认">重排已确认</option>
          <option value="已接待试驾">已接待试驾</option>
          <option value="已取消试驾">已取消试驾</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        门店首次跟进时间：
        <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
          <input class="form-input" type="date" value="2026-09-01" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
          <span style="color:#94a3b8; font-size:12px;">→</span>
          <input class="form-input" type="date" value="2026-09-16" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        </div>
      </label>

      <!-- 第 7 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        线索当前状态：
        <select class="form-input" id="hqFilterCurrentLeadStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部状态</option>
          <option value="待分配">待分配</option>
          <option value="培育中">培育中</option>
          <option value="待到店试驾">待到店试驾</option>
          <option value="已到店试驾">已到店试驾</option>
          <option value="已试驾洽谈中">已试驾洽谈中</option>
          <option value="已战败">已战败</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        门店最后跟进时间：
        <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
          <input class="form-input" type="date" value="2026-09-01" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
          <span style="color:#94a3b8; font-size:12px;">→</span>
          <input class="form-input" type="date" value="2026-09-16" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        </div>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        外呼坐席账号：
        <input class="form-input" id="hqFilterAgentAccount" placeholder="请输入坐席工号/姓名" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        总部是否跟进：
        <select class="form-input" id="hqFilterIsHqFollowed" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="是">是</option>
          <option value="否">否</option>
        </select>
      </label>

      <!-- 第 8 行 (4列) -->
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        外呼接通状态：
        <select class="form-input" id="hqFilterContactStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部状态</option>
          <option value="正常接通">正常接通</option>
          <option value="无人接听">无人接听</option>
          <option value="企微跟进">企微跟进</option>
          <option value="客户拒绝">客户拒绝</option>
          <option value="关机/停机">关机/停机</option>
        </select>

      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        电销初始触达状态：
        <select class="form-input" id="hqFilterTeleInitialStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部</option>
          <option value="待联系">待联系</option>
          <option value="已派单">已派单</option>
          <option value="培育中">培育中</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        试驾后回访结果：
        <select class="form-input" id="hqFilterVisitResult" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部结果</option>
          <option value="意向高-推进购车订金">意向高-推进购车订金</option>
          <option value="深度意向-申请专属礼包">深度意向-申请专属礼包</option>
          <option value="重排确认">重排确认</option>
          <option value="预约取消-待节后跟进">预约取消-待节后跟进</option>
        </select>
      </label>
      <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
        回访闭环状态：
        <select class="form-input" id="hqFilterDriveVisitFollowStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
          <option value="">全部状态</option>
          <option value="已办结">已办结</option>
          <option value="跟进中">跟进中</option>
          <option value="待处理">待处理</option>
        </select>
      </label>
    `;
  }

  const manual = tabKey === 'callTaskDetail';
  const masked = manual && isOpsMaskedManualReport();
  const primaryFields = `
    ${manual ? `<label for="hqFilterManualSource">业务来源：
      <select class="form-input" id="hqFilterManualSource" onchange="switchOpsManualSource(this.value)">
        <option value="regular" ${masked ? '' : 'selected'}>常规培育</option>
        <option value="masked" ${masked ? 'selected' : ''}>抖音掩码留资</option>
      </select>
    </label>` : ''}
    <label class="hq-report-range" style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      <span>${masked ? '最近跟进时间：' : '<span style="color:#ef4444; font-weight:bold;">*</span>更新时间：'}</span>
      <div class="date-range" style="display:flex; gap:4px; margin-top:6px; align-items:center;">
        <input class="form-input date-input" type="date" value="${masked ? '' : opsHqNurtureFilter.startDate || '2026-08-01'}" aria-label="开始日期" id="hqFilterStartDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        <span class="date-range-sep" style="color:#94a3b8; font-size:12px;">${manual ? '至' : '→'}</span>
        <input class="form-input date-input" type="date" value="${masked ? '' : opsHqNurtureFilter.endDate || '2026-09-16'}" aria-label="结束日期" id="hqFilterEndDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
      </div>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      任务编码：
      <input class="form-input" id="hqFilterTaskCode" placeholder="请输入" value="${manual ? '' : opsHqNurtureFilter.keyword || ''}" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      ${masked ? '原线索编码：' : '培育线索编码：'}
      <input class="form-input" id="hqFilterClueCode" placeholder="请输入" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      线索R渠道：
      <select class="form-input" id="hqFilterRChannel" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        ${masked ? opsMaskedDefaultChannels.map(code => `<option value="${code}">${code}</option>`).join('') : `
        <option value="R1-官网预约">R1-官网预约</option>
        <option value="R2-垂媒引流">R2-垂媒引流</option>
        <option value="R3-车展留资">R3-车展留资</option>
        <option value="R6-总部新媒体">R6-总部新媒体</option>
        <option value="R11-总部自媒体">R11-总部自媒体</option>`}
      </select>
    </label>

    <!-- 第 2 行 -->
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      客户姓名：
      <input class="form-input" id="hqFilterCustName" placeholder="请输入" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
    </label>
  `;
  const advancedFields = masked ? `
    <label for="hqFilterAgentAccount">坐席账号：<input class="form-input" id="hqFilterAgentAccount" placeholder="请输入坐席工号/姓名"></label>
    <label for="hqFilterVerification">号码确认状态：<select class="form-input" id="hqFilterVerification">
      <option value="">全部</option>
      ${Object.entries(opsMaskedVerification).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}
    </select></label>
    <label for="hqFilterPlatformPhoneReturn">平台明文回传状态：<select class="form-input" id="hqFilterPlatformPhoneReturn">
      <option value="">全部</option>${Object.entries(opsPlatformPhoneStates).map(([key,label]) => `<option value="${key}">${label}</option>`).join('')}
    </select></label>` : `
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      联系电话：
      <input class="form-input" id="hqFilterCustTel" placeholder="请输入" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      意向车系：
      <select class="form-input" id="hqFilterSeries" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        ${['2026款探陆', 'N6', 'N7', 'NX8', '轩逸'].map(v => `<option value="${v}" ${opsHqNurtureFilter.seriesCode === v ? 'selected' : ''}>${v}</option>`).join('')}
      </select>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      最新留资车系：
      <select class="form-input" id="hqFilterLastSeries" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="探陆 380T 旗舰版">探陆 380T 旗舰版</option>
        <option value="N6 550km 智驭版">N6 550km 智驭版</option>
        <option value="N7 620km 旗舰版">N7 620km 旗舰版</option>
        <option value="NX8 豪华版">NX8 豪华版</option>
        <option value="轩逸 超混电驱">轩逸 超混电驱</option>
      </select>
    </label>

    <!-- 第 3 行 -->
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      跟进状态：
      <select class="form-input" id="hqFilterFollowStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        ${['跟进中', '已完成', '待跟进', '暂缓', '任务终止'].map(v => `<option value="${v}" ${opsHqNurtureFilter.followStatus === v ? 'selected' : ''}>${v}</option>`).join('')}
      </select>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      最新意向级别：
      <select class="form-input" id="hqFilterLastLevel" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        ${DccLeadIntent.codes('report').map(lvl => `<option value="${lvl}">${lvl}级</option>`).join('')}
      </select>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      首次线索状态：
      <select class="form-input" id="hqFilterInitialClueStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="待分配">待分配</option>
        <option value="待跟进">待跟进</option>
        <option value="培育中">培育中</option>
        <option value="暂缓">暂缓</option>
      </select>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      首次意向级别：
      <select class="form-input" id="hqFilterInitialLevel" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        ${DccLeadIntent.codes('report').map(lvl => `<option value="${lvl}">${lvl}级</option>`).join('')}
      </select>
    </label>

    <!-- 第 4 行 -->
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      首次线索来源：
      <select class="form-input" id="hqFilterFirstSource" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="抖音直播间">抖音直播间</option>
        <option value="官微小程序">官微小程序</option>
        <option value="车展扫码">车展扫码</option>
        <option value="懂车帝App">懂车帝App</option>
        <option value="小红书">小红书</option>
      </select>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      培育沟通方式：
      <select class="form-input" id="hqFilterNurtureCommMode" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="AI智能外呼">AI智能外呼</option>
        <option value="人工客服外呼">人工客服外呼</option>
        <option value="预外呼触达">预外呼触达</option>
      </select>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      外呼类型：
      <select class="form-input" id="hqFilterTaskType" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="1">AI智能外呼</option>
        <option value="2">人工外呼</option>
        <option value="3">预外呼</option>
      </select>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      同步外呼系统状态：
      <select class="form-input" id="hqFilterSyncCallStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="1">已同步</option>
        <option value="2">处理中</option>
        <option value="3">同步成功</option>
        <option value="4">同步失败</option>
      </select>
    </label>

    <!-- 第 5 行 -->
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      是否逾期：
      <select class="form-input" id="hqFilterIsOverdue" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="1">是</option>
        <option value="0">否</option>
      </select>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      超期状态：
      <select class="form-input" id="hqFilterOverdueStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="1">临期</option>
        <option value="2">超期</option>
        <option value="0">正常</option>
      </select>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      人工手动下发：
      <select class="form-input" id="hqFilterManualDispatch" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="1">是</option>
        <option value="0">否</option>
      </select>
    </label>
    <label class="hq-report-range" style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      人工手动下发更新时间：
      <div class="date-range" style="display:flex; gap:4px; margin-top:6px; align-items:center;">
        <input class="form-input date-input" type="date" value="2026-09-01" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        <span class="date-range-sep" style="color:#94a3b8; font-size:12px;">${manual ? '至' : '→'}</span>
        <input class="form-input date-input" type="date" value="2026-09-16" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
      </div>
    </label>

    <!-- 第 6 行 -->
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      人工外呼无人接通场景：
      <select class="form-input" id="hqFilterNoConnectScene" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="1">忙音/拒接</option>
        <option value="2">关机</option>
        <option value="3">空号/停机</option>
      </select>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      初始线索来源：
      <select class="form-input" id="hqFilterInitialSource" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="微信公众号">微信公众号</option>
        <option value="官网预约页">官网预约页</option>
        <option value="车展扫码">车展扫码</option>
        <option value="汽车之家API">汽车之家API</option>
        <option value="抖音留资表单">抖音留资表单</option>
      </select>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      是否留资未满：
      <select class="form-input" id="hqFilterIsInfoNotFull" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="1">是</option>
        <option value="0">否</option>
      </select>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      线索来源平台：
      <select class="form-input" id="hqFilterLeadPlatform" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
        <option value="">请选择</option>
        <option value="总部新媒体平台">总部新媒体平台</option>
        <option value="东风日产官网">东风日产官网</option>
        <option value="车展营销系统">车展营销系统</option>
        <option value="懂车帝平台">懂车帝平台</option>
      </select>
    </label>

    <!-- 第 7 行 -->
    <label class="hq-report-range" style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      回访记录更新时间：
      <div class="date-range" style="display:flex; gap:4px; margin-top:6px; align-items:center;">
        <input class="form-input date-input" type="date" value="2026-09-01" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
        <span class="date-range-sep" style="color:#94a3b8; font-size:12px;">${manual ? '至' : '→'}</span>
        <input class="form-input date-input" type="date" value="2026-09-16" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
      </div>
    </label>
    <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
      初始预评分：
      <input class="form-input" id="hqFilterInitScore" placeholder="正整数或区间，如：0分~50分" value="${opsHqNurtureFilter.initScore || ''}" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
    </label>
  `;
  return manual ? renderOpsManualReportFilters(primaryFields, advancedFields) : primaryFields + advancedFields;
}

const opsSmsColumns = [
  ['index','序号',56], ['phone','发送手机',130], ['taskCode','任务编码',190], ['templateName','引用模板名称',200], ['content','短信内容',300], ['sendStatus','发送状态',110], ['sendMethod','发送方式',100], ['failureReason','结果说明',210], ['createTime','创建时间',124], ['sendTime','发送时间',124], ['agentAccount','发送坐席账号',190]
];
let opsSmsSortField = 'sendTime';
let opsSmsSortDirection = 'desc';
let opsSmsVisibleFields = opsSmsColumns.map(c => c[0]);

function renderOpsSmsColumns(html) {
  const template = document.createElement('template'); template.innerHTML = html;
  const table = template.content.querySelector('table');
  const hidden = opsSmsColumns.map((c,i) => opsSmsVisibleFields.includes(c[0]) ? -1 : i).filter(i => i >= 0);
  [...table.querySelectorAll('tr')].forEach(row => {
    if (row.children.length > 1) hidden.slice().reverse().forEach(i => row.children[i].remove());
    else row.firstElementChild.colSpan = opsSmsVisibleFields.length + 1;
  });
  hidden.slice().reverse().forEach(i => table.querySelector('colgroup').children[i].remove());
  table.style.minWidth = (80 + opsSmsColumns.filter(c => opsSmsVisibleFields.includes(c[0])).reduce((sum,c)=>sum+c[2],0)) + 'px';
  return template.innerHTML;
}

function refreshOpsSmsTable() {
  const old = document.querySelector('#opsHqNurtureReportPage .sms-records-table-scroll'); if (!old) return;
  const left = old.scrollLeft;
  const template = document.createElement('template'); template.innerHTML = renderSpecificOpsHqNurtureTable('messageRecord');
  const replacement = template.content.querySelector('.sms-records-table-scroll'); old.replaceWith(replacement); replacement.scrollLeft = left;
}

function changeOpsSmsSort() {
  opsSmsSortField = document.getElementById('opsSmsSortField').value;
  opsSmsSortDirection = document.getElementById('opsSmsSortDirection').value;
  refreshOpsSmsTable();
}

function closeOpsSmsFieldPicker() {
  document.getElementById('opsSmsFieldPicker')?.remove();
  document.getElementById('opsSmsFieldTrigger')?.setAttribute('aria-expanded','false');
}

function toggleOpsSmsFieldPicker() {
  if (document.getElementById('opsSmsFieldPicker')) { closeOpsSmsFieldPicker(); return; }
  const trigger = document.getElementById('opsSmsFieldTrigger'), rect = trigger.getBoundingClientRect();
  const panel = document.createElement('div'); panel.id = 'opsSmsFieldPicker'; panel.className = 'field-picker-panel show sms-records-field-panel';
  panel.setAttribute('role','group'); panel.setAttribute('aria-label','选择显示字段');
  panel.innerHTML = `<div class="field-picker-grid">${opsSmsColumns.map(c => `<label class="field-check"><input type="checkbox" value="${c[0]}" ${opsSmsVisibleFields.includes(c[0]) ? 'checked' : ''} onchange="toggleOpsSmsField(this)">${c[1]}</label>`).join('')}</div>`;
  document.body.appendChild(panel);
  panel.style.top = Math.max(8, Math.min(rect.bottom+8, window.innerHeight-panel.offsetHeight-12))+'px';
  panel.style.left = Math.max(12, Math.min(rect.right-panel.offsetWidth,window.innerWidth-panel.offsetWidth-12))+'px';
  trigger.setAttribute('aria-expanded','true'); panel.querySelector('input').focus();
}

function toggleOpsSmsField(input) {
  if (!input.checked && opsSmsVisibleFields.length === 1) { input.checked = true; showToast('请至少保留一个显示字段',false); return; }
  opsSmsVisibleFields = input.checked ? [...opsSmsVisibleFields,input.value] : opsSmsVisibleFields.filter(key=>key!==input.value);
  refreshOpsSmsTable();
}

document.addEventListener('click', event => { if (!event.target.closest('#opsSmsFieldPicker,#opsSmsFieldTrigger')) closeOpsSmsFieldPicker(); });
document.addEventListener('keydown', event => { if(event.key === 'Escape' && document.getElementById('opsSmsFieldPicker')) { closeOpsSmsFieldPicker(); document.getElementById('opsSmsFieldTrigger')?.focus(); } });
window.addEventListener('resize',closeOpsSmsFieldPicker);
window.addEventListener('scroll', event => { if (event.target !== document.getElementById('opsSmsFieldPicker') && !document.getElementById('opsSmsFieldPicker')?.contains(event.target)) closeOpsSmsFieldPicker(); },true);

function exportOpsSmsRecords() {
  const rows = getFilteredOpsMessageRecords(), columns = opsSmsColumns.filter(c=>opsSmsVisibleFields.includes(c[0]));
  const csv = [columns.map(c=>csvEscape(c[1])).join(','), ...rows.map((row,i)=>columns.map(c=>csvEscape(c[0]==='index' ? i+1 : (c[0]==='sendMethod' ? row.sendMethod || '自动发送' : row[c[0]]) || '')).join(','))];
  downloadCsvFile('短信记录.csv',csv,`已导出 ${rows.length} 条短信记录`);
}

function renderOpsSmsRecordDateRange(prefix, title) {
  return `<label class="sms-records-filter-field sms-records-date-field">
    <span>${title}</span>
    <div class="sms-records-date-range">
      <input class="form-input" id="${prefix}StartDate" type="date" aria-label="${title}开始日期" />
      <span>至</span>
      <input class="form-input" id="${prefix}EndDate" type="date" aria-label="${title}结束日期" />
    </div>
  </label>`;
}

function renderOpsSmsRecordFilterFields(advanced) {
  if (advanced) {
    return `<label class="sms-records-filter-field sms-records-content-field"><span>短信内容关键字</span><input class="form-input" id="hqFilterMsgContentKey" placeholder="请输入短信正文关键字" /></label>
      ${renderOpsSmsRecordDateRange('hqFilterMsgCreate', '创建时间')}
      ${renderOpsSmsRecordDateRange('hqFilterMsgSend', '发送时间')}`;
  }
  const records = typeof opsMessageRecordMockData !== 'undefined' ? opsMessageRecordMockData : [];
  const options = values => [...new Set(values)].map(value => `<option value="${escapeAttr(value)}">${escapeHtml(value)}</option>`).join('');
  return `<label class="sms-records-filter-field"><span>任务编码</span><input class="form-input" id="hqFilterMsgTaskCode" placeholder="请输入任务编码" /></label>
    <label class="sms-records-filter-field"><span>发送手机</span><input class="form-input" id="hqFilterMsgPhone" placeholder="请输入手机号或号码片段" /></label>
    <label class="sms-records-filter-field"><span>引用模板名称</span><select class="form-input" id="hqFilterMsgTemplate"><option value="">全部模板</option>${options(records.map(item => item.templateName))}</select></label>
    <label class="sms-records-filter-field"><span>发送状态</span><select class="form-input" id="hqFilterMsgSendStatus"><option value="">全部状态</option><option value="发送成功">发送成功</option><option value="发送失败">发送失败</option><option value="发送中">发送中</option><option value="待发送">待发送</option><option value="结果待核对">结果待核对</option><option value="发送拦截">发送拦截</option></select></label>
    <label class="sms-records-filter-field"><span>发送坐席账号</span><select class="form-input" id="hqFilterMsgAgent"><option value="">全部坐席</option>${options(records.map(item => item.agentAccount))}</select></label>`;
}

function renderOpsSmsRecordFilter() {
  return `<div class="sms-records-filter-panel">
    <h3 class="sms-records-filter-title">筛选查询</h3>
    <div class="sms-records-filter-grid sms-records-common">${renderOpsSmsRecordFilterFields(false)}
      <div class="sms-records-filter-actions"><button type="button" class="btn-primary" onclick="applyOpsHqNurtureFilter()">查询</button><button type="button" class="btn-secondary" onclick="resetOpsHqNurtureFilter()">重置</button></div>
    </div>
    <div class="sms-records-filter-more-area">
      <button type="button" class="hq-filter-expand sms-records-more" aria-expanded="${opsHqNurtureAdvancedExpanded}" aria-controls="hqSmsAdvancedFilters" onclick="toggleOpsHqAdvancedFilter()"><span id="hqAdvancedFilterText">更多筛选 <span>${opsHqNurtureAdvancedExpanded ? '收起' : '展开'}</span></span></button>
      <div class="sms-records-filter-grid sms-records-advanced" id="hqSmsAdvancedFilters" ${opsHqNurtureAdvancedExpanded ? '' : 'hidden'}>${renderOpsSmsRecordFilterFields(true)}</div>
    </div>
  </div>`;
}

function matchesOpsSmsRecordDate(value, start, end) {
  if (!start && !end) return true;
  const day = String(value || '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && (!start || day >= start) && (!end || day <= end);
}

function getFilteredOpsMessageRecords() {
  const records = typeof opsMessageRecordMockData !== 'undefined' ? opsMessageRecordMockData : [];
  const filter = opsHqNurtureDraftFilters.messageRecord || {};
  const includes = (value, query) => !query || String(value || '').toLowerCase().includes(query.toLowerCase());
  return records.filter(item => {
    if (!includes(item.taskCode, filter.hqFilterMsgTaskCode)) return false;
    if (!includes(item.phone, filter.hqFilterMsgPhone) && !includes(item.recipientPhone, filter.hqFilterMsgPhone)) return false;
    if (filter.hqFilterMsgTemplate && item.templateName !== filter.hqFilterMsgTemplate) return false;
    if (filter.hqFilterMsgSendStatus && item.sendStatus !== filter.hqFilterMsgSendStatus) return false;
    if (filter.hqFilterMsgAgent && item.agentAccount !== filter.hqFilterMsgAgent) return false;
    if (!includes(item.content, filter.hqFilterMsgContentKey)) return false;
    return matchesOpsSmsRecordDate(item.createTime, filter.hqFilterMsgCreateStartDate, filter.hqFilterMsgCreateEndDate)
      && matchesOpsSmsRecordDate(item.sendTime, filter.hqFilterMsgSendStartDate, filter.hqFilterMsgSendEndDate);
  }).sort((a,b) => { const result = String(a[opsSmsSortField] || '').localeCompare(String(b[opsSmsSortField] || ''), 'zh-CN', {numeric:true}); return opsSmsSortDirection === 'asc' ? result : -result; });
}

const opsManualSourceParams = new URLSearchParams(location.search);
let opsManualSource = opsManualSourceParams.get('manualTaskSource') === 'masked' ? 'masked' : 'regular';
const opsMaskedReportLocal = opsManualSourceParams.get('dccMode') === 'local';
const opsMaskedReportTime = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai', dateStyle: 'short', timeStyle: 'short'
});
const opsMaskedReportContacts = {
  connected: '正常接通', no_answer: '无人接听', wechat_follow_up: '企微跟进',
  rejected: '客户拒绝', busy: '忙音/秘书台', invalid: '空号', not_called: '未外呼'
};
const opsMaskedReportResults = {
  callback: '下次回访', return_no_phone: '回访完成（未取得手机号）',
  recorded: '记录本次跟进', completed: '回访完成', dispatch_store: '下发门店（历史记录）', test_drive: '试驾排程下发',
  handoff_store: '未取得手机号，转门店跟进'
};
const opsMaskedDefaultChannels = ['R4', 'R6', 'R10', 'R11'];
const opsMaskedColumns = ['序号', '任务编码', '线索编码', '线索R渠道', '客户姓名', '跟进状态', '号码确认状态', '平台明文回传状态', '联系电话', '原始掩码号', '虚拟号',
  '原意向车系', '当前意向车系', '跟进次数', '坐席账号', '最新跟进时间'];
const opsMaskedVerification = {
  waiting_without_candidate:'未填手机号，等待明文', expired_without_phone:'未取得手机号，待继续跟进', supervisor_required:'原坐席无法承接，待组长处理',
  none: '未提交手机号', waiting_provider: '候选已保存，等待明文', passed: '最终号码已确认',
  unknown: '历史提交缺少核验记录', pending: '已提交，等待核验',
  failed: '手机号核验未通过', timed_out: '号码核验结果待核对'
};
const opsPlatformPhoneStates = {valid_received:'已有效回传',no_valid_return:'尚无有效回传',unknown:'历史未知'};
let opsMaskedReportFilter = {};

function isOpsMaskedManualReport() {
  return opsHqNurtureActiveTab === 'callTaskDetail' && opsManualSource === 'masked';
}

const opsManualSharedFields = ['hqFilterTaskCode', 'hqFilterClueCode', 'hqFilterRChannel', 'hqFilterCustName'];

function readOpsReportFilters(container) {
  return Object.fromEntries([...container.querySelectorAll('.mw-report-filter-card input[id], .mw-report-filter-card select[id]')]
    .filter(field => field.id !== 'hqFilterManualSource').map(field => [field.id, field.value.trim()]));
}

function switchOpsManualSource(source) {
  const current = readOpsReportFilters(document.getElementById('opsHqNurtureReportPage'));
  const target = source === 'masked' ? opsMaskedReportFilter : (opsHqNurtureDraftFilters.callTaskDetail ||= {});
  for (const key of opsManualSharedFields) target[key] = current[key];
  if (current.hqFilterRChannel) {
    const channel = current.hqFilterRChannel.split('-')[0];
    target.hqFilterRChannel = source === 'masked'
      ? channel
      : (opsManualCallTaskMockData.find(row => row.rChannel.startsWith(channel + '-'))?.rChannel || '');
  }
  opsManualSource = source;
  renderOpsHqNurtureReportPage();
  document.getElementById('hqFilterManualSource')?.focus();
}

function opsManualValueMatches(value, query) {
  return !query || String(value ?? '').toLowerCase().includes(query.toLowerCase());
}

function opsManualReportDateMatches(date, filter) {
  return (!filter.hqFilterStartDate || date >= filter.hqFilterStartDate)
    && (!filter.hqFilterEndDate || (date && date <= filter.hqFilterEndDate));
}

function opsMaskedReportDate(value) {
  const time = window.maskedMonitoring.timestamp(value);
  return Number.isFinite(time) ? opsMaskedReportTime.format(time) : '';
}

function getOpsMaskedVerificationState(row) {
  window.dccMaskedWorklist.settlePhoneWait(row);
  if (!row.followupVerification && row.followupPhoneWait) {
    if (row.followupPhoneWait.status === 'waiting_provider') return 'waiting_without_candidate';
    if (row.followupPhoneWait.status === 'expired') return row.followupPhoneWait.needsSupervisor ? 'supervisor_required' : 'expired_without_phone';
  }
  const status = (row.testDriveRequest?.verification || row.followupVerification)?.status;
  if (status && Object.hasOwn(opsMaskedVerification, status)) return status;
  return row.manualFollowup?.result === 'candidate' ? 'unknown' : 'none';
}

function opsMaskedReportVisitResult(visit) {
  const result = visit.visitResult || visit.result;
  return getReturnVisitResultOptions().find(option => option.value === result)?.label
    || (result === 'no_answer_dispatch' ? '无人接听下发' : opsMaskedReportResults[result]);
}

function opsMaskedReportContactPhone(row) {
  const phone = window.dccMaskedWorklist.contactPhone(row);
  return /^1\d{10}$/.test(phone) ? phone : '';
}

function opsMaskedReportHandoff(row) {
  const receipt = row.noPhoneReturn;
  return receipt?.kind === 'store_handoff' ? receipt : null;
}

const opsMaskedStoreReceiptLabels = {
  pending_confirmation: '门店接单待核对', not_received: '门店确认未接单',
  rejected: '门店接单失败', accepted: '门店已接单'
};

let opsMaskedDetailItem = null;
let opsMaskedReportReturnTask = '';

function maskOpsWorkorderNote(value) {
  return String(value ?? '').replace(/(?:\+?86[ -]?)?1[3-9]\d(?:[ -]?\d){8}/g, number => number.replace(/\d(?=(?:\D*\d){4})/g, '*'));
}

function openOpsMaskedReportDetail(row, visits) {
  const worklist = window.dccMaskedWorklist;
  const latest = row.manualFollowup || visits[0] || {};
  const aiHandoff = row.aiHandoff;
  const intent = {carSeriesId: row.series, storeId: row.intentionStore, ...latest.intent};
  const storeName = code => code ? window.getNurtureIntentStoreName(code) : '';
  const handoff = opsMaskedReportHandoff(row);
  const numberAttempt = row.testDriveRequest?.verification || row.followupVerification;
  const platform = worklist.platformPhoneReturn(row);
  const verificationState = getOpsMaskedVerificationState(row);
  const followStatus = opsMaskedFollowStatus(row, latest);
  const planned = !row.followupComplete && !handoff && !['waiting_provider','waiting_without_candidate'].includes(verificationState) ? latest.nextVisitAt : null;
  const overdue = window.maskedMonitoring.timestamp(planned);
  const followCount = row.manualFollowupCount ?? visits.length;
  const phone = opsMaskedReportContactPhone(row);
  const originalSeries = row.intentSeriesName || row.series;
  const currentSeries = intent.carSeriesId === row.series ? originalSeries : intent.carSeriesId;
  const agentAccount = row.owner ? [worklist.agents[row.owner], row.owner].filter(Boolean).join(' · ') : '';
  opsMaskedDetailItem = {
    taskId: row.task, customerName: row.name, phone, followStatus,
    handoffUrl: worklist.handoffUrl(row),
    seatTaskUrl: row.owner ? worklist.seatTaskUrl(row) : '',
    platformReturn: platform,
    aiHandoff,
    followupTimeline: visits.map(visit => ({time: visit.visitedAt,
      contact: opsMaskedReportContacts[visit.contactStatus], result: opsMaskedReportVisitResult(visit),
      actor: visit.submittedBy ? [worklist.agents[visit.submittedBy], visit.submittedBy].filter(Boolean).join(' · ') : '',
      note: visit.note})),
    intentSeries: currentSeries, assignTime: opsMaskedReportDate(row.assignedAt), agentAccount,
    overview: [
      ['最新回访结果', opsMaskedReportVisitResult(latest)],
      ['最新跟进时间', opsMaskedReportDate(latest.visitedAt)],
      ['计划下次回访时间', opsMaskedReportDate(planned)],
      ['跟进状态', followStatus], ['跟进次数', followCount],
      ['平台明文回传状态',opsPlatformPhoneStates[platform.status] || '历史未知'],
      ...(platform.status === 'valid_received' ? [
        ['平台回传手机号',platform.phone || '无明文查看权限'], ['有效回传时间',opsMaskedReportDate(platform.receivedAt) || '历史时间缺失'],
        ['回传来源',platform.source],['回传号码采用情况',platform.adoption === 'adopted' ? '已采用' : '未采用'],['回传处理说明',platform.reason]
      ] : []),
      ...(platform.records?.length ? [['平台回传记录',platform.records.map(item => [opsMaskedReportDate(item.receivedAt) || '历史时间缺失',item.valid ? (item.phone || '无明文查看权限') : '无效回传（不展示号码）',item.adoption === 'adopted' ? '已采用' : '未采用',item.reason].filter(Boolean).join(' · ')).join('； '),'wide']] : []),
      ...(row.followupDispatch ? [['正式下发状态', {pending:'待正式下发',failed:'下发失败',pending_confirmation:'回执待核对',confirmed:'正式下发成功'}[row.followupDispatch.status]], ['原下发单', row.followupDispatch.id], ['正式线索编号', row.followupDispatch.formalLeadId || '—']] : []), ['号码确认状态', opsMaskedVerification[verificationState]],
      ...(row.testDrive ? [['试驾工单号', row.testDrive.id], ['回访同步状态', row.testDrive.syncStatus === 'pending' ? '待补同步' : '已同步']] : []),
      ...(row.noPhoneReturn?.status === 'accepted' && !handoff ? [['临时池退回状态','已接收退回'],['是否限制继续联系', row.noPhoneReturn.doNotContact ? '是' : '否']] : []),
      ...(row.noPhoneReturn?.receiptId ? [['临时池退回回执', row.noPhoneReturn.receiptId]] : []),
      ...(verificationState === 'unknown' ? [['核对提示', '请核对原回访和提交记录。']] : []),
      ...(row.followupPhoneWait ? [['空号回传等待截止',opsMaskedReportDate(row.followupPhoneWait.deadline)], ['空号等待处理',row.followupPhoneWait.reason || opsMaskedVerification[verificationState]],['原等待提交编号',row.followupPhoneWait.submissionId || row.followupPhoneWait.id]] : []),
      ...(numberAttempt ? [
        ['号码提交编号', numberAttempt.requestId || numberAttempt.candidateId],
        ['候选提交时间', opsMaskedReportDate(numberAttempt.submittedAt)],
        ...(verificationState === 'waiting_provider' ? [
          ['密文比对', '一致'], ['等待明文截止时间', opsMaskedReportDate(numberAttempt.deadline)]
        ] : []),
        ['最终号码来源', row.finalContactPhone?.source || numberAttempt.source || '历史来源未记录']
      ].filter(([, value]) => value) : []),
      ['最新接触状态', opsMaskedReportContacts[latest.contactStatus]],
      ...(handoff ? [['总部跟进', '已停止'], ['门店接单状态', opsMaskedStoreReceiptLabels[handoff.dispatchStatus]]] : []),
      ['是否逾期', Number.isFinite(overdue) ? (overdue <= Date.now() ? '是' : '否') : ''],
      ['接收时间', row.generatedAt || opsMaskedReportDate(row.receivedAt) || (row.time ? window.maskedLeadDemo.date + ' ' + row.time : '')]
    ],
    processing: [
      ['初始意向级别', row.intent], ['初始预评分', '不适用'],
      ['线索R渠道', row.channel], ['媒体名称', '抖音'], ['业务来源', '抖音掩码留资'],
      ['任务异常原因', maskOpsWorkorderNote(row.reason), 'wide'],
      ...(aiHandoff ? [
        ['来源 AI 任务编码', aiHandoff.taskCode], ['AI 外呼结束时间', aiHandoff.flow.completedAt],
        ['人工工单生成时间', row.generatedAt], ['命中话单标签', aiHandoff.rounds.at(-1)?.tag]
      ] : [])
    ],
    lead: [
      ['培育线索编码（原线索编码）', row.original], ['联系电话', phone], ['原始掩码号', worklist.phone(row)], ['客户姓名', row.name],
      ['性别', row.gender], ['备用电话', ''], ['线索来源', row.entry],
      ['原意向车系', originalSeries], ['当前意向车系', currentSeries], ['留资时间', row.captureTime],
      ['原意向专营店', storeName(row.intentionStore)], ['当前意向专营店', storeName(intent.storeId)],
      ['线索类型', row.type], ['SC', worklist.smartcode(row)],
      ['虚拟号', worklist.virtualPhone(row)],
      ['虚拟号状态', handoff ? '总部已停拨' : worklist.privacyLabels[worklist.privacyStatus(row)]],
      ['虚拟号截止时间', row.privacy?.expiresAt]
    ],
    assignment: [
      ['分配账号', row.owner], ['分配账号名称', worklist.agents[row.owner]], ['分配时间', opsMaskedReportDate(row.assignedAt)], ['任务类型', '人工外呼'],
      ['临时池派单标识', row.dispatch], ['入池关联标识', row.association], ['送池门店', storeName(row.store)],
      ...(handoff ? [['转派去向', '抖音门店线索管理'], ['转派门店', storeName(handoff.storeId)],
        ['转派单号', handoff.handoffId], ['门店任务编码', handoff.storeTaskId]] : [])
    ],
    visits: visits.map(visit => {
      const savedIntent = {carSeriesId: row.series, storeId: row.intentionStore, ...visit.intent};
      const submittedPhone = /^1\d{10}$/.test(visit.submittedPhone) ? visit.submittedPhone : '';
      const fields = [
        ['回访结果', opsMaskedReportVisitResult(visit)],
        ['接触状态', opsMaskedReportContacts[visit.contactStatus]],
        ['提交状态', '已提交'], ['提交时间', opsMaskedReportDate(visit.visitedAt)],
        ['沟通方式', '人工外呼-虚拟号'],
        ...(visit.nextVisitAt ? [['计划下次回访时间', opsMaskedReportDate(visit.nextVisitAt)]] : []),
        ...(submittedPhone ? [['客户提供的手机号', submittedPhone]]
          : visit.result === 'candidate' ? [['客户提供的手机号（脱敏）', maskOpsWorkorderNote(visit.submittedMaskedPhone)]] : []),
        ['当前意向车系', savedIntent.carSeriesId === row.series ? originalSeries : savedIntent.carSeriesId],
        ['当前意向专营店', storeName(savedIntent.storeId)],
        ['提交人', visit.submittedBy ? [worklist.agents[visit.submittedBy], visit.submittedBy].filter(Boolean).join(' · ') : '']
      ];
      return { fields, notes: [['回访描述', maskOpsWorkorderNote(visit.note)]] };
    }), followCount
  };
  showOpsManualWorkorderDetail(opsMaskedDetailItem, 'masked');
}

function returnToOpsManualWorkorderList() {
  const source = opsManualWorkorderReportSource;
  opsMaskedReportReturnTask = opsMaskedDetailItem?.taskId || '';
  opsMaskedDetailItem = null;
  opsActiveManualWorkorder = null;
  opsManualWorkorderReportSource = '';
  if (source) {
    opsHqNurtureActiveTab = 'callTaskDetail';
    opsManualSource = source;
  }
  showOpsReportPage(source ? '总部培育报表' : '人工坐席工单');
}

function renderOpsMaskedFullDetail(item) {
  const notice = item.followCount > item.visits.length ? `显示最近 ${item.visits.length} 条回访记录，共 ${item.followCount} 条。` : '';
  return renderOpsManualFocusedSections(item, [
    ['跟进概况', item.overview],
    ['任务处理信息', item.processing],
    ['线索记录', item.lead],
    ['分配信息', item.assignment],
    ...item.visits.map(({ fields, notes }, index) => ['回访记录 ' + (index + 1), fields, notes])
  ], notice);
}

function opsMaskedFollowStatus(row, latest = row.manualFollowup || row.manualFollowupHistory?.[0]) {
  if (row.aiHandoff && !row.owner) return '待分配';
  const handoff = opsMaskedReportHandoff(row);
  if (handoff?.dispatchStatus === 'accepted') return '已转门店';
  if (handoff) {
    const receipt = opsMaskedStoreReceiptLabels[handoff.dispatchStatus];
    return receipt ? '总部已停跟，' + receipt : '总部已停止跟进';
  }
  if (row.noPhoneReturn?.status === 'accepted') return '已退回临时池';
  if (row.testDrive?.syncStatus === 'pending') return '已完成，回访待补同步';
  if (row.followupComplete) return '已完成';
  if (row.followupDispatch) return '待交接确认';
  const verificationState = getOpsMaskedVerificationState(row);
  if (verificationState === 'supervisor_required') return '待组长处理';
  if (verificationState === 'expired_without_phone') return '待继续跟进';
  if (['waiting_provider','waiting_without_candidate'].includes(verificationState)) return '已暂停跟进';
  if (row.testDriveRequest) return '待交接确认';
  if (verificationState === 'pending') return '等待号码核验';
  if (verificationState === 'timed_out') return '暂停，待核对';
  const plannedAt = window.maskedMonitoring.timestamp(latest?.nextVisitAt);
  if (Number.isFinite(plannedAt)) return plannedAt <= Date.now() ? '回访逾期' : '待回访';
  return '跟进中';
}

function renderOpsManualReportStatus(label) {
  return `<span class="hq-manual-table-status">${escapeHtml(label)}</span>`;
}

function bindOpsMaskedManualReport(container) {
  const results = container.querySelector('#opsMaskedReportResults');
  const channelField = container.querySelector('#hqFilterRChannel');
  const worklist = window.dccMaskedWorklist;
  let requestVersion = 0;
  let token;
  for (const [key, value] of Object.entries(opsMaskedReportFilter)) {
    const field = container.querySelector('#' + key);
    if (field) field.value = value;
  }

  const showMessage = message => {
    results.innerHTML = `<p class="hq-masked-report-message" role="status">${escapeHtml(message)}</p>`;
  };
  const load = async () => {
    const version = ++requestVersion;
    try {
      const filter = opsMaskedReportFilter;
      let rows;
      if (opsMaskedReportLocal) {
        showMessage('正在读取回访记录…');
        token ||= (await worklist.request('session', {account:'supervisor'})).token;
        rows = (await worklist.request('tasks', null, token)).items.map(worklist.read);
      } else {
        rows = Object.keys(worklist.agents).flatMap(worklist.demoRows);
        const aiHandoff = opsMaskedAiDemoTasks.find(item => item.flow?.manualOrder);
        if (aiHandoff) {
          const order = aiHandoff.flow.manualOrder;
          const manual = window.maskedLeadDemo.headquarters.find(row => row.task === order.taskId);
          if (manual && !rows.includes(manual)) rows.push(manual);
        }
      }
      if (version !== requestVersion || !results.isConnected) return;
      const reportRows = rows.filter(row => row.task && row.status !== 'pending' && (row.manualFollowup || row.manualFollowupHistory?.length || row.aiHandoff));
      const selectedChannel = channelField.value || filter.hqFilterRChannel;
      for (const channel of new Set([...reportRows.map(row => row.channel), selectedChannel].filter(Boolean))) {
        if (![...channelField.options].some(option => option.value === channel)) channelField.add(new Option(channel, channel));
      }
      channelField.value = selectedChannel || '';
      const items = reportRows.map(row => ({row, visits: row.manualFollowupHistory?.length ? row.manualFollowupHistory : row.manualFollowup ? [row.manualFollowup] : []}))
        .filter(({row, visits}) => opsManualValueMatches(row.task, filter.hqFilterTaskCode)
          && opsManualValueMatches(row.original, filter.hqFilterClueCode)
          && opsManualValueMatches(row.name, filter.hqFilterCustName)
          && (!filter.hqFilterRChannel || row.channel === filter.hqFilterRChannel)
          && (!filter.hqFilterVerification || getOpsMaskedVerificationState(row) === filter.hqFilterVerification)
          && (!filter.hqFilterPlatformPhoneReturn || worklist.platformPhoneReturn(row).status === filter.hqFilterPlatformPhoneReturn)
          && opsManualValueMatches([row.owner, worklist.agents[row.owner]].join(' '), filter.hqFilterAgentAccount)
          && opsManualReportDateMatches(opsMaskedReportDate((row.manualFollowup || visits[0])?.visitedAt || row.generatedAt).slice(0, 10), filter))
        .sort((a, b) => window.maskedMonitoring.timestamp((b.row.manualFollowup || b.visits[0])?.visitedAt || b.row.generatedAt)
          - window.maskedMonitoring.timestamp((a.row.manualFollowup || a.visits[0])?.visitedAt || a.row.generatedAt));
      const summary = `<div class="pagination"><span>共 ${items.length} 条记录</span></div>`;
      if (!items.length) {
        results.innerHTML = '<p class="hq-masked-report-message" role="status">暂无符合条件的回访记录</p>' + summary;
        return;
      }
      const cell = formatOpsHqCellValue;
      results.innerHTML = `<div class="hq-report-table-scroll" role="region" aria-label="抖音掩码留资任务列表" tabindex="0">
        <table class="mw-report-table hq-manual-report-table hq-masked-report-table">
          <thead><tr>${opsMaskedColumns.map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead>
          <tbody>${items.map(({row, visits}, index) => {
            const latest = row.manualFollowup || visits[0] || {};
            const originalSeries = row.intentSeriesName || row.series;
            const currentSeries = Object.hasOwn(latest.intent || {}, 'carSeriesId') && latest.intent.carSeriesId !== row.series
              ? latest.intent.carSeriesId : originalSeries;
            return `<tr><td>${index + 1}</td>
              <td><button type="button" class="hq-manual-table-link" data-masked-report-index="${index}">${cell(row.task)}</button></td>
              <td>${cell(row.original)}</td><td>${cell(row.channel)}</td><td>${cell(row.name)}</td>
              <td>${renderOpsManualReportStatus(opsMaskedFollowStatus(row))}</td><td>${renderOpsManualReportStatus(opsMaskedVerification[getOpsMaskedVerificationState(row)])}</td>
              <td>${renderOpsManualReportStatus(opsPlatformPhoneStates[worklist.platformPhoneReturn(row).status] || '历史未知')}</td>
              <td>${cell(opsMaskedReportContactPhone(row))}</td><td>${cell(worklist.phone(row))}</td><td>${cell(worklist.virtualPhone(row))}</td>
              <td>${cell(originalSeries)}</td><td>${cell(currentSeries)}</td>
              <td>${row.manualFollowupCount ?? visits.length}</td>
              <td>${cell(row.owner ? [worklist.agents[row.owner], row.owner].filter(Boolean).join(' · ') : '')}</td>
              <td>${cell(opsMaskedReportDate(latest.visitedAt))}</td></tr>`;
          }).join('')}</tbody>
        </table></div>` + summary;
      results.querySelectorAll('[data-masked-report-index]').forEach(button => button.addEventListener('click', () => {
        const {row, visits} = items[Number(button.dataset.maskedReportIndex)];
        openOpsMaskedReportDetail(row, visits);
      }));
      if (opsMaskedReportReturnTask) {
        const index = items.findIndex(({row}) => row.task === opsMaskedReportReturnTask);
        opsMaskedReportReturnTask = '';
        (results.querySelector(`[data-masked-report-index="${index}"]`) || container.querySelector('#hqFilterManualSource'))?.focus();
      }
    } catch {
      token = undefined;
      if (version === requestVersion && results.isConnected) showMessage('暂时无法读取回访记录，请重新查询。');
    }
  };
  load();
}

function renderOpsManualReportFilters(primaryFields, advancedFields) {
  return `<div class="lead-search-panel hq-manual-search-panel">
    <div class="lead-search-title">筛选查询</div>
    <div class="lead-search-grid compact hq-manual-search-primary">
      ${primaryFields}
      <div class="lead-search-actions" role="group" aria-label="筛选操作">
        <button class="btn-add" type="button" onclick="applyOpsHqNurtureFilter()">查询</button>
        <button class="btn-secondary" type="button" onclick="resetOpsHqNurtureFilter()">重置</button>
      </div>
    </div>
    <details class="lead-search-more" ${opsHqNurtureAdvancedExpanded ? 'open' : ''}
      ontoggle="if (this.isConnected) opsHqNurtureAdvancedExpanded = this.open">
      <summary>更多筛选</summary>
      <div class="lead-search-grid hq-manual-search-advanced">${advancedFields}</div>
    </details>
  </div>`;
}

function renderOpsHqNurtureReportPage() {
  const container = document.getElementById('opsHqNurtureReportPage');
  if (!container) return;
  const isManualAppointmentLeadEntry = container.dataset.appointmentSourceEntry === 'manual';
  const isManualTestDriveLeadEntry = isManualAppointmentLeadEntry && opsHqNurtureActiveTab === 'testDriveDetail';

  const tabs = [
    { key: 'callTaskDetail', label: '人工外呼任务明细' },
    { key: 'aiCallTaskDetail', label: 'AI外呼任务明细' },
    { key: 'testDriveDetail', label: '试驾排程工单' },
    { key: 'infoNotFullDetail', label: '留资未满任务明细' },
    { key: 'messageRecord', label: '短信记录' }
  ];

  const manualReport = opsHqNurtureActiveTab === 'callTaskDetail';
  const aiReport = opsHqNurtureActiveTab === 'aiCallTaskDetail';
  const maskedManual = isOpsMaskedManualReport();
  const currentTabObj = tabs.find(t => t.key === opsHqNurtureActiveTab) || tabs[0];

  container.innerHTML = `
    <div class="mw-report-container hq-nurture-report" style="${isManualAppointmentLeadEntry ? 'padding:0;' : 'padding:16px;'}">
      ${isManualAppointmentLeadEntry ? '' : `
      <nav class="mw-sub-tabs strategy-config-tabs show">
        ${tabs.map(tab => `
          <button type="button" class="btn-sub-tab strategy-config-tab ${opsHqNurtureActiveTab === tab.key ? 'active' : ''}" aria-current="${opsHqNurtureActiveTab === tab.key ? 'page' : 'false'}"
                  onclick="switchOpsHqNurtureTab('${tab.key}')">
            ${tab.label}
          </button>
        `).join('')}
      </nav>`}
      <section class="mw-report-filter-card ${isManualTestDriveLeadEntry ? 'appointment-manual-filter' : ''} ${opsHqNurtureActiveTab === 'messageRecord' ? 'sms-records-filter-card' : ''}" role="search" aria-label="${currentTabObj.label}筛选查询" style="background:#fff; border-radius:${isManualTestDriveLeadEntry ? '8px' : '10px'}; padding:16px 18px; margin-bottom:${isManualTestDriveLeadEntry ? '14px' : '16px'}; border:1px solid ${isManualTestDriveLeadEntry ? '#e4eaf3' : '#e2e8f0'}; box-shadow:${isManualTestDriveLeadEntry ? 'none' : '0 1px 3px rgba(0,0,0,0.02)'};">
        ${manualReport || aiReport ? renderOpsHqFilterFields(opsHqNurtureActiveTab)
          : opsHqNurtureActiveTab === 'messageRecord' ? renderOpsSmsRecordFilter() : opsHqNurtureActiveTab === 'testDriveDetail' ? `
        <!-- 试驾排程工单：标准线索筛选器（首行6关键字段+查询重置，支持全渠道来源过滤，更多筛选按需折叠） -->
        <div class="lead-search-panel" style="display:flex; flex-direction:column; gap:12px; width:100%;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div class="lead-search-title" style="color:#1f2937; font-size:15px; font-weight:700; line-height:20px; display:flex; align-items:center; gap:8px;">
              <span>筛选查询</span>
              <span style="font-size:12px; font-weight:normal; color:#64748b; background:#f1f5f9; padding:2px 8px; border-radius:4px; border:1px solid #e2e8f0;">试驾预约、履约与回访</span>
            </div>
          </div>
          <div class="lead-search-grid compact" style="display:grid; grid-template-columns:repeat(6, minmax(130px, 1fr)) auto; gap:14px 12px; align-items:end; width:100%;">
            <div class="search-field" style="display:flex; flex-direction:column; gap:6px;">
              <label for="hqFilterBookingNo" style="font-size:12px; color:#334155; font-weight:500;">预约单号</label>
              <input class="form-input" id="hqFilterBookingNo" placeholder="请输入预约单号" style="height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </div>
            <div class="search-field" style="display:flex; flex-direction:column; gap:6px;">
              <label style="font-size:12px; color:#334155; font-weight:500;">预约来源渠道</label>
              <select class="form-input" id="hqFilterAccessChannel" style="height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部渠道</option>
                <option value="AI外呼排程">AI外呼排程</option>
                <option value="人工坐席回访建单">人工坐席回访建单</option>
                <option value="抖音掩码留资 · 人工排程">抖音掩码留资 · 人工排程</option>
              </select>
            </div>
            <div class="search-field" style="display:flex; flex-direction:column; gap:6px;">
              <label style="font-size:12px; color:#334155; font-weight:500;">试驾履约状态</label>
              <select class="form-input" id="hqFilterDriveStatus" style="height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部状态</option>
                <option value="待履约">待履约</option>
                <option value="已履约">已履约</option>
                <option value="已取消">已取消</option>
                <option value="逾期未到店">逾期未到店</option>
                <option value="履约中">履约中</option>
              </select>
            </div>
            <div class="search-field" style="display:flex; flex-direction:column; gap:6px;">
              <label style="font-size:12px; color:#334155; font-weight:500;">客户姓名</label>
              <input class="form-input" id="hqFilterCustName" placeholder="请输入客户姓名" style="height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </div>
            <div class="search-field" style="display:flex; flex-direction:column; gap:6px;">
              <label style="font-size:12px; color:#334155; font-weight:500;">联系电话</label>
              <input class="form-input" id="hqFilterCustTel" placeholder="请输入联系电话" style="height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </div>
            <div class="search-field" style="display:flex; flex-direction:column; gap:6px;">
              <label style="font-size:12px; color:#334155; font-weight:500;">预约车系</label>
              <select class="form-input" id="hqFilterTdSeries" style="height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部车系</option>
                ${[...new Set(getTestDriveWorkorders().map(row => row.driveSeries).filter(Boolean))].sort().map(series =>
                  `<option value="${escapeHtml(series)}">${escapeHtml(series)}</option>`).join('')}
              </select>
            </div>
            <div class="lead-search-actions" style="display:flex; gap:8px;">
              <button class="btn-add" type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; font-weight:500; cursor:pointer;" onclick="applyOpsHqNurtureFilter()">查询</button>
              <button class="btn-secondary" type="button" style="height:32px; padding:0 18px; background:#fff; border:1px solid #d9d9d9; color:#1e293b; border-radius:4px; font-size:13px; font-weight:500; cursor:pointer;" onclick="resetOpsHqNurtureFilter()">重置</button>
            </div>
          </div>

          <!-- 折叠展开次要字段区域（其余 25 项业务字段） -->
          <details class="lead-search-more" ${Object.entries(opsHqNurtureDraftFilters.testDriveDetail || {}).some(([id, value]) => id.startsWith('tdFilter_') && value) ? 'open' : ''}>
            <summary>更多筛选</summary>
            <div class="lead-search-grid">
              ${renderOpsHqTestDriveAdvancedFields()}
            </div>
          </details>
        </div>
        ` : `
        <div class="hq-filter-layout">
          <div id="hqAdvancedFilterBox">
            <div class="hq-filter-grid ${opsHqNurtureAdvancedExpanded ? 'is-expanded' : ''}" style="display:grid; grid-template-columns:repeat(5, minmax(0, 1fr)); gap:14px 16px;">
              ${renderOpsHqFilterFields(opsHqNurtureActiveTab)}
            </div>
          </div>
          <div class="hq-filter-actions" role="group" aria-label="筛选操作">
            <button type="button" onclick="applyOpsHqNurtureFilter()">查询</button>
            <button type="button" onclick="resetOpsHqNurtureFilter()">重置</button>
          </div>
        </div>
        <div class="hq-filter-bottom">
          <button type="button" class="hq-filter-expand" aria-expanded="${opsHqNurtureAdvancedExpanded}" onclick="toggleOpsHqAdvancedFilter()">
            <span id="hqAdvancedFilterText">更多筛选 <span>${opsHqNurtureAdvancedExpanded ? '收起' : '展开'}</span></span>
          </button>
        </div>
        `}
      </section>

      <section class="mw-report-table-card ${isManualTestDriveLeadEntry ? 'appointment-manual-list' : ''}" style="background:#fff; border-radius:${isManualTestDriveLeadEntry ? '8px' : '10px'}; padding:${isManualTestDriveLeadEntry ? '0' : '16px'}; border:1px solid ${isManualTestDriveLeadEntry ? '#e4eaf3' : '#e2e8f0'}; box-shadow:${isManualTestDriveLeadEntry ? 'none' : '0 1px 3px rgba(0,0,0,0.02)'}; margin-bottom:${isManualTestDriveLeadEntry ? '24px' : '16px'};">
        ${isManualTestDriveLeadEntry ? '' : opsHqNurtureActiveTab === 'messageRecord' ? `
        <div class="hq-report-list-header sms-records-list-header">
          <div class="sms-records-list-heading">
            <h3>短信记录</h3>
          </div>
          <div class="hq-list-toolbar" role="group" aria-label="短信记录列表操作">
            <button class="btn-primary" type="button" onclick="openManualSms()">人工批量发送短信</button>
            <button class="btn-secondary" type="button" onclick="exportOpsSmsRecords()">导出数据</button>
            <select class="lead-select" id="opsSmsSortField" aria-label="排序字段" onchange="changeOpsSmsSort()">${opsSmsColumns.filter(c=>c[0]!=='index').map(c=>`<option value="${c[0]}" ${opsSmsSortField===c[0]?'selected':''}>${c[1]}</option>`).join('')}</select>
            <select class="lead-select sms-records-sort-direction" id="opsSmsSortDirection" aria-label="排序方向" onchange="changeOpsSmsSort()"><option value="desc" ${opsSmsSortDirection==='desc'?'selected':''}>降序</option><option value="asc" ${opsSmsSortDirection==='asc'?'selected':''}>升序</option></select>
            <button class="btn-secondary" id="opsSmsFieldTrigger" type="button" aria-expanded="false" aria-controls="opsSmsFieldPicker" onclick="toggleOpsSmsFieldPicker()">字段显示</button>
          </div>
        </div>
        ` : `
        <div class="hq-report-list-header">
          <h3 style="margin:0; font-size:16px; font-weight:700; color:#0f172a;">${currentTabObj.label}</h3>
          ${maskedManual || opsAiMaskedSource() ? '' : `<div class="hq-list-toolbar">
            ${manualReport || aiReport ? '' : `<span class="hq-list-count">共 ${getOpsHqNurtureRowCount(opsHqNurtureActiveTab)} 条记录</span>`}
            ${opsHqNurtureActiveTab === 'testDriveDetail' ? '' : '<button type="button" onclick="exportOpsHqNurtureReport()">导出数据</button>'}
            ${manualReport || aiReport ? '' : '<button type="button" onclick="renderOpsHqNurtureReportPage()">刷新</button>'}
          </div>`}
        </div>
        `}
        ${maskedManual ? '<div id="opsMaskedReportResults"></div>' : aiReport ? `<div id="opsAiTaskReportResults">${renderOpsAiTaskTable()}</div>` : manualReport ? renderSpecificOpsHqNurtureTable(opsHqNurtureActiveTab) : `<div style="overflow-x:auto;">${renderSpecificOpsHqNurtureTable(opsHqNurtureActiveTab)}</div>`}
      </section>
    </div>
  `;

  if (maskedManual) {
    bindOpsMaskedManualReport(container);
    return;
  }
  if (isManualTestDriveLeadEntry) arrangeManualTestDriveFilter(container);
  if (opsHqNurtureActiveTab === 'testDriveDetail') bindTestDriveGroupNavigation();
  restoreOpsHqNurtureDraftFilters(container);
  if (Object.keys(opsHqNurtureDraftFilters[opsHqNurtureActiveTab] || {}).length) applyOpsHqNurtureVisibleFilters(container);
}

function restoreOpsHqNurtureDraftFilters(container) {
  const saved = opsHqNurtureDraftFilters[opsHqNurtureActiveTab] || {};
  Object.entries(saved).forEach(([id, value]) => {
    const field = container.querySelector(`#${id}`);
    if (field) field.value = value;
  });
}

function applyOpsHqNurtureVisibleFilters(container) {
  if (['messageRecord', 'aiCallTaskDetail', 'testDriveDetail'].includes(opsHqNurtureActiveTab)) return;
  const saved = opsHqNurtureDraftFilters[opsHqNurtureActiveTab] || {};
  const terms = Object.entries(saved).filter(([id, value]) => value && !/Date|Time|Score/.test(id)
    && !(opsHqNurtureActiveTab === 'callTaskDetail' && opsManualSharedFields.includes(id)));
  const table = container.querySelector('.mw-report-table');
  if (!table) return;
  const rows = [...table.querySelectorAll('tbody tr')].filter(row => row.querySelector('td'));
  let visible = 0;
  rows.forEach(row => {
    const content = row.textContent.replace(/\s+/g, '').toLowerCase();
    const matched = terms.every(([, value]) => content.includes(value.replace(/\s+/g, '').toLowerCase()));
    row.hidden = !matched;
    if (matched) visible += 1;
  });
  const count = container.querySelector('.hq-list-count');
  if (count) count.textContent = `共 ${visible} 条记录`;
  const pageSummary = container.querySelector('.mw-report-table-card .pagination > span');
  if (pageSummary) pageSummary.textContent = `共 ${visible} 条记录，当前第 1 / 1 页`;
  if (terms.length && visible === 0 && rows.length) {
    const empty = document.createElement('tr');
    empty.className = 'hq-filter-empty';
    empty.innerHTML = `<td colspan="${table.querySelectorAll('thead tr:last-child th').length || 1}">暂无符合条件的记录，请调整筛选条件</td>`;
    table.querySelector('tbody')?.append(empty);
  }
}

function arrangeManualTestDriveFilter(container) {
  const filterCard = container.querySelector('.appointment-manual-filter');
  const filterBox = filterCard && filterCard.querySelector('#hqAdvancedFilterBox');
  const header = filterCard && filterCard.firstElementChild;
  const moreButton = header && header.querySelector('button[onclick="toggleOpsHqAdvancedFilter()"]');
  if (!filterBox || !moreButton) return;

  moreButton.classList.add('hq-manual-more-filter');
  filterBox.insertAdjacentElement('afterend', moreButton);
}

// ==================== 人工坐席预约明细 排序、字段显隐与导出逻辑 ====================
let testDriveSortField = 'bookingDate';
let testDriveSortDirection = 'desc';
let testDriveAssignmentView = 'all';
let testDrivePage = 1;
let testDrivePageSize = 10;
const retryTestDriveAssignments = new Map();
let selectedTestDriveCodes = new Set();
let activeTestDriveAssignmentCodes = [];

// 主管人工分配可用坐席及当日容量（原型数据）。真实接口接入时由坐席排班/配额接口替换。
const testDriveAssignmentSeats = [
  { account: 'seat_gz_01', name: '电销B组-王五', received: 18, capacity: 30, schedule: '早班 09:00-18:00', isTestDriveTeam: true },
  { account: 'seat_sh_03', name: '电销A组-李雷', received: 26, capacity: 30, schedule: '中班 12:00-21:00', isTestDriveTeam: true },
  { account: 'seat_bj_02', name: '电销C组-赵六', received: 12, capacity: 20, schedule: '早班 09:00-18:00', isTestDriveTeam: true },
  { account: 'seat_sz_05', name: '电销D组-张敏', received: 29, capacity: 30, schedule: '晚班 14:00-23:00', isTestDriveTeam: true }
];

function getTestDriveSeatRemaining(seat) {
  return Math.max(0, Number(seat.capacity || 0) - Number(seat.received || 0));
}

const testDriveAvailableColumns = [
  { key: 'bookingNo', label: '预约单号', fixed: true },
  { key: 'customerInfo', label: '客户信息', fixed: true },
  { key: 'bookingDate', label: '预约试驾日期' },
  { key: 'driveTimeSlot', label: '预约试驾时段' },
  { key: 'driveStore', label: '预约专营店' },
  { key: 'driveSeries', label: '预约车系' },
  { key: 'driveVehicle', label: '预约车型配置' },
  { key: 'driveType', label: '试驾类型' },
  { key: 'isRescheduled', label: '是否改期重排' },
  { key: 'rescheduleDate', label: '改期试驾日期' },
  { key: 'driveStatus', label: '试驾履约状态' },
  { key: 'cancelReason', label: '取消原因说明' },
  { key: 'followAdvisor', label: '门店接待顾问' },
  { key: 'isStoreFollowed', label: '门店是否跟进' },
  { key: 'contactStatus', label: '外呼接通状态' },
  { key: 'visitResult', label: '试驾后回访结果' },
  { key: 'scheduleSubmitTime', label: '排程提交时间' },
  { key: 'statusUpdateTime', label: '排程最后更新时间' },
  { key: 'manualTaskCode', label: '回访工单编码' },
  { key: 'leadCode', label: '培育线索编码' },
  { key: 'scheduleCode', label: '试驾排程编码' },
  { key: 'accessChannel', label: '试驾来源渠道' },
  { key: 'assignmentPath', label: '分派路径' },
  { key: 'assignee', label: '责任人' },
  { key: 'assignmentStatus', label: '分配状态' },
  { key: 'assignmentTime', label: '分配时间' }
];

let visibleTestDriveCoreFields = [
  'bookingNo',
  'accessChannel',
  'customerInfo',
  'bookingDate',
  'driveTimeSlot',
  'driveStore',
  'driveSeries',
  'isRescheduled',
  'driveStatus',
  'statusUpdateTime',
  'assignmentPath',
  'assignee',
  'assignmentStatus',
  'assignmentTime'
];

function getMaskedDemoDriveWorkorders() {
  if (opsMaskedReportLocal) return [];
  const data = window.dccMaskedWorklist;
  return Object.keys(data.agents).flatMap(data.demoRows).filter(row => row.followupComplete && row.testDrive?.id)
    .map(row => {
      const booking = row.testDrive;
      const bookedAt = opsMaskedReportDate(row.manualFollowup?.visitedAt);
      return {
        testDriveCode:booking.id, bookingNo:booking.bookingNo || booking.id, scheduleCode:booking.id,
        manualTaskCode:row.task, leadCode:booking.formalLeadId, customerName:row.name, phone:booking.maskedPhone,
        accessChannel:'抖音掩码留资 · 人工排程', driveType:'到店试驾', driveStatus:'待履约',
        driveStore:booking.storeName, driveSeries:booking.seriesName, driveVehicle:booking.car,
        bookingDate:booking.date, driveTimeSlot:booking.period, assignmentStatus:'已分配',
        assignee:data.agents[row.owner], assignmentTime:opsMaskedReportDate(row.assignedAt), visitSubmitTime:bookedAt, statusUpdateTime:bookedAt,
        visitContactStatus:opsMaskedReportContacts[row.manualFollowup?.contactStatus],
        visitResult:opsMaskedReportVisitResult(row.manualFollowup || {}),
        taskFollowVisitDesc:escapeHtml(maskOpsWorkorderNote(row.manualFollowup?.note)),
        maskedDccReference:row.task, maskedHandoffUrl:data.handoffUrl(row),
        maskedSyncStatus:booking.syncStatus === 'pending' ? '回访待补同步' : '回访已同步'
      };
    });
}

function getTestDriveWorkorders() {
  const pushes = window.getDemoTestDrivePushRecords();
  const linkedBookings = new Set(pushes.map(row => row.receiptBooking));
  const data = opsTestDriveMockData.filter(row => !linkedBookings.has(row.bookingNo));
  for (const push of pushes) {
    if (push.nev !== '已推送') continue;
    const original = opsTestDriveMockData.find(row => row.bookingNo === push.booking);
    const pending = push.channel === 'AI外呼排程';
    const assignment = retryTestDriveAssignments.get(push.id) || (!push.retried ? original : null);
    const row = {
      ...(!push.retried ? original : null),
      index: original?.index || opsTestDriveMockData.length + Number(push.id.slice(3)),
      testDriveCode: original?.testDriveCode || push.id,
      pushRecordId: push.id, bookingNo: push.booking, scheduleCode: push.schedule,
      leadCode: push.lead, sourceTaskCode: push.task, buildCallbackCode: push.callback,
      customerName: push.customerName, phone: push.phone, driveStore: push.dealer,
      bookingDate: push.date, driveTimeSlot: push.time, driveSeries: push.series, driveType: '到店试驾',
      accessChannel: pending ? 'AI外呼排程' : '人工坐席回访建单',
      assignmentPath: assignment?.assignmentPath || (pending ? '主管分配' : '原人直派'),
      assignee: assignment?.assignee || (pending ? '待指派' : push.agent),
      assignmentStatus: assignment?.assignmentStatus || (pending ? '待主管分配' : '已分配'),
      assignmentTime: assignment?.assignmentTime || '—'
    };
    if (push.retried) Object.assign(row, {
      driveStatus: '待履约', isRescheduled: '否', manualTaskCode: '—', visitRecords: [],
      statusUpdateTime: push.updated, agentAccount: push.agent
    });
    data.push(row);
  }
  const seen = new Set(data.map(row => row.bookingNo));
  for (const task of window.getDemoSeatDriveTasks()) {
    if (!seen.has(task.bookingCode)) data.push(makeSeatDriveWorkorder(task));
  }
  for (const task of window.getDemoOrdinaryDriveTasks()) {
    const booking = task.testDriveBooking;
    const visit = task.visitRecords.find(record => record.visitResult === '试驾排程下发') || {};
    if (!seen.has(booking.id)) data.push({
      testDriveCode:booking.id, bookingNo:booking.id, scheduleCode:'—',
      leadCode:task.leadInfo.leadCode, sourceTaskCode:task.leadInfo.taskCode, seatDriveId:task.id,
      customerName:task.name, phone:booking.maskedPhone, accessChannel:'人工坐席回访建单',
      driveType:'到店试驾', driveStore:booking.storeName, driveSeries:booking.seriesName, driveVehicle:booking.car,
      bookingDate:booking.date, driveTimeSlot:booking.period, driveStatus:'待履约', isRescheduled:'否',
      scheduleSubmitTime:visit.time, statusUpdateTime:visit.time, visitRecords:[],
      assignmentPath:'原人直派', assignmentStatus:'已分配', assignee:visit.agent || '当前坐席'
    });
  }
  for (const row of getMaskedDemoDriveWorkorders()) {
    if (!seen.has(row.bookingNo)) data.push(row);
  }
  return data;
}

function getSortedTestDriveData() {
  const filters = opsHqNurtureDraftFilters.testDriveDetail || {};
  let data = getTestDriveWorkorders();
  const keyword = filters.hqFilterBookingNo?.toLowerCase();
  if (keyword) data = data.filter(row => [row.bookingNo, row.testDriveCode, row.scheduleCode]
    .some(code => code?.toLowerCase().includes(keyword)));
  if (filters.hqFilterAccessChannel) data = data.filter(row => row.accessChannel === filters.hqFilterAccessChannel);
  if (filters.hqFilterDriveStatus) data = data.filter(row => row.driveStatus === filters.hqFilterDriveStatus);
  if (filters.hqFilterCustName) data = data.filter(row => row.customerName?.includes(filters.hqFilterCustName));
  if (filters.hqFilterCustTel) data = data.filter(row => row.phone?.includes(filters.hqFilterCustTel));
  if (filters.hqFilterTdSeries) data = data.filter(row => row.driveSeries === filters.hqFilterTdSeries);

  data = data.filter(row => testDriveAdvancedFilters.every(([key, , type]) => {
    const id = 'tdFilter_' + key;
    const value = String(row[key] || '');
    if (type === 'date') {
      const from = filters[id + 'From'];
      const to = filters[id + 'To'];
      const date = value.slice(0, 10);
      return (!from && !to) || (/^\d{4}-\d{2}-\d{2}$/.test(date)
        && (!from || date >= from) && (!to || date <= to));
    }
    const term = filters[id];
    if (!term) return true;
    const values = key === 'manualTaskCode' ? [value, row.buildCallbackCode || ''] : [value];
    return type === 'text' ? values.some(candidate => candidate.toLowerCase().includes(term.toLowerCase())) : value === term;
  }));
  if (testDriveAssignmentView === 'pending') {
    data = data.filter(item => item.assignmentStatus === '待主管分配');
  }

  return data.sort((a, b) => {
    let av = a[testDriveSortField];
    let bv = b[testDriveSortField];
    if (av === undefined || av === null || av === '-') av = '';
    if (bv === undefined || bv === null || bv === '-') bv = '';
    const res = String(av).localeCompare(String(bv), 'zh-CN', { numeric: true });
    return testDriveSortDirection === 'asc' ? res : -res;
  });
}

function renderTestDriveCoreTableHeadHtml() {
  const visibleCols = testDriveAvailableColumns.filter(c => visibleTestDriveCoreFields.includes(c.key));
  return `<tr>
    <th style="width:42px; text-align:center;"><input type="checkbox" aria-label="全选当前查询结果中的待主管分配工单" onchange="toggleAllTestDriveSelection(this.checked)"></th>
    ${visibleCols.map(c => `<th>${c.label}</th>`).join('')}
    <th class="drive-core-actions" style="text-align:center;">操作</th>
  </tr>`;
}

function renderTestDriveAssignmentCell(item, key) {
  if (key === 'assignmentStatus') {
    const pending = item.assignmentStatus === '待主管分配';
    return `<td><span style="display:inline-flex; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:600; background:${pending ? '#fff7ed' : '#ecfdf5'}; color:${pending ? '#c2410c' : '#047857'};">${item.assignmentStatus || '—'}</span></td>`;
  }
  if (key === 'assignmentPath') {
    return `<td><span style="color:${item.assignmentPath === '自动分配' ? '#2563eb' : item.assignmentPath === '主管分配' ? '#7c3aed' : '#475569'}; font-weight:600;">${item.assignmentPath || '—'}</span></td>`;
  }
  return `<td>${item[key] || '—'}</td>`;
}

function renderTestDriveCoreTableRowHtml(item) {
  const visibleCols = testDriveAvailableColumns.filter(c => visibleTestDriveCoreFields.includes(c.key));
  const assignable = item.assignmentStatus === '待主管分配';
  return `<tr>
    <td style="text-align:center;"><input type="checkbox" aria-label="${assignable ? `选择 ${item.bookingNo || item.testDriveCode}` : `${item.bookingNo || item.testDriveCode} 已分配，不可再次指派`}" value="${item.testDriveCode}" ${assignable && selectedTestDriveCodes.has(item.testDriveCode) ? 'checked' : ''} ${assignable ? '' : 'disabled'} ${assignable ? '' : 'title="已分配工单不可再次指派"'} onchange="toggleTestDriveSelection('${item.testDriveCode}', this.checked)"></td>
    ${visibleCols.map(c => {
      if (c.key === 'bookingNo') {
        return `<td class="core-booking"><span class="td-booking-reference"><span class="td-booking-number">${escapeHtml(item.bookingNo || '-')}</span>${item.t3Demo ? '<span class="td-booking-demo" tabindex="0" aria-label="演示数据：T+3 未重排场景">演示<span class="td-booking-tooltip" role="tooltip">T+3 未重排场景，仅用于原型演示。</span></span>' : ''}</span></td>`;
      }
      if (c.key === 'customerInfo') {
        return `<td><span style="color:#0f172a;">${item.customerName || '-'}</span><small>${item.phone ? item.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '-'}</small></td>`;
      }
      if (c.key === 'isRescheduled') {
        return `<td>${item.isRescheduled === '是' ? '<span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#fef3c7; color:#92400e; font-weight:600;">已改期</span>' : '未改期'}</td>`;
      }
      if (c.key === 'driveStatus') {
        return `<td><span style="display:inline-block; padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600; background:${item.driveStatus === '已履约' ? '#dcfce7' : item.driveStatus === '待履约' ? '#fef3c7' : '#fee2e2'}; color:${item.driveStatus === '已履约' ? '#166534' : item.driveStatus === '待履约' ? '#92400e' : '#991b1b'};">${item.driveStatus}</span></td>`;
      }
      if (c.key === 'bookingDate') {
        return `<td style="color:#2563eb; font-weight:600;">${item.bookingDate || '-'}</td>`;
      }
      if (c.key === 'driveType') {
        return `<td><span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#eff6ff; color:#1e40af;">${item.driveType || '-'}</span></td>`;
      }
      if (c.key === 'accessChannel') {
        const isAi = item.accessChannel && item.accessChannel.includes('AI');
        return `<td><span style="display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600; background:${isAi ? '#ede9fe' : '#f1f5f9'}; color:${isAi ? '#6d28d9' : '#475569'}; border:1px solid ${isAi ? '#ddd6fe' : '#e2e8f0'};">${item.accessChannel || '-'}</span></td>`;
      }
      if (['assignmentPath', 'assignmentStatus', 'assignee', 'assignmentTime'].includes(c.key)) return renderTestDriveAssignmentCell(item, c.key);
      return `<td>${item[c.key] || '-'}</td>`;
    }).join('')}
    <td class="drive-core-actions" style="text-align:center; white-space:nowrap;">
      <button class="mw-detail-link" type="button" onclick="openOpsTestDriveDetailPage('${item.testDriveCode}')">查看</button>
      ${item.assignmentStatus === '待主管分配' ? `<button type="button" class="table-link primary" style="margin-left:8px;" onclick="openTestDriveSingleAssignModal('${item.testDriveCode}')">分配</button>` : ''}
    </td>
  </tr>`;
}

function renderTestDriveFullTableRowsHtml(data) {
  if (!data.length) return '<tr><td colspan="48" style="padding:24px;text-align:left;">没有符合条件的试驾工单</td></tr>';
  return data.map(item => `
    <tr style="border-bottom:1px solid #f1f5f9; color:#334155;" onmouseover="this.querySelectorAll('.td-sticky').forEach(td => td.style.background='#f8fafc')" onmouseout="this.querySelectorAll('.td-sticky').forEach(td => td.style.background='#ffffff')">
      <!-- 左侧固定 3 列 -->
      <td class="td-sticky" style="position:sticky; left:0; z-index:5; background:#fff; min-width:48px; padding:10px 8px; color:#64748b; border-right:1px solid #f1f5f9; text-align:center;">${item.index ?? '—'}</td>
      <td class="td-sticky" style="position:sticky; left:48px; z-index:5; background:#fff; min-width:115px; padding:10px 8px; font-family:monospace; color:#0f172a; font-weight:600; border-right:1px solid #f1f5f9;">${item.bookingNo ?? '—'}</td>
      <td class="td-sticky" style="position:sticky; left:163px; z-index:5; background:#fff; min-width:110px; padding:8px 10px; border-right:1px solid var(--surface-container-highest, #e2e2ec);">
        <div style="color:#0f172a; line-height:1.4;">${item.customerName ?? '—'}</div>
        <div style="font-family:monospace; color:#64748b; font-size:11px; line-height:1.4; margin-top:2px;">${item.phone ? item.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '-'}</div>
      </td>

      <!-- 分组 1 数据 (6项) -->
      <td style="padding:10px 8px;"><span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#eff6ff; color:#1e40af;">${item.driveType ?? '—'}</span></td>
      <td style="padding:10px 8px; font-weight:600;">${item.driveStore ?? '—'}</td>
      <td style="padding:10px 8px;">${item.driveSeries ?? '—'}</td>
      <td style="padding:10px 8px;">${item.driveVehicle ?? '—'}</td>
      <td style="padding:10px 8px; color:#2563eb; font-weight:600;">${item.bookingDate ?? '—'}</td>
      <td style="padding:10px 8px; border-right:1px solid #f1f5f9;">${item.driveTimeSlot ?? '—'}</td>

      <!-- 分组 2 数据 (7项) -->
      <td style="padding:10px 8px; color:#64748b;">${item.scheduleSubmitTime ?? '—'}</td>
      <td style="padding:10px 8px; color:#64748b;">${item.scheduleCreateTime ?? '—'}</td>
      <td style="padding:10px 8px;">
        <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.isRescheduled === '是' ? '#fef3c7' : '#f1f5f9'}; color:${item.isRescheduled === '是' ? '#92400e' : '#64748b'};">${item.isRescheduled ?? '—'}</span>
      </td>
      <td style="padding:10px 8px; color:#64748b;">${item.rescheduleDate ?? '—'}</td>
      <td style="padding:10px 8px; color:#64748b;">${item.rescheduleTimeSlot ?? '—'}</td>
      <td style="padding:10px 8px;">${item.rescheduleSeriesName ?? '—'}</td>
      <td style="padding:10px 8px; color:#64748b; border-right:1px solid #f1f5f9;">${item.statusUpdateTime ?? '—'}</td>

      <!-- 分组 3 数据 (5项) -->
      <td style="padding:10px 8px;">
        <span style="padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600; background:${item.driveStatus === '已履约' ? '#dcfce7' : item.driveStatus === '待履约' ? '#fef3c7' : '#fee2e2'}; color:${item.driveStatus === '已履约' ? '#166534' : item.driveStatus === '待履约' ? '#92400e' : '#991b1b'};">${item.driveStatus ?? '—'}</span>
      </td>
      <td style="padding:10px 8px; color:#64748b;">${item.cancelReason ?? '—'}</td>
      <td style="padding:10px 8px;"><span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.cancelTag === '用户取消' ? '#fee2e2' : item.cancelTag === '系统取消' ? '#f1f5f9' : item.cancelTag === '门店取消' ? '#ffedd5' : 'transparent'}; color:${item.cancelTag === '用户取消' ? '#b91c1c' : item.cancelTag === '系统取消' ? '#475569' : item.cancelTag === '门店取消' ? '#c2410c' : '#64748b'};">${item.cancelTag ?? '—'}</span></td>
      <td style="padding:10px 8px;">${item.isOverdueCancel ?? '—'}</td>
      <td style="padding:10px 8px; color:#64748b; border-right:1px solid #f1f5f9;">${item.unfulfilledReason ?? '—'}</td>

      <!-- 分组 4 数据 (10项) -->
      <td style="padding:10px 8px;">${item.followAdvisor ?? '—'}</td>
      <td style="padding:10px 8px;">${item.isStoreFollowed ?? '—'}</td>
      <td style="padding:10px 8px; color:#64748b;">${item.storeFollowTime ?? '—'}</td>
      <td style="padding:10px 8px;">${item.storeFollowStatus ?? '—'}</td>
      <td style="padding:10px 8px; max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${item.storeVisitDesc ?? '—'}">${item.storeVisitDesc ?? '—'}</td>
      <td style="padding:10px 8px;">${item.latestRetainedSeries ?? '—'}</td>
      <td style="padding:10px 8px;">${item.storeFollowTotalCount ?? '—'}</td>
      <td style="padding:10px 8px;"><span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#f0fdf4; color:#15803d;">${item.currentLeadLatestStatus ?? '—'}</span></td>
      <td style="padding:10px 8px; color:#64748b;">${item.latestStoreFollowTime ?? '—'}</td>
      <td style="padding:10px 8px; max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; border-right:1px solid #f1f5f9;" title="${item.latestStoreVisitDesc ?? '—'}">${item.latestStoreVisitDesc ?? '—'}</td>

      <!-- 分组 5 数据 (12项) -->
      <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.agentAccount ?? '—'}</td>
      <td style="padding:10px 8px;">${item.isHqFollowed ?? '—'}</td>
      <td style="padding:10px 8px; color:#64748b;">${item.teleTaskActiveTime ?? '—'}</td>
      <td style="padding:10px 8px; color:#64748b;">${item.taskFollowTime ?? '—'}</td>
      <td style="padding:10px 8px;"><span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#dcfce7; color:#166534;">${item.contactStatus ?? '—'}</span></td>
      <td style="padding:10px 8px; max-width:180px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${item.scheduleDispatchVisitDesc ?? '—'}">${item.scheduleDispatchVisitDesc ?? '—'}</td>
      <td style="padding:10px 8px;">${item.teleInitialStatus ?? '—'}</td>
      <td style="padding:10px 8px; color:#64748b;">${item.visitSubmitTime ?? '—'}</td>
      <td style="padding:10px 8px;">${item.visitContactStatus ?? '—'}</td>
      <td style="padding:10px 8px; font-weight:600; color:#2563eb;">${item.visitResult ?? '—'}</td>
      <td style="padding:10px 8px; max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${item.taskFollowVisitDesc ?? '—'}">${item.taskFollowVisitDesc ?? '—'}</td>
      <td style="padding:10px 8px; border-right:1px solid #f1f5f9;"><span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#f1f5f9; color:#475569;">${item.driveVisitFollowStatus ?? '—'}</span></td>

      <!-- 分组 6 数据 (3项) -->
      <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.manualTaskCode ?? '—'}</td>
      <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.leadCode ?? '—'}</td>
      <td style="padding:10px 8px; font-family:monospace; color:#7c3aed; border-right:1px solid #e2e8f0;">${item.scheduleCode ?? '—'}</td>

      <!-- 分组 7 数据 (4项) -->
      <td style="padding:10px 8px; color:${item.assignmentPath === '自动分配' ? '#2563eb' : item.assignmentPath === '主管分配' ? '#7c3aed' : '#475569'}; font-weight:600;">${item.assignmentPath || '—'}</td>
      <td style="padding:10px 8px;">${item.assignee || '待指派'}</td>
      <td style="padding:10px 8px;"><span style="padding:2px 8px; border-radius:999px; font-size:11px; font-weight:600; background:${item.assignmentStatus === '待主管分配' ? '#fff7ed' : '#ecfdf5'}; color:${item.assignmentStatus === '待主管分配' ? '#c2410c' : '#047857'};">${item.assignmentStatus || '—'}</span></td>
      <td style="padding:10px 8px; color:#64748b; border-right:1px solid #e2e8f0;">${item.assignmentTime || '—'}</td>

      <!-- 右侧固定操作列 -->
      <td class="td-sticky" style="position:sticky; right:0; z-index:5; background:#fff; min-width:65px; border-left:1px solid var(--surface-container-highest, #e2e2ec); padding:10px 8px; text-align:center;">
        <button class="mw-detail-link" type="button" onclick="openOpsTestDriveDetailPage('${item.testDriveCode ?? '—'}')">查看</button>
      </td>
    </tr>
  `).join('');
}

function renderTestDrivePageRows(data) {
  return data.length ? data.map(renderTestDriveCoreTableRowHtml).join('')
    : '<tr><td colspan="100" style="padding:24px;text-align:center;">没有符合条件的试驾工单</td></tr>';
}

function changeTestDrivePage(page, pageSize) {
  testDrivePage = page;
  testDrivePageSize = pageSize;
  renderOpsHqNurtureReportPage();
}

function renderTestDriveTableBodies() {
  const data = getSortedTestDriveData().slice((testDrivePage - 1) * testDrivePageSize, testDrivePage * testDrivePageSize);
  const coreWrap = document.getElementById('testDriveCoreTableWrap');
  if (coreWrap) {
    const table = coreWrap.querySelector('.test-drive-core-table');
    if (table) {
      const thead = table.querySelector('thead');
      const tbody = table.querySelector('tbody');
      if (thead) thead.innerHTML = renderTestDriveCoreTableHeadHtml();
      if (tbody) tbody.innerHTML = renderTestDrivePageRows(data);
    }
  }
  const detailTable = document.getElementById('testDriveDetailTable');
  if (detailTable) {
    const tbody = detailTable.querySelector('tbody');
    if (tbody) tbody.innerHTML = renderTestDriveFullTableRowsHtml(data);
  }
}

function switchTestDriveAssignmentView(view) {
  testDriveAssignmentView = view === 'pending' ? 'pending' : 'all';
  testDrivePage = 1;
  selectedTestDriveCodes.clear();
  renderOpsHqNurtureReportPage();
}

function toggleTestDriveSelection(testDriveCode, checked) {
  const item = getTestDriveWorkorders().find(row => row.testDriveCode === testDriveCode);
  if (!item || item.assignmentStatus !== '待主管分配') return;
  if (checked) selectedTestDriveCodes.add(testDriveCode);
  else selectedTestDriveCodes.delete(testDriveCode);
}

function toggleAllTestDriveSelection(checked) {
  getSortedTestDriveData().filter(item => item.assignmentStatus === '待主管分配').forEach(item => {
    if (checked) selectedTestDriveCodes.add(item.testDriveCode);
    else selectedTestDriveCodes.delete(item.testDriveCode);
  });
  renderTestDriveTableBodies();
}

function closeTestDriveBatchAssignModal() {
  const modal = document.getElementById('testDriveBatchAssignModal');
  if (modal) modal.remove();
}

function openTestDriveBatchAssignModal() {
  const selected = getTestDriveWorkorders().filter(item => selectedTestDriveCodes.has(item.testDriveCode) && item.assignmentStatus === '待主管分配');
  if (!selected.length) {
    if (typeof showToast === 'function') showToast('请先勾选“待主管分配”的试驾排程工单；已分配工单不可再次指派', false);
    return;
  }
  // 批量入口只选中 1 条时，自动切换为单条分配模式，避免出现多选坐席与数量合计校验的歧义。
  renderTestDriveAssignmentModal(selected, selected.length === 1);
}

function openTestDriveSingleAssignModal(testDriveCode) {
  const item = getTestDriveWorkorders().find(row => row.testDriveCode === testDriveCode);
  if (!item) return;
  renderTestDriveAssignmentModal([item], true);
}

function renderTestDriveAssignmentModal(selected, isSingle) {
  activeTestDriveAssignmentCodes = selected.map(item => item.testDriveCode).filter(Boolean);
  let modal = document.getElementById('testDriveBatchAssignModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'testDriveBatchAssignModal';
    modal.style.cssText = 'position:fixed; inset:0; z-index:10000; display:flex; align-items:center; justify-content:center; background:rgba(15,23,42,.45);';
    document.body.appendChild(modal);
  }
  modal.dataset.singleMode = isSingle ? '1' : '0';
  modal.innerHTML = `
    <div role="dialog" aria-modal="true" style="width:920px; max-width:calc(100vw - 32px); max-height:88vh; overflow:auto; background:#fff; border-radius:10px; box-shadow:0 18px 48px rgba(15,23,42,.22); padding:22px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
        <strong style="font-size:20px; color:#0f172a;">新任务分配：${selected.length}条</strong>
        <button type="button" aria-label="关闭" style="border:0; background:none; font-size:20px; color:#64748b; cursor:pointer;" onclick="closeTestDriveBatchAssignModal()">×</button>
      </div>
      <div style="padding:11px 13px; background:#eff6ff; border:1px solid #dbeafe; border-radius:7px; color:#1e40af; font-size:13px; line-height:1.6; margin-bottom:16px;">${isSingle ? '当前仅 1 条线索，请单选 1 名坐席负责跟进；一条线索不能同时分配给多名坐席。' : '当前为批量分配，可多选坐席并填写各坐席的分配数量。系统会按班组资格与今日剩余容量进行校验。'}</div>
      <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; margin-bottom:18px;">
        <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; color:#334155; font-weight:600;">坐席账号
          <select id="testDriveAssignSeatFilter" style="height:38px; padding:0 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px; background:#fff;" onchange="filterTestDriveAssignmentSeats(this.value)">
            <option value="">请选择</option>${testDriveAssignmentSeats.map(seat => `<option value="${seat.account}">${seat.account}</option>`).join('')}
          </select>
        </label>
        <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; color:#334155; font-weight:600;">当前坐席班次
          <select id="testDriveAssignScheduleFilter" style="height:38px; padding:0 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px; background:#fff;" onchange="filterTestDriveAssignmentSeats()">
            <option value="">请选择</option>${[...new Set(testDriveAssignmentSeats.map(seat => seat.schedule))].map(schedule => `<option value="${schedule}">${schedule}</option>`).join('')}
          </select>
        </label>
        <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; color:#334155; font-weight:600;">试驾排程班组成员
          <select id="testDriveAssignTeamFilter" style="height:38px; padding:0 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px; background:#fff;" onchange="filterTestDriveAssignmentSeats()">
            <option value="">全部</option><option value="yes">是</option><option value="no">否</option>
          </select>
        </label>
      </div>
      <div id="testDriveAssignmentSeatTable" style="border:1px solid #eef2f7; border-radius:8px; overflow:hidden;">
        ${renderTestDriveAssignmentSeatTableHtml(selected, isSingle)}
      </div>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:20px;">
        ${!isSingle ? '<button type="button" class="btn-secondary" style="color:#2563eb; border-color:#93c5fd;" onclick="averageTestDriveSeatAllocation()">平均分配</button>' : ''}
        <button type="button" class="btn-secondary" onclick="closeTestDriveBatchAssignModal()">取消</button>
        <button type="button" class="btn-add" onclick="confirmTestDriveBatchAssign()">确定</button>
      </div>
    </div>`;
}

function renderTestDriveAssignmentSeatTableHtml(selected, isSingle, seatFilter = '', scheduleFilter = '', teamFilter = '') {
  const seats = testDriveAssignmentSeats.filter(seat => (!seatFilter || seat.account === seatFilter) && (!scheduleFilter || seat.schedule === scheduleFilter) && (!teamFilter || (teamFilter === 'yes' ? seat.isTestDriveTeam : !seat.isTestDriveTeam)));
  return `<table style="width:100%; border-collapse:collapse; font-size:13px; color:#334155;">
    <thead><tr style="background:#f8fafc; text-align:left;"><th style="padding:12px 10px; width:42px;">${isSingle ? '选择' : '<input type="checkbox" aria-label="全选可用坐席" onchange="toggleAllTestDriveSeatRows(this.checked)">'}</th><th style="padding:12px 10px;">序号</th><th style="padding:12px 10px;">坐席账号</th><th style="padding:12px 10px;">今日已接待量</th><th style="padding:12px 10px;">今日剩余容量</th><th style="padding:12px 10px;">${isSingle ? '本次分配' : '本次分配量'}</th></tr></thead>
    <tbody>${seats.length ? seats.map((seat, index) => { const remaining = getTestDriveSeatRemaining(seat); const disabled = remaining <= 0; const selection = isSingle ? `<input type="radio" name="testDriveSingleSeat" class="test-drive-seat-check" data-seat="${seat.account}" ${disabled ? 'disabled' : ''} onchange="toggleTestDriveSeatRow('${seat.account}', this.checked)">` : `<input type="checkbox" class="test-drive-seat-check" data-seat="${seat.account}" ${disabled ? 'disabled' : ''} onchange="toggleTestDriveSeatRow('${seat.account}', this.checked)">`; const allocation = isSingle ? `<span style="color:#2563eb; font-weight:700;">1 条</span>` : `<input type="number" min="1" step="1" required class="test-drive-seat-qty" data-seat="${seat.account}" value="" ${disabled ? 'disabled' : ''} placeholder="请输入" style="width:92px; height:32px; padding:0 8px; border:1px solid #cbd5e1; border-radius:5px;">`; return `<tr data-seat-row="${seat.account}" data-remaining="${remaining}" style="border-top:1px solid #f1f5f9;"><td style="padding:12px 10px;">${selection}</td><td style="padding:12px 10px;">${index + 1}</td><td style="padding:12px 10px;"><strong>${seat.account}</strong><div style="font-size:11px; color:#94a3b8; margin-top:3px;">${seat.name} · ${seat.schedule}</div></td><td style="padding:12px 10px;">${seat.received}</td><td style="padding:12px 10px; color:${remaining > 0 ? '#16a34a' : '#dc2626'}; font-weight:700;">${remaining}</td><td style="padding:12px 10px;">${allocation}</td></tr>`; }).join('') : `<tr><td colspan="6" style="padding:30px; text-align:center; color:#94a3b8;">暂无符合条件的可分配坐席</td></tr>`}</tbody>
  </table><div style="padding:10px 12px; background:#fafafa; color:#64748b; font-size:12px; line-height:1.6;">今日剩余容量 = 今日容量 − 今日已接待量。仅“试驾排程班组成员”为“是”的坐席可以接收试驾排程任务；本次分配量须为正整数，且不能超过该坐席剩余容量。</div>`;
}

function filterTestDriveAssignmentSeats() {
  const seatFilter = document.getElementById('testDriveAssignSeatFilter')?.value || '';
  const scheduleFilter = document.getElementById('testDriveAssignScheduleFilter')?.value || '';
  const teamFilter = document.getElementById('testDriveAssignTeamFilter')?.value || '';
  const selected = getTestDriveWorkorders().filter(item => activeTestDriveAssignmentCodes.includes(item.testDriveCode));
  const single = selected.length === 1;
  const wrap = document.getElementById('testDriveAssignmentSeatTable');
  if (wrap) wrap.innerHTML = renderTestDriveAssignmentSeatTableHtml(selected.length ? selected : [{}], single, seatFilter, scheduleFilter, teamFilter);
}

function toggleTestDriveSeatRow(account, checked) {
  const input = document.querySelector(`.test-drive-seat-qty[data-seat="${account}"]`);
  if (input) { input.disabled = !checked; if (!checked) input.value = ''; }
}

function toggleAllTestDriveSeatRows(checked) {
  document.querySelectorAll('.test-drive-seat-check:not(:disabled)').forEach(input => {
    input.checked = checked;
    toggleTestDriveSeatRow(input.dataset.seat, checked);
  });
}

function averageTestDriveSeatAllocation() {
  const selected = getTestDriveWorkorders().filter(item => activeTestDriveAssignmentCodes.includes(item.testDriveCode));
  const targetCount = selected.length;
  const checked = Array.from(document.querySelectorAll('.test-drive-seat-check:checked'));
  if (!targetCount || !checked.length) {
    if (typeof showToast === 'function') showToast('请先勾选需要参与平均分配的坐席', false);
    return;
  }
  const seats = checked.map(input => testDriveAssignmentSeats.find(seat => seat.account === input.dataset.seat)).filter(Boolean);
  const totalCapacity = seats.reduce((sum, seat) => sum + getTestDriveSeatRemaining(seat), 0);
  if (totalCapacity < targetCount) {
    if (typeof showToast === 'function') showToast(`所选坐席剩余容量合计仅 ${totalCapacity} 条，无法平均分配 ${targetCount} 条任务`, false);
    return;
  }
  const allocations = new Map(seats.map(seat => [seat.account, 0]));
  let remaining = targetCount;
  while (remaining > 0) {
    const candidates = seats
      .filter(seat => allocations.get(seat.account) < getTestDriveSeatRemaining(seat))
      .sort((a, b) => allocations.get(a.account) - allocations.get(b.account) || getTestDriveSeatRemaining(b) - getTestDriveSeatRemaining(a));
    if (!candidates.length) break;
    candidates.forEach(seat => {
      if (remaining <= 0) return;
      allocations.set(seat.account, allocations.get(seat.account) + 1);
      remaining -= 1;
    });
  }
  checked.forEach(input => {
    const qty = document.querySelector(`.test-drive-seat-qty[data-seat="${input.dataset.seat}"]`);
    if (qty) qty.value = String(allocations.get(input.dataset.seat) || 0);
  });
  if (typeof showToast === 'function') showToast(`已按 ${checked.length} 名坐席平均填入 ${targetCount} 条任务`, true);
}

function confirmTestDriveBatchAssign() {
  const selected = getTestDriveWorkorders().filter(item => activeTestDriveAssignmentCodes.includes(item.testDriveCode) && item.assignmentStatus === '待主管分配');
  if (!selected.length) return;
  const modal = document.getElementById('testDriveBatchAssignModal');
  const checks = Array.from(document.querySelectorAll('.test-drive-seat-check:checked'));
  const singleMode = document.getElementById('testDriveBatchAssignModal')?.dataset.singleMode === '1';
  const allocations = checks.map(check => {
    const input = document.querySelector(`.test-drive-seat-qty[data-seat="${check.dataset.seat}"]`);
    return { account: check.dataset.seat, quantity: singleMode ? 1 : Number(input?.value || 0) };
  });
  if (!allocations.length || allocations.some(row => !Number.isInteger(row.quantity) || row.quantity < 1)) {
    if (typeof showToast === 'function') showToast('请选择坐席，并填写大于 0 的整数分配数量', false);
    return;
  }
  const total = allocations.reduce((sum, row) => sum + row.quantity, 0);
  const targetCount = selected.length || 1;
  if (total !== targetCount) {
    if (typeof showToast === 'function') showToast(`分配数量合计应为 ${targetCount} 条，当前为 ${total} 条`, false);
    return;
  }
  for (const allocation of allocations) {
    const seat = testDriveAssignmentSeats.find(row => row.account === allocation.account);
    if (seat && allocation.quantity > getTestDriveSeatRemaining(seat)) {
      if (typeof showToast === 'function') showToast(`${seat.account} 剩余容量不足，最多可分配 ${getTestDriveSeatRemaining(seat)} 条`, false);
      return;
    }
  }
  const assignTime = new Date().toISOString().slice(0, 16).replace('T', ' ');
  let cursor = 0;
  const targetRows = selected;
  allocations.forEach(allocation => {
    const seat = testDriveAssignmentSeats.find(row => row.account === allocation.account);
    if (seat) seat.received += allocation.quantity;
    for (let i = 0; i < allocation.quantity && cursor < targetRows.length; i += 1) {
      const item = targetRows[cursor++];
      const assignment = {assignmentPath:'主管分配', assignee:allocation.account, assignmentStatus:'已分配', assignmentTime:assignTime};
      if (item.pushRecordId) retryTestDriveAssignments.set(item.pushRecordId, assignment);
      else Object.assign(item, assignment);
    }
  });
  selectedTestDriveCodes.clear();
  closeTestDriveBatchAssignModal();
  renderOpsHqNurtureReportPage();
  if (typeof showToast === 'function') showToast(`已完成 ${targetRows.length} 条试驾排程工单指派`, true);
}

function handleTestDriveSortChange(field, dir) {
  if (field) testDriveSortField = field;
  if (dir) testDriveSortDirection = dir;
  
  const fSelect = document.getElementById('testDriveSortFieldSelect');
  if (fSelect && field) fSelect.value = field;
  const dSelect = document.getElementById('testDriveSortDirectionSelect');
  if (dSelect && dir) dSelect.value = dir;

  renderTestDriveTableBodies();
  
  if (typeof showToast === 'function') {
    const fieldMap = {
      bookingDate: '预约试驾日期',
      scheduleSubmitTime: '排程提交时间',
      statusUpdateTime: '排程最后更新时间'
    };
    const fieldName = fieldMap[testDriveSortField] || '排序字段';
    const dirName = testDriveSortDirection === 'desc' ? '降序' : '升序';
    showToast(`已按【${fieldName} · ${dirName}】排序`, true);
  }
}

function toggleTestDriveFieldPicker(event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  const panel = document.getElementById('testDriveFieldPicker');
  if (!panel) return;
  const isShown = panel.style.display === 'block';
  document.querySelectorAll('.field-picker-panel').forEach(p => p.style.display = 'none');
  if (!isShown) {
    renderTestDriveFieldPicker();
    panel.style.display = 'block';
  } else {
    panel.style.display = 'none';
  }
}

function renderTestDriveFieldPicker() {
  const panel = document.getElementById('testDriveFieldPicker');
  if (!panel) return;
  panel.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; padding-bottom:8px; border-bottom:1px solid #f1f5f9;">
      <div style="display:flex; align-items:center; gap:6px;">
        <span style="font-size:13px; font-weight:700; color:#1e293b;">列表显示字段设置</span>
        <span style="font-size:11px; color:#64748b;">(已选 ${visibleTestDriveCoreFields.length}/${testDriveAvailableColumns.length})</span>
      </div>
      <div style="display:flex; gap:10px; align-items:center;">
        <button type="button" style="background:none; border:none; color:#2563eb; font-size:12px; cursor:pointer; font-weight:600; padding:0;" onclick="resetTestDriveFields()">恢复默认</button>
        <button type="button" style="background:none; border:none; color:#64748b; font-size:16px; cursor:pointer; line-height:1; padding:0 2px;" onclick="closeTestDriveFieldPicker()">✕</button>
      </div>
    </div>
    <div class="field-picker-grid" style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px 14px; max-height:280px; overflow-y:auto; padding-right:4px;">
      ${testDriveAvailableColumns.map(col => `
        <label class="field-check" style="display:flex; align-items:center; gap:6px; font-size:12px; white-space:nowrap; color:${col.fixed ? '#94a3b8' : '#334155'}; cursor:${col.fixed ? 'not-allowed' : 'pointer'}; user-select:none;">
          <input type="checkbox" value="${col.key}" ${visibleTestDriveCoreFields.includes(col.key) ? 'checked' : ''} ${col.fixed ? 'disabled' : ''} onchange="handleTestDriveFieldToggle(this)" style="cursor:${col.fixed ? 'not-allowed' : 'pointer'}; accent-color:#2563eb;" />
          <span>${col.label}${col.fixed ? '<small style="color:#94a3b8; font-size:10px;"> (固定)</small>' : ''}</span>
        </label>
      `).join('')}
    </div>
  `;
}

function closeTestDriveFieldPicker() {
  const panel = document.getElementById('testDriveFieldPicker');
  if (panel) panel.style.display = 'none';
}

function handleTestDriveFieldToggle(input) {
  const key = input.value;
  if (input.checked) {
    if (!visibleTestDriveCoreFields.includes(key)) {
      visibleTestDriveCoreFields.push(key);
    }
  } else {
    const col = testDriveAvailableColumns.find(c => c.key === key);
    if (col && col.fixed) return;
    visibleTestDriveCoreFields = visibleTestDriveCoreFields.filter(k => k !== key);
  }
  renderTestDriveTableBodies();
  renderTestDriveFieldPicker();
  
  const coreWrap = document.getElementById('testDriveCoreTableWrap');
  if (coreWrap && coreWrap.style.display === 'none') {
    showTestDriveCoreFields(document.querySelector('.test-drive-group-nav .btn-group-anchor[data-field-view="core"]'));
  }
}

function resetTestDriveFields() {
  visibleTestDriveCoreFields = [
    'bookingNo',
    'customerInfo',
    'bookingDate',
    'driveTimeSlot',
    'driveStore',
    'driveSeries',
    'isRescheduled',
    'driveStatus',
    'statusUpdateTime',
    'assignmentPath',
    'assignee',
    'assignmentStatus',
    'assignmentTime'
  ];
  renderTestDriveTableBodies();
  renderTestDriveFieldPicker();
  if (typeof showToast === 'function') showToast('已恢复默认显示字段', true);
}

function exportOpsTestDriveData() {
  const data = getSortedTestDriveData();
  const exportCols = [
    // 基础与客户 (3项)
    { key: 'bookingNo', label: '预约单号' },
    { key: 'customerName', label: '客户姓名' },
    { key: 'phone', label: '联系电话' },
    // 分组 1: 试驾预约信息 (6项)
    { key: 'driveType', label: '试驾类型' },
    { key: 'driveStore', label: '预约专营店' },
    { key: 'driveSeries', label: '预约车系' },
    { key: 'driveVehicle', label: '预约车型配置' },
    { key: 'bookingDate', label: '预约试驾日期' },
    { key: 'driveTimeSlot', label: '预约试驾时段' },
    // 分组 2: 排程与改期记录 (7项)
    { key: 'scheduleSubmitTime', label: '排程提交时间' },
    { key: 'scheduleCreateTime', label: '系统排程建单时间' },
    { key: 'isRescheduled', label: '是否改期重排' },
    { key: 'rescheduleDate', label: '改期试驾日期' },
    { key: 'rescheduleTimeSlot', label: '改期试驾时段' },
    { key: 'rescheduleSeriesName', label: '改期意向车系' },
    { key: 'statusUpdateTime', label: '排程最后更新时间' },
    // 分组 3: 试驾履约与取消 (5项)
    { key: 'driveStatus', label: '试驾履约状态' },
    { key: 'cancelReason', label: '取消原因说明' },
    { key: 'cancelTag', label: '取消发起方' },
    { key: 'isOverdueCancel', label: '是否超时取消' },
    { key: 'unfulfilledReason', label: '未到店原因' },
    // 分组 4: 专营店接洽与线索动态 (10项)
    { key: 'followAdvisor', label: '门店接待顾问' },
    { key: 'isStoreFollowed', label: '门店是否跟进' },
    { key: 'storeFollowTime', label: '门店首次跟进时间' },
    { key: 'storeFollowStatus', label: '门店接待状态' },
    { key: 'storeVisitDesc', label: '门店首跟纪要' },
    { key: 'latestRetainedSeries', label: '最新留资车系' },
    { key: 'storeFollowTotalCount', label: '门店累计跟进次数' },
    { key: 'currentLeadLatestStatus', label: '线索当前状态' },
    { key: 'latestStoreFollowTime', label: '门店最后跟进时间' },
    { key: 'latestStoreVisitDesc', label: '门店最新跟进纪要' },
    // 分组 5: 总部外呼与回访督导记录 (12项)
    { key: 'agentAccount', label: '外呼坐席账号' },
    { key: 'isHqFollowed', label: '总部是否跟进' },
    { key: 'teleTaskActiveTime', label: '外呼任务派发时间' },
    { key: 'taskFollowTime', label: '总部首次外呼时间' },
    { key: 'contactStatus', label: '外呼接通状态' },
    { key: 'scheduleDispatchVisitDesc', label: '下发确认沟通纪要' },
    { key: 'teleInitialStatus', label: '电销初始触达状态' },
    { key: 'visitSubmitTime', label: '试驾后回访时间' },
    { key: 'visitContactStatus', label: '试驾后回访接通情况' },
    { key: 'visitResult', label: '试驾后回访结果' },
    { key: 'taskFollowVisitDesc', label: '试驾后回访详细纪要' },
    { key: 'driveVisitFollowStatus', label: '回访闭环状态' },
    // 分组 6: 系统单号链路溯源与接入通道 (4项)
    { key: 'manualTaskCode', label: '回访工单编码' },
    { key: 'leadCode', label: '培育线索编码' },
    { key: 'scheduleCode', label: '试驾排程编码' },
    { key: 'accessChannel', label: '数据接入通道' }
  ];
  const csvRows = [
    exportCols.map(col => `"${col.label}"`).join(','),
    ...data.map(item => exportCols.map(col => {
      const val = (col.key === 'accessChannel') ? (item.accessChannel || 'NEV车系试驾中台 API') : (item[col.key] || '');
      return `"${String(val).replace(/"/g, '""')}"`;
    }).join(','))
  ];

  if (typeof downloadCsvFile === 'function') {
    downloadCsvFile(`试驾排程工单_${new Date().toISOString().slice(0, 10)}.csv`, csvRows, `已导出 ${data.length} 条试驾排程工单数据`);
  } else {
    const blob = new Blob(['\ufeff' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `试驾排程工单_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    if (typeof showToast === 'function') showToast(`已导出 ${data.length} 条试驾排程工单数据`, true);
  }
}

// 全局监听点击空白处自动关闭字段选择面板
document.addEventListener('click', (e) => {
  if (!e.target.closest('.field-picker')) {
    closeTestDriveFieldPicker();
  }
});

function renderOpsReportPagination(totalCount, pageSize = 10, currentPage = 1, totalPages = 1, onChange) {
  return `
    <div class="pagination">
      <span>共 ${totalCount} 条记录，当前第 ${currentPage} / ${totalPages} 页</span>
      <div class="pagination-btns">
        <select class="hit-page-size" ${onChange ? `aria-label="每页条数" onchange="${onChange}(1, Number(this.value), '每页条数')"` : ''}>
          <option value="5"${pageSize === 5 ? ' selected' : ''}>每页 5 条</option>
          <option value="10"${pageSize === 10 ? ' selected' : ''}>每页 10 条</option>
          <option value="20"${pageSize === 20 ? ' selected' : ''}>每页 20 条</option>
          <option value="50"${pageSize === 50 ? ' selected' : ''}>每页 50 条</option>
        </select>
        <button class="page-btn${!onChange || currentPage <= 1 ? ' disabled' : ''}" type="button" aria-label="上一页" ${!onChange || currentPage <= 1 ? 'disabled' : `onclick="${onChange}(${currentPage - 1}, ${pageSize}, '上一页')"`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <select class="hit-page-size" ${onChange ? `aria-label="当前页" onchange="${onChange}(Number(this.value), ${pageSize}, '当前页')"` : ''}>
          ${onChange ? Array.from({ length: totalPages }, (_, index) => {
            const page = index + 1;
            return `<option value="${page}"${page === currentPage ? ' selected' : ''}>第 ${page} 页</option>`;
          }).join('') : `<option value="${currentPage}" selected>第 ${currentPage} 页</option>`}
        </select>
        <button class="page-btn${!onChange || currentPage >= totalPages ? ' disabled' : ''}" type="button" aria-label="下一页" ${!onChange || currentPage >= totalPages ? 'disabled' : `onclick="${onChange}(${currentPage + 1}, ${pageSize}, '下一页')"`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>
  `;
}

function formatOpsHqCellValue(value) {
  return value === undefined || value === null || String(value).trim() === '' ? '—' : escapeHtml(String(value));
}

function renderSpecificOpsHqNurtureTable(tabKey) {
  if (tabKey === 'testDriveDetail') {
    const data = getSortedTestDriveData();
    const workorders = getTestDriveWorkorders();
    const pages = Math.max(1, Math.ceil(data.length / testDrivePageSize));
    testDrivePage = Math.min(testDrivePage, pages);
    const pageRows = data.slice((testDrivePage - 1) * testDrivePageSize, testDrivePage * testDrivePageSize);
    return `
      <!-- 表格上方工具栏与映射说明入口 -->
      <div class="mw-report-table-toolbar test-drive-table-toolbar" style="margin-bottom:0; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div style="display:flex; align-items:center; gap:12px;">
          <h4 style="margin:0; font-size:14px; font-weight:700; color:#1e293b;">试驾排程工单明细 (共 ${data.length} 条记录)</h4>
        </div>
        <div class="lead-toolbar-right" style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
          <button class="btn-add" type="button" title="仅可指派状态为“待主管分配”的工单" onclick="openTestDriveBatchAssignModal()" style="height:36px; padding:0 14px; font-size:13px; font-weight:600;">批量指派</button>
          <button class="btn-outline-blue" type="button" onclick="openTestDriveFieldMappingModal()" style="display:inline-flex; align-items:center; gap:6px; height:36px; padding:0 14px; font-size:13px; font-weight:600; color:#1d4ed8; border:1px solid #93c5fd; background:#eff6ff; border-radius:6px; cursor:pointer;">
            <span style="font-size:14px;">📋</span> 字段命名映射说明 (研发对照)
          </button>
          <button class="btn-secondary" type="button" onclick="exportOpsTestDriveData()">导出数据</button>
          <select id="testDriveSortFieldSelect" class="lead-select" style="min-width:156px;" onchange="handleTestDriveSortChange(this.value, null)">
            <option value="bookingDate" ${testDriveSortField === 'bookingDate' ? 'selected' : ''}>预约试驾日期</option>
            <option value="scheduleSubmitTime" ${testDriveSortField === 'scheduleSubmitTime' ? 'selected' : ''}>排程提交时间</option>
            <option value="statusUpdateTime" ${testDriveSortField === 'statusUpdateTime' ? 'selected' : ''}>排程最后更新时间</option>
          </select>
          <select id="testDriveSortDirectionSelect" class="lead-select" style="width:82px; min-width:82px;" onchange="handleTestDriveSortChange(null, this.value)">
            <option value="desc" ${testDriveSortDirection === 'desc' ? 'selected' : ''}>降序</option>
            <option value="asc" ${testDriveSortDirection === 'asc' ? 'selected' : ''}>升序</option>
          </select>
          <div class="field-picker">
            <button class="btn-secondary" type="button" onclick="toggleTestDriveFieldPicker(event)">字段显示</button>
            <div class="field-picker-panel" id="testDriveFieldPicker" style="display:none; position:absolute; top:calc(100% + 6px); right:0; z-index:100; min-width:520px; background:#fff; border:1px solid #e2e8f0; border-radius:8px; box-shadow:0 12px 28px rgba(15,23,42,0.15); padding:14px;"></div>
          </div>
        </div>
        <div class="test-drive-view-switch-row" style="display:flex; flex:0 0 100%; align-items:flex-end; min-height:34px; padding:2px 0 0;">
          <div role="tablist" aria-label="试驾工单范围" style="display:flex; align-items:flex-end; gap:22px; height:32px;">
            <button type="button" role="tab" aria-selected="${testDriveAssignmentView === 'all' ? 'true' : 'false'}" class="btn-group-anchor ${testDriveAssignmentView === 'all' ? 'active' : ''}" onclick="switchTestDriveAssignmentView('all')" style="height:32px; padding:0 2px 7px; border:0; border-bottom:2px solid ${testDriveAssignmentView === 'all' ? '#2563eb' : 'transparent'}; background:transparent; color:${testDriveAssignmentView === 'all' ? '#1d4ed8' : '#64748b'}; font-size:13px; font-weight:${testDriveAssignmentView === 'all' ? '700' : '600'}; cursor:pointer;">全部工单 <span style="margin-left:3px; color:${testDriveAssignmentView === 'all' ? '#2563eb' : '#94a3b8'}; font-size:12px; font-weight:700;">${workorders.length}</span></button>
            <button type="button" role="tab" aria-selected="${testDriveAssignmentView === 'pending' ? 'true' : 'false'}" class="btn-group-anchor ${testDriveAssignmentView === 'pending' ? 'active' : ''}" onclick="switchTestDriveAssignmentView('pending')" style="height:32px; padding:0 2px 7px; border:0; border-bottom:2px solid ${testDriveAssignmentView === 'pending' ? '#2563eb' : 'transparent'}; background:transparent; color:${testDriveAssignmentView === 'pending' ? '#1d4ed8' : '#64748b'}; font-size:13px; font-weight:${testDriveAssignmentView === 'pending' ? '700' : '600'}; cursor:pointer;">待主管分配 <span style="margin-left:3px; color:${testDriveAssignmentView === 'pending' ? '#2563eb' : '#94a3b8'}; font-size:12px; font-weight:700;">${workorders.filter(item => item.assignmentStatus === '待主管分配').length}</span></button>
          </div>
        </div>
        <!-- 业务维度快速锚点：作为列表工具栏的辅助导航，不再另起一层卡片。 -->
        <div class="test-drive-group-nav" aria-label="业务维度快速定位" style="border-top:0; padding-top:4px;">
          <span>字段分组：</span>
          <button type="button" class="btn-group-anchor view-anchor active" data-field-view="core" onclick="showTestDriveCoreFields(this)">核心列表</button>
          <button type="button" class="btn-group-anchor" data-group-id="groupColBooking" onclick="scrollTableToGroup('groupColBooking', this)">① 基础信息</button>
          <button type="button" class="btn-group-anchor" data-group-id="groupColSchedule" onclick="scrollTableToGroup('groupColSchedule', this)">② 排程记录</button>
          <button type="button" class="btn-group-anchor" data-group-id="groupColExecution" onclick="scrollTableToGroup('groupColExecution', this)">③ 履约与取消</button>
          <button type="button" class="btn-group-anchor" data-group-id="groupColStore" onclick="scrollTableToGroup('groupColStore', this)">④ 门店跟进</button>
          <button type="button" class="btn-group-anchor" data-group-id="groupColHq" onclick="scrollTableToGroup('groupColHq', this)">⑤ 总部外呼</button>
          <button type="button" class="btn-group-anchor" data-group-id="groupColTrace" onclick="scrollTableToGroup('groupColTrace', this)">⑥ 系统链路</button>
          <button type="button" class="btn-group-anchor" data-group-id="groupColAssignment" onclick="scrollTableToGroup('groupColAssignment', this)">⑦ 任务分配</button>
          <button type="button" class="btn-group-anchor view-anchor" data-field-view="all" onclick="showTestDriveFullFields(this)">全部字段</button>
        </div>
      </div>

      <!-- 默认核心列表：覆盖高频判断；全部字段仍可从分组导航进入。 -->
      <div id="testDriveCoreTableWrap" class="test-drive-core-table-wrap">
        <table class="mw-report-table test-drive-core-table">
          <thead>
            ${renderTestDriveCoreTableHeadHtml()}
          </thead>
          <tbody>
            ${renderTestDrivePageRows(pageRows)}
          </tbody>
        </table>
      </div>

      <!-- 表格滚动区（含复合表头与核心列冻结样式） -->
      <div id="testDriveTableScrollWrap" class="mw-report-table-scroll" style="display:none; overflow-x:auto; position:relative; border:0; border-radius:0; max-height:680px;">
        <table id="testDriveDetailTable" class="mw-report-table" style="width:100%; border-collapse:separate; border-spacing:0; font-size:12px; text-align:left; white-space:nowrap;">
          <thead>
            <!-- 第一层：业务大类分组表头 -->
            <tr style="background:#f8fafc; color:#334155; font-weight:600;">
              <!-- 冻结首三列 -->
              <th rowspan="2" style="position:sticky; left:0; top:0; z-index:25; background:#f1f5f9; min-width:48px; padding:10px 8px; border-right:1px solid #e2e8f0; border-bottom:1px solid #cbd5e1; text-align:center;">序号</th>
              <th rowspan="2" style="position:sticky; left:48px; top:0; z-index:25; background:#f1f5f9; min-width:115px; padding:10px 8px; border-right:1px solid #e2e8f0; border-bottom:1px solid #cbd5e1;">预约单号</th>
              <th rowspan="2" style="position:sticky; left:163px; top:0; z-index:25; background:#f1f5f9; min-width:110px; padding:10px 8px; border-right:1px solid var(--surface-container-highest, #e2e2ec); border-bottom:1px solid #cbd5e1;">客户信息</th>
              
              <!-- 7大业务分组 -->
              <th id="groupColBooking" colspan="6" style="position:sticky; top:0; z-index:15; background:var(--surface-container-low, #f3f3fd); color:var(--on-surface-variant, #434654); text-align:center; padding:6px 8px; font-weight:700; border-right:1px solid var(--surface-container-highest, #e2e2ec); border-bottom:1px solid var(--surface-container-highest, #e2e2ec);">
                ① 客户与预约基础信息 (6项)
              </th>
              <th id="groupColSchedule" colspan="7" style="position:sticky; top:0; z-index:15; background:var(--surface-container-low, #f3f3fd); color:var(--on-surface-variant, #434654); text-align:center; padding:6px 8px; font-weight:700; border-right:1px solid var(--surface-container-highest, #e2e2ec); border-bottom:1px solid var(--surface-container-highest, #e2e2ec);">
                ② 排程提交与改期记录 (7项)
              </th>
              <th id="groupColExecution" colspan="5" style="position:sticky; top:0; z-index:15; background:var(--surface-container-low, #f3f3fd); color:var(--on-surface-variant, #434654); text-align:center; padding:6px 8px; font-weight:700; border-right:1px solid var(--surface-container-highest, #e2e2ec); border-bottom:1px solid var(--surface-container-highest, #e2e2ec);">
                ③ 试驾履约与取消归因 (5项)
              </th>
              <th id="groupColStore" colspan="10" style="position:sticky; top:0; z-index:15; background:var(--surface-container-low, #f3f3fd); color:var(--on-surface-variant, #434654); text-align:center; padding:6px 8px; font-weight:700; border-right:1px solid var(--surface-container-highest, #e2e2ec); border-bottom:1px solid var(--surface-container-highest, #e2e2ec);">
                ④ 专营店接洽与线索动态 (10项)
              </th>
              <th id="groupColHq" colspan="12" style="position:sticky; top:0; z-index:15; background:var(--surface-container-low, #f3f3fd); color:var(--on-surface-variant, #434654); text-align:center; padding:6px 8px; font-weight:700; border-right:1px solid var(--surface-container-highest, #e2e2ec); border-bottom:1px solid var(--surface-container-highest, #e2e2ec);">
                ⑤ 总部外呼与回访督导 (12项)
              </th>
              <th id="groupColTrace" colspan="3" style="position:sticky; top:0; z-index:15; background:var(--surface-container-low, #f3f3fd); color:var(--on-surface-variant, #434654); text-align:center; padding:6px 8px; font-weight:700; border-right:1px solid #e2e8f0; border-bottom:1px solid var(--surface-container-highest, #e2e2ec);">
                ⑥ 系统单号链路溯源 (3项)
              </th>
              <th id="groupColAssignment" colspan="4" style="position:sticky; top:0; z-index:15; background:var(--surface-container-low, #f3f3fd); color:var(--on-surface-variant, #434654); text-align:center; padding:6px 8px; font-weight:700; border-right:1px solid #e2e8f0; border-bottom:1px solid var(--surface-container-highest, #e2e2ec);">
                ⑦ 任务分配信息 (4项)
              </th>

              <!-- 冻结末列 -->
              <th rowspan="2" style="position:sticky; right:0; top:0; z-index:25; background:#f1f5f9; min-width:65px; padding:10px 8px; border-left:1px solid var(--surface-container-highest, #e2e2ec); border-bottom:1px solid #cbd5e1; text-align:center;">操作</th>
            </tr>

            <!-- 第二层：具象化字段明细表头 -->
            <tr style="background:#f1f5f9; color:#334155; font-weight:600;">
              <!-- 分组 1 字段 (6项) -->
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">试驾类型</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">预约专营店</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">预约车系</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">预约车型配置</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">预约试驾日期</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-right:1px solid #e2e8f0; border-bottom:2px solid #cbd5e1;">预约试驾时段</th>

              <!-- 分组 2 字段 (7项) -->
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">排程提交时间</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">系统排程建单时间</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">是否改期重排</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">改期试驾日期</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">改期试驾时段</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">改期意向车系</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-right:1px solid #e2e8f0; border-bottom:2px solid #cbd5e1;">排程最后更新时间</th>

              <!-- 分组 3 字段 (5项) -->
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">试驾履约状态</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">取消原因说明</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">取消发起方</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">是否超时取消</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-right:1px solid #e2e8f0; border-bottom:2px solid #cbd5e1;">未到店原因</th>

              <!-- 分组 4 字段 (10项) -->
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">门店接待顾问</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">门店是否跟进</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">门店首次跟进时间</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">门店接待状态</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">门店首跟纪要</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">最新留资车系</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">门店累计跟进次数</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">线索当前状态</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">门店最后跟进时间</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-right:1px solid #e2e8f0; border-bottom:2px solid #cbd5e1;">门店最新跟进纪要</th>

              <!-- 分组 5 字段 (12项) -->
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">外呼坐席账号</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">总部是否跟进</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">外呼任务派发时间</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">总部首次外呼时间</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">外呼接通状态</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">下发确认沟通纪要</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">电销初始触达状态</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">试驾后回访时间</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">试驾后回访接通情况</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">试驾后回访结果</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">试驾后回访详细纪要</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-right:1px solid #e2e8f0; border-bottom:2px solid #cbd5e1;">回访闭环状态</th>

              <!-- 分组 6 字段 (3项) -->
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">回访工单编码</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">培育线索编码</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-right:1px solid #e2e8f0; border-bottom:2px solid #cbd5e1;">试驾排程编码</th>

              <!-- 分组 7 字段 (4项) -->
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">分派路径</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">责任人</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-bottom:2px solid #cbd5e1;">分配状态</th>
              <th style="position:sticky; top:31px; z-index:14; background:#f1f5f9; padding:8px 8px; border-right:1px solid #e2e8f0; border-bottom:2px solid #cbd5e1;">分配时间</th>
            </tr>
          </thead>
          <tbody>
            ${renderTestDriveFullTableRowsHtml(pageRows)}
          </tbody>
        </table>
      </div>
      ${renderOpsReportPagination(data.length, testDrivePageSize, testDrivePage, pages, 'changeTestDrivePage')}
    `;
  }

  if (tabKey === 'infoNotFullDetail') {
    const data = typeof opsInfoNotFullMockData !== 'undefined' ? opsInfoNotFullMockData : [];
    return `
      <section class="mw-report-summary" style="margin-bottom:16px; display:flex; gap:16px; background:#f8fafc; padding:12px 16px; border-radius:8px; border:1px solid #e2e8f0;">
        <div style="flex:1;"><span>留资未满任务数</span><strong style="font-size:18px; color:#0f172a;">52<small style="font-size:12px; font-weight:normal;"> 单</small></strong></div>
        <div style="flex:1;"><span>补全转化达标率</span><strong style="font-size:18px; color:#059669;">69.2%<small style="font-size:12px; font-weight:normal;"> (36单补全)</small></strong></div>
        <div style="flex:1;"><span>待人工补全跟进</span><strong style="font-size:18px; color:#2563eb;">11<small style="font-size:12px; font-weight:normal;"> 单</small></strong></div>
        <div style="flex:1;"><span>及时首触达标率</span><strong style="font-size:18px; color:#7c3aed;">96.2%<small style="font-size:12px; font-weight:normal;"> (50单)</small></strong></div>
        <div style="flex:1;"><span>超期未处理任务</span><strong style="font-size:18px; color:#ea580c;">2<small style="font-size:12px; font-weight:normal;"> 单</small></strong></div>
      </section>

      <div class="mw-report-table-toolbar" style="margin-bottom:12px; display:flex; justify-content:space-between; align-items:center;">
        <h4 style="margin:0; font-size:14px; font-weight:700; color:#1e293b;">留资未满任务明细 (共 ${data.length} 条记录)</h4>
        <div style="display:flex; gap:8px;">
          <select class="form-input" style="height:30px; padding:2px 8px; font-size:12px;"><option>接收时间</option><option>最新跟进时间</option><option>分配时间</option></select>
          <select class="form-input" style="height:30px; padding:2px 8px; font-size:12px;"><option>降序</option><option>升序</option></select>
          <button class="btn-outline-blue" type="button" style="padding:4px 12px; font-size:12px;">字段显示</button>
        </div>
      </div>

      <div class="mw-report-table-scroll" style="overflow-x:auto;">
        <table class="mw-report-table" style="width:100%; border-collapse:collapse; font-size:12px; text-align:left; white-space:nowrap;">
          <thead>
            <tr style="background:#f1f5f9; border-bottom:1px solid #e2e8f0; color:#334155; font-weight:600;">
              <th style="padding:10px 8px;">序号</th>
              <th style="padding:10px 8px;">任务编码</th>
              <th style="padding:10px 8px;">线索编码</th>
              <th style="padding:10px 8px;">线索R渠道</th>
              <th style="padding:10px 8px;">客户姓名</th>
              <th style="padding:10px 8px;">联系电话</th>
              <th style="padding:10px 8px;">意向车系</th>
              <th style="padding:10px 8px;">最新意向车系</th>
              <th style="padding:10px 8px;">跟进状态</th>
              <th style="padding:10px 8px;">跟进次数</th>
              <th style="padding:10px 8px;">任务类型</th>
              <th style="padding:10px 8px;">初始线索状态</th>
              <th style="padding:10px 8px;">初始意向级别</th>
              <th style="padding:10px 8px;">分配类型</th>
              <th style="padding:10px 8px;">分配时间</th>
              <th style="padding:10px 8px;">分配账号</th>
              <th style="padding:10px 8px;">分配账号名称</th>
              <th style="padding:10px 8px;">分配规则</th>
              <th style="padding:10px 8px;">最新回访结果</th>
              <th style="padding:10px 8px;">最新接触状态</th>
              <th style="padding:10px 8px;">最新意向级别</th>
              <th style="padding:10px 8px;">最新线索结果原因</th>
              <th style="padding:10px 8px;">计划下次回访时间</th>
              <th style="padding:10px 8px;">接收时间</th>
              <th style="padding:10px 8px;">最新跟进时间</th>
              <th style="padding:10px 8px;">是否逾期</th>
              <th style="padding:10px 8px;">超期状态</th>
              <th style="padding:10px 8px;">及时首触</th>
              <th style="padding:10px 8px;">人工手动下发</th>
              <th style="padding:10px 8px;">人工手动下发更新时间</th>
              <th style="padding:10px 8px;">人工外呼无人接通场景</th>
              <th style="padding:10px 8px;">推送到预外呼状态</th>
              <th style="padding:10px 8px;">试驾排程</th>
              <th style="padding:10px 8px;">初始线索来源</th>
              <th style="padding:10px 8px;">线索来源平台</th>
              <th style="padding:10px 8px;">操作</th>
            </tr>
          </thead>
          <tbody>
            ${data.map(item => `
              <tr style="border-bottom:1px solid #f1f5f9; color:#334155;">
                <td style="padding:10px 8px; color:#64748b;">${item.index}</td>
                <td style="padding:10px 8px; font-family:monospace; color:#2563eb; font-weight:700;">${item.taskCode}</td>
                <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.leadCode}</td>
                <td style="padding:10px 8px;">${item.channelR}</td>
                <td style="padding:10px 8px; font-weight:600;">${item.customerName}</td>
                <td style="padding:10px 8px; font-family:monospace;">${item.phone}</td>
                <td style="padding:10px 8px;">${item.intentSeries}</td>
                <td style="padding:10px 8px; color:#0284c7; font-weight:500;">${item.latestIntentSeries}</td>
                <td style="padding:10px 8px;">
                  <span style="padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600; background:${item.followStatus === '已完成' ? '#dcfce7' : item.followStatus === '跟进中' ? '#e0f2fe' : item.followStatus === '待跟进' ? '#fef3c7' : '#f1f5f9'}; color:${item.followStatus === '已完成' ? '#166534' : item.followStatus === '跟进中' ? '#0369a1' : item.followStatus === '待跟进' ? '#92400e' : '#475569'};">${item.followStatus}</span>
                </td>
                <td style="padding:10px 8px; text-align:center; font-weight:600;">${item.followCount}</td>
                <td style="padding:10px 8px;">
                  <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#eff6ff; color:#1e40af;">${item.taskType}</span>
                </td>
                <td style="padding:10px 8px;">${item.initialLeadStatus}</td>
                <td style="padding:10px 8px; text-align:center;">
                  <span style="padding:2px 6px; border-radius:4px; font-size:11px; font-weight:700; background:#fef3c7; color:#92400e;">${item.initialIntentLevel}</span>
                </td>
                <td style="padding:10px 8px;">${item.assignType}</td>
                <td style="padding:10px 8px; color:#64748b;">${item.assignTime}</td>
                <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.assignAccount}</td>
                <td style="padding:10px 8px; font-weight:500;">${item.assignAccountName}</td>
                <td style="padding:10px 8px; color:#4f46e5;">${item.assignRule}</td>
                <td style="padding:10px 8px; font-weight:600; color:#2563eb;">${item.latestVisitResult}</td>
                <td style="padding:10px 8px;">
                  <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.latestContactStatus === '已接通' ? '#dcfce7' : item.latestContactStatus === '无人接听' ? '#fee2e2' : '#f1f5f9'}; color:${item.latestContactStatus === '已接通' ? '#166534' : item.latestContactStatus === '无人接听' ? '#991b1b' : '#475569'};">${item.latestContactStatus}</span>
                </td>
                <td style="padding:10px 8px; text-align:center;">
                  <span style="padding:2px 6px; border-radius:4px; font-size:11px; font-weight:700; background:${item.latestIntentLevel === 'H' ? '#fee2e2' : item.latestIntentLevel === 'A' ? '#fef3c7' : '#eff6ff'}; color:${item.latestIntentLevel === 'H' ? '#991b1b' : item.latestIntentLevel === 'A' ? '#92400e' : '#1e40af'};">${item.latestIntentLevel}</span>
                </td>
                <td style="padding:10px 8px; max-width:180px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${item.latestLeadResultReason}">${item.latestLeadResultReason}</td>
                <td style="padding:10px 8px; color:#2563eb; font-weight:500;">${item.planNextVisitTime}</td>
                <td style="padding:10px 8px; color:#64748b;">${item.receiveTime}</td>
                <td style="padding:10px 8px; color:#64748b;">${item.latestFollowTime}</td>
                <td style="padding:10px 8px; text-align:center;">
                  <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.isOverdue === '是' ? '#fee2e2' : '#f1f5f9'}; color:${item.isOverdue === '是' ? '#991b1b' : '#64748b'};">${item.isOverdue}</span>
                </td>
                <td style="padding:10px 8px;">
                  <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.overdueStatus === '正常时效' ? '#f0fdf4' : '#fef2f2'}; color:${item.overdueStatus === '正常时效' ? '#15803d' : '#b91c1c'};">${item.overdueStatus}</span>
                </td>
                <td style="padding:10px 8px;">
                  <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.timelyFirstTouch.includes('达标') ? '#dcfce7' : '#fee2e2'}; color:${item.timelyFirstTouch.includes('达标') ? '#166534' : '#991b1b'};">${item.timelyFirstTouch}</span>
                </td>
                <td style="padding:10px 8px; text-align:center;">${item.manualDispatch}</td>
                <td style="padding:10px 8px; color:#64748b;">${item.manualDispatchUpdateTime}</td>
                <td style="padding:10px 8px; color:#64748b;">${item.noAnswerScene}</td>
                <td style="padding:10px 8px;">
                  <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.pushPreCallStatus === '已推送' ? '#eff6ff' : '#f8fafc'}; color:${item.pushPreCallStatus === '已推送' ? '#1d4ed8' : '#64748b'};">${item.pushPreCallStatus}</span>
                </td>
                <td style="padding:10px 8px;">
                  <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.testDriveSchedule === '已生成排程' ? '#ecfdf5' : '#f1f5f9'}; color:${item.testDriveSchedule === '已生成排程' ? '#047857' : '#64748b'};">${item.testDriveSchedule}</span>
                </td>
                <td style="padding:10px 8px;">${item.initialLeadSource}</td>
                <td style="padding:10px 8px; font-weight:500;">${item.leadSourcePlatform}</td>
                <td style="padding:10px 8px;">
                  <button class="mw-detail-link" type="button" style="border:none; background:none; color:#2563eb; font-weight:600; cursor:pointer;" onclick="openOpsInfoNotFullDetailModal('${item.taskCode}')">详情</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      ${renderOpsReportPagination(data.length)}
    `;
  }

  if (tabKey === 'messageRecord') {
    const data = getFilteredOpsMessageRecords();
    const timeCell = value => value && value !== '-' ? `<span class="sms-records-date">${escapeHtml(value.slice(0, 10))}</span><span class="sms-records-secondary">${escapeHtml(value.slice(11))}</span>` : '<span class="sms-records-muted">—</span>';
    const textCell = value => `<div class="sms-records-preview" title="${escapeAttr(value || '')}">${escapeHtml(value && value !== '-' ? value : '—')}</div>`;
    return renderOpsSmsColumns(`
      <div class="mw-report-table-scroll sms-records-table-scroll" role="region" aria-label="短信记录列表，可横向滚动" tabindex="0">
        <table class="mw-report-table sms-records-table">
          <colgroup>${[56,130,190,200,300,110,100,210,124,124,190,80].map(width => `<col style="width:${width}px">`).join('')}</colgroup>
          <thead><tr>${['序号','发送手机','任务编码','引用模板名称','短信内容','发送状态','发送方式','结果说明','创建时间','发送时间','发送坐席账号','操作'].map(title => `<th scope="col">${title}</th>`).join('')}</tr></thead>
          <tbody>
            ${data.length ? data.map((item, index) => {
              const agent = item.agentAccount.match(/^(.*?)\s*[（(]([^）)]+)[）)]$/);
              const status = item.sendStatus === '发送成功' ? 'success' : item.sendStatus === '发送失败' ? 'failed' : 'pending';
              return `<tr class="sms-records-row">
                <td class="sms-records-muted">${index + 1}</td>
                <td>${escapeHtml(item.phone)}</td>
                <td>${escapeHtml(item.taskCode)}</td>
                <td>${textCell(item.templateName)}</td>
                <td>${textCell(item.content)}</td>
                <td><span class="sms-records-status is-${status}">${escapeHtml(item.sendStatus)}</span></td>
                <td>${escapeHtml(item.sendMethod || '自动发送')}</td>
                <td>${textCell(item.failureReason || '—')}</td>
                <td>${timeCell(item.createTime)}</td>
                <td>${timeCell(item.sendTime)}</td>
                <td>${agent ? `<span>${escapeHtml(agent[1])}</span><span class="sms-records-secondary">${escapeHtml(agent[2])}</span>` : escapeHtml(item.agentAccount)}</td>
                <td class="sms-records-operation"><button class="mw-detail-link" type="button" onclick="openOpsMessageRecordDetailModal('${item.msgId}')">详情</button></td>
              </tr>`;
            }).join('') : '<tr class="sms-records-empty"><td colspan="12">暂无符合条件的短信记录，请调整筛选条件</td></tr>'}
          </tbody>
        </table>
      </div>
      ${renderOpsReportPagination(data.length)}
    `);
  }

  if (tabKey === 'callTaskDetail') {
    const data = getFilteredOpsManualCallTasks();
    return `
      <div class="hq-report-table-scroll" role="region" aria-label="人工外呼任务明细列表，可横向滚动" tabindex="0">
      <table class="mw-report-table hq-manual-report-table">
        <thead>
          <tr>
            <th scope="col">序号</th>
            <th scope="col">任务编码</th>
            <th scope="col">线索编码</th>
            <th scope="col">线索R渠道</th>
            <th scope="col">客户姓名</th>
            <th scope="col">联系电话</th>
            <th scope="col">意向车系</th>
            <th scope="col">最新留资车系</th>
            <th scope="col">跟进状态</th>
            <th scope="col">跟进次数</th>
            <th scope="col">任务类型</th>
            <th scope="col">初始线索状态</th>
            <th scope="col">初始意向级别</th>
            <th scope="col">初始预评分</th>
            <th scope="col">智能体评级</th>
            <th scope="col">分配类型</th>
            <th scope="col">分配时间</th>
            <th scope="col">坐席账号</th>
            <th scope="col">分配规则</th>
            <th scope="col">最新回访结果</th>
            <th scope="col">最新接触状态</th>
            <th scope="col">最新意向级别</th>
            <th scope="col">最新线索结果原因</th>
            <th scope="col">计划下次回访时间</th>
            <th scope="col">接收时间</th>
            <th scope="col">最新跟进时间</th>
            <th scope="col">是否逾期</th>
            <th scope="col">超期状态</th>
            <th scope="col">及时首触</th>
            <th scope="col">人工手动下发</th>
            <th scope="col">人工手动下发更新时间</th>
            <th scope="col">人工外呼无人接通场景</th>
            <th scope="col">推送到预外呼状态</th>
            <th scope="col">试驾排程</th>
            <th scope="col">初始线索来源</th>
            <th scope="col">是否留资未满</th>
            <th scope="col">新任务类型</th>
            <th scope="col">任务异常原因</th>
            <th scope="col">操作</th>
          </tr>
        </thead>
        <tbody>
          ${data.length === 0 ? `
            <tr class="hq-filter-empty">
              <td colspan="39">
                暂无符合当前“初始预评分”等条件的人工外呼任务记录
              </td>
            </tr>
          ` : data.map(item => `
            <tr>
              <td>${item.id}</td>
              <td><button class="hq-manual-table-link" type="button" onclick="openOpsWorkorderDetailModal('${item.taskCode}', 'regular')">${item.taskCode}</button></td>
              <td>${item.clueCode}</td>
              <td>${item.rChannel}</td>
              <td>${item.custName}</td>
              <td>${item.phone}</td>
              <td>${item.series}</td>
              <td>${item.latestSeries}</td>
              <td>${renderOpsManualReportStatus(item.followStatus)}</td>
              <td>${item.followCount}</td>
              <td>${item.taskType}</td>
              <td>${item.initialClueStatus}</td>
              <td>${item.initialLevel}</td>
              <td>${item.initScore !== undefined && item.initScore !== null ? item.initScore + '分' : '—'}</td>
              <td>${escapeHtml(getOpsManualTaskAgentRating(item))}</td>
              <td>${item.assignType}</td>
              <td>${item.assignTime}</td>
              <td>${item.agentAccount}</td>
              <td>${item.assignRule}</td>
              <td>${item.lastReturnResult}</td>
              <td>${item.lastTouchStatus}</td>
              <td>${item.lastLevel}</td>
              <td>${item.lastResultReason}</td>
              <td>${item.nextReviewTime}</td>
              <td>${item.receiveTime}</td>
              <td>${item.lastFollowTime}</td>
              <td>${item.isOverdue}</td>
              <td>${renderOpsManualReportStatus(item.overdueStatus)}</td>
              <td>${item.timelyFirstTouch}</td>
              <td>${item.manualDispatch}</td>
              <td>${item.manualDispatchTime}</td>
              <td>${item.noConnectScene}</td>
              <td>${item.pushPreCallStatus}</td>
              <td>${item.driveSchedule}</td>
              <td>${item.initialClueSource}</td>
              <td>${item.isInfoNotFull}</td>
              <td>${item.newTaskType}</td>
              <td>${item.taskExpReason}</td>
              <td><button class="hq-manual-table-link" type="button" onclick="openOpsWorkorderDetailModal('${item.taskCode}', 'regular')">详情</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      </div>
      ${renderOpsReportPagination(data.length)}
    `;
  }

  // Default: qualityLabelDetail or others
  const data = [
    { index: 1, taskId: 'TASK20260916001', leadId: 'CLUE1883735719', channelR: 'R6-总部新媒体', customerName: '张先生', phone: '13812345678', intentSeries: '2026款探陆', latestSeries: '2026款探陆 旗舰版', followStatus: '跟进中', followCount: 4, taskType: '人工外呼', initialLevel: 'H', assignTime: '2026-09-16 09:30:00', agentAccount: '电销D组张敏' },
    { index: 2, taskId: 'TASK20260916002', leadId: 'CLUE1883735720', channelR: 'R1-官网预约', customerName: '李女士', phone: '15988889999', intentSeries: 'N6', latestSeries: 'N6 智驾版', followStatus: '已完成', followCount: 6, taskType: '预外呼', initialLevel: 'A', assignTime: '2026-09-16 10:15:20', agentAccount: '电销A组李雷' },
    { index: 3, taskId: 'TASK20260916003', leadId: 'CLUE1883735721', channelR: 'R3-车展留资', customerName: '王先生', phone: '18677776666', intentSeries: 'N7', latestSeries: 'N7 旗舰款', followStatus: '待跟进', followCount: 1, taskType: '人工外呼', initialLevel: 'B', assignTime: '2026-09-16 11:00:15', agentAccount: '电销B组王五' },
    { index: 4, taskId: 'TASK20260916004', leadId: 'CLUE1883735722', channelR: 'R2-垂媒引流', customerName: '赵先生', phone: '13566665555', intentSeries: 'NX8', latestSeries: 'NX8 豪华版', followStatus: '已完成', followCount: 5, taskType: '预外呼', initialLevel: 'H', assignTime: '2026-09-16 13:20:00', agentAccount: '电销C组赵六' },
    { index: 5, taskId: 'TASK20260916005', leadId: 'CLUE1883735723', channelR: 'R6-总部新媒体', customerName: '陈女士', phone: '13911112222', intentSeries: '轩逸', latestSeries: '轩逸 超混电驱', followStatus: '暂缓', followCount: 2, taskType: '人工外呼', initialLevel: 'C', assignTime: '2026-09-16 14:45:00', agentAccount: '电销D组张敏' }
  ];
  return `
    <table class="mw-report-table" style="width:100%; border-collapse:collapse; font-size:13px; text-align:left;">
      <thead>
        <tr style="background:#f1f5f9; border-bottom:1px solid #e2e8f0; color:#334155; font-weight:600;">
          <th style="padding:12px 10px;">序号</th><th style="padding:12px 10px;">任务编码</th><th style="padding:12px 10px;">培育线索ID</th><th style="padding:12px 10px;">线索渠道</th><th style="padding:12px 10px;">客户姓名</th><th style="padding:12px 10px;">联系电话</th><th style="padding:12px 10px;">意向车系</th><th style="padding:12px 10px;">最新留资车系</th><th style="padding:12px 10px;">跟进状态</th><th style="padding:12px 10px;">跟进次数</th><th style="padding:12px 10px;">任务类型</th><th style="padding:12px 10px;">初始级别</th><th style="padding:12px 10px;">分配时间</th><th style="padding:12px 10px;">坐席账号</th>
        </tr>
      </thead>
      <tbody>
        ${data.map(item => `
          <tr style="border-bottom:1px solid #f1f5f9; color:#334155;">
            <td style="padding:12px 10px; color:#64748b;">${item.index}</td>
            <td style="padding:12px 10px; font-family:monospace; color:#2563eb; font-weight:700; cursor:pointer;" onclick="openOpsWorkorderDetailModal('${item.taskId}')">${item.taskId}</td>
            <td style="padding:12px 10px; font-family:monospace; color:#475569;">${item.leadId}</td>
            <td style="padding:12px 10px;">${item.channelR}</td>
            <td style="padding:12px 10px; font-weight:600; color:#0f172a;">${item.customerName}</td>
            <td style="padding:12px 10px; font-family:monospace;">${item.phone}</td>
            <td style="padding:12px 10px;">${item.intentSeries}</td>
            <td style="padding:12px 10px;">${item.latestSeries}</td>
            <td style="padding:12px 10px;"><span style="padding:2px 8px; border-radius:4px; font-size:12px; font-weight:500; background:${item.followStatus==='已完成'?'#dcfce7':item.followStatus==='跟进中'?'#dbeafe':item.followStatus==='待跟进'?'#fef3c7':'#f3f4f6'}; color:${item.followStatus==='已完成'?'#166534':item.followStatus==='跟进中'?'#1e40af':item.followStatus==='待跟进'?'#92400e':'#4b5563'};">${item.followStatus}</span></td>
            <td style="padding:12px 10px; font-weight:700;">${item.followCount}</td>
            <td style="padding:12px 10px;">${item.taskType}</td>
            <td style="padding:12px 10px; color:#be123c; font-weight:700;">${item.initialLevel}级</td>
            <td style="padding:12px 10px; color:#64748b; font-size:12px;">${item.assignTime}</td>
            <td style="padding:12px 10px;">${item.agentAccount}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function switchOpsHqNurtureTab(key) {
  opsHqNurtureActiveTab = key;
  opsHqNurtureAdvancedExpanded = false;
  renderOpsHqNurtureReportPage();
}

// 复用总部人工预约明细的数据与渲染，不复制为新的线索数据集。
function openManualTestDriveAppointmentLeadPage() {
  if (typeof hideLeadPages === 'function') hideLeadPages();
  if (typeof setStrategyConfigTabsVisible === 'function') setStrategyConfigTabsVisible(false);
  if (typeof setManualAiConfigTabsVisible === 'function') setManualAiConfigTabsVisible(false);
  if (typeof setExcellentConfigManageTabsVisible === 'function') setExcellentConfigManageTabsVisible(false);
  if (typeof setLeadDispatchAuditTabsVisible === 'function') setLeadDispatchAuditTabsVisible(false);
  document.querySelector('nav[aria-label="培育策略三级菜单"]')?.classList.add('hidden');
  document.querySelector('.leads-nav')?.classList.remove('show');
  document.querySelector('.test-drive-nav')?.classList.add('show');
  document.querySelector('.reports-nav')?.classList.remove('show');
  document.querySelector('.ops-nav')?.classList.remove('show');
  if (typeof setSidebarActiveByName === 'function') setSidebarActiveByName('试驾排程');
  if (typeof setPageName === 'function') setPageName('NEV培育 / 试驾排程 / 试驾排程工单');
  if (typeof setPolicyContentVisible === 'function') setPolicyContentVisible(false);
  document.getElementById('designStage')?.classList.remove('show');

  const container = document.getElementById('opsHqNurtureReportPage');
  if (!container) return;
  container.dataset.appointmentSourceEntry = 'manual';
  if (typeof setTestDriveNavActive === 'function') setTestDriveNavActive('manual');
  opsHqNurtureActiveTab = 'testDriveDetail';
  container.classList.add('show');
  renderOpsHqNurtureReportPage();
}

function applyOpsHqNurtureFilter() {
  const reportPage = document.getElementById('opsHqNurtureReportPage');
  if (['callTaskDetail', 'aiCallTaskDetail'].includes(opsHqNurtureActiveTab)) {
    const filter = readOpsReportFilters(reportPage);
    if (filter.hqFilterStartDate && filter.hqFilterEndDate && filter.hqFilterStartDate > filter.hqFilterEndDate) {
      showToast('开始日期不能晚于结束日期', false);
      reportPage.querySelector('#hqFilterStartDate')?.focus();
      return;
    }
    if (opsHqNurtureActiveTab === 'aiCallTaskDetail') {
      delete filter.hqFilterAiSource;
      opsAiTaskReportState().filter = filter;
      opsAiTaskReportState().page = 1;
    } else if (isOpsMaskedManualReport()) opsMaskedReportFilter = filter;
    else opsHqNurtureDraftFilters.callTaskDetail = filter;
    renderOpsHqNurtureReportPage();
    return;
  }
  if (opsHqNurtureActiveTab === 'messageRecord') {
    const filter = Object.fromEntries([...reportPage.querySelectorAll('.sms-records-filter-card input[id], .sms-records-filter-card select[id]')].map(field => [field.id, field.value.trim()]));
    for (const [prefix, label] of [['hqFilterMsgCreate', '创建时间'], ['hqFilterMsgSend', '发送时间']]) {
      if (filter[prefix + 'StartDate'] && filter[prefix + 'EndDate'] && filter[prefix + 'StartDate'] > filter[prefix + 'EndDate']) {
        showToast(label + '的开始日期不能晚于结束日期');
        return;
      }
    }
    opsHqNurtureDraftFilters.messageRecord = filter;
    renderOpsHqNurtureReportPage();
    showToast('短信记录筛选已更新', true);
    return;
  }
  if (opsHqNurtureActiveTab === 'testDriveDetail') {
    for (const [key, label, type] of testDriveAdvancedFilters) {
      if (type !== 'date') continue;
      const from = reportPage.querySelector('#tdFilter_' + key + 'From');
      const to = reportPage.querySelector('#tdFilter_' + key + 'To');
      if (from?.value && to?.value && from.value > to.value) {
        showToast(label + '的起始日期不能晚于截止日期', false);
        from.focus();
        return;
      }
    }
  }
  opsHqNurtureDraftFilters[opsHqNurtureActiveTab] = Object.fromEntries(
    [...(reportPage?.querySelectorAll('.mw-report-filter-card input[id], .mw-report-filter-card select[id]') || [])]
      .map(field => [field.id, field.value.trim()])
  );
  opsHqNurtureFilter.keyword = document.getElementById('hqFilterKeyword')?.value || document.getElementById('hqFilterBookingNo')?.value || document.getElementById('hqFilterTaskCode')?.value || '';
  opsHqNurtureFilter.accessChannel = document.getElementById('hqFilterAccessChannel')?.value || '';
  opsHqNurtureFilter.followStatus = document.getElementById('hqFilterFollowStatus')?.value || document.getElementById('hqFilterDriveStatus')?.value || '';
  opsHqNurtureFilter.customerName = document.getElementById('hqFilterCustName')?.value || '';
  opsHqNurtureFilter.phone = document.getElementById('hqFilterCustTel')?.value || '';
  opsHqNurtureFilter.agentAccount = document.getElementById('hqFilterAgent')?.value || document.getElementById('hqFilterAgentAccount')?.value || '';
  opsHqNurtureFilter.seriesCode = document.getElementById('hqFilterSeries')?.value || document.getElementById('hqFilterTdSeries')?.value || '';
  opsHqNurtureFilter.initScore = document.getElementById('hqFilterInitScore')?.value.trim() || '';
  if (opsHqNurtureActiveTab === 'testDriveDetail') { testDrivePage = 1; selectedTestDriveCodes.clear(); }
  renderOpsHqNurtureReportPage();
  if (typeof showToast === 'function') {
    if (opsHqNurtureActiveTab === 'testDriveDetail') {
      showToast('试驾排程工单筛选已更新', true);
    } else if (opsHqNurtureActiveTab === 'infoNotFullDetail') {
      showToast('留资未满任务筛选已更新', true);
    } else if (opsHqNurtureActiveTab === 'messageRecord') {
      showToast('短信记录筛选已更新', true);
    } else if (opsHqNurtureActiveTab === 'callTaskDetail') {
      showToast('人工外呼任务筛选已更新', true);
    } else {
      showToast('培育报表筛选条件已更新', true);
    }
  }
}

function resetOpsHqNurtureFilter() {
  if (opsHqNurtureActiveTab === 'aiCallTaskDetail') {
    Object.assign(opsAiTaskReportState(), { filter: {}, page: 1 });
    renderOpsHqNurtureReportPage();
    return;
  }
  if (isOpsMaskedManualReport()) {
    opsMaskedReportFilter = {};
    renderOpsHqNurtureReportPage();
    return;
  }
  if (opsHqNurtureActiveTab === 'messageRecord') {
    delete opsHqNurtureDraftFilters.messageRecord;
    renderOpsHqNurtureReportPage();
    showToast('短信记录筛选条件已清空', true);
    return;
  }
  delete opsHqNurtureDraftFilters[opsHqNurtureActiveTab];
  if (opsHqNurtureActiveTab === 'testDriveDetail') { testDrivePage = 1; selectedTestDriveCodes.clear(); }
  opsHqNurtureFilter = { keyword: '', accessChannel: '', followStatus: '', customerName: '', phone: '', assignType: '', agentAccount: '', seriesCode: '', initScore: '', startDate: '2026-08-01', endDate: '2026-09-16' };
  renderOpsHqNurtureReportPage();
  if (typeof showToast === 'function') showToast('筛选条件已重置为默认范围', true);
}

function toggleOpsHqAdvancedFilter() {
  if (opsHqNurtureActiveTab === 'messageRecord') {
    opsHqNurtureAdvancedExpanded = !opsHqNurtureAdvancedExpanded;
    document.getElementById('hqSmsAdvancedFilters').hidden = !opsHqNurtureAdvancedExpanded;
    document.querySelector('#opsHqNurtureReportPage .sms-records-more').setAttribute('aria-expanded', String(opsHqNurtureAdvancedExpanded));
    document.getElementById('hqAdvancedFilterText').innerHTML = `更多筛选 <span>${opsHqNurtureAdvancedExpanded ? '收起' : '展开'}</span>`;
    return;
  }
  const reportPage = document.getElementById('opsHqNurtureReportPage');
  const manualFilterGrid = reportPage && reportPage.dataset.appointmentSourceEntry === 'manual'
    ? document.querySelector('#hqAdvancedFilterBox > div')
    : null;
  if (manualFilterGrid) {
    const expanded = manualFilterGrid.classList.toggle('show-advanced-fields');
    const label = expanded ? '更多筛选　收起' : '更多筛选　展开';
    const text = document.getElementById('hqAdvancedFilterText');
    const navText = document.getElementById('hqAdvancedFilterTextNav');
    if (text) text.textContent = label;
    if (navText) navText.textContent = label;
    return;
  }
  const box = document.getElementById('hqAdvancedFilterBox');
  const text = document.getElementById('hqAdvancedFilterText');
  if (!box) return;
  opsHqNurtureAdvancedExpanded = !opsHqNurtureAdvancedExpanded;
  box.querySelector('.hq-filter-grid')?.classList.toggle('is-expanded', opsHqNurtureAdvancedExpanded);
  if (text) text.innerHTML = `更多筛选 <span>${opsHqNurtureAdvancedExpanded ? '收起' : '展开'}</span>`;
  reportPage?.querySelector('.hq-filter-expand')?.setAttribute('aria-expanded', String(opsHqNurtureAdvancedExpanded));
}

function exportOpsHqNurtureReport() {
  if (isOpsMaskedManualReport() || opsAiMaskedSource()) return;
  if (opsHqNurtureActiveTab === 'aiCallTaskDetail') {
    const data = getFilteredOpsAiTasks();
    if (!data.length) { showToast('暂无符合条件的AI外呼任务可导出', false); return; }
    downloadExcelWorkbookFile('AI外呼任务明细_' + new Date().toISOString().slice(0, 10) + '.xls', [{
      name: 'AI外呼任务明细', columns: ['序号', ...opsRegularAiTaskColumns.map(([label]) => label)],
      rows: data.map((item, index) => [index + 1, ...opsRegularAiTaskColumns.map(([, key]) => item[key] ?? '—')])
    }], '已导出 ' + data.length + ' 条AI外呼任务明细');
    return;
  }
  if (opsHqNurtureActiveTab === 'callTaskDetail') {
    const data = getFilteredOpsManualCallTasks();
    if (!data.length) { showToast('暂无符合条件的人工外呼任务可导出', false); return; }
    downloadExcelWorkbookFile('人工外呼任务明细_' + new Date().toISOString().slice(0, 10) + '.xls', [{
      name: '人工外呼任务明细', columns: opsManualTaskExportColumns.map(column => column[0]),
      rows: data.map(item => opsManualTaskExportColumns.map(([, key]) => {
        if (key === 'agentRating') return getOpsManualTaskAgentRating(item);
        if (key === 'initScore') return item.initScore === undefined || item.initScore === null ? '—' : item.initScore + '分';
        return item[key] === undefined || item[key] === null || item[key] === '' ? '—' : item[key];
      }))
    }], '已导出 ' + data.length + ' 条人工外呼任务明细');
    return;
  }
  if (typeof showToast === 'function') showToast('原型已展示导出入口；Excel 文件需由报表服务生成', true);
}


/* ==================== 2. 录音列表 模块 ==================== */
let opsRecordingActiveTab = 'all'; // 'all' | 'ai' | 'manual'
let opsRecordingFilter = {
  taskCode: '',
  leadCode: '',
  phone: '',
  customerName: '',
  callType: '',
  seat: '',
  callStatus: '',
  duration: '',
  series: '',
  qcStatus: '',
  hangupSide: '',
  startDate: '2026-09-01',
  endDate: '2026-09-16'
};

const opsRecordingMockData = [
  {
    id: 1,
    recId: 'REC20260916001',
    taskCode: 'TASK20260916001',
    leadId: 'CLUE1883735719',
    customerName: '张敏捷',
    phone: '138****5678',
    callType: '人工客服外呼',
    seatAccount: '电销D组-张敏',
    callerNumber: '020-88886666',
    callTime: '2026-09-16 09:35:12',
    endTime: '2026-09-16 09:37:34',
    duration: 142,
    durationText: '02分22秒',
    statusName: '已接通',
    intentSeries: '2026款探陆',
    hangupSide: '客户挂断',
    qcStatus: '质检合格',
    transcript: [
      { speaker: '坐席 (张敏)', time: '00:03', text: '您好，张敏捷先生！这里是东风日产官方客户培育中心，看到您在官方小程序咨询了2026款探陆。' },
      { speaker: '客户', time: '00:12', text: '对的，我想了解下置换补贴和现在的贷款免息政策具体是怎么算的。' },
      { speaker: '坐席 (张敏)', time: '00:20', text: '探陆目前针对老车主置换可享至高12000元国家及厂家双重置换补贴，同时提供2年0息或5年超长低息分期金融方案。' },
      { speaker: '客户', time: '00:45', text: '那周末去广州天河店试驾有现车吗？' },
      { speaker: '坐席 (张敏)', time: '01:02', text: '天河店有探陆380T旗舰版四驱试驾车，我可以先为您预约周六上午10点，届时安排金牌顾问李强接待您。' },
      { speaker: '客户', time: '02:10', text: '好的，那麻烦帮我排个程，周六我直接过去。' },
      { speaker: '坐席 (张敏)', time: '02:18', text: '好的，稍后排程确认短信将发送给您，祝您生活愉快，再见！' }
    ]
  },
  {
    id: 2,
    recId: 'REC20260916002',
    taskCode: 'TASK20260916002',
    leadId: 'CLUE1883735720',
    customerName: '李思媛',
    phone: '159****9999',
    callType: '人工客服外呼',
    seatAccount: '电销A组-李雷',
    callerNumber: '021-68885555',
    callTime: '2026-09-16 10:20:45',
    endTime: '2026-09-16 10:22:13',
    duration: 88,
    durationText: '01分28秒',
    statusName: '已接通',
    intentSeries: 'N6',
    hangupSide: '坐席挂断',
    qcStatus: '质检合格',
    transcript: [
      { speaker: '坐席 (李雷)', time: '00:02', text: '您好，请问是李思媛女士吗？我是东风日产纯电专属客服李雷。' },
      { speaker: '客户', time: '00:10', text: '是的，你们N6的550km智驾版本续航在冬天打折厉害吗？' },
      { speaker: '坐席 (李雷)', time: '00:18', text: 'N6搭载了新一代全温域高效热泵空调系统，即使在北方低温环境下，实测续航保持率也能达到75%以上。' },
      { speaker: '客户', time: '00:50', text: '了解了，那我在上海浦东，可以预约到店试驾吗？' },
      { speaker: '坐席 (李雷)', time: '01:10', text: '完全可以，浦东专营店随时支持试驾体验，已为您录入专属试驾邀约。' }
    ]
  },
  {
    id: 3,
    recId: 'REC20260916003',
    taskCode: 'TASK20260916003',
    leadId: 'CLUE1883735721',
    customerName: '王建国',
    phone: '186****6666',
    callType: 'AI智能外呼',
    seatAccount: 'AI呼叫机器人-01',
    callerNumber: '010-89991111',
    callTime: '2026-09-16 11:05:00',
    endTime: '2026-09-16 11:05:45',
    duration: 45,
    durationText: '00分45秒',
    statusName: '已接通',
    intentSeries: 'N7',
    hangupSide: '客户挂断',
    qcStatus: '质检合格',
    transcript: [
      { speaker: 'AI机器人', time: '00:02', text: '您好，王先生！我是东风日产智能AI助理，关注到您近期在车展了解过N7激光雷达版。' },
      { speaker: '客户', time: '00:15', text: '我现在在开会，暂时不方便接电话，下午再说吧。' },
      { speaker: 'AI机器人', time: '00:26', text: '好的，打扰您了！稍后我们通过短信将N7最新权益发送给您，祝您工作顺利！' }
    ]
  },
  {
    id: 4,
    recId: 'REC20260916004',
    taskCode: 'TASK20260916004',
    leadId: 'CLUE1883735722',
    customerName: '赵海峰',
    phone: '135****5555',
    callType: '预外呼',
    seatAccount: '电销C组-赵六',
    callerNumber: '0755-82223333',
    callTime: '2026-09-16 13:25:30',
    endTime: '2026-09-16 13:29:00',
    duration: 210,
    durationText: '03分30秒',
    statusName: '已接通',
    intentSeries: 'NX8',
    hangupSide: '客户挂断',
    qcStatus: '质检合格',
    transcript: [
      { speaker: '坐席 (赵六)', time: '00:03', text: '赵先生您好！我是东风日产电销中心赵六，您在汽车之家关注的全新NX8四驱旗舰版已到店。' },
      { speaker: '客户', time: '00:20', text: '你们这款车和比亚迪唐EV对比优势在哪？' },
      { speaker: '坐席 (赵六)', time: '00:35', text: 'NX8在日产大沙发舒适性底盘调校、静音座舱与合资安全碰撞测试中具备显著优势，特别适合家庭长途自驾。' },
      { speaker: '客户', time: '02:00', text: '听起来不错，深圳福田店有车试驾吗？我周天去看看。' },
      { speaker: '坐席 (赵六)', time: '02:40', text: '有的赵先生，已为您锁定周日上午11点福田店的VIP试驾通道！' }
    ]
  },
  {
    id: 5,
    recId: 'REC20260916005',
    taskCode: 'TASK20260916005',
    leadId: 'CLUE1883735723',
    customerName: '陈雅莉',
    phone: '139****2222',
    callType: '人工客服外呼',
    seatAccount: '电销D组-张敏',
    callerNumber: '028-86667777',
    callTime: '2026-09-16 14:45:10',
    endTime: '2026-09-16 14:46:12',
    duration: 62,
    durationText: '01分02秒',
    statusName: '已接通',
    intentSeries: '轩逸',
    hangupSide: '客户挂断',
    qcStatus: '质检预警',
    transcript: [
      { speaker: '坐席 (张敏)', time: '00:03', text: '陈女士您好，这里是东风日产客户关怀中心，请问您对轩逸超混电驱车型还有意向吗？' },
      { speaker: '客户', time: '00:15', text: '你们价格怎么天天变啊，我之前看优惠两万，现在店里又说只有一万五？' },
      { speaker: '坐席 (张敏)', time: '00:30', text: '非常理解您的顾虑，厂家政策确实会有按月微调，但我这边可以为您向总部申请保留老车主特惠礼包。' }
    ]
  },
  {
    id: 6,
    recId: 'REC20260916006',
    taskCode: 'TASK20260916006',
    leadId: 'CLUE1883735724',
    customerName: '刘志远',
    phone: '189****8888',
    callType: 'AI智能外呼',
    seatAccount: 'AI呼叫机器人-02',
    callerNumber: '020-88886666',
    callTime: '2026-09-16 15:10:00',
    endTime: '2026-09-16 15:10:25',
    duration: 25,
    durationText: '00分25秒',
    statusName: '无人接听',
    intentSeries: '2026款探陆',
    hangupSide: '系统超时',
    qcStatus: '未转写',
    transcript: []
  }
];

const opsAiRecordingMockData = [
  {
    id: 1,
    hqClueId: 'HQ_CLUE_1883735719',
    hqNurtureLeadCode: 'PY20260916001',
    hqAiVisitCode: 'AIRV20260916001',
    callType: 'AI智能外呼',
    callId: 'CALL_AI_982371901',
    phone: '13812345678',
    callTag: '高意向A级',
    wechat: 'wx_zhangw98',
    callStartTime: '2026-09-16 10:20:15',
    callEndTime: '2026-09-16 10:21:47',
    recordGenTime: '2026-09-16 10:21:50',
    durationSec: 92,
    callStatus: '已接通',
    syncTime: '2026-09-16 10:22:05',
    createTime: '2026-09-16 10:19:50',
    creator: 'AI智能外呼调度引擎',
    customerName: '张敏捷',
    taskCode: 'TASK20260916001',
    transcript: [
      { speaker: 'AI语音机器人', time: '10:20:15', text: '您好！请问是张敏捷先生吗？我是东风日产总部客户关怀中心的智能助手小妮。' },
      { speaker: '客户', time: '10:20:20', text: '对，我是，有什么事吗？' },
      { speaker: 'AI语音机器人', time: '10:20:23', text: '看到您之前了解过2026款探陆，目前本月有8000元置换置顶补贴以及2年0息政策，想了解下您近期是否有到店试驾打算？' },
      { speaker: '客户', time: '10:20:35', text: '政策还可以，我这周末刚好有空，可以去天河专营店看看实车。' },
      { speaker: 'AI语音机器人', time: '10:20:42', text: '太好了！已为您预约本周六广州天河专营店专属试驾体验，稍后专属顾问会通过企业微信联系您，祝您生活愉快！' }
    ]
  },
  {
    id: 2,
    hqClueId: 'HQ_CLUE_1883735720',
    hqNurtureLeadCode: 'PY20260916002',
    hqAiVisitCode: 'AIRV20260916002',
    callType: 'AI重播外呼',
    callId: 'CALL_AI_982371902',
    phone: '15988889999',
    callTag: '高意向H级',
    wechat: 'li_na_gz',
    callStartTime: '2026-09-16 11:05:00',
    callEndTime: '2026-09-16 11:07:05',
    recordGenTime: '2026-09-16 11:07:08',
    durationSec: 125,
    callStatus: '已接通',
    syncTime: '2026-09-16 11:07:20',
    createTime: '2026-09-16 11:04:30',
    creator: 'AI智能外呼调度引擎',
    customerName: '李思媛',
    taskCode: 'TASK20260916002',
    transcript: [
      { speaker: 'AI语音机器人', time: '11:05:00', text: '您好李女士！东风日产智能中心为您回访，关于您预约的全新纯电轿跑N6试驾。' },
      { speaker: '客户', time: '11:05:08', text: '你好，N6续航和智驾辅助系统到店可以实测吗？' },
      { speaker: 'AI语音机器人', time: '11:05:14', text: '可以的李女士，目前到店试驾车配备了高阶高速领航辅助NOP系统，随时可以体验。' }
    ]
  },
  {
    id: 3,
    hqClueId: 'HQ_CLUE_1883735721',
    hqNurtureLeadCode: 'PY20260916003',
    hqAiVisitCode: 'AIRV20260916003',
    callType: 'AI首次回访',
    callId: 'CALL_AI_982371903',
    phone: '18677776666',
    callTag: '无人接听',
    wechat: '-',
    callStartTime: '2026-09-16 11:30:10',
    callEndTime: '2026-09-16 11:30:35',
    recordGenTime: '2026-09-16 11:30:36',
    durationSec: 0,
    callStatus: '无人接听',
    syncTime: '2026-09-16 11:30:45',
    createTime: '2026-09-16 11:29:55',
    creator: '系统自动重拨任务',
    customerName: '王强',
    taskCode: 'TASK20260916003',
    transcript: []
  },
  {
    id: 4,
    hqClueId: 'HQ_CLUE_1883735722',
    hqNurtureLeadCode: 'PY20260916004',
    hqAiVisitCode: 'AIRV20260916004',
    callType: 'AI预约关怀',
    callId: 'CALL_AI_982371904',
    phone: '13566665555',
    callTag: '邀约试驾成功',
    wechat: 'wx_zhaojun',
    callStartTime: '2026-09-16 14:15:20',
    callEndTime: '2026-09-16 14:17:35',
    recordGenTime: '2026-09-16 14:17:38',
    durationSec: 135,
    callStatus: '已接通',
    syncTime: '2026-09-16 14:18:00',
    createTime: '2026-09-16 14:14:40',
    creator: 'AI智能外呼调度引擎',
    customerName: '赵军',
    taskCode: 'TASK20260916004',
    transcript: [
      { speaker: 'AI语音机器人', time: '14:15:20', text: '您好赵先生！这里是东风日产总部智能服务，关于您关注的新款探陆。' },
      { speaker: '客户', time: '14:15:28', text: '优惠政策还有吗？' },
      { speaker: 'AI语音机器人', time: '14:15:32', text: '本周下订赠送专属露营套装并享终身基础保养，您看为您预约明天上午还是下午到店？' },
      { speaker: '客户', time: '14:15:45', text: '明天上午10点吧。' }
    ]
  },
  {
    id: 5,
    hqClueId: 'HQ_CLUE_1883735723',
    hqNurtureLeadCode: 'PY20260916005',
    hqAiVisitCode: 'AIRV20260916005',
    callType: 'AI首次回访',
    callId: 'CALL_AI_982371905',
    phone: '13911112222',
    callTag: '客户拒接',
    wechat: '-',
    callStartTime: '2026-09-16 15:10:00',
    callEndTime: '2026-09-16 15:10:08',
    recordGenTime: '2026-09-16 15:10:10',
    durationSec: 8,
    callStatus: '客户拒接',
    syncTime: '2026-09-16 15:10:20',
    createTime: '2026-09-16 15:09:30',
    creator: 'AI智能外呼调度引擎',
    customerName: '陈丽',
    taskCode: 'TASK20260916005',
    transcript: [
      { speaker: 'AI语音机器人', time: '15:10:00', text: '您好陈女士！东风日产智能中心为您回访...' },
      { speaker: '客户', time: '15:10:04', text: '开会呢，别打了。（挂断）' }
    ]
  },
  {
    id: 6,
    hqClueId: 'HQ_CLUE_1883735724',
    hqNurtureLeadCode: 'PY20260916006',
    hqAiVisitCode: 'AIRV20260916006',
    callType: 'AI智能外呼',
    callId: 'CALL_AI_982371906',
    phone: '18922223333',
    callTag: '高意向A级',
    wechat: 'sun_ming_dcc',
    callStartTime: '2026-09-16 16:00:15',
    callEndTime: '2026-09-16 16:01:45',
    recordGenTime: '2026-09-16 16:01:48',
    durationSec: 90,
    callStatus: '已接通',
    syncTime: '2026-09-16 16:02:00',
    createTime: '2026-09-16 15:59:40',
    creator: 'AI智能外呼调度引擎',
    customerName: '孙明',
    taskCode: 'TASK20260916006',
    transcript: [
      { speaker: 'AI语音机器人', time: '16:00:15', text: '您好孙先生！东风日产智能中心关于新能源旗舰车系N7给您致电。' },
      { speaker: '客户', time: '16:00:22', text: 'N7激光雷达版现车什么时候能交付？' },
      { speaker: 'AI语音机器人', time: '16:00:26', text: '首批锁单预计15个工作日内交付，当前下定还可获赠3年免费智驾体验包。' }
    ]
  }
];

const opsManualRecordingMockData = [
  {
    id: 1,
    hqClueId: 'HQ_CLUE_1883735719',
    phone: '13812345678',
    seatAccount: '电销D组-张敏',
    taskCode: 'TASK20260916001',
    recordTime: '2026-09-16 09:35:12',
    durationText: '02分22秒',
    durationSec: 142,
    createTime: '2026-09-16 09:37:35',
    customerName: '张敏捷',
    transcript: [
      { speaker: '坐席 (张敏)', time: '00:03', text: '您好，张敏捷先生！这里是东风日产官方客户培育中心，看到您在官方小程序咨询了2026款探陆。' },
      { speaker: '客户', time: '00:12', text: '对的，我想了解下置换补贴和现在的贷款免息政策具体是怎么算的。' },
      { speaker: '坐席 (张敏)', time: '00:20', text: '探陆目前针对老车主置换可享至高12000元国家及厂家双重置换补贴，同时提供2年0息或5年超长低息分期金融方案。' },
      { speaker: '客户', time: '00:45', text: '那周末去广州天河店试驾有现车吗？' },
      { speaker: '坐席 (张敏)', time: '01:02', text: '天河店有探陆380T旗舰版四驱试驾车，我可以先为您预约周六上午10点，届时安排金牌顾问李强接待您。' },
      { speaker: '客户', time: '02:10', text: '好的，那麻烦帮我排个程，周六我直接过去。' },
      { speaker: '坐席 (张敏)', time: '02:18', text: '好的，稍后排程确认短信将发送给您，祝您生活愉快，再见！' }
    ]
  },
  {
    id: 2,
    hqClueId: 'HQ_CLUE_1883735720',
    phone: '15988889999',
    seatAccount: '电销A组-李雷',
    taskCode: 'TASK20260916002',
    recordTime: '2026-09-16 10:20:45',
    durationText: '01分28秒',
    durationSec: 88,
    createTime: '2026-09-16 10:22:15',
    customerName: '李思媛',
    transcript: [
      { speaker: '坐席 (李雷)', time: '00:02', text: '您好李女士，东风日产专属客服李雷，关于纯电N6试驾体验与您确认下。' },
      { speaker: '客户', time: '00:10', text: '你好，N6后排空间和智驾辅助在上海浦东店能体验到吗？' },
      { speaker: '坐席 (李雷)', time: '00:18', text: '完全可以的，浦东店配备专属城市智能辅助试驾路线，已为您安排好接待。' }
    ]
  },
  {
    id: 3,
    hqClueId: 'HQ_CLUE_1883735721',
    phone: '18677776666',
    seatAccount: '电销B组-王五',
    taskCode: 'TASK20260916003',
    recordTime: '2026-09-16 11:15:30',
    durationText: '00分18秒',
    durationSec: 18,
    createTime: '2026-09-16 11:15:50',
    customerName: '王强',
    transcript: [
      { speaker: '坐席 (王五)', time: '00:02', text: '您好王先生，东风日产北京朝阳店跟进回访...' },
      { speaker: '客户', time: '00:08', text: '正在开车，稍后再联系吧。（挂机）' }
    ]
  },
  {
    id: 4,
    hqClueId: 'HQ_CLUE_1883735722',
    phone: '13566665555',
    seatAccount: '电销C组-赵六',
    taskCode: 'TASK20260916004',
    recordTime: '2026-09-16 13:40:10',
    durationText: '03分12秒',
    durationSec: 192,
    createTime: '2026-09-16 13:43:25',
    customerName: '赵军',
    transcript: [
      { speaker: '坐席 (赵六)', time: '00:03', text: '赵先生您好，东风日产深圳福田店客服赵六，为您解答NX8新车上市权益。' },
      { speaker: '客户', time: '00:15', text: 'NX8豪华版和旗舰四驱版的差价主要在哪些配置上？' },
      { speaker: '坐席 (赵六)', time: '00:25', text: '旗舰版多了前后双电机智能电四驱、HUD抬头显示以及BOSE音响系统，现阶段订车可享免费升级轮毂权益。' }
    ]
  },
  {
    id: 5,
    hqClueId: 'HQ_CLUE_1883735723',
    phone: '13911112222',
    seatAccount: '电销D组-张敏',
    taskCode: 'TASK20260916005',
    recordTime: '2026-09-16 14:50:20',
    durationText: '00分45秒',
    durationSec: 45,
    createTime: '2026-09-16 14:51:08',
    customerName: '陈丽',
    transcript: [
      { speaker: '坐席 (张敏)', time: '00:02', text: '您好陈女士，东风日产成都高新店回访，关于轩逸超混电驱。' },
      { speaker: '客户', time: '00:12', text: '下周我出差回成都再联系你们，目前还在外地。' }
    ]
  },
  {
    id: 6,
    hqClueId: 'HQ_CLUE_1883735725',
    phone: '17700001111',
    seatAccount: '电销A组-李雷',
    taskCode: 'TASK20260916007',
    recordTime: '2026-09-16 16:15:00',
    durationText: '01分55秒',
    durationSec: 115,
    createTime: '2026-09-16 16:17:00',
    customerName: '周建国',
    transcript: [
      { speaker: '坐席 (李雷)', time: '00:03', text: '您好周先生，东风日产官方客服为您回访，关于您在天猫旗舰店留资的天籁。' },
      { speaker: '客户', time: '00:15', text: '我想置换老款天籁，旧车能直接抵扣首付吗？' },
      { speaker: '坐席 (李雷)', time: '00:25', text: '完全可以的周先生，专营店提供免费二手车评估，旧车残值可直接抵扣新车首付款并叠加老车主补贴。' }
    ]
  }
];

function renderOpsRecordingListPage() {
  const container = document.getElementById('opsRecordingListPage');
  if (!container) return;

  // 如果处于 AI 外呼录音 Tab，渲染专用的 AI 外呼录音界面（17个业务字段 + 1个操作列，14个筛选查询字段）
  if (opsRecordingActiveTab === 'ai') {
    renderOpsAiRecordingPage(container);
    return;
  }

  // 如果处于 人工客服录音 Tab，渲染专用的人工客服录音界面（8个业务字段 + 1个操作列，7个筛选查询字段）
  if (opsRecordingActiveTab === 'manual') {
    renderOpsManualRecordingPage(container);
    return;
  }

  const filteredData = opsRecordingMockData;

  container.innerHTML = `
    <div class="mw-report-container" style="padding:16px;">
      <!-- 子 Tab 导航栏 -->
      <nav class="mw-sub-tabs" style="display:flex; gap:8px; border-bottom:1px solid #e2e8f0; margin-bottom:16px; padding-bottom:12px;">
        <button type="button" class="btn-sub-tab ${opsRecordingActiveTab==='all'?'active':''}" 
                style="padding:8px 18px; border:none; background:${opsRecordingActiveTab==='all'?'#2563eb':'#f8fafc'}; color:${opsRecordingActiveTab==='all'?'#fff':'#475569'}; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsRecordingActiveTab='all'; renderOpsRecordingListPage();">全部录音</button>
        <button type="button" class="btn-sub-tab ${opsRecordingActiveTab==='ai'?'active':''}" 
                style="padding:8px 18px; border:none; background:${opsRecordingActiveTab==='ai'?'#2563eb':'#f8fafc'}; color:${opsRecordingActiveTab==='ai'?'#fff':'#475569'}; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsRecordingActiveTab='ai'; renderOpsRecordingListPage();">AI外呼录音</button>
        <button type="button" class="btn-sub-tab ${opsRecordingActiveTab==='manual'?'active':''}" 
                style="padding:8px 18px; border:none; background:${opsRecordingActiveTab==='manual'?'#2563eb':'#f8fafc'}; color:${opsRecordingActiveTab==='manual'?'#fff':'#475569'}; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsRecordingActiveTab='manual'; renderOpsRecordingListPage();">人工客服录音</button>
      </nav>

      <!-- 5个核心指标汇总卡片 -->
      <section class="mw-report-summary" style="display:grid; grid-template-columns:repeat(5, 1fr); gap:16px; margin-bottom:16px;">
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">录音总文件数</span>
          <div style="font-size:24px; font-weight:800; color:#0f172a; margin-top:6px;">2,460 <small style="font-size:12px; font-weight:normal; color:#64748b;">条</small></div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">通话接通率</span>
          <div style="font-size:24px; font-weight:800; color:#1677ff; margin-top:6px;">84.5%</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">平均通话时长</span>
          <div style="font-size:24px; font-weight:800; color:#52c41a; margin-top:6px;">01分48秒</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">文本转写覆盖率</span>
          <div style="font-size:24px; font-weight:800; color:#722ed1; margin-top:6px;">96.8%</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">质检合规率</span>
          <div style="font-size:24px; font-weight:800; color:#fa8c16; margin-top:6px;">98.6%</div>
        </div>
      </section>

      <!-- 筛选查询卡片 (12项标准业务条件，4列网格排布) -->
      <section class="mw-report-filter-card" style="background:#fff; border-radius:10px; padding:16px; margin-bottom:16px; border:1px solid #e2e8f0; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <div style="font-weight:700; font-size:14px; color:#0f172a; display:flex; align-items:center; gap:8px;">
            <span>录音筛选查询</span>
            <span style="font-size:12px; font-weight:normal; color:#64748b;">(12项字段与呼叫中心业务标准 1:1 精确对齐)</span>
          </div>
          <button type="button" style="border:none; background:none; color:#2563eb; font-size:12px; cursor:pointer; font-weight:600;" onclick="toggleOpsRecordingAdvancedFilter()">
            <span id="recAdvancedFilterText">收起 ∧</span>
          </button>
        </div>

        <div id="recAdvancedFilterBox" style="display:block;">
          <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:14px 16px;">
            <!-- 第 1 行 (4列) -->
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              任务编码：
              <input class="form-input" id="recFilterTaskCode" placeholder="请输入任务编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              培育线索编码：
              <input class="form-input" id="recFilterLeadCode" placeholder="请输入线索编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              客户电话：
              <input class="form-input" id="recFilterPhone" placeholder="请输入手机号或后四位" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              客户姓名：
              <input class="form-input" id="recFilterCustName" placeholder="请输入客户姓名" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>

            <!-- 第 2 行 (4列) -->
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              外呼类型：
              <select class="form-input" id="recFilterCallType" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部类型</option>
                <option value="AI智能外呼">AI智能外呼</option>
                <option value="人工客服外呼">人工客服外呼</option>
                <option value="预外呼">预外呼</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              坐席账号/机器人：
              <select class="form-input" id="recFilterSeat" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部坐席/机器人</option>
                <option value="电销A组-李雷">电销A组-李雷</option>
                <option value="电销B组-王五">电销B组-王五</option>
                <option value="电销C组-赵六">电销C组-赵六</option>
                <option value="电销D组-张敏">电销D组-张敏</option>
                <option value="AI呼叫机器人-01">AI呼叫机器人-01</option>
                <option value="AI呼叫机器人-02">AI呼叫机器人-02</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              通话接通状态：
              <select class="form-input" id="recFilterCallStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部状态</option>
                <option value="已接通">已接通</option>
                <option value="无人接听">无人接听</option>
                <option value="客户忙挂断">客户忙挂断</option>
                <option value="关机/停机">关机/停机</option>
                <option value="空号">空号</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              通话时长区间：
              <select class="form-input" id="recFilterDuration" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部时长</option>
                <option value="0-15">0 - 15秒 (瞬挂/振铃异常)</option>
                <option value="15-60">15 - 60秒 (短沟通)</option>
                <option value="60-180">1 - 3分钟 (标准深度沟通)</option>
                <option value="180+">3分钟以上 (高意向详谈)</option>
              </select>
            </label>

            <!-- 第 3 行 (4列) -->
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              意向车系：
              <select class="form-input" id="recFilterSeries" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部车系</option>
                <option value="2026款探陆">2026款探陆</option>
                <option value="N6">N6</option>
                <option value="N7">N7</option>
                <option value="NX8">NX8</option>
                <option value="轩逸">轩逸</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              质检与转写状态：
              <select class="form-input" id="recFilterQcStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部状态</option>
                <option value="质检合格">质检合格</option>
                <option value="质检预警">质检预警</option>
                <option value="未转写">未转写</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              挂机方类型：
              <select class="form-input" id="recFilterHangupSide" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部</option>
                <option value="客户挂断">客户挂断</option>
                <option value="坐席挂断">坐席挂断</option>
                <option value="系统超时">系统超时</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              呼叫时间范围：
              <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
                <input class="form-input" type="date" value="2026-09-01" id="recStartDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
                <span style="color:#94a3b8; font-size:12px;">→</span>
                <input class="form-input" type="date" value="2026-09-16" id="recEndDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
              </div>
            </label>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:16px;">
          <button type="button" style="height:32px; padding:0 18px; background:#fff; border:1px solid #d9d9d9; color:#1e293b; border-radius:4px; font-size:13px; cursor:pointer;" onclick="resetOpsRecordingFilter()">重置</button>
          <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="applyOpsRecordingFilter()">查询</button>
          <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="if(typeof showToast==='function') showToast('正在批量打包导出选定条件的录音文件(ZIP)...', true);">批量导出录音</button>
          <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="renderOpsRecordingListPage()">刷新</button>
        </div>
      </section>

      <!-- 录音数据表格 (16项标准业务字段 + 1项操作列，共 17 列) -->
      <section class="mw-report-table-card" style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
        <div class="mw-report-table-toolbar" style="margin-bottom:12px; display:flex; justify-content:space-between; align-items:center;">
          <h4 style="margin:0; font-size:14px; font-weight:700; color:#1e293b;">录音列表 (共 ${filteredData.length} 条记录)</h4>
          <div style="display:flex; gap:8px;">
            <button class="btn-outline-blue" type="button" style="padding:4px 12px; font-size:12px;" onclick="if(typeof showToast==='function') showToast('正在导出录音列表数据清单...', true);">导出表格清单</button>
            <select class="form-input" style="height:30px; padding:2px 8px; font-size:12px;"><option>呼叫开始时间</option><option>通话时长</option></select>
            <select class="form-input" style="height:30px; padding:2px 8px; font-size:12px;"><option>降序</option><option>升序</option></select>
            <button class="btn-outline-blue" type="button" style="padding:4px 12px; font-size:12px;">字段显示</button>
          </div>
        </div>

        <div class="mw-report-table-scroll" style="overflow-x:auto;">
          <table class="mw-report-table" style="width:100%; border-collapse:collapse; font-size:12px; text-align:left; white-space:nowrap;">
            <thead>
              <tr style="background:#f1f5f9; border-bottom:1px solid #e2e8f0; color:#334155; font-weight:600;">
                <th style="padding:10px 8px;">序号</th>
                <th style="padding:10px 8px;">录音流水号</th>
                <th style="padding:10px 8px;">任务编码</th>
                <th style="padding:10px 8px;">培育线索编码</th>
                <th style="padding:10px 8px;">客户姓名</th>
                <th style="padding:10px 8px;">客户电话</th>
                <th style="padding:10px 8px;">外呼类型</th>
                <th style="padding:10px 8px;">外呼坐席账号</th>
                <th style="padding:10px 8px;">主叫外显号</th>
                <th style="padding:10px 8px;">呼叫开始时间</th>
                <th style="padding:10px 8px;">呼叫结束时间</th>
                <th style="padding:10px 8px;">通话时长</th>
                <th style="padding:10px 8px;">通话结果</th>
                <th style="padding:10px 8px;">意向车系</th>
                <th style="padding:10px 8px;">挂断方</th>
                <th style="padding:10px 8px;">转写与质检状态</th>
                <th style="padding:10px 8px;">操作</th>
              </tr>
            </thead>
            <tbody>
              ${filteredData.map(item => `
                <tr style="border-bottom:1px solid #f1f5f9; color:#334155;">
                  <td style="padding:10px 8px; color:#64748b;">${item.id}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#2563eb; font-weight:700;">${item.recId}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.taskCode}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.leadId}</td>
                  <td style="padding:10px 8px; font-weight:600; color:#0f172a;">${item.customerName}</td>
                  <td style="padding:10px 8px; font-family:monospace;">${item.phone}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.callType.includes('AI') ? '#eff6ff' : '#f0fdf4'}; color:${item.callType.includes('AI') ? '#1d4ed8' : '#15803d'};">${item.callType}</span>
                  </td>
                  <td style="padding:10px 8px; font-weight:500;">${item.seatAccount}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#64748b;">${item.callerNumber}</td>
                  <td style="padding:10px 8px; color:#0f172a;">${item.callTime}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.endTime}</td>
                  <td style="padding:10px 8px; font-weight:700; color:#059669;">${item.durationText}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600; background:${item.statusName==='已接通'?'#dcfce7':'#fee2e2'}; color:${item.statusName==='已接通'?'#166534':'#991b1b'};">${item.statusName}</span>
                  </td>
                  <td style="padding:10px 8px; font-weight:500;">${item.intentSeries}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.hangupSide}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.qcStatus==='质检合格'?'#ecfdf5':item.qcStatus==='质检预警'?'#fef2f2':'#f1f5f9'}; color:${item.qcStatus==='质检合格'?'#047857':item.qcStatus==='质检预警'?'#b91c1c':'#64748b'};">${item.qcStatus}</span>
                  </td>
                  <td style="padding:10px 8px; white-space:nowrap;">
                    <button type="button" style="color:#2563eb; border:none; background:none; cursor:pointer; font-weight:600; margin-right:6px;" onclick="openOpsAudioPlayerModal('${item.phone}', '${item.durationText}', '${item.recId}', '${item.customerName}')">🎵 试听</button>
                    <button type="button" style="color:#7c3aed; border:none; background:none; cursor:pointer; font-weight:600; margin-right:6px;" onclick="openOpsAudioTranscriptModal('${item.recId}')">📄 文本</button>
                    <button type="button" style="color:#059669; border:none; background:none; cursor:pointer; font-weight:600; margin-right:6px;" onclick="if(typeof showToast==='function') showToast('录音文件 ${item.recId}.wav 开始下载...', true)">💾 下载</button>
                    <button type="button" style="color:#64748b; border:none; background:none; cursor:pointer; font-weight:500;" onclick="openOpsWorkorderDetailModal('${item.taskCode}')">工单</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${renderOpsReportPagination(filteredData.length)}
      </section>
    </div>
  `;
}

/* ==================== AI外呼录音 专用渲染函数 (17个业务字段 + 1个操作列，14项筛选查询条件) ==================== */
function renderOpsAiRecordingPage(container) {
  const data = opsAiRecordingMockData;

  container.innerHTML = `
    <div class="mw-report-container" style="padding:16px;">
      <!-- 子 Tab 导航栏 -->
      <nav class="mw-sub-tabs" style="display:flex; gap:8px; border-bottom:1px solid #e2e8f0; margin-bottom:16px; padding-bottom:12px;">
        <button type="button" class="btn-sub-tab ${opsRecordingActiveTab==='all'?'active':''}" 
                style="padding:8px 18px; border:none; background:${opsRecordingActiveTab==='all'?'#2563eb':'#f8fafc'}; color:${opsRecordingActiveTab==='all'?'#fff':'#475569'}; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsRecordingActiveTab='all'; renderOpsRecordingListPage();">全部录音</button>
        <button type="button" class="btn-sub-tab ${opsRecordingActiveTab==='ai'?'active':''}" 
                style="padding:8px 18px; border:none; background:${opsRecordingActiveTab==='ai'?'#2563eb':'#f8fafc'}; color:${opsRecordingActiveTab==='ai'?'#fff':'#475569'}; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsRecordingActiveTab='ai'; renderOpsRecordingListPage();">AI外呼录音</button>
        <button type="button" class="btn-sub-tab ${opsRecordingActiveTab==='manual'?'active':''}" 
                style="padding:8px 18px; border:none; background:${opsRecordingActiveTab==='manual'?'#2563eb':'#f8fafc'}; color:${opsRecordingActiveTab==='manual'?'#fff':'#475569'}; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsRecordingActiveTab='manual'; renderOpsRecordingListPage();">人工客服录音</button>
      </nav>

      <!-- 5个AI外呼专属核心指标汇总卡片 -->
      <section class="mw-report-summary" style="display:grid; grid-template-columns:repeat(5, 1fr); gap:16px; margin-bottom:16px;">
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">AI外呼录音总数</span>
          <div style="font-size:24px; font-weight:800; color:#0f172a; margin-top:6px;">1,280 <small style="font-size:12px; font-weight:normal; color:#64748b;">条</small></div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">AI外呼接通率</span>
          <div style="font-size:24px; font-weight:800; color:#1677ff; margin-top:6px;">81.6%</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">平均通话时长</span>
          <div style="font-size:24px; font-weight:800; color:#52c41a; margin-top:6px;">88 秒</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">高意向识别数</span>
          <div style="font-size:24px; font-weight:800; color:#722ed1; margin-top:6px;">396 <small style="font-size:12px; font-weight:normal; color:#64748b;">单 (30.9%)</small></div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">试驾邀约成功</span>
          <div style="font-size:24px; font-weight:800; color:#fa8c16; margin-top:6px;">142 <small style="font-size:12px; font-weight:normal; color:#64748b;">单</small></div>
        </div>
      </section>

      <!-- AI外呼录音筛选查询卡片 (14项精准业务条件，4列网格排布) -->
      <section class="mw-report-filter-card" style="background:#fff; border-radius:10px; padding:16px; margin-bottom:16px; border:1px solid #e2e8f0; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <div style="font-weight:700; font-size:14px; color:#0f172a; display:flex; align-items:center; gap:8px;">
            <span>AI外呼录音筛选查询</span>
            <span style="font-size:12px; font-weight:normal; color:#64748b;">(14项字段与AI智能呼叫中心标准 1:1 精确对齐)</span>
          </div>
          <button type="button" style="border:none; background:none; color:#2563eb; font-size:12px; cursor:pointer; font-weight:600;" onclick="toggleOpsRecordingAdvancedFilter()">
            <span id="recAdvancedFilterText">收起 ∧</span>
          </button>
        </div>

        <div id="recAdvancedFilterBox" style="display:block;">
          <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:14px 16px;">
            <!-- 第 1 行 (4列)：线索编码与电话 -->
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              总部培育线索编码：
              <input class="form-input" id="recAiFilterLeadCode" placeholder="请输入总部培育线索编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              总部线索ID：
              <input class="form-input" id="recAiFilterClueId" placeholder="请输入总部线索ID" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              总部培育线索AI回访编码：
              <input class="form-input" id="recAiFilterVisitCode" placeholder="请输入AI回访编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              电话号码：
              <input class="form-input" id="recAiFilterPhone" placeholder="请输入手机号或后四位" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>

            <!-- 第 2 行 (4列)：通话ID与外呼属性 -->
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              通话ID：
              <input class="form-input" id="recAiFilterCallId" placeholder="请输入通话流水ID" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              外呼类型：
              <select class="form-input" id="recAiFilterCallType" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部类型</option>
                <option value="AI智能外呼">AI智能外呼</option>
                <option value="AI首次回访">AI首次回访</option>
                <option value="AI重播外呼">AI重播外呼</option>
                <option value="AI预约关怀">AI预约关怀</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              通话状态：
              <select class="form-input" id="recAiFilterCallStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部状态</option>
                <option value="已接通">已接通</option>
                <option value="无人接听">无人接听</option>
                <option value="客户拒接">客户拒接</option>
                <option value="占线">占线</option>
                <option value="关机/停机">关机/停机</option>
                <option value="空号">空号</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              通话标签：
              <select class="form-input" id="recAiFilterCallTag" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部标签</option>
                <option value="高意向H级">高意向H级</option>
                <option value="高意向A级">高意向A级</option>
                <option value="邀约试驾成功">邀约试驾成功</option>
                <option value="待人工跟进">待人工跟进</option>
                <option value="客户拒接">客户拒接</option>
                <option value="无人接听">无人接听</option>
              </select>
            </label>

            <!-- 第 3 行 (4列)：时长、微信号与时间 -->
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              微信号：
              <input class="form-input" id="recAiFilterWechat" placeholder="请输入客户微信号" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              通话时长(秒)：
              <select class="form-input" id="recAiFilterDuration" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部时长</option>
                <option value="0">0秒 (未接通)</option>
                <option value="1-10">1-10秒 (秒挂/拒接)</option>
                <option value="11-30">11-30秒 (短沟通)</option>
                <option value="31-60">31-60秒 (常规沟通)</option>
                <option value="61-180">61-180秒 (深度意向沟通)</option>
                <option value="180+">180秒以上 (高粘性意向)</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              创建操作者：
              <select class="form-input" id="recAiFilterCreator" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部操作者</option>
                <option value="AI智能外呼调度引擎">AI智能外呼调度引擎</option>
                <option value="系统自动重拨任务">系统自动重拨任务</option>
                <option value="admin">admin</option>
                <option value="运营调度员">运营调度员</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              通话开始时间：
              <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
                <input class="form-input" type="date" value="2026-09-01" id="recAiStartDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
                <span style="color:#94a3b8; font-size:12px;">→</span>
                <input class="form-input" type="date" value="2026-09-16" id="recAiEndDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
              </div>
            </label>

            <!-- 第 4 行 (4列)：同步与创建时间 -->
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              外呼结果同步时间：
              <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
                <input class="form-input" type="date" value="2026-09-01" id="recAiSyncStartDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
                <span style="color:#94a3b8; font-size:12px;">→</span>
                <input class="form-input" type="date" value="2026-09-16" id="recAiSyncEndDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
              </div>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              创建时间：
              <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
                <input class="form-input" type="date" value="2026-09-01" id="recAiCreateStartDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
                <span style="color:#94a3b8; font-size:12px;">→</span>
                <input class="form-input" type="date" value="2026-09-16" id="recAiCreateEndDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
              </div>
            </label>
            <div style="display:flex; align-items:flex-end;">
              <!-- 占位占满栅格平衡 -->
            </div>
            <div style="display:flex; align-items:flex-end;">
              <!-- 占位占满栅格平衡 -->
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:16px;">
          <button type="button" style="height:32px; padding:0 18px; background:#fff; border:1px solid #d9d9d9; color:#1e293b; border-radius:4px; font-size:13px; cursor:pointer;" onclick="resetOpsAiRecordingFilter()">重置</button>
          <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="applyOpsAiRecordingFilter()">查询</button>
          <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="if(typeof showToast==='function') showToast('正在打包导出AI外呼录音音频文件(ZIP)...', true);">批量导出录音</button>
          <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="renderOpsRecordingListPage()">刷新</button>
        </div>
      </section>

      <!-- AI外呼录音数据表格 (严格对齐 17 项标准业务字段 + 1 项操作列，共 18 列) -->
      <section class="mw-report-table-card" style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
        <div class="mw-report-table-toolbar" style="margin-bottom:12px; display:flex; justify-content:space-between; align-items:center;">
          <h4 style="margin:0; font-size:14px; font-weight:700; color:#1e293b;">AI外呼录音列表 (共 ${data.length} 条记录)</h4>
          <div style="display:flex; gap:8px;">
            <button class="btn-outline-blue" type="button" style="padding:4px 12px; font-size:12px;" onclick="if(typeof showToast==='function') showToast('正在导出【AI外呼录音】数据清单...', true);">导出表格清单</button>
            <select class="form-input" style="height:30px; padding:2px 8px; font-size:12px;"><option>通话开始时间</option><option>通话时长(秒)</option><option>创建时间</option></select>
            <select class="form-input" style="height:30px; padding:2px 8px; font-size:12px;"><option>降序</option><option>升序</option></select>
            <button class="btn-outline-blue" type="button" style="padding:4px 12px; font-size:12px;">字段显示</button>
          </div>
        </div>

        <div class="mw-report-table-scroll" style="overflow-x:auto;">
          <table class="mw-report-table" style="width:100%; border-collapse:collapse; font-size:12px; text-align:left; white-space:nowrap;">
            <thead>
              <tr style="background:#f1f5f9; border-bottom:1px solid #e2e8f0; color:#334155; font-weight:600;">
                <th style="padding:10px 8px;">序号</th>
                <th style="padding:10px 8px;">总部线索ID</th>
                <th style="padding:10px 8px;">总部培育线索编码</th>
                <th style="padding:10px 8px;">总部培育线索AI回访编码</th>
                <th style="padding:10px 8px;">外呼类型</th>
                <th style="padding:10px 8px;">通话ID</th>
                <th style="padding:10px 8px;">电话号码</th>
                <th style="padding:10px 8px;">通话标签</th>
                <th style="padding:10px 8px;">微信号</th>
                <th style="padding:10px 8px;">通话开始时间</th>
                <th style="padding:10px 8px;">通话结束时间</th>
                <th style="padding:10px 8px;">通话记录生成时间</th>
                <th style="padding:10px 8px; text-align:right;">通话时长(秒)</th>
                <th style="padding:10px 8px;">通话状态</th>
                <th style="padding:10px 8px;">外呼结果同步时间</th>
                <th style="padding:10px 8px;">创建时间</th>
                <th style="padding:10px 8px;">创建操作者</th>
                <th style="padding:10px 8px; text-align:center;">操作</th>
              </tr>
            </thead>
            <tbody>
              ${data.map(item => `
                <tr style="border-bottom:1px solid #f1f5f9; color:#334155;">
                  <td style="padding:10px 8px; color:#64748b;">${item.id}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.hqClueId}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#2563eb; font-weight:700;">${item.hqNurtureLeadCode}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#6366f1; font-weight:600;">${item.hqAiVisitCode}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#eff6ff; color:#1d4ed8; font-weight:500;">${item.callType}</span>
                  </td>
                  <td style="padding:10px 8px; font-family:monospace; color:#0f172a; font-weight:600;">${item.callId}</td>
                  <td style="padding:10px 8px; font-family:monospace;">${item.phone}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.callTag.includes('高意向')?'#ecfdf5':item.callTag.includes('成功')?'#eff6ff':item.callTag.includes('拒接')?'#fef2f2':'#f1f5f9'}; color:${item.callTag.includes('高意向')?'#047857':item.callTag.includes('成功')?'#1d4ed8':item.callTag.includes('拒接')?'#b91c1c':'#475569'}; font-weight:600;">${item.callTag}</span>
                  </td>
                  <td style="padding:10px 8px; font-family:monospace; color:${item.wechat !== '-' ? '#0f172a' : '#94a3b8'};">${item.wechat}</td>
                  <td style="padding:10px 8px; color:#0f172a;">${item.callStartTime}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.callEndTime}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.recordGenTime}</td>
                  <td style="padding:10px 8px; text-align:right; font-weight:700; color:${item.durationSec > 0 ? '#059669' : '#94a3b8'}; font-family:monospace;">${item.durationSec}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600; background:${item.callStatus==='已接通'?'#dcfce7':item.callStatus==='无人接听'?'#fee2e2':'#fef3c7'}; color:${item.callStatus==='已接通'?'#166534':item.callStatus==='无人接听'?'#991b1b':'#92400e'};">${item.callStatus}</span>
                  </td>
                  <td style="padding:10px 8px; color:#64748b;">${item.syncTime}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.createTime}</td>
                  <td style="padding:10px 8px; font-weight:500; color:#334155;">${item.creator}</td>
                  <td style="padding:10px 8px; white-space:nowrap; text-align:center;">
                    <button type="button" style="color:#2563eb; border:none; background:none; cursor:pointer; font-weight:600; margin-right:6px;" onclick="openOpsAudioPlayerModal('${item.phone}', '${item.durationSec}秒', '${item.callId}', '${item.customerName}')">🎵 试听</button>
                    <button type="button" style="color:#7c3aed; border:none; background:none; cursor:pointer; font-weight:600; margin-right:6px;" onclick="openOpsAudioTranscriptModal('${item.callId}')">📄 文本</button>
                    <button type="button" style="color:#059669; border:none; background:none; cursor:pointer; font-weight:600; margin-right:6px;" onclick="if(typeof showToast==='function') showToast('AI外呼录音文件 ${item.callId}.wav 开始下载...', true)">💾 下载</button>
                    <button type="button" style="color:#64748b; border:none; background:none; cursor:pointer; font-weight:500;" onclick="openOpsAiCallWorkorderDetailModal('${item.taskCode}')">工单</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${renderOpsReportPagination(data.length)}
      </section>
    </div>
  `;
}

function applyOpsAiRecordingFilter() {
  if (typeof showToast === 'function') {
    showToast('【AI外呼录音】筛选条件已更新，已按通话ID与线索标签精准检索', true);
  }
  renderOpsRecordingListPage();
}

function resetOpsAiRecordingFilter() {
  const fields = ['recAiFilterLeadCode', 'recAiFilterClueId', 'recAiFilterVisitCode', 'recAiFilterPhone', 'recAiFilterCallId', 'recAiFilterCallType', 'recAiFilterCallStatus', 'recAiFilterCallTag', 'recAiFilterWechat', 'recAiFilterDuration', 'recAiFilterCreator'];
  fields.forEach(f => {
    const el = document.getElementById(f);
    if (el) el.value = '';
  });
  if (typeof showToast === 'function') {
    showToast('AI外呼录音筛选条件已重置为默认', true);
  }
  renderOpsRecordingListPage();
}

/* ==================== 人工客服录音 专用渲染函数 (8个业务字段 + 1个操作列，7项筛选查询条件) ==================== */
function renderOpsManualRecordingPage(container) {
  const data = opsManualRecordingMockData;

  container.innerHTML = `
    <div class="mw-report-container" style="padding:16px;">
      <!-- 子 Tab 导航栏 -->
      <nav class="mw-sub-tabs" style="display:flex; gap:8px; border-bottom:1px solid #e2e8f0; margin-bottom:16px; padding-bottom:12px;">
        <button type="button" class="btn-sub-tab ${opsRecordingActiveTab==='all'?'active':''}" 
                style="padding:8px 18px; border:none; background:${opsRecordingActiveTab==='all'?'#2563eb':'#f8fafc'}; color:${opsRecordingActiveTab==='all'?'#fff':'#475569'}; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsRecordingActiveTab='all'; renderOpsRecordingListPage();">全部录音</button>
        <button type="button" class="btn-sub-tab ${opsRecordingActiveTab==='ai'?'active':''}" 
                style="padding:8px 18px; border:none; background:${opsRecordingActiveTab==='ai'?'#2563eb':'#f8fafc'}; color:${opsRecordingActiveTab==='ai'?'#fff':'#475569'}; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsRecordingActiveTab='ai'; renderOpsRecordingListPage();">AI外呼录音</button>
        <button type="button" class="btn-sub-tab ${opsRecordingActiveTab==='manual'?'active':''}" 
                style="padding:8px 18px; border:none; background:${opsRecordingActiveTab==='manual'?'#2563eb':'#f8fafc'}; color:${opsRecordingActiveTab==='manual'?'#fff':'#475569'}; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsRecordingActiveTab='manual'; renderOpsRecordingListPage();">人工客服录音</button>
      </nav>

      <!-- 5个人工客服专属核心指标汇总卡片 -->
      <section class="mw-report-summary" style="display:grid; grid-template-columns:repeat(5, 1fr); gap:16px; margin-bottom:16px;">
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">坐席录音总数</span>
          <div style="font-size:24px; font-weight:800; color:#0f172a; margin-top:6px;">1,180 <small style="font-size:12px; font-weight:normal; color:#64748b;">条</small></div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">人工接通率</span>
          <div style="font-size:24px; font-weight:800; color:#1677ff; margin-top:6px;">87.2%</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">平均通话时长</span>
          <div style="font-size:24px; font-weight:800; color:#52c41a; margin-top:6px;">01分56秒</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">质检达标率</span>
          <div style="font-size:24px; font-weight:800; color:#722ed1; margin-top:6px;">98.6%</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <span style="font-size:12px; color:#64748b;">试驾成功邀约</span>
          <div style="font-size:24px; font-weight:800; color:#fa8c16; margin-top:6px;">218 <small style="font-size:12px; font-weight:normal; color:#64748b;">单</small></div>
        </div>
      </section>

      <!-- 人工客服录音筛选查询卡片 (7项标准业务条件，4列网格排布) -->
      <section class="mw-report-filter-card" style="background:#fff; border-radius:10px; padding:16px; margin-bottom:16px; border:1px solid #e2e8f0; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <div style="font-weight:700; font-size:14px; color:#0f172a; display:flex; align-items:center; gap:8px;">
            <span>人工客服录音筛选查询</span>
            <span style="font-size:12px; font-weight:normal; color:#64748b;">(7项字段与人工坐席业务标准 1:1 精确对齐)</span>
          </div>
          <button type="button" style="border:none; background:none; color:#2563eb; font-size:12px; cursor:pointer; font-weight:600;" onclick="toggleOpsRecordingAdvancedFilter()">
            <span id="recAdvancedFilterText">收起 ∧</span>
          </button>
        </div>

        <div id="recAdvancedFilterBox" style="display:block;">
          <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:14px 16px;">
            <!-- 第 1 行 (4列)：任务、线索、电话、坐席 -->
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              任务编码：
              <input class="form-input" id="recManualFilterTaskCode" placeholder="请输入任务编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              总部线索ID：
              <input class="form-input" id="recManualFilterClueId" placeholder="请输入总部线索ID" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              电话号码：
              <input class="form-input" id="recManualFilterPhone" placeholder="请输入手机号或后四位" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              坐席账号：
              <select class="form-input" id="recManualFilterSeat" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部坐席</option>
                <option value="电销A组-李雷">电销A组-李雷</option>
                <option value="电销B组-王五">电销B组-王五</option>
                <option value="电销C组-赵六">电销C组-赵六</option>
                <option value="电销D组-张敏">电销D组-张敏</option>
              </select>
            </label>

            <!-- 第 2 行 (4列)：时长、录音时间、创建时间、按钮区 -->
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              通话时长：
              <select class="form-input" id="recManualFilterDuration" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
                <option value="">全部时长</option>
                <option value="0-15">0 - 15秒 (瞬挂/振铃异常)</option>
                <option value="15-60">15 - 60秒 (短沟通)</option>
                <option value="60-180">1 - 3分钟 (标准深度沟通)</option>
                <option value="180+">3分钟以上 (高意向详谈)</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              录音时间：
              <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
                <input class="form-input" type="date" value="2026-09-01" id="recManualStartDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
                <span style="color:#94a3b8; font-size:12px;">→</span>
                <input class="form-input" type="date" value="2026-09-16" id="recManualEndDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
              </div>
            </label>
            <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
              创建时间：
              <div style="display:flex; gap:4px; margin-top:6px; align-items:center;">
                <input class="form-input" type="date" value="2026-09-01" id="recManualCreateStartDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
                <span style="color:#94a3b8; font-size:12px;">→</span>
                <input class="form-input" type="date" value="2026-09-16" id="recManualCreateEndDate" style="height:32px; padding:2px 8px; font-size:12px; border:1px solid #d9d9d9; border-radius:4px; width:46%;" />
              </div>
            </label>
            <div style="display:flex; align-items:flex-end;">
              <!-- 占位平衡栅格 -->
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:16px;">
          <button type="button" style="height:32px; padding:0 18px; background:#fff; border:1px solid #d9d9d9; color:#1e293b; border-radius:4px; font-size:13px; cursor:pointer;" onclick="resetOpsManualRecordingFilter()">重置</button>
          <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="applyOpsManualRecordingFilter()">查询</button>
          <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="if(typeof showToast==='function') showToast('正在批量导出人工客服录音文件(ZIP)...', true);">批量导出录音</button>
          <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="renderOpsRecordingListPage()">刷新</button>
        </div>
      </section>

      <!-- 人工客服录音数据表格 (严格对齐 8 项标准业务字段 + 1 项操作列，共 9 列) -->
      <section class="mw-report-table-card" style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
        <div class="mw-report-table-toolbar" style="margin-bottom:12px; display:flex; justify-content:space-between; align-items:center;">
          <h4 style="margin:0; font-size:14px; font-weight:700; color:#1e293b;">人工客服录音列表 (共 ${data.length} 条记录)</h4>
          <div style="display:flex; gap:8px;">
            <button class="btn-outline-blue" type="button" style="padding:4px 12px; font-size:12px;" onclick="if(typeof showToast==='function') showToast('正在导出【人工客服录音】数据清单...', true);">导出表格清单</button>
            <select class="form-input" style="height:30px; padding:2px 8px; font-size:12px;"><option>录音时间</option><option>通话时长</option><option>创建时间</option></select>
            <select class="form-input" style="height:30px; padding:2px 8px; font-size:12px;"><option>降序</option><option>升序</option></select>
            <button class="btn-outline-blue" type="button" style="padding:4px 12px; font-size:12px;">字段显示</button>
          </div>
        </div>

        <div class="mw-report-table-scroll" style="overflow-x:auto;">
          <table class="mw-report-table" style="width:100%; border-collapse:collapse; font-size:12px; text-align:left; white-space:nowrap;">
            <thead>
              <tr style="background:#f1f5f9; border-bottom:1px solid #e2e8f0; color:#334155; font-weight:600;">
                <th style="padding:10px 8px;">序号</th>
                <th style="padding:10px 8px;">总部线索ID</th>
                <th style="padding:10px 8px;">电话号码</th>
                <th style="padding:10px 8px;">坐席账号</th>
                <th style="padding:10px 8px;">任务编码</th>
                <th style="padding:10px 8px;">录音时间</th>
                <th style="padding:10px 8px;">通话时长</th>
                <th style="padding:10px 8px;">创建时间</th>
                <th style="padding:10px 8px; text-align:center;">操作</th>
              </tr>
            </thead>
            <tbody>
              ${data.map(item => `
                <tr style="border-bottom:1px solid #f1f5f9; color:#334155;">
                  <td style="padding:10px 8px; color:#64748b;">${item.id}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.hqClueId}</td>
                  <td style="padding:10px 8px; font-family:monospace; font-weight:600; color:#0f172a;">${item.phone}</td>
                  <td style="padding:10px 8px; font-weight:500;">${item.seatAccount}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#2563eb; font-weight:700;">${item.taskCode}</td>
                  <td style="padding:10px 8px; color:#0f172a;">${item.recordTime}</td>
                  <td style="padding:10px 8px; font-weight:700; color:#059669;">${item.durationText}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.createTime}</td>
                  <td style="padding:10px 8px; white-space:nowrap; text-align:center;">
                    <button type="button" style="color:#2563eb; border:none; background:none; cursor:pointer; font-weight:600; margin-right:6px;" onclick="openOpsAudioPlayerModal('${item.phone}', '${item.durationText}', '${item.taskCode}', '${item.customerName}')">🎵 试听</button>
                    <button type="button" style="color:#7c3aed; border:none; background:none; cursor:pointer; font-weight:600; margin-right:6px;" onclick="openOpsAudioTranscriptModal('${item.taskCode}')">📄 文本</button>
                    <button type="button" style="color:#059669; border:none; background:none; cursor:pointer; font-weight:600; margin-right:6px;" onclick="if(typeof showToast==='function') showToast('人工客服录音文件 ${item.taskCode}.wav 开始下载...', true)">💾 下载</button>
                    <button type="button" style="color:#64748b; border:none; background:none; cursor:pointer; font-weight:500;" onclick="openOpsWorkorderDetailModal('${item.taskCode}')">工单</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${renderOpsReportPagination(data.length)}
      </section>
    </div>
  `;
}

function applyOpsManualRecordingFilter() {
  if (typeof showToast === 'function') {
    showToast('【人工客服录音】筛选条件已更新，已精准检索坐席通话录音', true);
  }
  renderOpsRecordingListPage();
}

function resetOpsManualRecordingFilter() {
  const fields = ['recManualFilterTaskCode', 'recManualFilterClueId', 'recManualFilterPhone', 'recManualFilterSeat', 'recManualFilterDuration'];
  fields.forEach(f => {
    const el = document.getElementById(f);
    if (el) el.value = '';
  });
  if (typeof showToast === 'function') {
    showToast('人工客服录音筛选条件已重置为默认', true);
  }
  renderOpsRecordingListPage();
}

function toggleOpsRecordingAdvancedFilter() {
  const box = document.getElementById('recAdvancedFilterBox');
  const text = document.getElementById('recAdvancedFilterText');
  if (!box) return;
  if (box.style.display === 'none' || !box.style.display) {
    box.style.display = 'block';
    if (text) text.textContent = '收起 ∧';
  } else {
    box.style.display = 'none';
    if (text) text.textContent = '展开 ∨';
  }
}

function applyOpsRecordingFilter() {
  if (typeof showToast === 'function') {
    showToast('【录音列表】筛选条件已更新，已精准检索录音数据', true);
  }
  renderOpsRecordingListPage();
}

function resetOpsRecordingFilter() {
  const fields = ['recFilterTaskCode', 'recFilterLeadCode', 'recFilterPhone', 'recFilterCustName', 'recFilterCallType', 'recFilterSeat', 'recFilterCallStatus', 'recFilterDuration', 'recFilterSeries', 'recFilterQcStatus', 'recFilterHangupSide'];
  fields.forEach(f => {
    const el = document.getElementById(f);
    if (el) el.value = '';
  });
  if (typeof showToast === 'function') {
    showToast('录音筛选条件已重置为默认', true);
  }
  renderOpsRecordingListPage();
}

/* ==================== 录音试听弹窗 (带波形、倍速、精准时间与播放控制) ==================== */
function openOpsAudioPlayerModal(phone, durationText, recId, custName) {
  let modal = document.getElementById('opsAudioModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'opsAudioModal';
    modal.className = 'modal-backdrop';
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div style="background:#fff; width:480px; max-width:94vw; border-radius:14px; padding:24px; box-shadow:0 20px 40px rgba(0,0,0,0.2); position:relative; margin:15vh auto; font-family:sans-serif;">
      <div style="font-size:16px; font-weight:800; margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:10px;">
        <div style="display:flex; align-items:center; gap:8px;">
          <span>🎧 在线试听呼叫录音</span>
          <span style="font-size:11px; padding:2px 6px; border-radius:4px; background:#eff6ff; color:#1d4ed8; font-family:monospace;">${recId}</span>
        </div>
        <button style="border:none; background:none; font-size:20px; line-height:1; cursor:pointer; color:#64748b;" onclick="document.getElementById('opsAudioModal').classList.remove('show')">✕</button>
      </div>

      <div style="background:#f8fafc; border-radius:10px; padding:18px; text-align:center; margin-bottom:16px; border:1px solid #e2e8f0;">
        <div style="display:flex; justify-content:space-between; font-size:12px; color:#64748b; margin-bottom:8px;">
          <span>客户: <strong style="color:#0f172a;">${custName}</strong> (${phone})</span>
          <span>采样率: 8000Hz 16bit</span>
        </div>

        <div style="font-size:26px; font-weight:800; color:#2563eb; margin:10px 0; font-family:monospace;">00:14 / ${durationText}</div>

        <!-- 模拟音频波形动画进度条 -->
        <div style="display:flex; align-items:flex-end; justify-content:center; gap:3px; height:36px; margin:12px 0;">
          ${Array.from({length: 32}).map((_, i) => {
            const h = Math.max(6, Math.sin(i * 0.4) * 28 + Math.cos(i * 0.2) * 8);
            const active = i < 10;
            return `<span style="width:4px; height:${h}px; border-radius:2px; background:${active ? '#2563eb' : '#cbd5e1'};"></span>`;
          }).join('')}
        </div>

        <div style="height:6px; background:#e2e8f0; border-radius:3px; overflow:hidden; margin-bottom:14px; position:relative; cursor:pointer;">
          <div style="width:28%; height:100%; background:#2563eb;"></div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; gap:8px;">
            <button type="button" style="padding:4px 8px; border:1px solid #d9d9d9; border-radius:4px; background:#fff; font-size:11px; cursor:pointer;" onclick="if(typeof showToast==='function') showToast('已切换为 1.0x 正常倍速', true)">1.0x</button>
            <button type="button" style="padding:4px 8px; border:1px solid #2563eb; border-radius:4px; background:#eff6ff; color:#1d4ed8; font-size:11px; font-weight:600; cursor:pointer;" onclick="if(typeof showToast==='function') showToast('已切换为 1.5x 倍速播放', true)">1.5x</button>
            <button type="button" style="padding:4px 8px; border:1px solid #d9d9d9; border-radius:4px; background:#fff; font-size:11px; cursor:pointer;" onclick="if(typeof showToast==='function') showToast('已切换为 2.0x 倍速播放', true)">2.0x</button>
          </div>
          <div style="display:flex; gap:10px;">
            <button class="btn-blue-primary" type="button" style="padding:6px 18px; font-size:12px;" onclick="if(typeof showToast==='function') showToast('播放/暂停切换', true)">▶ 播放</button>
            <button class="btn-outline-blue" type="button" style="padding:6px 14px; font-size:12px;" onclick="if(typeof showToast==='function') showToast('已重头播放录音', true)">↺ 重播</button>
          </div>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center;">
        <button type="button" style="border:none; background:none; color:#7c3aed; font-size:12px; cursor:pointer; font-weight:600;" onclick="document.getElementById('opsAudioModal').classList.remove('show'); openOpsAudioTranscriptModal('${recId}');">查看完整文本转写 ➔</button>
        <button class="btn-secondary" type="button" style="padding:6px 16px; font-size:12px;" onclick="document.getElementById('opsAudioModal').classList.remove('show')">关闭窗口</button>
      </div>
    </div>
  `;
  modal.classList.add('show');
}

/* ==================== 录音转写文本抽屉/弹窗 ==================== */
function openOpsAudioTranscriptModal(recId) {
  let item = opsRecordingMockData.find(d => d.recId === recId || d.taskCode === recId);
  if (!item && typeof opsAiRecordingMockData !== 'undefined') {
    item = opsAiRecordingMockData.find(d => d.callId === recId || d.hqAiVisitCode === recId || d.taskCode === recId);
  }
  if (!item && typeof opsManualRecordingMockData !== 'undefined') {
    item = opsManualRecordingMockData.find(d => d.taskCode === recId || d.hqClueId === recId);
  }
  if (!item) item = opsRecordingMockData[0];

  const recCode = item.recId || item.callId || item.hqAiVisitCode;
  const qcBadge = item.qcStatus || item.callTag || '质检合格';
  const custName = item.customerName || '客户';
  const phone = item.phone;
  const seatDesc = item.seatAccount || item.creator || 'AI智能外呼机器人';
  const durationDesc = item.durationText || (item.durationSec ? item.durationSec + '秒' : '00秒');
  const intentDesc = item.intentSeries || item.callTag || '意向跟进';

  let modal = document.getElementById('opsTranscriptModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'opsTranscriptModal';
    modal.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(15,23,42,0.45); z-index:9999; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(2px);';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div style="background:#fff; width:680px; max-width:96vw; max-height:88vh; border-radius:12px; box-shadow:0 20px 25px -5px rgba(0,0,0,0.1); display:flex; flex-direction:column; overflow:hidden;">
      <header style="padding:16px 20px; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; background:#f8fafc;">
        <div style="display:flex; align-items:center; gap:10px;">
          <span style="display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:6px; background:#eff6ff; color:#2563eb; font-weight:bold;">📄</span>
          <h3 style="margin:0; font-size:15px; font-weight:700; color:#0f172a;">通话录音转写文本 - ${recCode}</h3>
          <span style="padding:2px 8px; border-radius:4px; font-size:11px; background:#dcfce7; color:#166534; font-weight:600;">${qcBadge}</span>
        </div>
        <button type="button" style="border:none; background:none; font-size:20px; line-height:1; cursor:pointer; color:#64748b;" onclick="closeOpsAudioTranscriptModal()">✕</button>
      </header>

      <div style="padding:14px 20px; background:#f1f5f9; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; font-size:12px; color:#475569;">
        <span>客户：<strong style="color:#0f172a;">${custName}</strong> (${phone})</span>
        <span>坐席/引擎：<strong>${seatDesc}</strong></span>
        <span>时长：<strong style="color:#059669;">${durationDesc}</strong></span>
        <span>标签/车系：<strong>${intentDesc}</strong></span>
      </div>

      <div style="padding:20px; overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:14px; font-size:13px;">
        ${item.transcript && item.transcript.length > 0 ? item.transcript.map(line => `
          <div style="display:flex; flex-direction:column; align-items:${line.speaker.includes('客户') ? 'flex-start' : 'flex-end'};">
            <div style="font-size:11px; color:#64748b; margin-bottom:4px; display:flex; gap:6px;">
              <span>${line.speaker}</span>
              <span>${line.time}</span>
            </div>
            <div style="max-width:82%; padding:10px 14px; border-radius:${line.speaker.includes('客户') ? '4px 12px 12px 12px' : '12px 4px 12px 12px'}; background:${line.speaker.includes('客户') ? '#f8fafc' : '#eff6ff'}; color:#1e293b; border:1px solid ${line.speaker.includes('客户') ? '#e2e8f0' : '#bfdbfe'}; line-height:1.5;">
              ${line.text}
            </div>
          </div>
        `).join('') : `
          <div style="text-align:center; padding:40px; color:#94a3b8;">该通话记录暂无转写文本或未接通。</div>
        `}
      </div>

      <footer style="padding:12px 20px; border-top:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; background:#f8fafc;">
        <span style="font-size:12px; color:#64748b;">ASR语音识别准确率: 98.4%</span>
        <div style="display:flex; gap:10px;">
          <button type="button" style="height:30px; padding:0 14px; background:#fff; border:1px solid #d9d9d9; border-radius:4px; font-size:12px; cursor:pointer;" onclick="if(typeof showToast==='function') showToast('已成功复制对话转写全文', true)">复制全文</button>
          <button type="button" style="height:30px; padding:0 14px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:12px; cursor:pointer;" onclick="closeOpsAudioTranscriptModal()">关闭</button>
        </div>
      </footer>
    </div>
  `;
  modal.style.display = 'flex';
}

function closeOpsAudioTranscriptModal() {
  const modal = document.getElementById('opsTranscriptModal');
  if (modal) modal.style.display = 'none';
}

window.openOpsAudioPlayerModal = openOpsAudioPlayerModal;
window.openOpsAudioTranscriptModal = openOpsAudioTranscriptModal;
window.closeOpsAudioTranscriptModal = closeOpsAudioTranscriptModal;
window.toggleOpsRecordingAdvancedFilter = toggleOpsRecordingAdvancedFilter;
window.applyOpsRecordingFilter = applyOpsRecordingFilter;
window.resetOpsRecordingFilter = resetOpsRecordingFilter;
window.applyOpsAiRecordingFilter = applyOpsAiRecordingFilter;
window.resetOpsAiRecordingFilter = resetOpsAiRecordingFilter;
window.applyOpsManualRecordingFilter = applyOpsManualRecordingFilter;
window.resetOpsManualRecordingFilter = resetOpsManualRecordingFilter;
window.opsRecordingMockData = opsRecordingMockData;
window.opsAiRecordingMockData = opsAiRecordingMockData;
window.opsManualRecordingMockData = opsManualRecordingMockData;



/* ==================== 3. 批量下发 模块 ==================== */
let opsBatchActiveTab = '1';
let opsBatchSelectedKeys = [];
let opsBatchAdvancedFilterExpanded = false;

/* 批量下发-人工客服 34项标准全量业务字段模拟数据 */
const opsBatchManualMockData = [
  {
    index: 1,
    taskCode: 'TASK20260916001',
    leadCode: 'CLUE1883735719',
    customerName: '张敏华',
    phone: '13812345678',
    intentSeries: '2026款探陆',
    latestSeries: '探陆 旗舰版',
    store: '广州东风日产天河店',
    taskType: '人工外呼',
    latestLeadStatus: '培育中',
    firstLeadStatus: '新分配',
    initialLeadStatus: '待分配',
    latestLevel: 'H',
    channelR: 'R6-总部新媒体',
    scMediaName: '抖音信息流广告',
    scProjectName: '秋季新能源超级品牌季',
    scLandingPlatform: '官方快闪留资页',
    smartCode: 'SMART-GZ-0089',
    latestVisitResult: '预约试驾',
    latestContactStatus: '已接通',
    manualTaskAbortStatus: '正常执行',
    assignTime: '2026-09-16 09:30:00',
    receiveTime: '2026-09-16 09:31:15',
    latestFollowTime: '2026-09-16 10:20:00',
    abnormalReason: '-',
    latestBatchStatus: '待下发',
    latestBatchTime: '-',
    agentAccount: '电销D组张敏',
    unconnectedScene: '无',
    batchSystemStatus: '正常就绪',
    pushPreCallStatus: '未推送',
    initialLeadSource: '线上集客',
    followStatus: '跟进中',
    followCount: 3
  },
  {
    index: 2,
    taskCode: 'TASK20260916002',
    leadCode: 'PYXS202605250118',
    customerName: '李思涵',
    phone: '15988889999',
    intentSeries: 'N6',
    latestSeries: 'N6 智驾版',
    store: '上海东风日产浦东店',
    taskType: '人工回访',
    latestLeadStatus: '已下发',
    firstLeadStatus: '已回访',
    initialLeadStatus: '培育中',
    latestLevel: 'A',
    channelR: 'R1-官网预约',
    scMediaName: '百度SEM品牌专区',
    scProjectName: '纯电N6科技预订季',
    scLandingPlatform: '日产官网直达页',
    smartCode: 'SMART-SH-0012',
    latestVisitResult: '继续跟进',
    latestContactStatus: '已接通',
    manualTaskAbortStatus: '正常执行',
    assignTime: '2026-09-16 10:15:20',
    receiveTime: '2026-09-16 10:16:02',
    latestFollowTime: '2026-09-16 11:05:40',
    abnormalReason: '-',
    latestBatchStatus: '已下发',
    latestBatchTime: '2026-09-16 11:20:00',
    agentAccount: '电销A组李雷',
    unconnectedScene: '无',
    batchSystemStatus: '已同步完成',
    pushPreCallStatus: '已推送',
    initialLeadSource: '品牌官网',
    followStatus: '已完成',
    followCount: 5
  },
  {
    index: 3,
    taskCode: 'TASK20260916003',
    leadCode: 'PYXS202605260045',
    customerName: '王振华',
    phone: '18677776666',
    intentSeries: 'N7',
    latestSeries: 'N7 旗舰款',
    store: '北京东风日产朝阳店',
    taskType: '人工外呼',
    latestLeadStatus: '待分配',
    firstLeadStatus: '外呼未接',
    initialLeadStatus: '待分配',
    latestLevel: 'B',
    channelR: 'R3-车展留资',
    scMediaName: '北京国际车展展台',
    scProjectName: '2026智享纯电新体验',
    scLandingPlatform: '展台微信二维码留资',
    smartCode: 'SMART-BJ-0056',
    latestVisitResult: '暂无意向',
    latestContactStatus: '忙音挂断',
    manualTaskAbortStatus: '未中止',
    assignTime: '2026-09-16 11:00:15',
    receiveTime: '2026-09-16 11:02:10',
    latestFollowTime: '2026-09-16 11:30:15',
    abnormalReason: '专营店接单配额超限(DF403)',
    latestBatchStatus: '下发失败',
    latestBatchTime: '2026-09-16 11:45:00',
    agentAccount: '电销B组王五',
    unconnectedScene: '连续2次忙音',
    batchSystemStatus: '排队重试中',
    pushPreCallStatus: '无需推送',
    initialLeadSource: '线下活动',
    followStatus: '待跟进',
    followCount: 1
  },
  {
    index: 4,
    taskCode: 'TASK20260916004',
    leadCode: 'PYXS202605240076',
    customerName: '赵晨阳',
    phone: '13566665555',
    intentSeries: 'NX8',
    latestSeries: 'NX8 豪华版',
    store: '深圳东风日产福田店',
    taskType: '人工外呼',
    latestLeadStatus: '培育中',
    firstLeadStatus: '新分配',
    initialLeadStatus: '培育中',
    latestLevel: 'H',
    channelR: 'R2-垂媒引流',
    scMediaName: '汽车之家车系页',
    scProjectName: '大五座SUV选购专场',
    scLandingPlatform: '汽车之家APP活动弹窗',
    smartCode: 'SMART-SZ-0034',
    latestVisitResult: '意向强烈',
    latestContactStatus: '已接通',
    manualTaskAbortStatus: '正常执行',
    assignTime: '2026-09-16 13:20:00',
    receiveTime: '2026-09-16 13:21:05',
    latestFollowTime: '2026-09-16 13:50:20',
    abnormalReason: '-',
    latestBatchStatus: '下发中',
    latestBatchTime: '2026-09-16 14:00:00',
    agentAccount: '电销C组赵六',
    unconnectedScene: '无',
    batchSystemStatus: '传输中',
    pushPreCallStatus: '推送中',
    initialLeadSource: '垂媒线索',
    followStatus: '跟进中',
    followCount: 4
  },
  {
    index: 5,
    taskCode: 'TASK20260916005',
    leadCode: 'PYXS202605270093',
    customerName: '陈丽雯',
    phone: '13911112222',
    intentSeries: '天籁',
    latestSeries: '天籁 2.0T尊享版',
    store: '成都东风日产高新店',
    taskType: '试驾下发',
    latestLeadStatus: '已下发',
    firstLeadStatus: '新分配',
    initialLeadStatus: '待分配',
    latestLevel: 'C',
    channelR: 'R6-总部新媒体',
    scMediaName: '快手短视频留资',
    scProjectName: '舒适旗舰限时置换礼',
    scLandingPlatform: '快手信息流聚合页',
    smartCode: 'SMART-CD-0091',
    latestVisitResult: '暂缓跟进',
    latestContactStatus: '无人接听',
    manualTaskAbortStatus: '未中止',
    assignTime: '2026-09-16 14:45:00',
    receiveTime: '2026-09-16 14:46:12',
    latestFollowTime: '2026-09-16 15:10:00',
    abnormalReason: '专营店服务区域不匹配',
    latestBatchStatus: '待下发',
    latestBatchTime: '-',
    agentAccount: '电销D组张敏',
    unconnectedScene: '首次无人接听转预外呼',
    batchSystemStatus: '待重新触发',
    pushPreCallStatus: '未推送',
    initialLeadSource: '新媒体集客',
    followStatus: '暂缓',
    followCount: 2
  }
];

const opsBatchMockData = opsBatchManualMockData;

/* 批量下发-AI外呼 26项标准全量业务字段模拟数据 */
let opsBatchAiSelectedKeys = [];
let opsBatchAiAdvancedFilterExpanded = false;

const opsBatchAiMockData = [
  {
    index: 1,
    taskCode: 'AI20260916001',
    leadCode: 'CLUE1883735719',
    customerName: '张敏华',
    phone: '13812345678',
    intentSeries: '2026款探陆',
    latestSeries: '探陆 旗舰版',
    store: '广州东风日产天河店',
    callType: 'AI外呼',
    latestLeadStatus: '培育中',
    firstLeadStatus: '已回访',
    initialLeadStatus: '待分配',
    latestLevel: 'H',
    channelR: 'R6-总部新媒体',
    scMediaName: '抖音信息流广告',
    scProjectName: '秋季新能源超级品牌季',
    scLandingPlatform: '官方快闪留资页',
    smartCode: 'SMART-AI-0089',
    abortAiTaskStatus: '未中止',
    receiveTime: '2026-09-16 09:31:15',
    aiCallTag: '高意向-预约试驾',
    abnormalReason: '-',
    latestBatchStatus: '待下发',
    latestBatchTime: '-',
    unconnectedScene: '无',
    batchSystemStatus: '正常就绪'
  },
  {
    index: 2,
    taskCode: 'AI20260916002',
    leadCode: 'CLUE1883735720',
    customerName: '李思涵',
    phone: '15988889999',
    intentSeries: 'N6',
    latestSeries: 'N6 智驾版',
    store: '上海东风日产浦东店',
    callType: 'AI回访',
    latestLeadStatus: '已下发',
    firstLeadStatus: '新分配',
    initialLeadStatus: '培育中',
    latestLevel: 'A',
    channelR: 'R1-官网预约',
    scMediaName: '百度SEM品牌专区',
    scProjectName: '纯电N6科技预订季',
    scLandingPlatform: '日产官网直达页',
    smartCode: 'SMART-AI-0012',
    abortAiTaskStatus: '未中止',
    receiveTime: '2026-09-16 10:16:02',
    aiCallTag: '已接通-邀约成功',
    abnormalReason: '-',
    latestBatchStatus: '已下发',
    latestBatchTime: '2026-09-16 11:20:00',
    unconnectedScene: '无',
    batchSystemStatus: '已同步完成'
  },
  {
    index: 3,
    taskCode: 'AI20260916003',
    leadCode: 'CLUE1883735721',
    customerName: '王振华',
    phone: '18677776666',
    intentSeries: 'N7',
    latestSeries: 'N7 旗舰款',
    store: '北京东风日产朝阳店',
    callType: 'AI外呼',
    latestLeadStatus: '待分配',
    firstLeadStatus: '外呼未接',
    initialLeadStatus: '待分配',
    latestLevel: 'B',
    channelR: 'R3-车展留资',
    scMediaName: '北京国际车展展台',
    scProjectName: '2026智享纯电新体验',
    scLandingPlatform: '展台微信二维码留资',
    smartCode: 'SMART-AI-0056',
    abortAiTaskStatus: '规则中止',
    receiveTime: '2026-09-16 11:02:10',
    aiCallTag: '未接通-忙音',
    abnormalReason: '专营店接单配额超限(DF403)',
    latestBatchStatus: '下发失败',
    latestBatchTime: '2026-09-16 11:45:00',
    unconnectedScene: '连续2次忙音',
    batchSystemStatus: '排队重试中'
  },
  {
    index: 4,
    taskCode: 'AI20260916004',
    leadCode: 'CLUE1883735722',
    customerName: '赵晨阳',
    phone: '13566665555',
    intentSeries: 'NX8',
    latestSeries: 'NX8 豪华版',
    store: '深圳东风日产福田店',
    callType: '批量AI直呼',
    latestLeadStatus: '培育中',
    firstLeadStatus: '新分配',
    initialLeadStatus: '培育中',
    latestLevel: 'H',
    channelR: 'R2-垂媒引流',
    scMediaName: '汽车之家车系页',
    scProjectName: '大五座SUV选购专场',
    scLandingPlatform: '汽车之家APP活动弹窗',
    smartCode: 'SMART-AI-0034',
    abortAiTaskStatus: '未中止',
    receiveTime: '2026-09-16 13:21:05',
    aiCallTag: '高意向-对比竞品',
    abnormalReason: '-',
    latestBatchStatus: '下发中',
    latestBatchTime: '2026-09-16 14:00:00',
    unconnectedScene: '无',
    batchSystemStatus: '传输中'
  },
  {
    index: 5,
    taskCode: 'AI20260916005',
    leadCode: 'CLUE1883735723',
    customerName: '陈丽雯',
    phone: '13911112222',
    intentSeries: '天籁',
    latestSeries: '天籁 2.0T尊享版',
    store: '成都东风日产高新店',
    callType: 'AI外呼',
    latestLeadStatus: '待跟进',
    firstLeadStatus: '新分配',
    initialLeadStatus: '待分配',
    latestLevel: 'C',
    channelR: 'R6-总部新媒体',
    scMediaName: '快手短视频留资',
    scProjectName: '舒适旗舰限时置换礼',
    scLandingPlatform: '快手信息流聚合页',
    smartCode: 'SMART-AI-0091',
    abortAiTaskStatus: '未中止',
    receiveTime: '2026-09-16 14:46:12',
    aiCallTag: '未接通-无人接听',
    abnormalReason: '专营店服务区域不匹配',
    latestBatchStatus: '待下发',
    latestBatchTime: '-',
    unconnectedScene: '首次无人接听转预外呼',
    batchSystemStatus: '待重新触发'
  }
];

function renderOpsBatchDispatchPage() {
  const container = document.getElementById('opsBatchDispatchPage');
  if (!container) return;

  if (opsBatchActiveTab === '2') {
    return renderOpsBatchAiDispatchPage(container);
  }

  const data = opsBatchManualMockData;
  const selectedCount = opsBatchSelectedKeys.length;

  container.innerHTML = `
    <div class="mw-report-container" style="padding:16px;">
      <!-- 子 Tab 导航栏 -->
      <nav class="mw-sub-tabs" style="display:flex; gap:8px; border-bottom:1px solid #e2e8f0; margin-bottom:16px; padding-bottom:12px;">
        <button type="button" class="btn-sub-tab ${opsBatchActiveTab==='1'?'active':''}" 
                style="padding:8px 18px; border:none; background:${opsBatchActiveTab==='1'?'#2563eb':'#f8fafc'}; color:${opsBatchActiveTab==='1'?'#fff':'#475569'}; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsBatchActiveTab='1'; renderOpsBatchDispatchPage();">批量下发 - 人工客服</button>
        <button type="button" class="btn-sub-tab ${opsBatchActiveTab==='2'?'active':''}" 
                style="padding:8px 18px; border:none; background:${opsBatchActiveTab==='2'?'#2563eb':'#f8fafc'}; color:${opsBatchActiveTab==='2'?'#fff':'#475569'}; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsBatchActiveTab='2'; renderOpsBatchDispatchPage();">批量下发 - AI外呼</button>
      </nav>

      <!-- 5大核心下发业务指标汇总卡片 -->
      <section class="mw-report-summary" style="display:grid; grid-template-columns:repeat(5, 1fr); gap:16px; margin-bottom:16px;">
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:12px; color:#64748b; margin-bottom:4px;">待下发线索总数</div>
          <div style="font-size:22px; font-weight:700; color:#2563eb;">1,286 <span style="font-size:12px; font-weight:normal; color:#64748b;">条</span></div>
          <div style="font-size:11px; color:#059669; margin-top:4px;">H/A级高意向占 68.5%</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:12px; color:#64748b; margin-bottom:4px;">今日已下发总数</div>
          <div style="font-size:22px; font-weight:700; color:#059669;">432 <span style="font-size:12px; font-weight:normal; color:#64748b;">条</span></div>
          <div style="font-size:11px; color:#64748b; margin-top:4px;">成功率 98.6%</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:12px; color:#64748b; margin-bottom:4px;">专营店接单确认率</div>
          <div style="font-size:22px; font-weight:700; color:#0891b2;">92.4%</div>
          <div style="font-size:11px; color:#059669; margin-top:4px;">环比昨日 +2.8%</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:12px; color:#64748b; margin-bottom:4px;">平均下发处理时效</div>
          <div style="font-size:22px; font-weight:700; color:#7c3aed;">14.5 <span style="font-size:12px; font-weight:normal; color:#64748b;">分钟</span></div>
          <div style="font-size:11px; color:#64748b; margin-top:4px;">优于标准SLA(30分)</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:12px; color:#64748b; margin-bottom:4px;">下发后试驾邀约率</div>
          <div style="font-size:22px; font-weight:700; color:#ea580c;">36.8%</div>
          <div style="font-size:11px; color:#059669; margin-top:4px;">达成既定培育考核线</div>
        </div>
      </section>

      <!-- 批量下发-人工客服 筛选查询条件 (严格对齐 30 项业务筛选字段：前12项基础 + 后18项高级可折叠) -->
      <section class="mw-report-filter-card" style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; margin-bottom:16px; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:12px 16px;">
          <!-- 第 1 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            任务编码
            <input class="form-input" id="opsBatchFilterTaskCode" placeholder="请输入任务编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            培育线索编码
            <input class="form-input" id="opsBatchFilterLeadCode" placeholder="请输入培育线索编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            客户姓名
            <input class="form-input" id="opsBatchFilterCustName" placeholder="请输入客户姓名" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            联系电话
            <input class="form-input" id="opsBatchFilterPhone" placeholder="请输入联系电话" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
          </label>

          <!-- 第 2 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            意向车系
            <select class="form-input" id="opsBatchFilterIntentSeries" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>2026款探陆</option>
              <option>N6</option>
              <option>N7</option>
              <option>NX8</option>
              <option>天籁</option>
              <option>轩逸</option>
              <option>逍客</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            最新留资车系
            <select class="form-input" id="opsBatchFilterLatestSeries" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>探陆 旗舰版</option>
              <option>N6 智驾版</option>
              <option>N7 旗舰款</option>
              <option>NX8 豪华版</option>
              <option>天籁 2.0T尊享版</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            意向专营店
            <select class="form-input" id="opsBatchFilterStore" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>广州东风日产天河店</option>
              <option>深圳东风日产福田店</option>
              <option>上海东风日产浦东店</option>
              <option>北京东风日产朝阳店</option>
              <option>成都东风日产高新店</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            最新线索状态
            <select class="form-input" id="opsBatchFilterLeadStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>培育中</option>
              <option>已下发</option>
              <option>待分配</option>
              <option>待跟进</option>
              <option>已战败</option>
            </select>
          </label>

          <!-- 第 3 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            首次线索状态
            <select class="form-input" id="opsBatchFilterFirstStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>新分配</option>
              <option>已回访</option>
              <option>外呼未接</option>
              <option>待分配</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            初始线索状态
            <select class="form-input" id="opsBatchFilterInitialStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>待分配</option>
              <option>培育中</option>
              <option>新线索</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            最新意向级别
            <select class="form-input" id="opsBatchFilterLevel" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>H级 (极高)</option>
              <option>A级 (高)</option>
              <option>B级 (中)</option>
              <option>C级 (低)</option>
              <option>F级 (战败/无效)</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            过滤无效专营店
            <select class="form-input" id="opsBatchFilterFilterInvalidStore" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option value="1">是 (仅有效专营店)</option>
              <option value="0">否 (包含已休眠/停业专营店)</option>
            </select>
          </label>
        </div>

        <!-- 高级筛选折叠区 (后 18 项：包含 R渠道、SC大项目、异常原因及非、接收时间、跟进次数等) -->
        <div id="opsBatchAdvancedFilterBox" style="display:${opsBatchAdvancedFilterExpanded ? 'grid' : 'none'}; grid-template-columns:repeat(4, 1fr); gap:12px 16px; margin-top:12px; padding-top:12px; border-top:1px dashed #e2e8f0;">
          <!-- 第 4 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            R渠道
            <select class="form-input" id="opsBatchFilterChannelR" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>R1-官网预约</option>
              <option>R2-垂媒引流</option>
              <option>R3-车展留资</option>
              <option>R6-总部新媒体</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            SC媒体名称
            <select class="form-input" id="opsBatchFilterScMedia" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>抖音信息流广告</option>
              <option>百度SEM品牌专区</option>
              <option>腾讯微信广告</option>
              <option>快手短视频留资</option>
              <option>汽车之家车系页</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            SC大项目名
            <select class="form-input" id="opsBatchFilterScProject" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>秋季新能源超级品牌季</option>
              <option>纯电N6科技预订季</option>
              <option>2026智享纯电新体验</option>
              <option>大五座SUV选购专场</option>
              <option>舒适旗舰限时置换礼</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            SC落地平台
            <select class="form-input" id="opsBatchFilterScPlatform" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>官方快闪留资页</option>
              <option>日产官网直达页</option>
              <option>展台微信二维码留资</option>
              <option>汽车之家APP活动弹窗</option>
              <option>快手信息流聚合页</option>
            </select>
          </label>

          <!-- 第 5 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            smartCode
            <input class="form-input" id="opsBatchFilterSmartCode" placeholder="请输入smartCode代码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            最新回访结果
            <select class="form-input" id="opsBatchFilterVisitResult" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>预约试驾</option>
              <option>意向强烈</option>
              <option>继续跟进</option>
              <option>对比竞品</option>
              <option>暂无意向</option>
              <option>暂缓跟进</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            最新接触状态
            <select class="form-input" id="opsBatchFilterContactStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>已接通</option>
              <option>无人接听</option>
              <option>忙音挂断</option>
              <option>客户拒接</option>
              <option>空号/停机</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            异常原因
            <select class="form-input" id="opsBatchFilterAbnormalReason" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>专营店接单配额超限(DF403)</option>
              <option>专营店服务区域不匹配</option>
              <option>电话号码格式错误</option>
              <option>重复下发冲突</option>
              <option>专营店未配置坐席</option>
            </select>
          </label>

          <!-- 第 6 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            异常原因非
            <select class="form-input" id="opsBatchFilterAbnormalReasonNot" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择排除的异常原因</option>
              <option>专营店接单配额超限(DF403)</option>
              <option>专营店服务区域不匹配</option>
              <option>电话号码格式错误</option>
              <option>重复下发冲突</option>
              <option>专营店未配置坐席</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            最新批量下发状态
            <select class="form-input" id="opsBatchFilterBatchStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>待下发</option>
              <option>下发中</option>
              <option>已下发</option>
              <option>下发失败</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            坐席账号
            <select class="form-input" id="opsBatchFilterAgentAccount" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>电销D组张敏</option>
              <option>电销A组李雷</option>
              <option>电销B组王五</option>
              <option>电销C组赵六</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            接收时间
            <div style="display:flex; gap:4px; align-items:center; margin-top:6px;">
              <input class="form-input" type="date" id="opsBatchFilterReceiveStart" value="2026-09-01" style="height:32px; font-size:12px; padding:2px 6px; flex:1;" />
              <span style="color:#94a3b8;">~</span>
              <input class="form-input" type="date" id="opsBatchFilterReceiveEnd" value="2026-09-16" style="height:32px; font-size:12px; padding:2px 6px; flex:1;" />
            </div>
          </label>

          <!-- 第 7 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            人工外呼无人接通场景
            <select class="form-input" id="opsBatchFilterUnconnectedScene" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>无</option>
              <option>首次无人接听转预外呼</option>
              <option>连续2次忙音</option>
              <option>关机占线</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            批量下发系统状态
            <select class="form-input" id="opsBatchFilterSystemStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>正常就绪</option>
              <option>已同步完成</option>
              <option>传输中</option>
              <option>排队重试中</option>
              <option>待重新触发</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            推送到预外呼状态
            <select class="form-input" id="opsBatchFilterPushStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>未推送</option>
              <option>推送中</option>
              <option>已推送</option>
              <option>无需推送</option>
              <option>推送失败</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            初始线索来源
            <select class="form-input" id="opsBatchFilterInitialSource" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>线上集客</option>
              <option>品牌官网</option>
              <option>线下活动</option>
              <option>垂媒线索</option>
              <option>新媒体集客</option>
            </select>
          </label>

          <!-- 第 8 行 (2项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            跟进状态
            <select class="form-input" id="opsBatchFilterFollowStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>跟进中</option>
              <option>已完成</option>
              <option>待跟进</option>
              <option>暂缓</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            跟进次数
            <input class="form-input" type="number" id="opsBatchFilterFollowCount" placeholder="请输入跟进次数" min="0" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
          </label>
        </div>

        <!-- 筛选操作按钮条 -->
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px;">
          <button type="button" id="opsBatchToggleAdvancedBtn" style="border:none; background:none; color:#2563eb; font-size:13px; cursor:pointer; font-weight:500;" onclick="toggleOpsBatchAdvancedFilter()">
            <span id="opsBatchAdvancedFilterText">${opsBatchAdvancedFilterExpanded ? '收起高级筛选 ▲' : '展开高级筛选 ▼'}</span>
          </button>
          <div style="display:flex; gap:8px;">
            <button type="button" style="height:32px; padding:0 18px; background:#fff; border:1px solid #d9d9d9; color:#1e293b; border-radius:4px; font-size:13px; cursor:pointer;" onclick="resetOpsBatchFilter()">重置</button>
            <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="applyOpsBatchFilter()">查询</button>
            <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="if(typeof showToast==='function') showToast('正在导出符合筛选条件的批量下发线索清单...', true);">批量导出数据</button>
            <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="renderOpsBatchDispatchPage()">刷新</button>
          </div>
        </div>
      </section>

      <!-- 批量下发操作工具栏与全量 34 列标准业务数据表格 -->
      <section class="mw-report-table-card" style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
        <div class="mw-report-table-toolbar" style="margin-bottom:12px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; gap:12px; align-items:center;">
            <button class="btn-blue-primary" type="button" style="padding:7px 18px; font-size:13px; display:flex; align-items:center; gap:6px;" onclick="openOpsBatchDispatchModal()">
              <span>⚡ 批量下发至专营店</span>
            </button>
            <button class="btn-outline-blue" type="button" style="padding:7px 16px; font-size:13px; display:flex; align-items:center; gap:6px;" onclick="openOpsBatchLogModal()">
              <span>📋 查看下发日志</span>
            </button>
            <span id="opsBatchSelectedCounter" style="font-size:13px; color:#475569; font-weight:500; background:#f8fafc; padding:4px 10px; border-radius:4px; border:1px solid #e2e8f0;">
              已勾选当前 <strong id="opsBatchSelectedCountNum" style="color:#2563eb;">${selectedCount}</strong> / ${data.length} 项线索
            </span>
          </div>
          <div style="display:flex; gap:8px;">
            <select class="form-input" style="height:30px; padding:2px 8px; font-size:12px;"><option>分配时间</option><option>最新跟进时间</option><option>最新批量下发时间</option></select>
            <select class="form-input" style="height:30px; padding:2px 8px; font-size:12px;"><option>降序</option><option>升序</option></select>
            <button class="btn-outline-blue" type="button" style="padding:4px 12px; font-size:12px;" onclick="if(typeof showToast==='function') showToast('当前已按34项核心字段完整呈现', true)">字段显示</button>
          </div>
        </div>

        <div class="mw-report-table-scroll" style="overflow-x:auto;">
          <!-- 批量下发-人工客服 表格：严格对齐 34 项标准业务字段 + 1项复选框列 + 1项操作列，共 36 列 -->
          <table class="mw-report-table" style="width:100%; border-collapse:collapse; font-size:12px; text-align:left; white-space:nowrap;">
            <thead>
              <tr style="background:#f1f5f9; border-bottom:1px solid #e2e8f0; color:#334155; font-weight:600;">
                <th style="padding:10px 8px; text-align:center;"><input type="checkbox" id="opsBatchMasterCheckbox" onchange="toggleAllOpsBatch(this)" ${selectedCount === data.length && data.length > 0 ? 'checked' : ''} /></th>
                <th style="padding:10px 8px;">序号</th>
                <th style="padding:10px 8px;">任务编码</th>
                <th style="padding:10px 8px;">培育线索编码</th>
                <th style="padding:10px 8px;">客户姓名</th>
                <th style="padding:10px 8px;">联系电话</th>
                <th style="padding:10px 8px;">意向车系</th>
                <th style="padding:10px 8px;">最新留资车系</th>
                <th style="padding:10px 8px;">意向专营店</th>
                <th style="padding:10px 8px;">任务类型</th>
                <th style="padding:10px 8px;">最新线索状态</th>
                <th style="padding:10px 8px;">首次线索状态</th>
                <th style="padding:10px 8px;">初始线索状态</th>
                <th style="padding:10px 8px;">最新意向级别</th>
                <th style="padding:10px 8px;">R渠道</th>
                <th style="padding:10px 8px;">SC媒体名称</th>
                <th style="padding:10px 8px;">SC大项目名</th>
                <th style="padding:10px 8px;">SC落地平台</th>
                <th style="padding:10px 8px;">smartCode</th>
                <th style="padding:10px 8px;">最新回访结果</th>
                <th style="padding:10px 8px;">最新接触状态</th>
                <th style="padding:10px 8px;">人工任务中止状态</th>
                <th style="padding:10px 8px;">分配时间</th>
                <th style="padding:10px 8px;">接收时间</th>
                <th style="padding:10px 8px;">最新跟进时间</th>
                <th style="padding:10px 8px;">异常原因</th>
                <th style="padding:10px 8px;">最新批量下发状态</th>
                <th style="padding:10px 8px;">最新批量下发时间</th>
                <th style="padding:10px 8px;">坐席账号</th>
                <th style="padding:10px 8px;">人工外呼无人接通场景</th>
                <th style="padding:10px 8px;">批量下发系统状态</th>
                <th style="padding:10px 8px;">推送到预外呼状态</th>
                <th style="padding:10px 8px;">初始线索来源</th>
                <th style="padding:10px 8px;">跟进状态</th>
                <th style="padding:10px 8px; text-align:right;">跟进次数</th>
                <th style="padding:10px 8px; text-align:center;">操作</th>
              </tr>
            </thead>
            <tbody>
              ${data.map(item => `
                <tr style="border-bottom:1px solid #f1f5f9; color:#334155; background:${opsBatchSelectedKeys.includes(item.index) ? '#f0fdf4' : 'transparent'};">
                  <td style="padding:10px 8px; text-align:center;">
                    <input type="checkbox" class="ops-batch-row-checkbox" value="${item.index}" ${opsBatchSelectedKeys.includes(item.index) ? 'checked' : ''} onchange="toggleOpsBatchRow(${item.index})" />
                  </td>
                  <td style="padding:10px 8px; color:#64748b;">${item.index}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#2563eb; font-weight:700;">${item.taskCode}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.leadCode}</td>
                  <td style="padding:10px 8px; font-weight:700; color:#0f172a;">${item.customerName}</td>
                  <td style="padding:10px 8px; font-family:monospace;">${item.phone}</td>
                  <td style="padding:10px 8px;">${item.intentSeries}</td>
                  <td style="padding:10px 8px; color:#475569;">${item.latestSeries}</td>
                  <td style="padding:10px 8px; font-weight:600; color:#0f172a;">${item.store}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#eff6ff; color:#1d4ed8; font-weight:500;">${item.taskType}</span>
                  </td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600; background:#dbeafe; color:#1e40af;">${item.latestLeadStatus}</span>
                  </td>
                  <td style="padding:10px 8px; color:#64748b;">${item.firstLeadStatus}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.initialLeadStatus}</td>
                  <td style="padding:10px 8px;">
                    <span style="display:inline-block; padding:2px 8px; border-radius:4px; font-size:11px; font-weight:700; background:${item.latestLevel==='H'?'#fee2e2':item.latestLevel==='A'?'#ffedd5':item.latestLevel==='B'?'#e0f2fe':'#f1f5f9'}; color:${item.latestLevel==='H'?'#b91c1c':item.latestLevel==='A'?'#c2410c':item.latestLevel==='B'?'#0369a1':'#475569'};">${item.latestLevel}级</span>
                  </td>
                  <td style="padding:10px 8px; color:#475569;">${item.channelR}</td>
                  <td style="padding:10px 8px;">${item.scMediaName}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.scProjectName}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.scLandingPlatform}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.smartCode}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.latestVisitResult.includes('试驾')?'#ecfdf5':item.latestVisitResult.includes('强烈')?'#fef2f2':'#f8fafc'}; color:${item.latestVisitResult.includes('试驾')?'#047857':item.latestVisitResult.includes('强烈')?'#b91c1c':'#334155'}; font-weight:600;">${item.latestVisitResult}</span>
                  </td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.latestContactStatus==='已接通'?'#dcfce7':item.latestContactStatus==='忙音挂断'?'#fee2e2':'#fef3c7'}; color:${item.latestContactStatus==='已接通'?'#166534':item.latestContactStatus==='忙音挂断'?'#991b1b':'#92400e'}; font-weight:600;">${item.latestContactStatus}</span>
                  </td>
                  <td style="padding:10px 8px; color:${item.manualTaskAbortStatus==='正常执行'?'#059669':'#b91c1c'}; font-weight:500;">${item.manualTaskAbortStatus}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.assignTime}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.receiveTime}</td>
                  <td style="padding:10px 8px; color:#0f172a;">${item.latestFollowTime}</td>
                  <td style="padding:10px 8px; color:${item.abnormalReason!=='-'?'#b91c1c':'#94a3b8'}; font-weight:${item.abnormalReason!=='-'?'600':'normal'};">${item.abnormalReason}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600; background:${item.latestBatchStatus==='已下发'?'#dcfce7':item.latestBatchStatus==='待下发'?'#fef3c7':item.latestBatchStatus==='下发中'?'#e0f2fe':'#fee2e2'}; color:${item.latestBatchStatus==='已下发'?'#166534':item.latestBatchStatus==='待下发'?'#92400e':item.latestBatchStatus==='下发中'?'#0369a1':'#991b1b'};">${item.latestBatchStatus}</span>
                  </td>
                  <td style="padding:10px 8px; color:#64748b;">${item.latestBatchTime}</td>
                  <td style="padding:10px 8px; font-weight:500; color:#334155;">${item.agentAccount}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.unconnectedScene}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#f1f5f9; color:#475569; font-weight:500;">${item.batchSystemStatus}</span>
                  </td>
                  <td style="padding:10px 8px; color:#64748b;">${item.pushPreCallStatus}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.initialLeadSource}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.followStatus==='已完成'?'#ecfdf5':item.followStatus==='跟进中'?'#eff6ff':'#f8fafc'}; color:${item.followStatus==='已完成'?'#047857':item.followStatus==='跟进中'?'#1d4ed8':'#475569'}; font-weight:500;">${item.followStatus}</span>
                  </td>
                  <td style="padding:10px 8px; text-align:right; font-weight:700; color:#0f172a; font-family:monospace;">${item.followCount}</td>
                  <td style="padding:10px 8px; white-space:nowrap; text-align:center;">
                    <button type="button" style="color:#2563eb; border:none; background:none; cursor:pointer; font-weight:700; margin-right:8px;" onclick="openOpsBatchDispatchModal('${item.taskCode}')">⚡ 手动下发</button>
                    <button type="button" style="color:#0f172a; border:none; background:none; cursor:pointer; font-weight:600;" onclick="openOpsBatchManualDetailModal(${item.index})">详情</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${renderOpsReportPagination(data.length)}
      </section>
    </div>
  `;
}

/* 切换批量下发高级筛选展开/折叠 */
function toggleOpsBatchAdvancedFilter() {
  opsBatchAdvancedFilterExpanded = !opsBatchAdvancedFilterExpanded;
  const box = document.getElementById('opsBatchAdvancedFilterBox');
  const text = document.getElementById('opsBatchAdvancedFilterText');
  if (box) box.style.display = opsBatchAdvancedFilterExpanded ? 'grid' : 'none';
  if (text) text.innerText = opsBatchAdvancedFilterExpanded ? '收起高级筛选 ▲' : '展开高级筛选 ▼';
}

/* 批量下发筛选应用 */
function applyOpsBatchFilter() {
  if (typeof showToast === 'function') {
    showToast('【批量下发-人工客服】筛选条件已更新，已按业务维度刷新清单', true);
  }
  renderOpsBatchDispatchPage();
}

/* 批量下发筛选重置 (完整重置全部 30 项业务筛选字段) */
function resetOpsBatchFilter() {
  const fields = [
    'opsBatchFilterTaskCode', 'opsBatchFilterLeadCode', 'opsBatchFilterCustName', 'opsBatchFilterPhone',
    'opsBatchFilterIntentSeries', 'opsBatchFilterLatestSeries', 'opsBatchFilterStore', 'opsBatchFilterLeadStatus',
    'opsBatchFilterFirstStatus', 'opsBatchFilterInitialStatus', 'opsBatchFilterLevel', 'opsBatchFilterFilterInvalidStore',
    'opsBatchFilterChannelR', 'opsBatchFilterScMedia', 'opsBatchFilterScProject', 'opsBatchFilterScPlatform',
    'opsBatchFilterSmartCode', 'opsBatchFilterVisitResult', 'opsBatchFilterContactStatus', 'opsBatchFilterAbnormalReason',
    'opsBatchFilterAbnormalReasonNot', 'opsBatchFilterBatchStatus', 'opsBatchFilterAgentAccount',
    'opsBatchFilterUnconnectedScene', 'opsBatchFilterSystemStatus', 'opsBatchFilterPushStatus',
    'opsBatchFilterInitialSource', 'opsBatchFilterFollowStatus', 'opsBatchFilterFollowCount'
  ];
  fields.forEach(f => {
    const el = document.getElementById(f);
    if (el) el.value = '';
  });
  const recStart = document.getElementById('opsBatchFilterReceiveStart');
  if (recStart) recStart.value = '2026-09-01';
  const recEnd = document.getElementById('opsBatchFilterReceiveEnd');
  if (recEnd) recEnd.value = '2026-09-16';

  if (typeof showToast === 'function') {
    showToast('批量下发 30 项筛选条件已重置为默认', true);
  }
  renderOpsBatchDispatchPage();
}

/* 全选/反选操作 */
function toggleAllOpsBatch(masterCheckbox) {
  if (masterCheckbox.checked) {
    opsBatchSelectedKeys = opsBatchManualMockData.map(d => d.index);
  } else {
    opsBatchSelectedKeys = [];
  }
  renderOpsBatchDispatchPage();
}

/* 单行勾选/取消 */
function toggleOpsBatchRow(id) {
  const idx = opsBatchSelectedKeys.indexOf(id);
  if (idx > -1) {
    opsBatchSelectedKeys.splice(idx, 1);
  } else {
    opsBatchSelectedKeys.push(id);
  }
  renderOpsBatchDispatchPage();
}

/* 查看 34 个字段完整线索详情弹窗 */
function openOpsBatchManualDetailModal(id) {
  const item = opsBatchManualMockData.find(d => d.index === id) || opsBatchManualMockData[0];
  let modal = document.getElementById('opsBatchDetailModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'opsBatchDetailModal';
    modal.className = 'modal-backdrop';
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div style="background:#fff; width:820px; max-width:95vw; border-radius:14px; padding:24px; box-shadow:0 20px 40px rgba(0,0,0,0.2); margin:5vh auto; max-height:90vh; overflow-y:auto;">
      <div style="font-size:16px; font-weight:800; margin-bottom:16px; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
        <span style="display:flex; align-items:center; gap:8px;">
          <span>📋 批量下发线索详情</span>
          <span style="font-family:monospace; color:#2563eb; font-size:14px;">${item.taskCode}</span>
          <span style="padding:2px 8px; border-radius:4px; font-size:11px; background:#dbeafe; color:#1e40af;">${item.latestBatchStatus}</span>
        </span>
        <button style="border:none; background:none; font-size:18px; cursor:pointer;" onclick="document.getElementById('opsBatchDetailModal').classList.remove('show')">✕</button>
      </div>

      <div style="display:flex; flex-direction:column; gap:16px;">
        <!-- 分组 1: 客户与线索基础属性 -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px;">
          <h5 style="margin:0 0 10px 0; font-size:13px; font-weight:700; color:#1e293b;">1. 客户与线索基础属性</h5>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px 12px; font-size:12px;">
            <div><span style="color:#64748b;">客户姓名：</span><strong style="color:#0f172a;">${item.customerName}</strong></div>
            <div><span style="color:#64748b;">联系电话：</span><strong style="font-family:monospace; color:#0f172a;">${item.phone}</strong></div>
            <div><span style="color:#64748b;">培育线索编码：</span><span style="font-family:monospace;">${item.leadCode}</span></div>
            <div><span style="color:#64748b;">初始线索来源：</span><span>${item.initialLeadSource}</span></div>
            <div><span style="color:#64748b;">R渠道：</span><span>${item.channelR}</span></div>
            <div><span style="color:#64748b;">smartCode：</span><span style="font-family:monospace;">${item.smartCode}</span></div>
          </div>
        </div>

        <!-- 分组 2: 车型意向与留资专营店 -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px;">
          <h5 style="margin:0 0 10px 0; font-size:13px; font-weight:700; color:#1e293b;">2. 车型意向与推广平台</h5>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px 12px; font-size:12px;">
            <div><span style="color:#64748b;">意向车系：</span><strong>${item.intentSeries}</strong></div>
            <div><span style="color:#64748b;">最新留资车系：</span><strong>${item.latestSeries}</strong></div>
            <div><span style="color:#64748b;">意向专营店：</span><strong style="color:#2563eb;">${item.store}</strong></div>
            <div><span style="color:#64748b;">SC媒体名称：</span><span>${item.scMediaName}</span></div>
            <div><span style="color:#64748b;">SC大项目名：</span><span>${item.scProjectName}</span></div>
            <div><span style="color:#64748b;">SC落地平台：</span><span>${item.scLandingPlatform}</span></div>
          </div>
        </div>

        <!-- 分组 3: 培育跟进与接触状态 -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px;">
          <h5 style="margin:0 0 10px 0; font-size:13px; font-weight:700; color:#1e293b;">3. 培育跟进与接触状态</h5>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px 12px; font-size:12px;">
            <div><span style="color:#64748b;">任务类型：</span><span>${item.taskType}</span></div>
            <div><span style="color:#64748b;">跟进状态：</span><strong>${item.followStatus}</strong></div>
            <div><span style="color:#64748b;">跟进次数：</span><strong>${item.followCount} 次</strong></div>
            <div><span style="color:#64748b;">最新接触状态：</span><strong style="color:#059669;">${item.latestContactStatus}</strong></div>
            <div><span style="color:#64748b;">最新回访结果：</span><strong style="color:#2563eb;">${item.latestVisitResult}</strong></div>
            <div><span style="color:#64748b;">人工任务中止状态：</span><span>${item.manualTaskAbortStatus}</span></div>
            <div><span style="color:#64748b;">人工外呼无人接通场景：</span><span>${item.unconnectedScene}</span></div>
            <div><span style="color:#64748b;">坐席账号：</span><span>${item.agentAccount}</span></div>
            <div><span style="color:#64748b;">推送到预外呼状态：</span><span>${item.pushPreCallStatus}</span></div>
          </div>
        </div>

        <!-- 分组 4: 下发流转与时效轨迹 -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px;">
          <h5 style="margin:0 0 10px 0; font-size:13px; font-weight:700; color:#1e293b;">4. 批量下发流转与时效轨迹</h5>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px 12px; font-size:12px;">
            <div><span style="color:#64748b;">最新批量下发状态：</span><strong style="color:#2563eb;">${item.latestBatchStatus}</strong></div>
            <div><span style="color:#64748b;">批量下发系统状态：</span><span>${item.batchSystemStatus}</span></div>
            <div><span style="color:#64748b;">异常原因：</span><span style="color:${item.abnormalReason!=='-'?'#b91c1c':'#64748b'};">${item.abnormalReason}</span></div>
            <div><span style="color:#64748b;">首次线索状态：</span><span>${item.firstLeadStatus}</span></div>
            <div><span style="color:#64748b;">初始线索状态：</span><span>${item.initialLeadStatus}</span></div>
            <div><span style="color:#64748b;">最新线索状态：</span><span>${item.latestLeadStatus}</span></div>
            <div><span style="color:#64748b;">最新意向级别：</span><strong style="color:#b91c1c;">${item.latestLevel}级</strong></div>
            <div><span style="color:#64748b;">分配时间：</span><span>${item.assignTime}</span></div>
            <div><span style="color:#64748b;">接收时间：</span><span>${item.receiveTime}</span></div>
            <div><span style="color:#64748b;">最新跟进时间：</span><span>${item.latestFollowTime}</span></div>
            <div><span style="color:#64748b;">最新批量下发时间：</span><span>${item.latestBatchTime}</span></div>
          </div>
        </div>
      </div>

      <div style="margin-top:20px; display:flex; justify-content:flex-end; gap:10px;">
        <button class="btn-secondary" type="button" onclick="document.getElementById('opsBatchDetailModal').classList.remove('show')">关闭</button>
        <button class="btn-blue-primary" type="button" onclick="document.getElementById('opsBatchDetailModal').classList.remove('show'); openOpsBatchDispatchModal('${item.taskCode}')">⚡ 手动下发该线索</button>
      </div>
    </div>
  `;
}

/* ==================== 批量下发 - AI外呼 专用渲染模块 (26项业务字段 + 27项筛选查询字段) ==================== */
function renderOpsBatchAiDispatchPage(container) {
  const data = opsBatchAiMockData;
  const selectedCount = opsBatchAiSelectedKeys.length;

  container.innerHTML = `
    <div class="mw-report-container" style="padding:16px;">
      <!-- 子 Tab 导航栏 -->
      <nav class="mw-sub-tabs" style="display:flex; gap:8px; border-bottom:1px solid #e2e8f0; margin-bottom:16px; padding-bottom:12px;">
        <button type="button" class="btn-sub-tab" 
                style="padding:8px 18px; border:none; background:#f8fafc; color:#475569; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsBatchActiveTab='1'; renderOpsBatchDispatchPage();">批量下发 - 人工客服</button>
        <button type="button" class="btn-sub-tab active" 
                style="padding:8px 18px; border:none; background:#2563eb; color:#fff; font-weight:600; border-radius:6px; cursor:pointer; font-size:13px;" 
                onclick="opsBatchActiveTab='2'; renderOpsBatchDispatchPage();">批量下发 - AI外呼</button>
      </nav>

      <!-- 5大核心AI下发业务指标汇总卡片 -->
      <section class="mw-report-summary" style="display:grid; grid-template-columns:repeat(5, 1fr); gap:16px; margin-bottom:16px;">
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:12px; color:#64748b; margin-bottom:4px;">待下发AI线索总数</div>
          <div style="font-size:22px; font-weight:700; color:#2563eb;">2,418 <span style="font-size:12px; font-weight:normal; color:#64748b;">条</span></div>
          <div style="font-size:11px; color:#059669; margin-top:4px;">意向就绪度 72.4%</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:12px; color:#64748b; margin-bottom:4px;">今日AI外呼下发</div>
          <div style="font-size:22px; font-weight:700; color:#059669;">856 <span style="font-size:12px; font-weight:normal; color:#64748b;">条</span></div>
          <div style="font-size:11px; color:#64748b; margin-top:4px;">下发成功率 99.2%</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:12px; color:#64748b; margin-bottom:4px;">AI外呼接通率</div>
          <div style="font-size:22px; font-weight:700; color:#0891b2;">64.8%</div>
          <div style="font-size:11px; color:#059669; margin-top:4px;">有效通话时长 85s</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:12px; color:#64748b; margin-bottom:4px;">专营店自动接单率</div>
          <div style="font-size:22px; font-weight:700; color:#7c3aed;">94.1%</div>
          <div style="font-size:11px; color:#64748b; margin-top:4px;">平均流转时效 8.2m</div>
        </div>
        <div style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div style="font-size:12px; color:#64748b; margin-bottom:4px;">AI下发后到店试驾率</div>
          <div style="font-size:22px; font-weight:700; color:#ea580c;">29.5%</div>
          <div style="font-size:11px; color:#059669; margin-top:4px;">环比上周 +3.1%</div>
        </div>
      </section>

      <!-- 批量下发-AI外呼 筛选查询条件 (对齐 27 项业务筛选字段：前12项基础 + 后15项高级可折叠) -->
      <section class="mw-report-filter-card" style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; margin-bottom:16px; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:12px 16px;">
          <!-- 第 1 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            接收时间
            <div style="display:flex; gap:4px; align-items:center; margin-top:6px;">
              <input class="form-input" type="date" id="opsBatchAiFilterReceiveStart" value="2026-09-09" style="height:32px; font-size:12px; padding:2px 6px; flex:1;" />
              <span style="color:#94a3b8;">~</span>
              <input class="form-input" type="date" id="opsBatchAiFilterReceiveEnd" value="2026-09-16" style="height:32px; font-size:12px; padding:2px 6px; flex:1;" />
            </div>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            任务编码
            <input class="form-input" id="opsBatchAiFilterTaskCode" placeholder="请输入任务编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            培育线索编码
            <input class="form-input" id="opsBatchAiFilterLeadCode" placeholder="请输入培育线索编码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            最新通话状态
            <select class="form-input" id="opsBatchAiFilterCallStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>已接通</option>
              <option>无人接听</option>
              <option>忙音挂断</option>
              <option>客户拒接</option>
              <option>空号/停机</option>
            </select>
          </label>

          <!-- 第 2 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            客户姓名
            <input class="form-input" id="opsBatchAiFilterCustName" placeholder="请输入客户姓名" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            联系电话
            <input class="form-input" id="opsBatchAiFilterPhone" placeholder="请输入联系电话" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            意向车系
            <select class="form-input" id="opsBatchAiFilterIntentSeries" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>2026款探陆</option>
              <option>N6</option>
              <option>N7</option>
              <option>NX8</option>
              <option>天籁</option>
              <option>轩逸</option>
              <option>逍客</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            最新留资车系
            <select class="form-input" id="opsBatchAiFilterLatestSeries" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>探陆 旗舰版</option>
              <option>N6 智驾版</option>
              <option>N7 旗舰款</option>
              <option>NX8 豪华版</option>
              <option>天籁 2.0T尊享版</option>
            </select>
          </label>

          <!-- 第 3 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            意向专营店
            <select class="form-input" id="opsBatchAiFilterStore" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>广州东风日产天河店</option>
              <option>深圳东风日产福田店</option>
              <option>上海东风日产浦东店</option>
              <option>北京东风日产朝阳店</option>
              <option>成都东风日产高新店</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            外呼类型
            <select class="form-input" id="opsBatchAiFilterCallType" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>AI外呼</option>
              <option>AI回访</option>
              <option>预外呼</option>
              <option>批量AI直呼</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            最新线索状态
            <select class="form-input" id="opsBatchAiFilterLeadStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>培育中</option>
              <option>已下发</option>
              <option>待分配</option>
              <option>待跟进</option>
              <option>已战败</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            首次线索状态
            <select class="form-input" id="opsBatchAiFilterFirstStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>新分配</option>
              <option>已回访</option>
              <option>外呼未接</option>
              <option>待分配</option>
            </select>
          </label>
        </div>

        <!-- 高级筛选折叠区 (后 15 项，包含初始线索状态、无效专营店过滤、无容量满份额门店过滤等) -->
        <div id="opsBatchAiAdvancedFilterBox" style="display:${opsBatchAiAdvancedFilterExpanded ? 'grid' : 'none'}; grid-template-columns:repeat(4, 1fr); gap:12px 16px; margin-top:12px; padding-top:12px; border-top:1px dashed #e2e8f0;">
          <!-- 第 4 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            初始线索状态
            <select class="form-input" id="opsBatchAiFilterInitialStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>待分配</option>
              <option>培育中</option>
              <option>新线索</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            最新意向级别
            <select class="form-input" id="opsBatchAiFilterLevel" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>H级 (极高)</option>
              <option>A级 (高)</option>
              <option>B级 (中)</option>
              <option>C级 (低)</option>
              <option>F级 (战败/无效)</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            过滤无效专营店
            <select class="form-input" id="opsBatchAiFilterFilterInvalidStore" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option value="1">是 (仅有效专营店)</option>
              <option value="0">否 (包含已休眠/停业专营店)</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            R渠道
            <select class="form-input" id="opsBatchAiFilterChannelR" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>R1-官网预约</option>
              <option>R2-垂媒引流</option>
              <option>R3-车展留资</option>
              <option>R6-总部新媒体</option>
            </select>
          </label>

          <!-- 第 5 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            SC媒体名称
            <select class="form-input" id="opsBatchAiFilterScMedia" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>抖音信息流广告</option>
              <option>百度SEM品牌专区</option>
              <option>腾讯微信广告</option>
              <option>快手短视频留资</option>
              <option>汽车之家车系页</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            SC大项目名
            <select class="form-input" id="opsBatchAiFilterScProject" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>秋季新能源超级品牌季</option>
              <option>纯电N6科技预订季</option>
              <option>2026智享纯电新体验</option>
              <option>大五座SUV选购专场</option>
              <option>舒适旗舰限时置换礼</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            SC落地平台
            <select class="form-input" id="opsBatchAiFilterScPlatform" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>官方快闪留资页</option>
              <option>日产官网直达页</option>
              <option>展台微信二维码留资</option>
              <option>汽车之家APP活动弹窗</option>
              <option>快手信息流聚合页</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            smartCode
            <input class="form-input" id="opsBatchAiFilterSmartCode" placeholder="请输入smartCode代码" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px;" />
          </label>

          <!-- 第 6 行 (4项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            批量下发异常原因
            <select class="form-input" id="opsBatchAiFilterAbnormalReason" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>专营店接单配额超限(DF403)</option>
              <option>专营店服务区域不匹配</option>
              <option>专营店满额挂起</option>
              <option>电话号码格式错误</option>
              <option>重复下发冲突</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            最新批量下发状态
            <select class="form-input" id="opsBatchAiFilterBatchStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>待下发</option>
              <option>下发中</option>
              <option>已下发</option>
              <option>下发失败</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            过滤无容量满份额门店
            <select class="form-input" id="opsBatchAiFilterFilterFullStore" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option value="1">是 (自动过滤容量超限/满配额专营店)</option>
              <option value="0">否 (包含全部门店)</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            人工外呼无人接通场景
            <select class="form-input" id="opsBatchAiFilterUnconnectedScene" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>无</option>
              <option>首次无人接听转预外呼</option>
              <option>连续2次忙音</option>
              <option>关机占线</option>
            </select>
          </label>

          <!-- 第 7 行 (3项) -->
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            批量下发系统状态
            <select class="form-input" id="opsBatchAiFilterSystemStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>正常就绪</option>
              <option>已同步完成</option>
              <option>传输中</option>
              <option>排队重试中</option>
              <option>待重新触发</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            AI外呼标签接通状态
            <select class="form-input" id="opsBatchAiFilterAiTagStatus" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>高意向-预约试驾</option>
              <option>已接通-邀约成功</option>
              <option>高意向-对比竞品</option>
              <option>未接通-拒接</option>
              <option>未接通-忙音</option>
              <option>未接通-无人接听</option>
              <option>未接通-空号/停机</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; font-size:12px; color:#334155; font-weight:500;">
            初始线索来源
            <select class="form-input" id="opsBatchAiFilterInitialSource" style="margin-top:6px; height:32px; padding:4px 11px; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; background:#fff;">
              <option value="">请选择</option>
              <option>线上集客</option>
              <option>品牌官网</option>
              <option>线下活动</option>
              <option>垂媒线索</option>
              <option>新媒体集客</option>
            </select>
          </label>
        </div>

        <!-- 筛选操作按钮条 -->
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px;">
          <button type="button" id="opsBatchAiToggleAdvancedBtn" style="border:none; background:none; color:#2563eb; font-size:13px; cursor:pointer; font-weight:500;" onclick="toggleOpsBatchAiAdvancedFilter()">
            <span id="opsBatchAiAdvancedFilterText">${opsBatchAiAdvancedFilterExpanded ? '收起高级筛选 ▲' : '展开高级筛选 ▼'}</span>
          </button>
          <div style="display:flex; gap:8px;">
            <button type="button" style="height:32px; padding:0 18px; background:#fff; border:1px solid #d9d9d9; color:#1e293b; border-radius:4px; font-size:13px; cursor:pointer;" onclick="resetOpsBatchAiFilter()">重置</button>
            <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="applyOpsBatchAiFilter()">查询</button>
            <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="if(typeof showToast==='function') showToast('正在导出符合筛选条件的AI外呼下发线索清单...', true);">批量导出数据</button>
            <button type="button" style="height:32px; padding:0 18px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer; font-weight:500;" onclick="renderOpsBatchDispatchPage()">刷新</button>
          </div>
        </div>
      </section>

      <!-- 批量下发操作工具栏与全量 26 列标准业务数据表格 (共 28 列) -->
      <section class="mw-report-table-card" style="background:#fff; border-radius:10px; padding:16px; border:1px solid #e2e8f0; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
        <div class="mw-report-table-toolbar" style="margin-bottom:12px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; gap:12px; align-items:center;">
            <button class="btn-blue-primary" type="button" style="padding:7px 18px; font-size:13px; display:flex; align-items:center; gap:6px;" onclick="openOpsBatchDispatchModal()">
              <span>⚡ 批量下发至专营店</span>
            </button>
            <button class="btn-outline-blue" type="button" style="padding:7px 16px; font-size:13px; display:flex; align-items:center; gap:6px;" onclick="openOpsBatchLogModal()">
              <span>📋 查看下发日志</span>
            </button>
            <span id="opsBatchAiSelectedCounter" style="font-size:13px; color:#475569; font-weight:500; background:#f8fafc; padding:4px 10px; border-radius:4px; border:1px solid #e2e8f0;">
              已勾选当前 <strong id="opsBatchAiSelectedCountNum" style="color:#2563eb;">${selectedCount}</strong> / ${data.length} 项线索
            </span>
          </div>
          <div style="display:flex; gap:8px;">
            <select class="form-input" style="height:30px; padding:2px 8px; font-size:12px;"><option>接收时间</option><option>最新批量下发时间</option></select>
            <select class="form-input" style="height:30px; padding:2px 8px; font-size:12px;"><option>降序</option><option>升序</option></select>
            <button class="btn-outline-blue" type="button" style="padding:4px 12px; font-size:12px;" onclick="if(typeof showToast==='function') showToast('当前已按26项AI外呼核心字段完整呈现', true)">字段显示</button>
          </div>
        </div>

        <div class="mw-report-table-scroll" style="overflow-x:auto;">
          <!-- 批量下发-AI外呼 表格：严格对齐 26 项标准业务字段 + 1项复选框列 + 1项操作列，共 28 列 -->
          <table class="mw-report-table" style="width:100%; border-collapse:collapse; font-size:12px; text-align:left; white-space:nowrap;">
            <thead>
              <tr style="background:#f1f5f9; border-bottom:1px solid #e2e8f0; color:#334155; font-weight:600;">
                <th style="padding:10px 8px; text-align:center;"><input type="checkbox" id="opsBatchAiMasterCheckbox" onchange="toggleAllOpsBatchAi(this)" ${selectedCount === data.length && data.length > 0 ? 'checked' : ''} /></th>
                <th style="padding:10px 8px;">序号</th>
                <th style="padding:10px 8px;">任务编码</th>
                <th style="padding:10px 8px;">培育线索编码</th>
                <th style="padding:10px 8px;">客户姓名</th>
                <th style="padding:10px 8px;">联系电话</th>
                <th style="padding:10px 8px;">意向车系</th>
                <th style="padding:10px 8px;">最新留资车系</th>
                <th style="padding:10px 8px;">意向专营店</th>
                <th style="padding:10px 8px;">外呼类型</th>
                <th style="padding:10px 8px;">最新线索状态</th>
                <th style="padding:10px 8px;">首次线索状态</th>
                <th style="padding:10px 8px;">初始线索状态</th>
                <th style="padding:10px 8px;">最新意向级别</th>
                <th style="padding:10px 8px;">R渠道</th>
                <th style="padding:10px 8px;">SC媒体名称</th>
                <th style="padding:10px 8px;">SC大项目名</th>
                <th style="padding:10px 8px;">SC落地平台</th>
                <th style="padding:10px 8px;">smartCode</th>
                <th style="padding:10px 8px;">中止AI外呼任务</th>
                <th style="padding:10px 8px;">接收时间</th>
                <th style="padding:10px 8px;">AI外呼标签</th>
                <th style="padding:10px 8px;">批量下发异常原因</th>
                <th style="padding:10px 8px;">最新批量下发状态</th>
                <th style="padding:10px 8px;">最新批量下发时间</th>
                <th style="padding:10px 8px;">人工外呼无人接通场景</th>
                <th style="padding:10px 8px;">批量下发系统状态</th>
                <th style="padding:10px 8px; text-align:center;">操作</th>
              </tr>
            </thead>
            <tbody>
              ${data.map(item => `
                <tr style="border-bottom:1px solid #f1f5f9; color:#334155; background:${opsBatchAiSelectedKeys.includes(item.index) ? '#f0fdf4' : 'transparent'};">
                  <td style="padding:10px 8px; text-align:center;">
                    <input type="checkbox" class="ops-batch-ai-row-checkbox" value="${item.index}" ${opsBatchAiSelectedKeys.includes(item.index) ? 'checked' : ''} onchange="toggleOpsBatchAiRow(${item.index})" />
                  </td>
                  <td style="padding:10px 8px; color:#64748b;">${item.index}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#2563eb; font-weight:700;">${item.taskCode}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.leadCode}</td>
                  <td style="padding:10px 8px; font-weight:700; color:#0f172a;">${item.customerName}</td>
                  <td style="padding:10px 8px; font-family:monospace;">${item.phone}</td>
                  <td style="padding:10px 8px;">${item.intentSeries}</td>
                  <td style="padding:10px 8px; color:#475569;">${item.latestSeries}</td>
                  <td style="padding:10px 8px; font-weight:600; color:#0f172a;">${item.store}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#eff6ff; color:#1d4ed8; font-weight:500;">${item.callType}</span>
                  </td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600; background:#dbeafe; color:#1e40af;">${item.latestLeadStatus}</span>
                  </td>
                  <td style="padding:10px 8px; color:#64748b;">${item.firstLeadStatus}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.initialLeadStatus}</td>
                  <td style="padding:10px 8px;">
                    <span style="display:inline-block; padding:2px 8px; border-radius:4px; font-size:11px; font-weight:700; background:${item.latestLevel==='H'?'#fee2e2':item.latestLevel==='A'?'#ffedd5':item.latestLevel==='B'?'#e0f2fe':'#f1f5f9'}; color:${item.latestLevel==='H'?'#b91c1c':item.latestLevel==='A'?'#c2410c':item.latestLevel==='B'?'#0369a1':'#475569'};">${item.latestLevel}级</span>
                  </td>
                  <td style="padding:10px 8px; color:#475569;">${item.channelR}</td>
                  <td style="padding:10px 8px;">${item.scMediaName}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.scProjectName}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.scLandingPlatform}</td>
                  <td style="padding:10px 8px; font-family:monospace; color:#475569;">${item.smartCode}</td>
                  <td style="padding:10px 8px; color:${item.abortAiTaskStatus==='未中止'?'#059669':'#b91c1c'}; font-weight:500;">${item.abortAiTaskStatus}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.receiveTime}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:${item.aiCallTag.includes('高意向')?'#ecfdf5':item.aiCallTag.includes('邀约')?'#eff6ff':item.aiCallTag.includes('拒接')?'#fee2e2':'#f8fafc'}; color:${item.aiCallTag.includes('高意向')?'#047857':item.aiCallTag.includes('邀约')?'#1d4ed8':item.aiCallTag.includes('拒接')?'#b91c1c':'#334155'}; font-weight:600;">${item.aiCallTag}</span>
                  </td>
                  <td style="padding:10px 8px; color:${item.abnormalReason!=='-'?'#b91c1c':'#94a3b8'}; font-weight:${item.abnormalReason!=='-'?'600':'normal'};">${item.abnormalReason}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600; background:${item.latestBatchStatus==='已下发'?'#dcfce7':item.latestBatchStatus==='待下发'?'#fef3c7':item.latestBatchStatus==='下发中'?'#e0f2fe':'#fee2e2'}; color:${item.latestBatchStatus==='已下发'?'#166534':item.latestBatchStatus==='待下发'?'#92400e':item.latestBatchStatus==='下发中'?'#0369a1':'#991b1b'};">${item.latestBatchStatus}</span>
                  </td>
                  <td style="padding:10px 8px; color:#64748b;">${item.latestBatchTime}</td>
                  <td style="padding:10px 8px; color:#64748b;">${item.unconnectedScene}</td>
                  <td style="padding:10px 8px;">
                    <span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#f1f5f9; color:#475569; font-weight:500;">${item.batchSystemStatus}</span>
                  </td>
                  <td style="padding:10px 8px; white-space:nowrap; text-align:center;">
                    <button type="button" style="color:#2563eb; border:none; background:none; cursor:pointer; font-weight:700; margin-right:8px;" onclick="openOpsBatchDispatchModal('${item.taskCode}')">⚡ 手动下发</button>
                    <button type="button" style="color:#0f172a; border:none; background:none; cursor:pointer; font-weight:600;" onclick="openOpsBatchAiDetailModal(${item.index})">详情</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${renderOpsReportPagination(data.length)}
      </section>
    </div>
  `;
}

/* 切换批量下发-AI外呼高级筛选展开/折叠 */
function toggleOpsBatchAiAdvancedFilter() {
  opsBatchAiAdvancedFilterExpanded = !opsBatchAiAdvancedFilterExpanded;
  const box = document.getElementById('opsBatchAiAdvancedFilterBox');
  const text = document.getElementById('opsBatchAiAdvancedFilterText');
  if (box) box.style.display = opsBatchAiAdvancedFilterExpanded ? 'grid' : 'none';
  if (text) text.innerText = opsBatchAiAdvancedFilterExpanded ? '收起高级筛选 ▲' : '展开高级筛选 ▼';
}

/* 批量下发-AI外呼筛选应用 */
function applyOpsBatchAiFilter() {
  if (typeof showToast === 'function') {
    showToast('【批量下发-AI外呼】筛选条件已更新，已按通话与下发状态刷新清单', true);
  }
  renderOpsBatchDispatchPage();
}

/* 批量下发-AI外呼筛选重置 (重置全部 27 项字段) */
function resetOpsBatchAiFilter() {
  const fields = [
    'opsBatchAiFilterTaskCode', 'opsBatchAiFilterLeadCode', 'opsBatchAiFilterCallStatus', 'opsBatchAiFilterCustName',
    'opsBatchAiFilterPhone', 'opsBatchAiFilterIntentSeries', 'opsBatchAiFilterLatestSeries', 'opsBatchAiFilterStore',
    'opsBatchAiFilterCallType', 'opsBatchAiFilterLeadStatus', 'opsBatchAiFilterFirstStatus', 'opsBatchAiFilterInitialStatus',
    'opsBatchAiFilterLevel', 'opsBatchAiFilterFilterInvalidStore', 'opsBatchAiFilterChannelR', 'opsBatchAiFilterScMedia',
    'opsBatchAiFilterScProject', 'opsBatchAiFilterScPlatform', 'opsBatchAiFilterSmartCode', 'opsBatchAiFilterAbnormalReason',
    'opsBatchAiFilterBatchStatus', 'opsBatchAiFilterFilterFullStore', 'opsBatchAiFilterUnconnectedScene',
    'opsBatchAiFilterSystemStatus', 'opsBatchAiFilterAiTagStatus', 'opsBatchAiFilterInitialSource'
  ];
  fields.forEach(f => {
    const el = document.getElementById(f);
    if (el) el.value = '';
  });
  const recStart = document.getElementById('opsBatchAiFilterReceiveStart');
  if (recStart) recStart.value = '2026-09-09';
  const recEnd = document.getElementById('opsBatchAiFilterReceiveEnd');
  if (recEnd) recEnd.value = '2026-09-16';

  if (typeof showToast === 'function') {
    showToast('批量下发-AI外呼 27项筛选条件已重置为默认', true);
  }
  renderOpsBatchDispatchPage();
}

/* AI外呼全选/反选操作 */
function toggleAllOpsBatchAi(masterCheckbox) {
  if (masterCheckbox.checked) {
    opsBatchAiSelectedKeys = opsBatchAiMockData.map(d => d.index);
  } else {
    opsBatchAiSelectedKeys = [];
  }
  renderOpsBatchDispatchPage();
}

/* AI外呼单行勾选/取消 */
function toggleOpsBatchAiRow(id) {
  const idx = opsBatchAiSelectedKeys.indexOf(id);
  if (idx > -1) {
    opsBatchAiSelectedKeys.splice(idx, 1);
  } else {
    opsBatchAiSelectedKeys.push(id);
  }
  renderOpsBatchDispatchPage();
}

/* 查看 26 个字段完整AI外呼线索详情弹窗 */
function openOpsBatchAiDetailModal(id) {
  const item = opsBatchAiMockData.find(d => d.index === id) || opsBatchAiMockData[0];
  let modal = document.getElementById('opsBatchAiDetailModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'opsBatchAiDetailModal';
    modal.className = 'modal-backdrop';
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div style="background:#fff; width:820px; max-width:95vw; border-radius:14px; padding:24px; box-shadow:0 20px 40px rgba(0,0,0,0.2); margin:5vh auto; max-height:90vh; overflow-y:auto;">
      <div style="font-size:16px; font-weight:800; margin-bottom:16px; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
        <span style="display:flex; align-items:center; gap:8px;">
          <span>🤖 批量下发-AI外呼线索详情</span>
          <span style="font-family:monospace; color:#2563eb; font-size:14px;">${item.taskCode}</span>
          <span style="padding:2px 8px; border-radius:4px; font-size:11px; background:#dbeafe; color:#1e40af;">${item.latestBatchStatus}</span>
        </span>
        <button style="border:none; background:none; font-size:18px; cursor:pointer;" onclick="document.getElementById('opsBatchAiDetailModal').classList.remove('show')">✕</button>
      </div>

      <div style="display:flex; flex-direction:column; gap:16px;">
        <!-- 分组 1: 客户与线索属性 -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px;">
          <h5 style="margin:0 0 10px 0; font-size:13px; font-weight:700; color:#1e293b;">1. 客户与线索属性</h5>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px 12px; font-size:12px;">
            <div><span style="color:#64748b;">客户姓名：</span><strong style="color:#0f172a;">${item.customerName}</strong></div>
            <div><span style="color:#64748b;">联系电话：</span><strong style="font-family:monospace; color:#0f172a;">${item.phone}</strong></div>
            <div><span style="color:#64748b;">培育线索编码：</span><span style="font-family:monospace;">${item.leadCode}</span></div>
            <div><span style="color:#64748b;">外呼类型：</span><strong style="color:#2563eb;">${item.callType}</strong></div>
            <div><span style="color:#64748b;">R渠道：</span><span>${item.channelR}</span></div>
            <div><span style="color:#64748b;">smartCode：</span><span style="font-family:monospace;">${item.smartCode}</span></div>
          </div>
        </div>

        <!-- 分组 2: 意向车系与渠道投放 -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px;">
          <h5 style="margin:0 0 10px 0; font-size:13px; font-weight:700; color:#1e293b;">2. 意向车系与渠道投放</h5>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px 12px; font-size:12px;">
            <div><span style="color:#64748b;">意向车系：</span><strong>${item.intentSeries}</strong></div>
            <div><span style="color:#64748b;">最新留资车系：</span><strong>${item.latestSeries}</strong></div>
            <div><span style="color:#64748b;">意向专营店：</span><strong style="color:#2563eb;">${item.store}</strong></div>
            <div><span style="color:#64748b;">SC媒体名称：</span><span>${item.scMediaName}</span></div>
            <div><span style="color:#64748b;">SC大项目名：</span><span>${item.scProjectName}</span></div>
            <div><span style="color:#64748b;">SC落地平台：</span><span>${item.scLandingPlatform}</span></div>
          </div>
        </div>

        <!-- 分组 3: AI外呼与无人接通场景 -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px;">
          <h5 style="margin:0 0 10px 0; font-size:13px; font-weight:700; color:#1e293b;">3. AI外呼与无人接通场景</h5>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px 12px; font-size:12px;">
            <div><span style="color:#64748b;">中止AI外呼任务：</span><strong style="color:${item.abortAiTaskStatus==='未中止'?'#059669':'#b91c1c'};">${item.abortAiTaskStatus}</strong></div>
            <div><span style="color:#64748b;">AI外呼标签：</span><span style="padding:2px 6px; border-radius:4px; font-size:11px; background:#eff6ff; color:#1d4ed8; font-weight:600;">${item.aiCallTag}</span></div>
            <div><span style="color:#64748b;">人工外呼无人接通场景：</span><span>${item.unconnectedScene}</span></div>
            <div><span style="color:#64748b;">接收时间：</span><span>${item.receiveTime}</span></div>
            <div><span style="color:#64748b;">最新意向级别：</span><strong style="color:#b91c1c;">${item.latestLevel}级</strong></div>
            <div><span style="color:#64748b;">最新线索状态：</span><span>${item.latestLeadStatus}</span></div>
          </div>
        </div>

        <!-- 分组 4: 批量下发状态与异常流转 -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px;">
          <h5 style="margin:0 0 10px 0; font-size:13px; font-weight:700; color:#1e293b;">4. 批量下发状态与异常流转</h5>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px 12px; font-size:12px;">
            <div><span style="color:#64748b;">最新批量下发状态：</span><strong style="color:#2563eb;">${item.latestBatchStatus}</strong></div>
            <div><span style="color:#64748b;">最新批量下发时间：</span><span>${item.latestBatchTime}</span></div>
            <div><span style="color:#64748b;">批量下发系统状态：</span><span>${item.batchSystemStatus}</span></div>
            <div><span style="color:#64748b;">批量下发异常原因：</span><span style="color:${item.abnormalReason!=='-'?'#b91c1c':'#64748b'}; font-weight:${item.abnormalReason!=='-'?'600':'normal'};">${item.abnormalReason}</span></div>
            <div><span style="color:#64748b;">首次线索状态：</span><span>${item.firstLeadStatus}</span></div>
            <div><span style="color:#64748b;">初始线索状态：</span><span>${item.initialLeadStatus}</span></div>
          </div>
        </div>
      </div>

      <div style="margin-top:20px; display:flex; justify-content:flex-end; gap:10px;">
        <button class="btn-secondary" type="button" onclick="document.getElementById('opsBatchAiDetailModal').classList.remove('show')">关闭</button>
        <button class="btn-blue-primary" type="button" onclick="document.getElementById('opsBatchAiDetailModal').classList.remove('show'); openOpsBatchDispatchModal('${item.taskCode}')">⚡ 手动下发该线索</button>
      </div>
    </div>
  `;
  modal.classList.add('show');
}



function openOpsBatchDispatchModal(taskCode) {
  let modal = document.getElementById('opsBatchDispatchModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'opsBatchDispatchModal';
    modal.className = 'modal-backdrop';
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div style="background:#fff; width:540px; border-radius:14px; padding:24px; box-shadow:0 20px 40px rgba(0,0,0,0.2); margin:10vh auto;">
      <div style="font-size:16px; font-weight:800; margin-bottom:16px; display:flex; justify-content:space-between; align-items:center;">
        <span>🚀 批量下发至专营店 ${taskCode ? `(${taskCode})` : ''}</span>
        <button style="border:none; background:none; font-size:18px; cursor:pointer;" onclick="document.getElementById('opsBatchDispatchModal').classList.remove('show')">✕</button>
      </div>
      <form onsubmit="event.preventDefault(); document.getElementById('opsBatchDispatchModal').classList.remove('show'); if(typeof showToast==='function') showToast('下发指令提交成功，后台异步推送中！', true);">
        <div style="display:flex; flex-direction:column; gap:14px;">
          <label style="font-size:13px; font-weight:700; color:#334155;">
            目标下发专营店
            <select class="form-input" style="margin-top:6px;"><option>广州东风日产天河店 (DF202601)</option><option>深圳东风日产福田店 (DF202602)</option><option>上海东风日产浦东店 (DF202603)</option></select>
          </label>
          <label style="font-size:13px; font-weight:700; color:#334155;">
            下发配额与上限
            <input class="form-input" type="number" value="50" style="margin-top:6px;" placeholder="单次最大下发笔数" />
          </label>
          <label style="font-size:13px; font-weight:700; color:#334155;">
            自动路由规则
            <select class="form-input" style="margin-top:6px;"><option>按客户归属地优先匹配专营店</option><option>按专营店接单负载平均分配</option></select>
          </label>
          <label style="font-size:13px; font-weight:700; color:#334155;">
            下发备注说明
            <textarea class="form-input" rows="3" style="margin-top:6px;" placeholder="请输入下发备注，专营店接单员可见..."></textarea>
          </label>
        </div>
        <div style="margin-top:20px; text-align:right; display:flex; justify-content:flex-end; gap:12px;">
          <button class="btn-secondary" type="button" onclick="document.getElementById('opsBatchDispatchModal').classList.remove('show')">取消</button>
          <button class="btn-save" type="submit">确认提交下发</button>
        </div>
      </form>
    </div>
  `;
  modal.classList.add('show');
}

function openOpsBatchLogModal() {
  let modal = document.getElementById('opsBatchLogModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'opsBatchLogModal';
    modal.className = 'modal-backdrop';
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div style="background:#fff; width:680px; border-radius:14px; padding:24px; box-shadow:0 20px 40px rgba(0,0,0,0.2); margin:10vh auto;">
      <div style="font-size:16px; font-weight:800; margin-bottom:16px; display:flex; justify-content:space-between; align-items:center;">
        <span>📋 批量下发操作日志</span>
        <button style="border:none; background:none; font-size:18px; cursor:pointer;" onclick="document.getElementById('opsBatchLogModal').classList.remove('show')">✕</button>
      </div>
      <table class="mw-report-table" style="width:100%; border-collapse:collapse; font-size:13px;">
        <thead>
          <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0; text-align:left;">
            <th style="padding:10px;">操作时间</th><th style="padding:10px;">操作人</th><th style="padding:10px;">下发笔数</th><th style="padding:10px;">目标专营店</th><th style="padding:10px;">状态</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom:1px solid #f1f5f9;"><td style="padding:10px; color:#64748b;">2026-09-16 14:20:00</td><td style="padding:10px; font-weight:700;">电销主管(张敏)</td><td style="padding:10px; font-weight:700; color:#2563eb;">12 笔</td><td style="padding:10px;">广州天河专营店</td><td style="padding:10px; color:#059669; font-weight:700;">成功</td></tr>
          <tr style="border-bottom:1px solid #f1f5f9;"><td style="padding:10px; color:#64748b;">2026-09-16 11:05:00</td><td style="padding:10px; font-weight:700;">系统自动路由</td><td style="padding:10px; font-weight:700; color:#2563eb;">45 笔</td><td style="padding:10px;">上海浦东专营店</td><td style="padding:10px; color:#059669; font-weight:700;">成功</td></tr>
        </tbody>
      </table>
      <div style="margin-top:20px; text-align:right;">
        <button class="btn-secondary" type="button" onclick="document.getElementById('opsBatchLogModal').classList.remove('show')">关闭</button>
      </div>
    </div>
  `;
  modal.classList.add('show');
}


/* ==================== 4. 总部NEV日报 模块（对齐现网 day-report-nev） ==================== */
let opsNevDailyActiveTab = 'dailyExecutionReport';
let opsNevDailyDate = '2026-10-13';
let opsNevDailyCar = 'N7';
let opsNevDailyCarMonth = 'N7';
let opsNevDailyPreset = 'custom';

/* —— 指标口径（来源：现网页面字段说明） —— */
const NEV_DAILY_FIELD_DEFS = [
  { k: '新增线索量', v: '当日新增的线索数量' },
  { k: '留存线索量', v: '流入总部培育的线索，不含门店回流（流入总部培育首次的状态是休眠、暂败、异地）、不含留资未满' },
  { k: '应首触量', v: '当日应完成首次触达的线索量' },
  { k: '30分钟按时跟进率', v: '30min内及时首触的总部培育线索跟进率 = 及时首触量 / 应首触量' },
  { k: '外呼任务量', v: '当日下发的AI/人工外呼任务量' },
  { k: '外呼接通量', v: '当日实际外呼的线索量，ONE ID 去重（取通话时长＞0的线索）' },
  { k: '外呼接通率 (G/F)', v: '外呼接通量 / 外呼任务量' },
  { k: '下发量', v: '总部跟进后，且下发门店的线索；下发量=意向线索下发（意向线索下发、试驾排程下发）+无人接已下发' },
  { k: '下发率 (I/D)', v: '下发量 / 新增线索量' },
  { k: '按时跟进率（门店）', v: '总部下发线索，门店30分钟及时跟进率' },
  { k: '到店量', v: '总部跟进后产生到店的线索；注：到店量含门店回流总部的线索产生的到店' },
  { k: '试驾量', v: '总部跟进后产生试驾的线索；注：含门店回流总部的线索产生的试驾' },
  { k: '锁单量', v: '总部跟进后产生锁单的线索；注：含门店回流总部的线索产生的锁单' },
  { k: '订单量', v: '总部跟进后，当日产生大定线索（含退订）' },
  { k: '线索接通量', v: '通话时长＞0的线索' },
  { k: '意向线索下发', v: '通话时长＞0，且已完成下发（下发门店、二要素发下、试驾排程下发）（不含首次门店回流、不含留资未满）' },
  { k: '休眠/战败', v: '总部新增线索中，最新状态为休眠、战败的线索量，且通话时长>0的线索（不含首次门店回流、不含留资未满）' },
  { k: '跟进中', v: '通话＞0，接通后（通话＞0），未下发且未休眠/战败，待下次回访的线索量（不含首次门店回流、不含留资未满）' },
  { k: '未接通量', v: '通话时长≤0的线索（不含首次门店回流、不含留资未满）' },
  { k: '空号/停机', v: '通话时长≤0，空号/停机的线索（不含首次门店回流、不含留资未满）' },
  { k: '无人接(不下发)', v: '含"快手"的项目、R5、R7、R8、R9渠道线索不下发，且通话时长≤0的线索（不含首次门店回流、不含留资未满）' },
  { k: '无人接(已下发)', v: '通话时长≤0，且已完成下发的线索（不含首次门店回流、不含留资未满）' },
  { k: '3天5呼跟进中', v: '通话时长≤0，且未下发的线索、且剔除空号/停机、快手无人接、无人接已下发线索（不含首次门店回流、不含留资未满）' },
  { k: '接通率', v: '接通量/新增线索量' },
  { k: '下发线索到店率', v: '到店量 / 下发量' },
  { k: '下发线索试驾率', v: '试驾量 / 下发量' },
  { k: '下发线索订单率', v: '订单量 / 下发量' },
  { k: '下发线索锁单率', v: '锁单量 / 下发量' },
  { k: '试驾锁单率', v: '锁单量 / 试驾量' }
];

const NEV_DAILY_CARS = ['N7', 'NX8', '天籁·鸿蒙座舱', 'N6', '天籁PLUS'];
const NEV_DAILY_CAR_FACTOR = { 'N7': 1, 'N6': 0.82, 'NX8': 0.66, '天籁·鸿蒙座舱': 0.5, '天籁PLUS': 0.36 };

function nevDailyHash(str) {
  let h = 7;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 99991;
  return h;
}
function nevDailyRnd(seed, i) {
  const x = Math.sin(seed * 9.17 + i * 78.87) * 10000;
  return x - Math.floor(x);
}
function nevDailyInt(seed, i, min, max) {
  return Math.floor(min + nevDailyRnd(seed, i) * (max - min + 1));
}
function nevDailyPct(a, b) { return b > 0 ? (a / b * 100).toFixed(1) + '%' : '0.0%'; }
function nevDailyNf(n) { return Number(n).toLocaleString('zh-CN'); }
function nevDailyTh(defKey) {
  const d = NEV_DAILY_FIELD_DEFS.find(x => x.k === defKey);
  return d ? ` title="${d.v}"` : '';
}
function nevDailyHelp(defKey) {
  const d = NEV_DAILY_FIELD_DEFS.find(x => x.k === defKey);
  if (!d) return '';
  return `<button type="button" class="nev-daily-help ai-quality-help" aria-label="查看${aiDailyEmailEscape(d.k)}说明" aria-expanded="false" data-help-label="${aiDailyEmailEscape(d.k)}" data-help-text="${aiDailyEmailEscape(d.v)}" onclick="aiQualityToggleHelp(event,this)">ⓘ</button>`;
}

/* —— 每日执行日报：新增线索 / 留存线索 双组数据（AI / 人工 / 小计） —— */
function nevDailyExecData(date) {
  const seed = nevDailyHash(date);
  function mkRow(type, clue, i0) {
    const should = clue;
    const timely = Math.round(should * (0.90 + nevDailyRnd(seed, i0) * 0.07));
    const tasks = Math.round(clue * (type === 'AI' ? 0.93 + nevDailyRnd(seed, i0 + 1) * 0.05 : 0.80 + nevDailyRnd(seed, i0 + 1) * 0.08));
    const jt = Math.round(tasks * (type === 'AI' ? 0.42 + nevDailyRnd(seed, i0 + 2) * 0.08 : 0.58 + nevDailyRnd(seed, i0 + 2) * 0.09));
    const xf = Math.round(jt * (0.82 + nevDailyRnd(seed, i0 + 3) * 0.10));
    const preTouch = xf;
    const ontime = Math.round(preTouch * (0.86 + nevDailyRnd(seed, i0 + 4) * 0.08));
    const come = Math.round(xf * (0.15 + nevDailyRnd(seed, i0 + 5) * 0.05));
    const drive = Math.round(xf * (0.10 + nevDailyRnd(seed, i0 + 6) * 0.04));
    const lock = Math.round(xf * (0.04 + nevDailyRnd(seed, i0 + 7) * 0.02));
    return { contactType: type, clue, should, timely, tasks, jt, xf, preTouch, ontime, come, drive, lock };
  }
  function mkGroup(iBase, clueAi, clueM) {
    const ai = mkRow('AI', clueAi, iBase);
    const man = mkRow('人工', clueM, iBase + 20);
    const keys = ['clue', 'should', 'timely', 'tasks', 'jt', 'xf', 'preTouch', 'ontime', 'come', 'drive', 'lock'];
    const sub = { contactType: '小计' };
    keys.forEach(k => sub[k] = ai[k] + man[k]);
    return [ai, man, sub];
  }
  const newRows = mkGroup(10, nevDailyInt(seed, 1, 1050, 1250), nevDailyInt(seed, 2, 300, 420));
  const retBase = nevDailyInt(seed, 3, 480, 620);
  const retRows = mkGroup(50, Math.round(retBase * 0.72), Math.round(retBase * 0.28));
  return { newRows, retRows, seed };
}

function nevDailyExecTable(data) {
  const groups = [
    { label: '新增线索', defKey: '新增线索量', rows: data.newRows },
    { label: '留存线索', defKey: '留存线索量', rows: data.retRows }
  ];
  const metricHeader = (label, key, caption = '') => `<span class="nev-exec-col-head">
    <span>${label}${caption ? ` <span class="nev-exec-caption">${caption}</span>` : ''}</span>
    ${nevDailyHelp(key)}
  </span>`;
  return `
    <table class="nev-exec-table" aria-label="新增及留存线索的执行与后效转化">
      <colgroup><col class="nev-exec-type-col"><col class="nev-exec-method-col"></colgroup>
      <colgroup span="7"></colgroup>
      <colgroup span="4"></colgroup>
      <thead>
        <tr>
          <th scope="col" rowspan="2" class="nev-exec-type">线索类型</th>
          <th scope="col" rowspan="2" class="nev-exec-method">执行方式</th>
          <th scope="colgroup" colspan="7" class="nev-exec-heading">线索执行</th>
          <th scope="colgroup" colspan="4" class="nev-conversion-heading">线索后效转化</th>
        </tr>
        <tr>
          <th scope="col">线索量</th>
          <th scope="col">${metricHeader('30 分钟按时跟进率', '30分钟按时跟进率')}</th>
          <th scope="col">外呼任务量</th>
          <th scope="col">${metricHeader('外呼接通量', '外呼接通量')}</th>
          <th scope="col">${metricHeader('外呼接通率', '外呼接通率 (G/F)', '(G/F)')}</th>
          <th scope="col">${metricHeader('下发量', '下发量')}</th>
          <th scope="col">${metricHeader('下发率', '下发率 (I/D)', '(I/D)')}</th>
          <th scope="col" class="nev-conversion-start">${metricHeader('按时跟进率（门店）', '按时跟进率（门店）')}</th>
          <th scope="col">${metricHeader('到店', '到店量')}</th>
          <th scope="col">${metricHeader('试驾', '试驾量')}</th>
          <th scope="col">${metricHeader('锁单', '锁单量')}</th>
        </tr>
      </thead>
      ${groups.map(group => `<tbody>${group.rows.map((row, index) => `
        <tr class="${row.contactType === '小计' ? 'nev-exec-subtotal' : ''}">
          ${index === 0 ? `<th scope="rowgroup" rowspan="${group.rows.length}" class="nev-exec-type">${group.label}</th>` : ''}
          <th scope="row" class="nev-exec-method">${row.contactType}</th>
          <td${nevDailyTh(group.defKey)}>${nevDailyNf(row.clue)}</td>
          <td title="${group.label} · ${row.contactType}：应首触 ${nevDailyNf(row.should)} 条，30 分钟内及时首触 ${nevDailyNf(row.timely)} 条">${nevDailyPct(row.timely, row.should)}</td>
          <td>${nevDailyNf(row.tasks)}</td>
          <td>${nevDailyNf(row.jt)}</td>
          <td class="nev-exec-rate">${nevDailyPct(row.jt, row.tasks)}</td>
          <td>${nevDailyNf(row.xf)}</td>
          <td class="nev-exec-rate">${nevDailyPct(row.xf, row.clue)}</td>
          <td class="nev-conversion-start nev-conversion-rate" title="应跟进 ${nevDailyNf(row.preTouch)} 条，按时跟进 ${nevDailyNf(row.ontime)} 条">${nevDailyPct(row.ontime, row.preTouch)}</td>
          <td>${nevDailyNf(row.come)}</td>
          <td>${nevDailyNf(row.drive)}</td>
          <td>${nevDailyNf(row.lock)}</td>
        </tr>`).join('')}</tbody>`).join('')}
    </table>`;
}

/* —— 图表悬浮提示（对齐现网 ECharts 交互） —— */
const NEV_CHART_REG = {};
let NEV_CHART_SEQ = 0;

function nevChartTipHtml(ch, i) {
  let rows = '';
  ch.series.filter(s => !s.hidden).forEach(s => {
    const v = s.values[i];
    rows += `<div style="display:flex;align-items:center;gap:6px;white-space:nowrap;padding:1px 0;">
      <span style="width:8px;height:8px;border-radius:50%;background:${s.color};flex:0 0 auto;"></span>
      <span>${s.name}</span>
      <span style="font-weight:700;margin-left:12px;">${s.fmt ? s.fmt(v) : nevDailyNf(v)}</span></div>`;
  });
  return `<div style="font-weight:600;color:#0f172a;margin-bottom:3px;">${ch.labels[i]}</div>${rows}`;
}

function nevChartTip(evt, cid) {
  const ch = NEV_CHART_REG[cid];
  const wrap = document.getElementById(cid + '-wrap');
  if (!ch || !wrap) return;
  const svg = wrap.querySelector('svg');
  if (!svg) return;
  const r = svg.getBoundingClientRect();
  if (!r.width) return;
  const vx = (evt.clientX - r.left) * (ch.W / r.width);
  const n = ch.labels.length;
  let i = Math.round((vx - ch.padL) / (ch.W - ch.padL - ch.padR) * (n - 1));
  i = Math.max(0, Math.min(n - 1, i));
  const gl = document.getElementById(cid + '-gl');
  if (gl) {
    const gx = ch.padL + (ch.W - ch.padL - ch.padR) * (n === 1 ? 0.5 : i / (n - 1));
    gl.setAttribute('x1', gx.toFixed(1)); gl.setAttribute('x2', gx.toFixed(1));
    gl.setAttribute('visibility', 'visible');
  }
  const tip = document.getElementById(cid + '-tip');
  tip.innerHTML = nevChartTipHtml(ch, i);
  tip.style.display = 'block';
  const wr = wrap.getBoundingClientRect();
  let lx = evt.clientX - wr.left + 14;
  let ly = evt.clientY - wr.top - 10;
  if (lx + tip.offsetWidth > wr.width - 4) lx = evt.clientX - wr.left - tip.offsetWidth - 14;
  if (ly < 2) ly = 2;
  tip.style.left = Math.max(0, lx) + 'px';
  tip.style.top = ly + 'px';
}

function nevChartHide(cid) {
  const tip = document.getElementById(cid + '-tip');
  const gl = document.getElementById(cid + '-gl');
  if (tip) tip.style.display = 'none';
  if (gl) gl.setAttribute('visibility', 'hidden');
}

/* —— 每日执行日报趋势图，坐标按绘图区的实际像素计算 —— */
const nevExecTrendIds = [];
let nevExecTrendObserver;

function nevExecTrendCard(title, range, labels, series, leftUnit, rightUnit) {
  const cid = 'nch' + (++NEV_CHART_SEQ);
  nevExecTrendIds.push(cid);
  NEV_CHART_REG[cid] = { labels, series, leftUnit, rightUnit };
  return `<article id="${cid}-wrap" class="nev-trend-card">
    <div class="nev-trend-card-head">
      <div><h4>${title}</h4><span class="nev-trend-range">${range}</span></div>
      <div class="nev-trend-legend" aria-label="${title}指标">${series.map((item, index) => `
        <button type="button" aria-pressed="true" onclick="nevExecToggleTrend('${cid}', ${index}, this)">
          <i class="${item.bar ? 'is-bar' : ''}" style="--trend-color:${item.color}" aria-hidden="true"></i>${item.name}
        </button>`).join('')}</div>
    </div>
    <div id="${cid}-tip" class="nev-trend-tooltip" style="display:none;"></div>
    <div class="nev-trend-plot${labels.length === 30 ? ' is-wide' : ''}" data-nev-trend="${cid}">
      <svg role="img" aria-label="${title}" onpointermove="nevChartTip(event,'${cid}')" onpointerleave="nevChartHide('${cid}')" onpointerdown="nevChartTip(event,'${cid}')"></svg>
    </div>
  </article>`;
}

function nevExecToggleTrend(cid, index, button) {
  const series = NEV_CHART_REG[cid].series[index];
  series.hidden = !series.hidden;
  button.setAttribute('aria-pressed', String(!series.hidden));
  const mark = document.getElementById(cid + '-series-' + index);
  if (mark) mark.style.display = series.hidden ? 'none' : '';
  nevChartHide(cid);
}

function nevExecTrendAxisMax(series) {
  const perTick = Math.max(1, ...series.flatMap(item => item.values)) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(perTick));
  const step = [1, 2, 2.5, 5, 10].find(value => value * magnitude >= perTick) * magnitude;
  return 4 * Math.max(1, step);
}

function drawNevExecTrend(plot) {
  const cid = plot.dataset.nevTrend;
  const ch = NEV_CHART_REG[cid];
  const width = plot.clientWidth;
  const height = plot.clientHeight;
  if (!ch || width < 120 || !height) return;
  const { labels, series, leftUnit, rightUnit } = ch;
  const bars = series.filter(item => item.bar);
  const leftMax = nevExecTrendAxisMax(series.filter(item => item.axis !== 'right'));
  const rightMax = rightUnit === '%' ? 100 : nevExecTrendAxisMax(series.filter(item => item.axis === 'right'));
  const left = 48, right = width - 48, top = 24, bottom = height - 24;
  const slot = (right - left) / labels.length;
  const inset = bars.length ? slot / 2 : 0;
  const padL = left + inset, padR = width - right + inset;
  const x = index => padL + (width - padL - padR) * index / (labels.length - 1);
  const y = (value, axis) => bottom - (bottom - top) * value / (axis === 'right' ? rightMax : leftMax);
  Object.assign(ch, { W: width, padL, padR });
  const grid = Array.from({ length: 5 }, (_, index) => {
    const fraction = index / 4;
    const lineY = y(leftMax * fraction, 'left');
    return `<line class="nev-trend-gridline" x1="${left}" y1="${lineY}" x2="${right}" y2="${lineY}"/>
      <text x="${left - 8}" y="${lineY + 4}" text-anchor="end">${nevDailyNf(leftMax * fraction)}</text>
      <text x="${right + 8}" y="${lineY + 4}">${nevDailyNf(rightMax * fraction)}${rightUnit === '%' ? '%' : ''}</text>`;
  }).join('');
  const labelStep = Math.max(1, Math.ceil(labels.length / Math.max(1, Math.floor((right - left) / 50))));
  const dateTicks = labels.map((label, index) => {
    if (index !== labels.length - 1 && (index % labelStep || labels.length - 1 - index < labelStep)) return '';
    return `<text x="${x(index)}" y="${height - 5}" text-anchor="middle">${label.slice(5).replace('-', '/')}</text>`;
  }).join('');
  const barWidth = Math.min(12, slot / (bars.length + 1));
  const marks = series.map((item, seriesIndex) => {
    const points = item.values.map((value, index) => [x(index), y(value, item.axis)]);
    const shapes = item.bar
      ? points.map(([px, py]) => {
        const offset = (bars.indexOf(item) - (bars.length - 1) / 2) * (barWidth + 2);
        return `<rect x="${px + offset - barWidth / 2}" y="${py}" width="${barWidth}" height="${bottom - py}" rx="2" fill="${item.color}"/>`;
      }).join('')
      : `<polyline points="${points.map(point => point.join(',')).join(' ')}" fill="none" stroke="${item.color}" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/>`;
    return `<g id="${cid}-series-${seriesIndex}"${item.hidden ? ' style="display:none"' : ''}>${shapes}</g>`;
  }).join('');
  plot.querySelector('svg').innerHTML = `
    <text x="${left}" y="12">${leftUnit}</text>
    <text x="${right}" y="12" text-anchor="end">${rightUnit === '%' ? '接通率（%）' : rightUnit}</text>
    ${grid}${dateTicks}${marks}
    <line id="${cid}-gl" x1="0" x2="0" y1="${top}" y2="${bottom}" stroke="#64748b" stroke-dasharray="4 3" visibility="hidden"/>
  `;
}

function mountNevExecTrends(container) {
  const plots = container.querySelectorAll('[data-nev-trend]');
  if (!plots.length) return;
  nevExecTrendObserver = new ResizeObserver(entries => entries.forEach(entry => drawNevExecTrend(entry.target)));
  plots.forEach(plot => {
    drawNevExecTrend(plot);
    nevExecTrendObserver.observe(plot);
  });
}

/* —— 柱+折线双轴组合图（对齐现网 NEV 线索趋势：试驾/锁单柱 + 线索量折线） —— */
function nevDailyBarLineChart(title, labels, bars, line, opts) {
  const cid = 'nch' + (++NEV_CHART_SEQ);
  const W = 660, H = 210, padL = 46, padR = 52, padT = 12, padB = 24;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const n = labels.length;
  const barMax = Math.max.apply(null, bars.reduce((a, b) => a.concat(b.values), [])) * 1.15 || 1;
  const lineMax = Math.max.apply(null, line.values) * 1.15 || 1;
  const x0 = i => padL + plotW * (n === 1 ? 0.5 : i / (n - 1));
  const yBar = v => padT + plotH * (1 - v / barMax);
  const yLine = v => padT + plotH * (1 - v / lineMax);
  let grid = '';
  for (let g = 0; g <= 5; g++) {
    const gy = padT + plotH * (1 - g / 5);
    grid += `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="#eef2f7"/>`
      + `<text x="${padL - 5}" y="${(gy + 3).toFixed(1)}" font-size="9" fill="#94a3b8" text-anchor="end">${Math.round(barMax * g / 5)}</text>`
      + `<text x="${W - padR + 5}" y="${(gy + 3).toFixed(1)}" font-size="9" fill="#94a3b8" text-anchor="start">${nevDailyNf(Math.round(lineMax * g / 5))}</text>`;
  }
  const step = Math.max(1, Math.ceil(n / 10));
  const xlabels = labels.map((l, i) => i % step === 0
    ? `<text x="${x0(i).toFixed(1)}" y="${H - 8}" font-size="9" fill="#94a3b8" text-anchor="middle">${l}</text>` : '').join('');
  const slot = plotW / Math.max(1, n - 1);
  const barW = Math.max(3, Math.min(9, slot * 0.24));
  const barsHtml = bars.map((b, bi) => b.values.map((v, i) => {
    const cx = x0(i);
    const bx = cx - barW - 1 + bi * (barW + 2);
    return `<rect x="${bx.toFixed(1)}" y="${yBar(v).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, padT + plotH - yBar(v)).toFixed(1)}" fill="${b.color}" rx="1"/>`;
  }).join('')).join('');
  const pts = line.values.map((v, i) => `${x0(i).toFixed(1)},${yLine(v).toFixed(1)}`).join(' ');
  const linePath = `<polyline points="${pts}" fill="none" stroke="${line.color}" stroke-width="2" stroke-linejoin="round"/>`;
  const dots = line.values.map((v, i) => `<circle cx="${x0(i).toFixed(1)}" cy="${yLine(v).toFixed(1)}" r="2.2" fill="${line.color}"/>`).join('');
  const lineSeries = { name: line.name, color: line.color, values: line.values };
  const barSeries = bars.map(b => ({ name: b.name, color: b.color, values: b.values }));
  const regSeries = (opts && opts.lineLegendFirst) ? [lineSeries].concat(barSeries) : barSeries.concat([lineSeries]);
  NEV_CHART_REG[cid] = { labels, series: regSeries, W, padL, padR };
  const guide = `<line id="${cid}-gl" x1="0" y1="${padT}" x2="0" y2="${H - padB}" stroke="#64748b" stroke-dasharray="4 3" visibility="hidden" pointer-events="none"/>`;
  const lgBar = b => `<span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;color:#475569;margin-right:12px;"><i style="width:10px;height:10px;background:${b.color};border-radius:2px;display:inline-block;"></i>${b.name}</span>`;
  const lgLine = `<span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;color:#475569;margin-right:12px;"><i style="width:9px;height:9px;background:${line.color};border-radius:50%;display:inline-block;"></i>${line.name}</span>`;
  const legend = (opts && opts.lineLegendFirst) ? lgLine + bars.map(lgBar).join('') : bars.map(lgBar).join('') + lgLine;
  return `
    <div id="${cid}-wrap" style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;position:relative;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
        <div style="font-size:13px;font-weight:800;color:#0f172a;">${title}</div>
        <div>${legend}</div>
      </div>
      <div id="${cid}-tip" style="position:absolute;z-index:30;display:none;pointer-events:none;background:rgba(255,255,255,.97);border:1px solid #e2e8f0;border-radius:6px;box-shadow:0 4px 14px rgba(15,23,42,.14);padding:8px 10px;font-size:12px;color:#334155;"></div>
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;" onmousemove="nevChartTip(event,'${cid}')" onmouseleave="nevChartHide('${cid}')">${grid}${guide}${barsHtml}${linePath}${dots}${xlabels}</svg>
    </div>`;
}

/* —— 转化漏斗 —— */
function nevDailyFunnel(stages) {
  const maxVal = stages[0].value;
  const colors = ['#1d4ed8', '#2563eb', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef'];
  let html = '<div style="display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 0;">';
  stages.forEach((s, i) => {
    if (i > 0) html += `<div style="font-size:11px;color:#64748b;line-height:1.5;">↓ ${nevDailyPct(s.value, stages[i - 1].value)}</div>`;
    const w = Math.max(16, Math.round(s.value / maxVal * 100));
    html += `<div style="width:${w}%;min-width:150px;background:linear-gradient(90deg,${colors[i % colors.length]},${colors[i % colors.length]}dd);color:#fff;border-radius:6px;padding:7px 14px;display:flex;justify-content:space-between;align-items:center;font-size:12px;box-shadow:0 2px 6px rgba(37,99,235,0.18);">
      <span style="font-weight:700;">${s.label}</span><span style="font-weight:800;">${nevDailyNf(s.value)}</span></div>`;
  });
  html += '</div>';
  return html;
}

/* —— 车型转化漏斗（对齐现网 ECharts funnel：7层连续梯形 + 极值归一化捏细形态 + 悬浮提示） —— */
function nevDailyCarFunnel(stages, title) {
  const fid = 'nfn' + (++NEV_CHART_SEQ);
  const W = 700, H = 380, topGap = 14, bottomGap = 14, gap = 2;
  const n = stages.length;
  const layerH = (H - topGap - bottomGap - gap * (n - 1)) / n;
  const colors = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452'];
  const vals = stages.map(s => s.value);
  const maxV = Math.max.apply(null, vals), minV = Math.min.apply(null, vals);
  const fullWidth = W * 0.6, cx = W / 2;
  const layerW = v => maxV === minV ? fullWidth : Math.max(10, fullWidth * (v - minV) / (maxV - minV));
  const estW = t => { let w = 0; for (const ch of t) w += ch.charCodeAt(0) > 255 ? 12 : 6.5; return w; };
  NEV_FLOW_REG[fid] = stages.map((s, i) => ({ n: s.label, v: s.value, c: colors[i], r: s.rate || '' }));
  let shapes = '', outside = '', outIdx = 0, y = topGap;
  stages.forEach((s, i) => {
    const wTop = layerW(s.value);
    const wBot = i < n - 1 ? layerW(stages[i + 1].value) : Math.max(10, wTop * 0.72);
    const xTL = cx - wTop / 2, xTR = cx + wTop / 2, xBL = cx - wBot / 2, xBR = cx + wBot / 2;
    const y2 = y + layerH, cy = y + layerH / 2;
    shapes += `<polygon points="${xTL.toFixed(1)},${y.toFixed(1)} ${xTR.toFixed(1)},${y.toFixed(1)} ${xBR.toFixed(1)},${y2.toFixed(1)} ${xBL.toFixed(1)},${y2.toFixed(1)}" fill="${colors[i]}" opacity="0.9" style="cursor:pointer;" onmousemove="nevFlowTip(event,'${fid}',${i},'${fid}')" onmouseleave="nevFlowHide('${fid}')"/>`;
    const label = `${s.label}：${s.value}${s.rate || ''}`;
    const lw = estW(label);
    if (lw <= wTop * 1.15) {
      const squeeze = lw > wTop * 0.92 ? ` textLength="${Math.max(40, wTop - 10).toFixed(0)}" lengthAdjust="spacingAndGlyphs"` : '';
      shapes += `<text x="${cx}" y="${(cy + 4).toFixed(1)}" text-anchor="middle" font-size="12" fill="#fff" font-weight="600" style="pointer-events:none;"${squeeze}>${label}</text>`;
    } else {
      const side = (outIdx++ % 2 === 0) ? -1 : 1;
      const lx = side < 0 ? cx - fullWidth / 2 - 12 : cx + fullWidth / 2 + 12;
      const anchor = side < 0 ? 'end' : 'start';
      outside += `<line x1="${(cx + side * (wTop / 2 + 2)).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(lx - side * 6).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2"/>`
        + `<text x="${lx}" y="${(cy - 1).toFixed(1)}" text-anchor="${anchor}" font-size="11.5" fill="#334155" font-weight="600" style="pointer-events:none;">${s.label}：${s.value}</text>`
        + `<text x="${lx}" y="${(cy + 13).toFixed(1)}" text-anchor="${anchor}" font-size="10.5" fill="#64748b" style="pointer-events:none;">${(s.rate || '').replace(/^（|）$/g, '')}</text>`;
    }
    y += layerH + gap;
  });
  return `
    <div id="${fid}" style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;position:relative;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
        <div style="font-size:13px;font-weight:800;color:#0f172a;">${title}</div>
      </div>
      <div id="${fid}-tip" style="position:absolute;z-index:30;display:none;pointer-events:none;background:rgba(255,255,255,.97);border:1px solid #e2e8f0;border-radius:6px;box-shadow:0 4px 14px rgba(15,23,42,.14);padding:8px 10px;font-size:12px;color:#334155;"></div>
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;">${shapes}${outside}</svg>
    </div>`;
}

function nevDailyOverviewCard(label, value, unit, ring, defKey, rate) {
  const change = ring === 0 ? '持平' : `${ring > 0 ? '+' : ''}${ring}% ${ring > 0 ? '↑' : '↓'}`;
  return `<div class="nev-exec-kpi">
    <div class="nev-exec-kpi-label">${label} ${nevDailyHelp(defKey)}</div>
    <div class="nev-exec-kpi-value">${value} <small>${unit}</small></div>
    ${rate ? `<div class="nev-car-kpi-rate">${rate}</div>` : ''}
    <div class="nev-exec-kpi-change${ring < 0 ? ' is-down' : ''}">环比 ${change}</div>
  </div>`;
}

function nevDailyFieldDefsPanel(keys, inHeader = false) {
  const items = NEV_DAILY_FIELD_DEFS.filter(d => !keys || keys.includes(d.k))
    .map(d => `<div style="display:flex;gap:8px;padding:5px 0;border-bottom:1px dashed #f1f5f9;"><span style="font-weight:700;color:#334155;white-space:nowrap;">${d.k}</span><span style="color:#64748b;">${d.v}</span></div>`).join('');
  return `<details ${inHeader ? 'class="nev-exec-defs"' : 'style="margin-top:14px;"'}><summary style="cursor:pointer;font-size:13px;font-weight:700;color:#2563eb;">ⓘ 字段口径说明</summary><div class="nev-daily-defs-items" style="margin-top:8px;font-size:12px;">${items}</div></details>`;
}

function nevDailyGradeMetric(label, countLabel, count, rate, axisMax, decimals, kind) {
  const valid = Number.isFinite(rate) && rate >= 0 && rate <= 1;
  const percent = rate == null ? '—' : (rate * 100).toFixed(decimals) + '%';
  return `<div class="nev-grade-metric is-${kind}">
    <div class="nev-grade-metric-label">${label}
      <span><strong>${percent}</strong><small>${countLabel} ${count == null ? '—' : nevDailyNf(count) + ' 条'}</small></span>
    </div>
    <div class="nev-grade-track" aria-hidden="true">${valid ? `<span style="width:${(rate * 100 / axisMax).toFixed(3)}%"></span>` : ''}</div>
    ${rate > 1 ? '<small class="nev-grade-rate-flag">超过 100% · 待核对</small>' : ''}
  </div>`;
}

function nevDailyGradeChannelChart(channel, driveAxisMax) {
  return `<section class="nev-grade-channel" aria-label="${channel.label}分级明细">
    <h4>${channel.label}分级明细</h4>
    ${channel.rows ? `<p class="nev-grade-scale">条形刻度：下发率 0–100% · 线索试驾率 0–${Math.round(driveAxisMax * 100)}%</p>
    <ul class="nev-grade-chart">
      ${Array.from('HABC', (grade, index) => {
        const [dispatch, dispatchRate, drives, driveRate] = channel.rows[index] ?? [];
        return `<li>
          <div class="nev-grade-chart-label"><span class="nev-grade-level">${grade} 级</span>${index === 0 && channel.key === 'manual' ? '<small>含排程下发</small>' : ''}</div>
          ${nevDailyGradeMetric('下发率', '下发量', dispatch, dispatchRate, 1, 1, 'dispatch')}
          ${nevDailyGradeMetric('线索试驾率', '试驾量', drives, driveRate, driveAxisMax, index === 2 ? 2 : 1, 'drive')}
        </li>`;
      }).join('')}
    </ul>` : '<p class="nev-grade-empty">所选日期暂无该渠道分级明细。</p>'}
  </section>`;
}

function nevDailyGradeBreakdown(reportDate) {
  const channels = [
    { key: 'manual', label: '人工', rows: NEV_DAILY_GRADE_CHANNELS.manual[reportDate] },
    { key: 'ai', label: 'AI', rows: NEV_DAILY_GRADE_CHANNELS.ai[reportDate] }
  ];
  const driveRates = channels.flatMap(channel => channel.rows?.map(row => row[3]) ?? [])
    .filter(rate => Number.isFinite(rate) && rate >= 0 && rate <= 1);
  const driveAxisMax = Math.max(5, Math.ceil(Math.max(0, ...driveRates) * 20) * 5) / 100;
  return `
    <section class="nev-exec-card" aria-labelledby="nev-grade-title">
      <div class="nev-exec-section-head">
        <h3 id="nev-grade-title">H/A/B/C 分级下发与试驾</h3>
        <div class="nev-grade-meta"><time datetime="${reportDate}">${reportDate}</time></div>
      </div>
      ${channels.some(channel => channel.rows) ? `
        <p class="nev-grade-definitions"><span><strong>下发率</strong> = 本等级下发量 ÷ 本渠道当日下发总量</span><span><strong>线索试驾率</strong> = 本等级试驾量 ÷ 本渠道当日本等级下发量</span></p>
        <div class="nev-grade-channels">${channels.map(channel => nevDailyGradeChannelChart(channel, driveAxisMax)).join('')}</div>
        <p class="nev-grade-note">空值或分母不可核对的比例用「—」表示。</p>
      ` : '<p class="nev-grade-empty">所选日期暂无 AI 与人工分级明细。附件的渠道日明细覆盖 2026-07-01 至 2026-11-08。</p>'}
    </section>`;
}

/* —— Tab 1：每日执行日报 —— */
function nevDailyTabExec() {
  const data = nevDailyExecData(opsNevDailyDate);
  const sub = data.newRows[2];
  const cards = [
    { label: '新增线索', value: sub.clue, def: '新增线索量', seed: 201, min: -6, max: 12 },
    { label: '外呼任务', value: sub.tasks, def: '外呼任务量', seed: 202, min: -8, max: 10 },
    { label: '线索下发', value: sub.xf, def: '下发量', seed: 203, min: -5, max: 14 },
    { label: '到店量', value: sub.come, def: '到店量', seed: 204, min: -9, max: 15, conversion: true },
    { label: '试驾量', value: sub.drive, def: '试驾量', seed: 205, min: -7, max: 13, conversion: true },
    { label: '锁单量', value: sub.lock, def: '锁单量', seed: 206, min: -10, max: 18, conversion: true }
  ].map(metric => {
    const ring = nevDailyInt(data.seed, metric.seed, metric.min, metric.max);
    return `<div class="nev-exec-kpi">
      <span class="nev-exec-kpi-tag${metric.conversion ? ' is-conversion' : ''}">${metric.conversion ? '后效转化' : '线索执行'}</span>
      <div class="nev-exec-kpi-label">${metric.label} ${nevDailyHelp(metric.def)}</div>
      <div class="nev-exec-kpi-value">${nevDailyNf(metric.value)} <small>条</small></div>
      <div class="nev-exec-kpi-change${ring < 0 ? ' is-down' : ''}">环比 ${ring >= 0 ? '+' : ''}${ring}% ${ring >= 0 ? '↑' : '↓'}</div>
    </div>`;
  }).join('');

  // 日报日期是日历日期，以 UTC 做日期步进，避免本地午夜转 ISO 后退一天。
  const reportDay = new Date(opsNevDailyDate + 'T00:00:00Z');
  const dailyTrend = Array.from({ length: 30 }, (_, index) => {
    const day = new Date(reportDay);
    day.setUTCDate(day.getUTCDate() - (29 - index));
    const date = day.toISOString().slice(0, 10);
    return { date, rows: nevDailyExecData(date).newRows };
  });
  const clueTrend = nevExecTrendCard('NEV 线索趋势', '近 30 天', dailyTrend.map(day => day.date), [
    { name: '试驾量', color: '#4475d5', values: dailyTrend.map(day => day.rows[2].drive), bar: true },
    { name: '锁单量', color: '#98b8f3', values: dailyTrend.map(day => day.rows[2].lock), bar: true },
    { name: '线索量', color: '#087c72', values: dailyTrend.map(day => day.rows[2].clue), axis: 'right' }
  ], '试驾 / 锁单（条）', '线索量（条）');
  const contactTrend = dailyTrend.slice(-15);
  const contactChart = (label, rowIndex) => nevExecTrendCard(`${label}接通率趋势`, '近 15 天',
    contactTrend.map(day => day.date), [
      { name: '外呼任务数', color: '#4475d5', values: contactTrend.map(day => day.rows[rowIndex].tasks) },
      { name: '接通率', color: '#087c72', values: contactTrend.map(day => parseFloat(nevDailyPct(day.rows[rowIndex].jt, day.rows[rowIndex].tasks))), axis: 'right', fmt: value => value.toFixed(1) + '%' }
    ], '外呼任务（条）', '%');
  const aiChart = contactChart('AI ', 0);
  const manChart = contactChart('人工', 1);
  const tableDefs = [
    '新增线索量', '留存线索量', '应首触量', '30分钟按时跟进率', '外呼任务量',
    '外呼接通量', '外呼接通率 (G/F)', '下发量', '下发率 (I/D)', '按时跟进率（门店）', '到店量', '试驾量', '锁单量'
  ];

  return `
    <section class="nev-exec-card" aria-labelledby="nev-exec-overview-title">
      <h3 id="nev-exec-overview-title">执行总览</h3>
      <div class="nev-exec-kpis">${cards}</div>
    </section>
    <section class="nev-exec-card" aria-labelledby="nev-exec-table-title">
      <div class="nev-exec-section-head">
        <h3 id="nev-exec-table-title">线索执行与后效转化</h3>
        ${nevDailyFieldDefsPanel(tableDefs, true)}
      </div>
      <div class="nev-exec-table-scroll" role="region" aria-labelledby="nev-exec-table-title" tabindex="0">
        ${nevDailyExecTable(data)}
      </div>
    </section>
    ${nevDailyGradeBreakdown(opsNevDailyDate)}
    <section class="nev-exec-trends" aria-labelledby="nevTrendTitle">
      <div class="nev-trend-section-head"><h3 id="nevTrendTitle">趋势分析</h3><span>原型演示数据</span></div>
      ${clueTrend}
      <div class="nev-exec-contact-trends">${aiChart}${manChart}</div>
    </section>`;
}

/* —— Tab2 转化流程图（对齐现网 ECharts graph 固定坐标布局） —— */
const NEV_FLOW_REG = [];

function nevFlowTip(evt, fid, idx, cid) {
  const nd = NEV_FLOW_REG[fid] && NEV_FLOW_REG[fid][idx];
  const wrap = document.getElementById(cid);
  if (!nd || !wrap) return;
  const tip = document.getElementById(cid + '-tip');
  tip.innerHTML = `<div style="font-weight:600;color:#0f172a;margin-bottom:3px;">${nd.n}</div>
    <div style="display:flex;align-items:center;gap:6px;white-space:nowrap;"><span style="width:8px;height:8px;border-radius:50%;background:${nd.c};flex:0 0 auto;"></span><span style="font-weight:700;">${nevDailyNf(nd.v)}${nd.r ? ' (' + nd.r + ')' : ''}</span></div>`;
  tip.style.display = 'block';
  const wr = wrap.getBoundingClientRect();
  let lx = evt.clientX - wr.left + 14, ly = evt.clientY - wr.top - 10;
  if (lx + tip.offsetWidth > wr.width - 4) lx = evt.clientX - wr.left - tip.offsetWidth - 14;
  tip.style.left = Math.max(0, lx) + 'px';
  tip.style.top = Math.max(2, ly) + 'px';
}

function nevFlowHide(cid) {
  const tip = document.getElementById(cid + '-tip');
  if (tip) tip.style.display = 'none';
}

function nevDailyFlowGraph(v) {
  const nodes = [
    { n: '新线索承接', v: v.clue, x: 100, y: 350, c: '#5470c6' },
    { n: '已接通', v: v.jt, x: 260, y: 230, c: '#91cc75', r: nevDailyPct(v.jt, v.clue) },
    { n: '未接通', v: v.wjt, x: 260, y: 480, c: '#fac858', r: nevDailyPct(v.wjt, v.clue) },
    { n: '休眠/战败', v: v.xmzb, x: 420, y: 150, c: '#ee6666' },
    { n: '跟进中', v: v.gjz, x: 420, y: 230, c: '#73c0de' },
    { n: '意向线索下发', v: v.jtxf, x: 420, y: 310, c: '#3ba272' },
    { n: '无人接(已下发)', v: v.wjtXf, x: 420, y: 400, c: '#fc8452' },
    { n: '空号/停机', v: v.khtj, x: 420, y: 480, c: '#9a60b4' },
    { n: '无人接(不下发)', v: v.wjtBxf, x: 420, y: 560, c: '#ea7ccc' },
    { n: '3天5呼跟进中', v: v.wjtWxf, x: 420, y: 640, c: '#d48265' },
    { n: '下发量', v: v.xf, x: 580, y: 350, c: '#6e7074', r: nevDailyPct(v.xf, v.clue) },
    { n: '到店量', v: v.come, x: 730, y: 350, c: '#c23531', r: nevDailyPct(v.come, v.xf) },
    { n: '试驾量', v: v.drive, x: 880, y: 350, c: '#2f4554', r: nevDailyPct(v.drive, v.xf) },
    { n: '锁单量', v: v.lock, x: 1010, y: 350, c: '#61a0a8', r: nevDailyPct(v.lock, v.xf) }
  ];
  const links = [
    ['新线索承接', '已接通'], ['新线索承接', '未接通'],
    ['已接通', '意向线索下发'], ['已接通', '休眠/战败'], ['已接通', '跟进中'],
    ['未接通', '空号/停机'], ['未接通', '无人接(不下发)'], ['未接通', '无人接(已下发)'], ['未接通', '3天5呼跟进中'],
    ['意向线索下发', '下发量'], ['无人接(已下发)', '下发量'],
    ['下发量', '到店量'], ['到店量', '试驾量'], ['试驾量', '锁单量']
  ];
  const byName = {};
  nodes.forEach(nd => byName[nd.n] = nd);
  const fid = NEV_FLOW_REG.length;
  NEV_FLOW_REG.push(nodes);
  const cid = 'nflow' + fid;
  const nodeWidth = 100;
  const halfNodeWidth = nodeWidth / 2;
  const lines = links.map(([source, target]) => {
    const a = byName[source];
    const b = byName[target];
    return `<line x1="${a.x + halfNodeWidth}" y1="${a.y}" x2="${b.x - halfNodeWidth}" y2="${b.y}" stroke="${a.c}" stroke-opacity="0.65" stroke-width="1.5"/>`;
  }).join('');
  const rects = nodes.map((nd, idx) => {
    const txt = nd.r
      ? `<text x="${nd.x}" y="${nd.y - 13}" font-size="12" font-weight="600" fill="#334155" text-anchor="middle">${nd.n}</text>
         <text x="${nd.x}" y="${nd.y + 5}" font-size="16" font-weight="800" fill="#0f172a" text-anchor="middle">${nevDailyNf(nd.v)}</text>
         <text x="${nd.x}" y="${nd.y + 21}" font-size="11" font-weight="600" fill="#334155" text-anchor="middle">(${nd.r})</text>`
      : `<text x="${nd.x}" y="${nd.y - 7}" font-size="12" font-weight="600" fill="#334155" text-anchor="middle">${nd.n}</text>
         <text x="${nd.x}" y="${nd.y + 13}" font-size="16" font-weight="800" fill="#0f172a" text-anchor="middle">${nevDailyNf(nd.v)}</text>`;
    return `<g class="nev-month-flow-node" onmousemove="nevFlowTip(event,${fid},${idx},'${cid}')" onmouseleave="nevFlowHide('${cid}')">
      <rect x="${nd.x - halfNodeWidth}" y="${nd.y - 30}" width="${nodeWidth}" height="60" rx="7" fill="${nd.c}" fill-opacity=".13" stroke="${nd.c}" stroke-opacity=".7"/>${txt}</g>`;
  }).join('');
  return `
    <div id="${cid}" class="nev-month-flow">
      <div id="${cid}-tip" style="position:absolute;z-index:30;display:none;pointer-events:none;background:rgba(255,255,255,.97);border:1px solid #e2e8f0;border-radius:6px;box-shadow:0 4px 14px rgba(15,23,42,.14);padding:8px 10px;font-size:12px;color:#334155;"></div>
      <svg viewBox="40 110 1060 580" class="nev-month-flow-svg">${lines}${rects}</svg>
    </div>`;
}

/* —— Tab 2：总部NEV线索月报 —— */
function nevDailyTabMonth() {
  const seed = nevDailyHash(opsNevDailyDate.slice(0, 7));
  const clue = nevDailyInt(seed, 1, 26000, 31000);
  const jt = Math.round(clue * (0.46 + nevDailyRnd(seed, 2) * 0.05));
  const jtxf = Math.round(jt * (0.52 + nevDailyRnd(seed, 3) * 0.06));
  const xf = Math.round(jtxf * (0.92 + nevDailyRnd(seed, 4) * 0.05));
  const come = Math.round(xf * (0.17 + nevDailyRnd(seed, 5) * 0.04));
  const drive = Math.round(xf * (0.13 + nevDailyRnd(seed, 6) * 0.03));
  const lock = Math.round(xf * (0.035 + nevDailyRnd(seed, 7) * 0.015));
  const xmzb = Math.round(jt * (0.13 + nevDailyRnd(seed, 9) * 0.03));
  const gjz = jt - jtxf - xmzb;
  const wjt = Math.round(clue * (0.20 + nevDailyRnd(seed, 8) * 0.02));
  const khtj = Math.round(wjt * (0.22 + nevDailyRnd(seed, 10) * 0.06));
  const wjtBxf = Math.round(wjt * (0.30 + nevDailyRnd(seed, 11) * 0.08));
  const wjtXf = Math.round(wjt * (0.28 + nevDailyRnd(seed, 12) * 0.08));
  const wjtWxf = wjt - khtj - wjtBxf - wjtXf;

  const flowGraph = nevDailyFlowGraph({ clue, jt, wjt, xmzb, gjz, jtxf, khtj, wjtBxf, wjtXf, wjtWxf, xf, come, drive, lock });

  const rates = [
    { l: '接通率', v: nevDailyPct(jt, clue) }, { l: '下发率', v: nevDailyPct(xf, clue) },
    { l: '到店率', v: nevDailyPct(come, xf) }, { l: '试驾率', v: nevDailyPct(drive, xf) },
    { l: '试驾锁单率', v: nevDailyPct(lock, drive) }
  ].map(r => `<div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:12px 16px;text-align:center;">
      <div style="font-size:12px;color:#64748b;font-weight:700;">${r.l}</div>
      <div style="font-size:22px;font-weight:900;color:#1d4ed8;margin-top:4px;">${r.v}</div>
    </div>`).join('');

  const td = (v, color) => `<td style="padding:8px;border:1px solid #e2e8f0;text-align:right;${color ? 'color:' + color + ';font-weight:700;' : ''}">${nevDailyNf(v)}</td>`;
  const monthLabel = `${Number(opsNevDailyDate.slice(5, 7))}月累计`;
  const monthTable = `
    <div style="overflow-x:auto;">
    <table class="mw-report-table" style="width:100%;border-collapse:collapse;font-size:12px;">
      <thead>
        <tr style="background:#f1f5f9;">
          <th rowspan="2" style="padding:8px;border:1px solid #e2e8f0;font-size:12px;">年份/月份</th>
          <th rowspan="2" style="padding:8px;border:1px solid #e2e8f0;font-size:12px;">总部承接新线索 ${nevDailyHelp('新增线索量')}</th>
          <th rowspan="2" style="padding:8px;border:1px solid #e2e8f0;font-size:12px;white-space:nowrap;">线索接通量<br><span style="font-weight:600;color:#2563eb;font-size:11px;">(${nevDailyPct(jt, clue)})</span> ${nevDailyHelp('线索接通量')}</th>
          <th colspan="3" style="padding:8px;border:1px solid #e2e8f0;font-size:12px;background:#eff6ff;">其中</th>
          <th rowspan="2" style="padding:8px;border:1px solid #e2e8f0;font-size:12px;">未接通量 ${nevDailyHelp('未接通量')}</th>
          <th colspan="4" style="padding:8px;border:1px solid #e2e8f0;font-size:12px;background:#fef2f2;">其中</th>
          <th rowspan="2" style="padding:8px;border:1px solid #e2e8f0;font-size:12px;">下发量 ${nevDailyHelp('下发量')}</th>
          <th rowspan="2" style="padding:8px;border:1px solid #e2e8f0;font-size:12px;">到店 ${nevDailyHelp('到店量')}</th>
          <th rowspan="2" style="padding:8px;border:1px solid #e2e8f0;font-size:12px;">试驾 ${nevDailyHelp('试驾量')}</th>
          <th rowspan="2" style="padding:8px;border:1px solid #e2e8f0;font-size:12px;">锁单 ${nevDailyHelp('锁单量')}</th>
        </tr>
        <tr>
          <th style="padding:8px;border:1px solid #e2e8f0;font-size:12px;background:#f0f7ff;">意向线索下发 ${nevDailyHelp('意向线索下发')}</th>
          <th style="padding:8px;border:1px solid #e2e8f0;font-size:12px;background:#f0f7ff;">休眠/战败 ${nevDailyHelp('休眠/战败')}</th>
          <th style="padding:8px;border:1px solid #e2e8f0;font-size:12px;background:#f0f7ff;">跟进中 ${nevDailyHelp('跟进中')}</th>
          <th style="padding:8px;border:1px solid #e2e8f0;font-size:12px;background:#fff7f7;">空号/停机 ${nevDailyHelp('空号/停机')}</th>
          <th style="padding:8px;border:1px solid #e2e8f0;font-size:12px;background:#fff7f7;">无人接(不下发) ${nevDailyHelp('无人接(不下发)')}</th>
          <th style="padding:8px;border:1px solid #e2e8f0;font-size:12px;background:#fff7f7;">无人接(已下发) ${nevDailyHelp('无人接(已下发)')}</th>
          <th style="padding:8px;border:1px solid #e2e8f0;font-size:12px;background:#fff7f7;">3天5呼跟进中 ${nevDailyHelp('3天5呼跟进中')}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding:8px;border:1px solid #e2e8f0;font-weight:800;">${monthLabel}</td>
          ${td(clue)}${td(jt)}${td(jtxf)}${td(xmzb)}${td(gjz)}${td(wjt)}
          ${td(khtj)}${td(wjtBxf)}${td(wjtXf)}${td(wjtWxf)}
          ${td(xf, '#2563eb')}${td(come, '#059669')}${td(drive, '#f97316')}${td(lock, '#7c3aed')}
        </tr>
      </tbody>
    </table></div>`;

  return `
    <section class="nev-exec-card">
      <div class="nev-exec-section-head"><h3>线索月报转化流程</h3><span class="nev-grade-meta">${monthLabel}</span></div>
      ${flowGraph}
      <div class="nev-month-rates">${rates}</div>
    </section>
    <section style="background:#fff;border-radius:12px;padding:18px;border:1px solid #e2e8f0;">
      <h3 style="margin:0 0 12px 0;font-size:15px;font-weight:800;color:#0f172a;">月度线索报告 · 汇总明细</h3>
      ${monthTable}
      ${nevDailyFieldDefsPanel()}
    </section>`;
}

/* —— Tab 3：车型日报 —— */
function nevDailyTabCarDaily() {
  const factor = NEV_DAILY_CAR_FACTOR[opsNevDailyCar] || 1;
  const seed = nevDailyHash(opsNevDailyDate + opsNevDailyCar);
  const base = nevDailyExecData(opsNevDailyDate);
  const scale = f => Math.max(1, Math.round(f * factor));
  const clue = scale(base.newRows[2].clue), jt = scale(base.newRows[2].jt);
  const xf = scale(base.newRows[2].xf), come = scale(base.newRows[2].come);
  const drive = scale(base.newRows[2].drive), lock = scale(base.newRows[2].lock);
  const order = Math.max(1, Math.round(lock * 1.15));

  const cards = [
    nevDailyOverviewCard('新增线索', nevDailyNf(clue), '条', nevDailyInt(seed, 301, -6, 12), '新增线索量'),
    nevDailyOverviewCard('接通量', nevDailyNf(jt), '条', nevDailyInt(seed, 302, -8, 10), '外呼接通量', `接通率 ${nevDailyPct(jt, clue)}`),
    nevDailyOverviewCard('下发量', nevDailyNf(xf), '条', nevDailyInt(seed, 303, -5, 14), '下发量', `下发率 ${nevDailyPct(xf, clue)}`),
    nevDailyOverviewCard('到店量', nevDailyNf(come), '条', nevDailyInt(seed, 304, -9, 15), '到店量'),
    nevDailyOverviewCard('试驾量', nevDailyNf(drive), '条', nevDailyInt(seed, 305, -7, 13), '试驾量'),
    nevDailyOverviewCard('锁单量', nevDailyNf(lock), '条', nevDailyInt(seed, 306, -10, 18), '锁单量')
  ].join('');

  const month = opsNevDailyDate.slice(0, 7);
  const dayNum = Number(opsNevDailyDate.slice(8, 10));
  const rows = [];
  for (let d = 1; d <= dayNum; d++) {
    const ds = `${month}-${String(d).padStart(2, '0')}`;
    const t = nevDailyExecData(ds).newRows[2];
    rows.push({
      date: ds, clue: Math.max(1, Math.round(t.clue * factor)), jt: Math.max(1, Math.round(t.jt * factor)),
      xf: Math.max(1, Math.round(t.xf * factor)), come: Math.round(t.come * factor), drive: Math.round(t.drive * factor),
      lock: Math.round(t.lock * factor), order: Math.max(1, Math.round(t.lock * factor * 1.15))
    });
  }
  const sumRow = rows.reduce((a, r) => {
    ['clue', 'jt', 'xf', 'come', 'drive', 'lock', 'order'].forEach(k => a[k] = (a[k] || 0) + r[k]);
    return a;
  }, { date: `${opsNevDailyDate.slice(0, 4)}年${Number(opsNevDailyDate.slice(5, 7))}月汇总` });

  const th = (t, defKey) => `<th scope="col">${t}${defKey ? ` ${nevDailyHelp(defKey)}` : ''}</th>`;
  const detailRows = rows.map(r => `
    <tr${r.date === opsNevDailyDate ? ' class="is-selected-date"' : ''}>
      <th scope="row">${r.date}</th>
      <td>${nevDailyNf(r.clue)}</td>
      <td>${nevDailyNf(r.jt)}</td>
      <td>${nevDailyNf(r.xf)}</td>
      <td>${nevDailyNf(r.come)}</td>
      <td>${nevDailyNf(r.drive)}</td>
      <td>${nevDailyNf(r.order)}</td>
      <td>${nevDailyNf(r.lock)}</td>
      <td>${nevDailyPct(r.jt, r.clue)}</td>
      <td>${nevDailyPct(r.xf, r.clue)}</td>
      <td>${nevDailyPct(r.come, r.xf)}</td>
      <td>${nevDailyPct(r.drive, r.xf)}</td>
      <td>${nevDailyPct(r.order, r.xf)}</td>
      <td>${nevDailyPct(r.lock, r.xf)}</td>
    </tr>`).join('');
  const subRow = `
    <tr>
      <th scope="row">${sumRow.date}</th>
      <td>${nevDailyNf(sumRow.clue)}</td>
      <td>${nevDailyNf(sumRow.jt)}</td>
      <td>${nevDailyNf(sumRow.xf)}</td>
      <td>${nevDailyNf(sumRow.come)}</td>
      <td>${nevDailyNf(sumRow.drive)}</td>
      <td>${nevDailyNf(sumRow.order)}</td>
      <td>${nevDailyNf(sumRow.lock)}</td>
      <td>${nevDailyPct(sumRow.jt, sumRow.clue)}</td>
      <td>${nevDailyPct(sumRow.xf, sumRow.clue)}</td>
      <td>${nevDailyPct(sumRow.come, sumRow.xf)}</td>
      <td>${nevDailyPct(sumRow.drive, sumRow.xf)}</td>
      <td>${nevDailyPct(sumRow.order, sumRow.xf)}</td>
      <td>${nevDailyPct(sumRow.lock, sumRow.xf)}</td>
    </tr>`;
  const detailTable = `
    <div class="nev-exec-table-scroll" role="region" aria-label="车型日报明细" tabindex="0">
    <table class="nev-car-table">
      <thead><tr class="nev-car-table-groups">
        <th rowspan="2" scope="col">日期</th>
        <th colspan="7" scope="colgroup">线索与转化量</th>
        <th colspan="6" scope="colgroup">转化率</th>
      </tr><tr>
        ${th('新增线索量', '新增线索量')}${th('接通量')}${th('下发量', '下发量')}${th('到店量', '到店量')}${th('试驾量', '试驾量')}${th('订单量', '订单量')}${th('锁单量', '锁单量')}${th('接通率', '接通率')}${th('下发率')}${th('下发线索到店率', '下发线索到店率')}${th('下发线索试驾率', '下发线索试驾率')}${th('下发线索订单率', '下发线索订单率')}${th('下发线索锁单率', '下发线索锁单率')}
      </tr></thead>
      <tbody>${detailRows}</tbody>
      <tfoot>${subRow}</tfoot>
    </table></div>`;

  const labels30 = [], sClue = [], sDrive = [], sLock = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(opsNevDailyDate + 'T00:00:00');
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    labels30.push(ds.slice(5).replace('-', '.'));
    const t = nevDailyExecData(ds).newRows[2];
    sClue.push(Math.max(1, Math.round(t.clue * factor)));
    sDrive.push(Math.round(t.drive * factor));
    sLock.push(Math.round(t.lock * factor));
  }
  const trend = nevDailyBarLineChart(`${opsNevDailyCar} 线索转化趋势 (近30天)`, labels30, [
    { name: '试驾量', color: '#91cc75', values: sDrive },
    { name: '锁单量', color: '#fac858', values: sLock }
  ], { name: '线索量', color: '#5470c6', values: sClue }, { lineLegendFirst: true });
  const funnel = nevDailyCarFunnel([
    { label: '线索量', value: sumRow.clue },
    { label: '接通量', value: sumRow.jt, rate: `（接通率${nevDailyPct(sumRow.jt, sumRow.clue)}）` },
    { label: '下发量', value: sumRow.xf, rate: `（下发率${nevDailyPct(sumRow.xf, sumRow.clue)}）` },
    { label: '到店量', value: sumRow.come, rate: `（转化率${nevDailyPct(sumRow.come, sumRow.xf)}）` },
    { label: '试驾量', value: sumRow.drive, rate: `（转化率${nevDailyPct(sumRow.drive, sumRow.xf)}）` },
    { label: '订单量', value: sumRow.order, rate: `（转化率${nevDailyPct(sumRow.order, sumRow.xf)}）` },
    { label: '锁单量', value: sumRow.lock, rate: `（转化率${nevDailyPct(sumRow.lock, sumRow.xf)}）` }
  ], `${opsNevDailyCar} 车型转化漏斗 (${Number(opsNevDailyDate.slice(5, 7))}月累计)`);

  const carOptions = NEV_DAILY_CARS.map(c => `<option value="${c}" ${c === opsNevDailyCar ? 'selected' : ''}>${c}</option>`).join('');
  return `
    <section class="nev-exec-card nev-car-filter">
      <label for="nevDailyCar">车型</label>
      <select id="nevDailyCar" class="form-input" onchange="opsNevDailyCar=this.value; renderOpsHqNevDailyPage();">${carOptions}</select>
    </section>
    <section class="nev-exec-card">
      <div class="nev-exec-section-head"><h3>${opsNevDailyCar} · 车型日报总览</h3><time class="nev-grade-meta" datetime="${opsNevDailyDate}">${opsNevDailyDate}</time></div>
      <div class="nev-exec-kpis">${cards}</div>
    </section>
    <section class="nev-exec-card">
      <div class="nev-exec-section-head"><h3>车型日报明细</h3><span class="nev-grade-meta">${month}-01 至 ${opsNevDailyDate}</span></div>
      ${detailTable}
    </section>
    <section class="nev-car-charts">
      ${funnel}
      ${trend}
    </section>`;
}

/* —— Tab 4：各月车型汇总 —— */
function nevDailyTabCarMonth() {
  const factor = NEV_DAILY_CAR_FACTOR[opsNevDailyCarMonth] || 1;
  const seed = nevDailyHash('carm' + opsNevDailyCarMonth);
  function monthRow(label, i, yearly) {
    const c = yearly ? nevDailyInt(seed, i, 260000, 300000) : nevDailyInt(seed, i, 20000, 28000);
    const clue = Math.max(100, Math.round(c * factor));
    const jt = Math.round(clue * (0.45 + nevDailyRnd(seed, i + 1) * 0.06));
    const xf = Math.round(jt * (0.88 + nevDailyRnd(seed, i + 2) * 0.06));
    const come = Math.round(xf * (0.17 + nevDailyRnd(seed, i + 3) * 0.04));
    const drive = Math.round(xf * (0.13 + nevDailyRnd(seed, i + 4) * 0.03));
    const lock = Math.round(xf * (0.035 + nevDailyRnd(seed, i + 5) * 0.015));
    const order = Math.round(lock * (1.1 + nevDailyRnd(seed, i + 6) * 0.15));
    return { label, clue, jt, xf, come, drive, lock, order };
  }
  const rows = [monthRow('2025年合计', 10, true), monthRow('2026年合计', 20, true)];
  for (let m = 1; m <= 9; m++) rows.push(monthRow(`${m}月`, 30 + m, false));

  const th = label => `<th scope="col">${label}</th>`;
  const body = rows.map(r => {
    const isYear = r.label.indexOf('年合计') >= 0;
    return `
      <tr${isYear ? ' class="is-year-total"' : ''}>
        <th scope="row">${r.label}</th>
        <td>${nevDailyNf(r.clue)}</td>
        <td>${nevDailyNf(r.jt)}</td>
        <td>${nevDailyNf(r.xf)}</td>
        <td>${nevDailyNf(r.come)}</td>
        <td>${nevDailyNf(r.drive)}</td>
        <td>${nevDailyNf(r.lock)}</td>
        <td class="nev-car-month-rate">${nevDailyPct(r.jt, r.clue)}</td>
        <td class="nev-car-month-rate">${nevDailyPct(r.xf, r.clue)}</td>
        <td class="nev-car-month-rate">${nevDailyPct(r.come, r.xf)}</td>
        <td class="nev-car-month-rate">${nevDailyPct(r.drive, r.xf)}</td>
        <td class="nev-car-month-rate">${nevDailyPct(r.lock, r.drive)}</td>
      </tr>`;
  }).join('');
  const table = `
    <div class="nev-exec-table-scroll" role="region" aria-label="车型月度汇总明细" tabindex="0">
    <table class="nev-car-table nev-car-month-table">
      <thead>
        <tr class="nev-car-table-groups">
          <th rowspan="2" scope="col">年份 / 月份</th>
          <th colspan="6" scope="colgroup">运营量级指标</th>
          <th colspan="5" scope="colgroup">转化效率指标</th>
        </tr>
        <tr>
          ${th('线索量')}${th('接通量')}${th('下发量')}${th('到店量')}${th('试驾量')}${th('锁单量')}
          ${th('接通率')}${th('下发率')}${th('到店率')}${th('试驾率')}${th('试驾锁单率')}
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table></div>`;

  const carOptions = NEV_DAILY_CARS.map(c => `<option value="${c}" ${c === opsNevDailyCarMonth ? 'selected' : ''}>${c}</option>`).join('');
  return `
    <section class="nev-exec-card nev-car-filter">
      <label for="nevDailyCarMonth">车型</label>
      <select id="nevDailyCarMonth" class="form-input" onchange="opsNevDailyCarMonth=this.value; renderOpsHqNevDailyPage();">${carOptions}</select>
    </section>
    <section class="nev-exec-card">
      <div class="nev-exec-section-head"><h3>${opsNevDailyCarMonth} · 车型月度汇总</h3></div>
      ${table}
      ${nevDailyFieldDefsPanel()}
    </section>`;
}

/* —— 导出（异步创建导出任务） —— */
function nevDailyCreateExport() {
  if (typeof showToast === 'function') showToast('创建导出任务中...', true);
  setTimeout(() => {
    if (typeof addPrototypeDownloadTask === 'function') {
      addPrototypeDownloadTask('总部NEV日报', opsNevDailyDate, opsNevDailyDate);
      if (typeof showToast === 'function') showToast('导出任务已创建，可前往【下载列表】下载示例表格', true);
    } else if (typeof showToast === 'function') {
      showToast('当前未能创建导出任务，请刷新页面后重试', false);
    }
  }, 1200);
}

/* —— 日期快捷预设（昨日 / 7 天前 / 30 天前） —— */
function nevDailySetPreset(key, days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  opsNevDailyDate = `${y}-${m}-${dd}`;
  opsNevDailyPreset = key;
  renderOpsHqNevDailyPage();
  if (typeof showToast === 'function') showToast('日期已切换至 ' + opsNevDailyDate, true);
}

/* —— 邮件模板管理（对齐现网：模板/变量/长图/测试发送） —— */
let nevDailyEmailTemplates = [
  { id: 1, name: '总部NEV日报-管理层推送', title: '【总部NEV日报】{日期}', to: 'dcc-management@dongfeng-nissan.com.cn', cc: 'nev-ops@dongfeng-nissan.com.cn', sender: 'NEV培育平台', body: '各位领导，请查收 {日期} 总部NEV日报，详见附件 Excel 与日报长图。', attach: true, lastSent: '2026-10-12 08:30', sentToday: false },
  { id: 2, name: '总部NEV日报-大区运营组', title: '总部NEV日报_{日期}', to: 'nev-region-ops@dongfeng-nissan.com.cn', cc: '', sender: 'NEV培育平台', body: '各区域同事，{日期} 总部NEV日报已生成，请关注本区域执行数据。', attach: true, lastSent: '2026-10-13 08:30', sentToday: true }
];
let nevDailyEmailView = { mode: 'list', editId: null };

function openNevDailyEmailModal(mode, editId) {
  nevDailyEmailView = { mode: mode || 'list', editId: editId || null };
  renderNevDailyEmailModal();
}
function closeNevDailyEmailModal() {
  const m = document.getElementById('nevDailyEmailModal');
  if (m) m.classList.remove('show');
}
function renderNevDailyEmailModal() {
  let modal = document.getElementById('nevDailyEmailModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'nevDailyEmailModal';
    modal.className = 'modal-backdrop';
    document.body.appendChild(modal);
  }
  const v = nevDailyEmailView;
  let inner = '';
  if (v.mode === 'list') {
    const rows = nevDailyEmailTemplates.map(t => `
      <tr style="border-bottom:1px solid #f1f5f9;">
        <td style="padding:9px;font-weight:700;">${aiDailyEmailEscape(t.name)}</td>
        <td style="padding:9px;color:#475569;font-size:12px;">${aiDailyEmailEscape(t.to)}</td>
        <td style="padding:9px;text-align:center;">${t.attach ? '✅ Excel附件' : '—'}</td>
        <td style="padding:9px;color:#64748b;font-size:12px;">${t.lastSent}${t.sentToday ? ' <span style="color:#059669;font-weight:700;">(今日已发)</span>' : ''}</td>
        <td style="padding:9px;white-space:nowrap;">
          <button class="btn-secondary" style="padding:4px 10px;font-size:12px;" onclick="openNevDailyEmailModal('form', ${t.id})">编辑</button>
          <button class="btn-blue-primary" style="padding:4px 10px;font-size:12px;" onclick="nevDailySendNow(${t.id})">立即发送</button>
          <button class="btn-secondary" style="padding:4px 10px;font-size:12px;color:#dc2626;" onclick="nevDailyDeleteTpl(${t.id})">删除</button>
        </td>
      </tr>`).join('');
    inner = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <span style="font-size:13px;font-weight:800;color:#0f172a;">邮件推送模板</span>
        <button class="btn-blue-primary" style="padding:6px 14px;font-size:12px;" onclick="openNevDailyEmailModal('form', null)">＋ 新增任务</button>
      </div>
      <div class="nev-email-table-wrap"><table class="nev-email-table">
        <thead><tr style="background:#f8fafc;border-bottom:2px solid #e2e8f0;text-align:left;">
          <th style="padding:9px;">模板名称</th><th style="padding:9px;">收件人</th><th style="padding:9px;">是否有附件</th><th style="padding:9px;">最近发送</th><th style="padding:9px;">操作</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table></div>`;
  } else {
    const t = nevDailyEmailTemplates.find(x => x.id === v.editId) || { id: null, name: '', title: '总部NEV日报_{日期}', to: '', cc: '', sender: 'NEV培育平台', body: '', attach: true, sentToday: false };
    inner = `
      <div class="nev-email-form">
        <label style="font-weight:700;">邮件模板名称
          <input class="form-input" id="nevTplName" value="${aiDailyEmailEscape(t.name)}" placeholder="仅支持中文、英文、数字、符号，最多100个汉字" style="margin-top:4px;" /></label>
        <label style="font-weight:700;">邮件标题（支持变量，如 {日期}）
          <div style="display:flex;gap:8px;margin-top:4px;">
            <input class="form-input" id="nevTplTitle" value="${aiDailyEmailEscape(t.title)}" placeholder="如：总部NEV日报_{日期}" />
            <select class="form-input" style="width:110px;" onchange="nevDailyInsertVar('nevTplTitle', this.value); this.value='';">
              <option value="">插入变量</option><option value="{日期}">{日期}</option>
            </select>
          </div>
        </label>
        <label style="font-weight:700;">发送人<input class="form-input" id="nevTplSender" value="${aiDailyEmailEscape(t.sender)}" style="margin-top:4px;" /></label>
        <label style="font-weight:700;">收件人（多个用英文逗号分隔）
          <input class="form-input" id="nevTplTo" value="${aiDailyEmailEscape(t.to)}" placeholder="支持多个收件人，请使用英文逗号(,)分隔" style="margin-top:4px;" /></label>
        <label style="font-weight:700;">抄送人（多个用英文逗号分隔）
          <input class="form-input" id="nevTplCc" value="${aiDailyEmailEscape(t.cc)}" placeholder="支持多个抄送人，请使用英文逗号(,)分隔" style="margin-top:4px;" /></label>
        <label style="font-weight:700;">邮件正文
          <textarea class="form-input" id="nevTplBody" rows="4" style="margin-top:4px;">${aiDailyEmailEscape(t.body)}</textarea>
          <div class="nev-email-form-actions">
            <button class="btn-secondary" style="padding:5px 12px;font-size:12px;" onclick="nevDailyInsertVar('nevTplBody', '{日期}')">插入变量</button>
            <button class="btn-secondary" style="padding:5px 12px;font-size:12px;" onclick="nevDailyInsertImage()">插入日报长图</button>
            <button class="btn-secondary" style="padding:5px 12px;font-size:12px;" onclick="nevDailyGenImage()">生成图文</button>
          </div>
        </label>
        <label style="font-weight:700;display:flex;align-items:center;gap:8px;">
          <input type="checkbox" id="nevTplAttach" ${t.attach ? 'checked' : ''} />是否有附件（Excel 附件）
        </label>
        <div style="border-top:1px solid #e2e8f0;padding-top:12px;">
          <div style="font-weight:700;margin-bottom:6px;">发送测试</div>
          <div class="nev-email-test-row">
            <input class="form-input" id="nevTestTo" placeholder="请输入测试邮箱，多个可用英文逗号分隔" />
            <button class="btn-outline-blue" style="padding:6px 14px;font-size:12px;white-space:nowrap;" onclick="nevDailySendTest()">发送测试</button>
          </div>
        </div>
      </div>`;
  }
  const footer = v.mode === 'list'
    ? `<button class="btn-secondary" type="button" onclick="closeNevDailyEmailModal()">关闭</button>`
    : `<button class="btn-secondary" type="button" onclick="openNevDailyEmailModal('list')">返回列表</button>
       <button class="btn-blue-primary" type="button" onclick="nevDailySaveTpl()">保存配置</button>`;
  modal.innerHTML = `
    <div class="nev-email-dialog" role="dialog" aria-modal="true" aria-label="总部NEV日报邮件配置">
      <div class="nev-email-header">
        <span>总部NEV日报 · 邮件推送</span>
        <button class="nev-email-close" type="button" aria-label="关闭" onclick="closeNevDailyEmailModal()">✕</button>
      </div>
      <div class="nev-email-body">${inner}</div>
      <div class="nev-email-footer">${footer}</div>
    </div>`;
  modal.classList.add('show');
}
function nevDailyInsertVar(inputId, val) {
  if (!val) return;
  const el = document.getElementById(inputId);
  if (el) el.value += val;
}
function nevDailyInsertImage() {
  const el = document.getElementById('nevTplBody');
  if (el) el.value += '\n[日报长图：combinedReport.png]';
  if (typeof showToast === 'function') showToast('已插入日报长图占位（combinedReport.png）', true);
}
function nevDailyGenImage() {
  if (typeof showToast === 'function') showToast('正在生成报告图片...', true);
  setTimeout(() => { if (typeof showToast === 'function') showToast('报告图片生成成功', true); }, 1500);
}
function nevDailySendTest() {
  const el = document.getElementById('nevTestTo');
  if (!el || !el.value.trim()) {
    if (typeof showToast === 'function') showToast('请输入测试收件人邮箱', false);
    return;
  }
  if (!aiDailyEmailAddressValid(el.value, true)) {
    if (typeof showToast === 'function') showToast('测试收件人邮箱格式不正确', false);
    return;
  }
  if (typeof showToast === 'function') showToast('原型演示：已记录测试发送，未实际投递邮件', true);
}
function nevDailySaveTpl() {
  const value = id => (document.getElementById(id)?.value || '').trim();
  const name = value('nevTplName');
  const title = value('nevTplTitle');
  const to = value('nevTplTo');
  if (!name || !title || !to) {
    if (typeof showToast === 'function') showToast('请填写模板名称、邮件标题和收件人', false);
    return;
  }
  const addresses = [to, value('nevTplCc')].filter(Boolean).flatMap(s => s.split(',').map(v => v.trim()).filter(Boolean));
  if (addresses.some(address => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))) {
    if (typeof showToast === 'function') showToast('请检查收件人和抄送人邮箱格式', false);
    return;
  }
  const existing = nevDailyEmailTemplates.find(t => t.id === nevDailyEmailView.editId);
  const data = {
    id: existing ? existing.id : Math.max(0, ...nevDailyEmailTemplates.map(t => t.id)) + 1,
    name, title, to, cc: value('nevTplCc'), sender: value('nevTplSender') || 'NEV培育平台',
    body: document.getElementById('nevTplBody')?.value || '',
    attach: Boolean(document.getElementById('nevTplAttach')?.checked),
    lastSent: existing?.lastSent || '—', sentToday: existing?.sentToday || false
  };
  if (existing) Object.assign(existing, data);
  else nevDailyEmailTemplates.push(data);
  if (typeof showToast === 'function') showToast('邮件模板配置已保存', true);
  openNevDailyEmailModal('list');
}
async function nevDailySendNow(id) {
  const t = nevDailyEmailTemplates.find(x => x.id === id);
  if (t && t.sentToday && !await window.DccUI.confirm('当天已发送过邮件，是否继续发送？')) return;
  if (t) { t.sentToday = true; t.lastSent = new Date().toLocaleString('zh-CN', { hour12: false }); }
  closeNevDailyEmailModal();
  if (typeof showToast === 'function') showToast('原型演示：已记录发送' + (t ? '【' + t.title.replace('{日期}', opsNevDailyDate) + '】' : '') + '，未实际投递邮件', true);
}
async function nevDailyDeleteTpl(id) {
  if (!await window.DccUI.confirm('确定删除吗?')) return;
  nevDailyEmailTemplates = nevDailyEmailTemplates.filter(t => t.id !== id);
  renderNevDailyEmailModal();
  if (typeof showToast === 'function') showToast('模板已删除', true);
}

function renderOpsHqNevDailyPage() {
  aiQualityCloseHelp();
  const container = document.getElementById('opsHqNevDailyPage');
  if (!container) return;

  nevExecTrendObserver?.disconnect();
  nevExecTrendIds.splice(0).forEach(cid => delete NEV_CHART_REG[cid]);

  const tabs = [
    { key: 'dailyExecutionReport', label: '执行日报' },
    { key: 'monthlyNevLeadReport', label: '线索月报' },
    { key: 'modelDailyReport', label: '车型日报' },
    { key: 'modelMonthlySummary', label: '车型月度汇总' }
  ];

  const now = new Date();
  const fmt = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const maxDate = fmt(yesterday);
  const minDate = fmt(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 730));

  const presets = [
    { key: 'yesterday', label: '昨日', days: 1 },
    { key: 'last7', label: '7 天前', days: 7 },
    { key: 'last30', label: '30 天前', days: 30 }
  ];
  const presetBtns = presets.map(p => `
    <button type="button" class="${opsNevDailyPreset === p.key ? 'is-active' : ''}" aria-pressed="${opsNevDailyPreset === p.key}" onclick="nevDailySetPreset('${p.key}', ${p.days})">${p.label}</button>
  `).join('');

  let body = '';
  if (opsNevDailyActiveTab === 'dailyExecutionReport') body = nevDailyTabExec();
  else if (opsNevDailyActiveTab === 'monthlyNevLeadReport') body = nevDailyTabMonth();
  else if (opsNevDailyActiveTab === 'modelDailyReport') body = nevDailyTabCarDaily();
  else body = nevDailyTabCarMonth();

  container.innerHTML = `
    <div class="nev-daily-content">
      <nav class="strategy-config-tabs show" aria-label="总部 NEV 报表">
        ${tabs.map(t => `
          <button type="button" class="strategy-config-tab${opsNevDailyActiveTab === t.key ? ' active' : ''}" aria-pressed="${opsNevDailyActiveTab === t.key}" onclick="opsNevDailyActiveTab='${t.key}'; renderOpsHqNevDailyPage();">${t.label}</button>
        `).join('')}
      </nav>
      <section class="nev-daily-toolbar" aria-label="统计日期和报表操作">
        <div class="nev-daily-date-controls">
          <label for="nevDailyReportDate">统计日期</label>
          <input class="form-input" id="nevDailyReportDate" type="date" aria-describedby="nevDailyDateLimit" value="${opsNevDailyDate}" min="${minDate}" max="${maxDate}" style="width:auto;"
            onchange="if (!this.value || !this.checkValidity()) { this.value=opsNevDailyDate; return; } opsNevDailyDate=this.value; opsNevDailyPreset='custom'; renderOpsHqNevDailyPage(); if(typeof showToast==='function') showToast('日期已切换至 '+this.value, true);" />
          <div class="nev-daily-preset">${presetBtns}</div>
          <span class="nev-daily-date-hint" id="nevDailyDateLimit">可选过去 730 天内的日期，截止昨日</span>
        </div>
        <div class="nev-daily-actions">
          <button class="btn-blue-primary" type="button" onclick="openNevDailyEmailModal('list')">发邮件</button>
          <button class="btn-outline-blue" type="button" onclick="nevDailyCreateExport()">导出 Excel</button>
        </div>
      </section>

      ${body}
    </div>
  `;
  mountNevExecTrends(container);
}

function openOpsEmailDrawer(title) {
  let drawer = document.getElementById('opsEmailDrawer');
  if (!drawer) {
    drawer = document.createElement('div');
    drawer.id = 'opsEmailDrawer';
    drawer.className = 'modal-backdrop';
    document.body.appendChild(drawer);
  }
  drawer.innerHTML = `
    <div style="background:#fff; width:480px; height:100vh; position:fixed; right:0; top:0; padding:24px; box-shadow:-10px 0 30px rgba(0,0,0,0.15); display:flex; flex-direction:column; justify-content:space-between;">
      <div>
        <div style="font-size:16px; font-weight:800; margin-bottom:16px; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
          <span>✉️ 发送【${title}】邮件推送</span>
          <button style="border:none; background:none; font-size:18px; cursor:pointer;" onclick="document.getElementById('opsEmailDrawer').classList.remove('show')">✕</button>
        </div>
        <form onsubmit="event.preventDefault(); document.getElementById('opsEmailDrawer').classList.remove('show'); if(typeof showToast==='function') showToast('邮件已成功推送至指定邮箱！', true);">
          <div style="display:flex; flex-direction:column; gap:14px;">
            <label style="font-size:13px; font-weight:700;">收件人邮箱 <input class="form-input" placeholder="输入收件人邮箱，多个用逗号隔开" value="dcc-management@dongfeng-nissan.com.cn" style="margin-top:4px;" /></label>
            <label style="font-size:13px; font-weight:700;">邮件主题 <input class="form-input" value="【DCC培育】${title} - ${opsNevDailyDate}" style="margin-top:4px;" /></label>
            <label style="font-size:13px; font-weight:700;">附加快照附件 <input type="checkbox" checked style="margin-right:6px;" />自动拼接日报快照图 (combinedReport.png)</label>
            <label style="font-size:13px; font-weight:700;">邮件正文说明 <textarea class="form-input" rows="4" style="margin-top:4px;">各位领导，这是今日最新总部NEV日报与执行数据全景，请查收！</textarea></label>
          </div>
          <div style="margin-top:24px; text-align:right;">
            <button class="btn-save" type="submit">立即发送</button>
          </div>
        </form>
      </div>
    </div>
  `;
  drawer.classList.add('show');
}


/* ==================== 5. AI渠道质量日报 模块（对齐现网 dayReportAI） ==================== */
let opsAiQualityActiveTab = 'qualityDailyReport';

/* —— 预警规则配置（来源：现网 queryRuleConfigList 接口，共12条） —— */
const AI_DAILY_RULES = {
  abn: { '接通率': '接通率<=20%', '接通下发率': '接通下发率<=20%', '空号/错号占比': '空号/错号占比<=20%', '接通秒挂率': '接通秒挂率>=50%' },
  ref: { '接通率': '60%', '接通下发率': '30%', '试驾率': '6%', '锁单率': '1.50%' },
  weight: { '接通率': '20%', '接通下发率': '30%', '试驾率': '30%', '锁单率': '20%' }
};

/* —— 大项目名（来源：现网 queryLargeProjectList 接口真实数据） —— */
const AI_DAILY_PROJECTS = [
  '东风日产-总部-2025-天籁上市NEV',
  '东风日产-总部-2025-2029-日产合伙人推荐N7',
  '东风日产-总部-2025-保挖客掘模型N3人工外呼',
  '东风日产-总部-2026-总部CPS项目一lxz-快手日产报价中心-直播',
  '东风日产-总部-2026-DNAF联合营销-模型-人工培育',
  '东风日产-总部-2025-2025年7月区域广宣NIM基金投放',
  '东风日产-区域-2025-2025年5-6月区域广宣NIM基金投放_N7',
  '东风日产-区域-2025-2025年8-9月区域广宣NIM基金投放',
  '东风日产-区域-2025-2029-专营店外拓活动',
  '东风日产-区域-2025-2029-客户推荐'
];
const AI_DAILY_CHANNELS = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8', 'R9'];

/* —— 筛选状态（草稿 / 已应用） —— */
let opsAiQualityFilter = null;
let opsAiQualityApplied = null;
let opsAiQualityPages = { qualityDailyReport: 1, errorDailyReport: 1, errorDailyList: 1 };
let opsAiQualityPageSize = 10;

/* —— 默认统计日期（对齐现网 calculateDefaultDate：周一显示上周一~上周日，其他显示本周一~昨天） —— */
function aiQualityDefaultRange() {
  const now = new Date();
  const day = now.getDay();
  const mondayThis = new Date(now);
  mondayThis.setDate(now.getDate() - ((day + 6) % 7));
  const fmt = aiQualityLocalDate;
  if (day === 1) {
    const end = new Date(now); end.setDate(now.getDate() - 1);
    const start = new Date(mondayThis); start.setDate(mondayThis.getDate() - 7);
    return [fmt(start), fmt(end)];
  }
  const end = new Date(now); end.setDate(now.getDate() - 1);
  return [fmt(mondayThis), fmt(end)];
}
function aiQualityLocalDate(date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}
if (!opsAiQualityFilter) {
  const dr = aiQualityDefaultRange();
  opsAiQualityFilter = { dateFrom: dr[0], dateTo: dr[1], channel: 'all', project: 'all', cultivateType: 'all' };
  opsAiQualityApplied = Object.assign({}, opsAiQualityFilter);
}

function aiQualityHash(str) {
  let h = 7;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 99991;
  return h;
}
function aiQualityRnd(seed, i) {
  const x = Math.sin(seed * 8.13 + i * 67.19) * 10000;
  return x - Math.floor(x);
}
function aiQualityNf(n) { return Number(n).toLocaleString('zh-CN'); }

/* —— Tab1 AI渠道质量日报：数据生成（得分公式与现网一致） —— */
function aiQualityRows() {
  const f = opsAiQualityApplied;
  const seed = aiQualityHash(f.dateFrom + f.dateTo + f.channel + f.project + f.cultivateType);
  const rows = [];
  const projPool = f.project === 'all' ? AI_DAILY_PROJECTS : [f.project];
  const chPool = f.channel === 'all' ? AI_DAILY_CHANNELS : [f.channel];
  const types = f.cultivateType === 'all' ? ['AI', '人工'] : [f.cultivateType];
  let di = 0;
  types.forEach(tp => {
    chPool.forEach(ch => {
      projPool.forEach((pj, pi) => {
        if (aiQualityRnd(seed, di * 7 + 3) < 0.35 && (chPool.length > 2 || projPool.length > 2)) { di++; return; }
        const clue = Math.round(120 + aiQualityRnd(seed, di * 7 + 4) * 2800);
        const breed = Math.round(clue * (0.82 + aiQualityRnd(seed, di * 7 + 5) * 0.16));
        const jtRate = 18 + aiQualityRnd(seed, di * 7 + 6) * 52;
        const xfRate = 12 + aiQualityRnd(seed, di * 7 + 7) * 55;
        const tjRate = 1.2 + aiQualityRnd(seed, di * 7 + 8) * 9.5;
        const lockRate = 0.1 + aiQualityRnd(seed, di * 7 + 9) * 3.2;
        const cScore = Math.min(jtRate / 60, 1) * 20;
        const dScore = Math.min(xfRate / 30, 1) * 30;
        const tScore = Math.min(tjRate / 6, 1) * 30;
        const lScore = Math.min(lockRate / 1.5, 1) * 20;
        rows.push({
          channelCode: ch,
          largeProjectName: pj,
          cultivationType: tp,
          aiLeadPercentage: tp === 'AI' ? (aiQualityRnd(seed, di * 7 + 10) > 0.4 ? '100%' : '60%') : '-',
          clueCnt: clue,
          breedCompletedCnt: breed,
          connectRate: jtRate.toFixed(2) + '%',
          dispatchRate: xfRate.toFixed(2) + '%',
          testDriveRate: tjRate.toFixed(2) + '%',
          lockRate: lockRate.toFixed(2) + '%',
          connectScore: cScore.toFixed(2),
          dispatchScore: dScore.toFixed(2),
          testDriveScore: tScore.toFixed(2),
          lockScore: lScore.toFixed(2),
          qualityScore: (cScore + dScore + tScore + lScore).toFixed(2),
          jtRateReference: aiQualityRnd(seed, di * 7 + 11) > 0.72 ? (35 + aiQualityRnd(seed, di * 7 + 12) * 25).toFixed(2) + '%' : '-'
        });
        di++;
      });
    });
  });
  if (!rows.length) rows.push({
    channelCode: 'R6', largeProjectName: AI_DAILY_PROJECTS[3], cultivationType: 'AI', aiLeadPercentage: '100%',
    clueCnt: 1860, breedCompletedCnt: 1735, connectRate: '48.65%', dispatchRate: '41.20%', testDriveRate: '7.85%', lockRate: '1.92%',
    connectScore: '16.22', dispatchScore: '30.00', testDriveScore: '30.00', lockScore: '20.00', qualityScore: '96.22', jtRateReference: '52.30%'
  });
  return rows;
}

/* —— Tab2 异常情况日报：数据生成（异常率为 null 表示该指标未触发） —— */
function aiQualityErrorRows() {
  const f = opsAiQualityApplied;
  const seed = aiQualityHash('abn' + f.dateFrom + f.dateTo + f.channel + f.project + f.cultivateType);
  const rows = [];
  const projPool = f.project === 'all' ? AI_DAILY_PROJECTS.slice(0, 6) : [f.project];
  const chPool = f.channel === 'all' ? AI_DAILY_CHANNELS.slice(0, 6) : [f.channel];
  const types = f.cultivateType === 'all' ? ['AI', '人工'] : [f.cultivateType];
  let di = 0;
  types.forEach(tp => {
    chPool.forEach(ch => {
      projPool.forEach(pj => {
        if (aiQualityRnd(seed, di * 5 + 2) < 0.45) { di++; return; }
        const mark = aiQualityRnd(seed, di * 5 + 3);
        rows.push({
          reportDate: f.dateFrom,
          channelCode: ch,
          largeProjectName: pj,
          cultivationType: tp,
          smartcode: 'C' + f.dateFrom.slice(0, 4) + '-' + Math.round(50000 + aiQualityRnd(seed, di * 5 + 4) * 8000) + '-' + Math.round(9000 + aiQualityRnd(seed, di * 5 + 5) * 999) + '-708-' + Math.round(2600000 + aiQualityRnd(seed, di * 5 + 6) * 990000),
          jtRateAbn: mark < 0.55 ? (5 + aiQualityRnd(seed, di * 5 + 7) * 14).toFixed(2) + '%' : null,
          jtxfRateAbn: mark > 0.25 && mark < 0.75 ? (6 + aiQualityRnd(seed, di * 5 + 8) * 13).toFixed(2) + '%' : null,
          khTjRateAbn: mark > 0.5 ? (21 + aiQualityRnd(seed, di * 5 + 9) * 18).toFixed(2) + '%' : null,
          jtMgRateAbn: mark > 0.8 ? (51 + aiQualityRnd(seed, di * 5 + 10) * 22).toFixed(2) + '%' : null
        });
        di++;
      });
    });
  });
  if (!rows.length) rows.push({
    reportDate: f.dateFrom, channelCode: 'R9', largeProjectName: AI_DAILY_PROJECTS[4], cultivationType: '人工',
    smartcode: 'C2026-53372-10764-708-2688354', jtRateAbn: '12.40%', jtxfRateAbn: null, khTjRateAbn: '35.62%', jtMgRateAbn: null
  });
  return rows;
}

/* —— Tab3 异常情况明细清单：数据生成 —— */
function aiQualityDetailRows() {
  const f = opsAiQualityApplied;
  const seed = aiQualityHash('dtl' + f.dateFrom + f.dateTo + f.channel + f.project + f.cultivateType);
  const metrics = ['接通率', '接通下发率', '空号/停机占比', '接通秒挂率'];
  const projPool = f.project === 'all' ? AI_DAILY_PROJECTS.slice(0, 5) : [f.project];
  const chPool = f.channel === 'all' ? AI_DAILY_CHANNELS.slice(0, 5) : [f.channel];
  const rows = [];
  const spanDays = Math.max(0, Math.round((new Date(f.dateTo + 'T12:00:00') - new Date(f.dateFrom + 'T12:00:00')) / 864e5));
  for (let i = 0; i < 37; i++) {
    const ch = chPool[i % chPool.length];
    const pj = projPool[Math.floor(aiQualityRnd(seed, i * 4) * projPool.length)];
    const dayOffset = Math.floor(aiQualityRnd(seed, i * 4 + 1) * (spanDays + 1));
    const d = new Date(f.dateFrom + 'T00:00:00'); d.setDate(d.getDate() + dayOffset);
    rows.push({
      reportDate: aiQualityLocalDate(d),
      channelCode: ch,
      largeProjectName: pj,
      smartcode: 'C' + d.getFullYear() + '-' + Math.round(52000 + aiQualityRnd(seed, i * 4 + 2) * 7000) + '-' + Math.round(9500 + aiQualityRnd(seed, i * 4 + 3) * 499) + '-708-' + Math.round(2670000 + aiQualityRnd(seed, i * 4 + 4) * 190000),
      abnormalMetric: metrics[Math.floor(aiQualityRnd(seed, i * 4 + 5) * 4)],
      hdClueId: '172803270992' + Math.round(1000000 + aiQualityRnd(seed, i * 4 + 6) * 8999999),
      pvClueCode: 'NXSPV' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '500' + Math.round(1000 + aiQualityRnd(seed, i * 4 + 7) * 8999)
    });
  }
  return rows;
}

/* —— 通用：表头指标说明，点击与键盘均可打开 —— */
function aiTh(label, tip, w) {
  const help = tip ? ` <button type="button" class="ai-quality-help" aria-label="查看${aiDailyEmailEscape(label)}说明" aria-expanded="false" data-help-label="${aiDailyEmailEscape(label)}" data-help-text="${aiDailyEmailEscape(tip)}" onclick="aiQualityToggleHelp(event,this)">ⓘ</button>` : '';
  return `<th class="ai-quality-th"${w ? ` style="min-width:${w}px"` : ''}>${aiDailyEmailEscape(label)}${help}</th>`;
}
let aiQualityHelpOpenButton = null;
function aiQualityCloseHelp() {
  const popover = document.getElementById('aiQualityHelpPopover');
  if (popover) popover.remove();
  if (aiQualityHelpOpenButton) {
    aiQualityHelpOpenButton.setAttribute('aria-expanded', 'false');
    aiQualityHelpOpenButton.removeAttribute('aria-describedby');
  }
  aiQualityHelpOpenButton = null;
}
function aiQualityToggleHelp(event, button) {
  event.stopPropagation();
  if (aiQualityHelpOpenButton === button) { aiQualityCloseHelp(); return; }
  aiQualityCloseHelp();
  const popover = document.createElement('div');
  popover.id = 'aiQualityHelpPopover';
  popover.className = 'ai-quality-help-popover';
  popover.setAttribute('role', 'tooltip');
  const heading = document.createElement('strong');
  heading.textContent = button.dataset.helpLabel;
  const description = document.createElement('span');
  description.textContent = button.dataset.helpText;
  popover.append(heading, description);
  document.body.appendChild(popover);
  const rect = button.getBoundingClientRect();
  const left = Math.max(12, Math.min(rect.left - 110, window.innerWidth - popover.offsetWidth - 12));
  const below = rect.bottom + 8;
  const top = below + popover.offsetHeight <= window.innerHeight - 12 ? below : Math.max(12, rect.top - popover.offsetHeight - 8);
  popover.style.left = `${left}px`;
  popover.style.top = `${top}px`;
  button.setAttribute('aria-expanded', 'true');
  button.setAttribute('aria-describedby', popover.id);
  aiQualityHelpOpenButton = button;
}
document.addEventListener('click', event => {
  if (aiQualityHelpOpenButton && !event.target.closest('.ai-quality-help, #aiQualityHelpPopover')) aiQualityCloseHelp();
});
document.addEventListener('keydown', event => { if (event.key === 'Escape') aiQualityCloseHelp(); });
function aiTd(val, opts) {
  const o = opts || {};
  const classes = ['ai-quality-td', o.left ? 'is-left' : '', o.abn && val !== '-' ? 'is-abnormal' : '', o.strong ? 'is-strong' : '', o.bg ? 'is-score' : ''].filter(Boolean).join(' ');
  return `<td class="${classes}">${val === null || val === undefined ? '-' : val}</td>`;
}

/* —— 通用：可交互分页（对齐 ProTable 10条/页） —— */
function aiQualityPager(tabKey, total) {
  const totalPages = Math.max(1, Math.ceil(total / opsAiQualityPageSize));
  const page = Math.min(Math.max(1, opsAiQualityPages[tabKey]), totalPages);
  opsAiQualityPages[tabKey] = page;
  return `
    <div class="ai-quality-pager prototype-pagination">
      <span class="prototype-pagination-summary">共 ${aiQualityNf(total)} 条记录，当前第 ${page} / ${totalPages} 页</span>
      <div class="ai-quality-pager-controls prototype-pagination-controls">
        <select class="hit-page-size prototype-pagination-select" aria-label="每页显示条数" onchange="aiQualityChangePageSize(this.value)">${[5, 10, 20, 50].map(size => `<option value="${size}"${size === opsAiQualityPageSize ? ' selected' : ''}>每页 ${size} 条</option>`).join('')}</select>
        <button type="button" class="page-btn prototype-pagination-arrow${page <= 1 ? ' disabled' : ''}" aria-label="上一页" ${page <= 1 ? 'disabled' : ''} onclick="aiQualityTurnPage('${tabKey}',-1)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>
        <select class="hit-page-size prototype-pagination-select" aria-label="选择页码" onchange="aiQualitySelectPage('${tabKey}',this.value)">${Array.from({ length: totalPages }, (_, index) => `<option value="${index + 1}"${index + 1 === page ? ' selected' : ''}>第 ${index + 1} 页</option>`).join('')}</select>
        <button type="button" class="page-btn prototype-pagination-arrow${page >= totalPages ? ' disabled' : ''}" aria-label="下一页" ${page >= totalPages ? 'disabled' : ''} onclick="aiQualityTurnPage('${tabKey}',1)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></button>
      </div>
    </div>`;
}
function aiQualityChangePageSize(value) {
  const size = Number(value);
  if (![5, 10, 20, 50].includes(size)) return;
  opsAiQualityPageSize = size;
  opsAiQualityPages = { qualityDailyReport: 1, errorDailyReport: 1, errorDailyList: 1 };
  renderOpsAiChannelQualityDailyPage();
}
function aiQualitySelectPage(tabKey, value) {
  const total = tabKey === 'qualityDailyReport' ? aiQualityRows().length : tabKey === 'errorDailyReport' ? aiQualityErrorRows().length : aiQualityDetailRows().length;
  opsAiQualityPages[tabKey] = Math.min(Math.max(1, Number(value) || 1), Math.max(1, Math.ceil(total / opsAiQualityPageSize)));
  renderOpsAiChannelQualityDailyPage();
}
function aiQualityTurnPage(tabKey, delta) {
  const total = tabKey === 'qualityDailyReport' ? aiQualityRows().length : tabKey === 'errorDailyReport' ? aiQualityErrorRows().length : aiQualityDetailRows().length;
  opsAiQualityPages[tabKey] = Math.min(Math.max(1, opsAiQualityPages[tabKey] + delta), Math.max(1, Math.ceil(total / opsAiQualityPageSize)));
  renderOpsAiChannelQualityDailyPage();
}

/* —— Tab1 表格：15列（列名与现网 QualityDailyReport columns 完全一致） —— */
function aiQualityTab1HTML() {
  const all = aiQualityRows();
  const page = opsAiQualityPages.qualityDailyReport;
  const rows = all.slice((page - 1) * opsAiQualityPageSize, page * opsAiQualityPageSize);
  const head = `
    <tr style="background:#f1f5f9;">
      ${aiTh('R渠道')}
      ${aiTh('大项目名称', null, 180)}
      ${aiTh('AI配置比率')}
      ${aiTh('新增线索量')}
      ${aiTh('清洗完成量')}
      ${aiTh('接通率', '计算公式：接通量 / 新增线索量')}
      ${aiTh('接通下发率', '计算公式：接通下发量 / 接通量')}
      ${aiTh('试驾率', '计算公式：试驾量 / 新增线索量')}
      ${aiTh('锁单率', '计算公式：锁单量 / 新增线索量')}
      ${aiTh('接通率_得分', `计算公式：接通率 / 考核参考值(${AI_DAILY_RULES.ref['接通率']}) × 指标权重(${AI_DAILY_RULES.weight['接通率']})`)}
      ${aiTh('接通下发率_得分', `计算公式：接通下发率 / 考核参考值(${AI_DAILY_RULES.ref['接通下发率']}) × 指标权重(${AI_DAILY_RULES.weight['接通下发率']})`)}
      ${aiTh('试驾率_得分', `计算公式：试驾率 / 考核参考值(${AI_DAILY_RULES.ref['试驾率']}) × 指标权重(${AI_DAILY_RULES.weight['试驾率']})`)}
      ${aiTh('锁单率_得分', `计算公式：锁单率 / 考核参考值(${AI_DAILY_RULES.ref['锁单率']}) × 指标权重(${AI_DAILY_RULES.weight['锁单率']})`)}
      ${aiTh('渠道质量得分', '计算公式：接通率得分 + 接通下发率得分 + 试驾率得分 + 锁单率得分')}
      ${aiTh('接通率参考')}
    </tr>`;
  const body = rows.map(r => `
    <tr style="background:#fff;">
      ${aiTd(r.channelCode, { strong: true })}
      ${aiTd(r.largeProjectName, { left: true })}
      ${aiTd(r.aiLeadPercentage)}
      ${aiTd(aiQualityNf(r.clueCnt))}
      ${aiTd(aiQualityNf(r.breedCompletedCnt))}
      ${aiTd(r.connectRate)}
      ${aiTd(r.dispatchRate)}
      ${aiTd(r.testDriveRate)}
      ${aiTd(r.lockRate)}
      ${aiTd(r.connectScore)}
      ${aiTd(r.dispatchScore)}
      ${aiTd(r.testDriveScore)}
      ${aiTd(r.lockScore)}
      ${aiTd(r.qualityScore, { strong: true, bg: 'background:#eff6ff;' })}
      ${aiTd(r.jtRateReference)}
    </tr>`).join('');
  return `
    <div class="ai-quality-table-wrap" role="region" aria-label="报表数据" tabindex="0">
      <table class="ai-quality-table">
        <thead>${head}</thead>
        <tbody>${body}</tbody>
      </table>
    </div>
    ${aiQualityPager('qualityDailyReport', all.length)}`;
}

/* —— Tab2 表格：8列（异常率列头 ⓘ 显示异常值规则） —— */
function aiQualityTab2HTML() {
  const all = aiQualityErrorRows();
  const page = opsAiQualityPages.errorDailyReport;
  const rows = all.slice((page - 1) * opsAiQualityPageSize, page * opsAiQualityPageSize);
  const head = `
    <tr style="background:#f1f5f9;">
      ${aiTh('日期')}
      ${aiTh('R渠道')}
      ${aiTh('大项目名称', null, 180)}
      ${aiTh('SMARTCODE', null, 220)}
      ${aiTh('接通率', AI_DAILY_RULES.abn['接通率'])}
      ${aiTh('接通下发率', AI_DAILY_RULES.abn['接通下发率'])}
      ${aiTh('空号/停机占比', AI_DAILY_RULES.abn['空号/错号占比'])}
      ${aiTh('接通秒挂率', AI_DAILY_RULES.abn['接通秒挂率'])}
    </tr>`;
  const body = rows.map(r => `
    <tr style="background:#fff;">
      ${aiTd(r.reportDate)}
      ${aiTd(r.channelCode, { strong: true })}
      ${aiTd(r.largeProjectName, { left: true })}
      ${aiTd(r.smartcode)}
      ${aiTd(r.jtRateAbn, { abn: true })}
      ${aiTd(r.jtxfRateAbn, { abn: true })}
      ${aiTd(r.khTjRateAbn, { abn: true })}
      ${aiTd(r.jtMgRateAbn, { abn: true })}
    </tr>`).join('');
  return `
    <div class="ai-quality-table-wrap" role="region" aria-label="报表数据" tabindex="0">
      <table class="ai-quality-table">
        <thead>${head}</thead>
        <tbody>${body}</tbody>
      </table>
    </div>
    ${aiQualityPager('errorDailyReport', all.length)}`;
}

/* —— Tab3 表格：7列 —— */
function aiQualityTab3HTML() {
  const all = aiQualityDetailRows();
  const page = opsAiQualityPages.errorDailyList;
  const rows = all.slice((page - 1) * opsAiQualityPageSize, page * opsAiQualityPageSize);
  const head = `
    <tr style="background:#f1f5f9;">
      ${aiTh('日期')}
      ${aiTh('R渠道')}
      ${aiTh('大项目名称', null, 200)}
      ${aiTh('SMARTCODE', null, 220)}
      ${aiTh('异常指标')}
      ${aiTh('总部培育线索Id', null, 180)}
      ${aiTh('线索编码', null, 170)}
    </tr>`;
  const body = rows.map(r => `
    <tr style="background:#fff;">
      ${aiTd(r.reportDate)}
      ${aiTd(r.channelCode, { strong: true })}
      ${aiTd(r.largeProjectName, { left: true })}
      ${aiTd(r.smartcode)}
      ${aiTd(r.abnormalMetric, { abn: true })}
      ${aiTd(r.hdClueId)}
      ${aiTd(r.pvClueCode)}
    </tr>`).join('');
  return `
    <div class="ai-quality-table-wrap" role="region" aria-label="报表数据" tabindex="0">
      <table class="ai-quality-table">
        <thead>${head}</thead>
        <tbody>${body}</tbody>
      </table>
    </div>
    ${aiQualityPager('errorDailyList', all.length)}`;
}

/* —— 筛选交互 —— */
function aiQualitySearch() {
  const from = document.getElementById('aiQDateFrom').value;
  const to = document.getElementById('aiQDateTo').value;
  if (!from || !to) { if (typeof showToast === 'function') showToast('请选择完整的统计日期', false); return; }
  const diff = (new Date(to + 'T12:00:00') - new Date(from + 'T12:00:00')) / 864e5;
  if (diff < 0) { if (typeof showToast === 'function') showToast('开始日期不能晚于结束日期', false); return; }
  if (diff > 30) { if (typeof showToast === 'function') showToast('统计日期区间不能超过30天', false); return; }
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  if (to > aiQualityLocalDate(yesterday)) { if (typeof showToast === 'function') showToast('统计结束日期不能晚于昨天', false); return; }
  opsAiQualityFilter.dateFrom = from;
  opsAiQualityFilter.dateTo = to;
  opsAiQualityFilter.channel = document.getElementById('aiQChannel').value;
  if (opsAiQualityActiveTab !== 'taskStatistics') {
    opsAiQualityFilter.project = document.getElementById('aiQProject').value;
    opsAiQualityFilter.cultivateType = document.getElementById('aiQCultivate').value;
    opsAiQualityFilter.source = document.getElementById('aiQSource').value;
    opsAiQualityFilter.maskedVendor = document.getElementById('aiQMaskedVendor').value.trim();
    opsAiQualityFilter.maskedTaskCode = document.getElementById('aiQMaskedTaskCode').value.trim();
  }
  opsAiQualityApplied = Object.assign({}, opsAiQualityFilter);
  opsAiQualityPages = { qualityDailyReport: 1, errorDailyReport: 1, errorDailyList: 1 };
  renderOpsAiChannelQualityDailyPage();
  if (typeof showToast === 'function') showToast('查询成功', true);
}
function aiQualityReset() {
  const dr = aiQualityDefaultRange();
  const common = { dateFrom: dr[0], dateTo: dr[1], channel: 'all' };
  opsAiQualityFilter = opsAiQualityActiveTab === 'taskStatistics' ? { ...opsAiQualityFilter, ...common }
    : { ...common, project: 'all', cultivateType: 'all' };
  opsAiQualityApplied = Object.assign({}, opsAiQualityFilter);
  opsAiQualityPages = { qualityDailyReport: 1, errorDailyReport: 1, errorDailyList: 1 };
  renderOpsAiChannelQualityDailyPage();
}
function aiQualityExport() {
  if (typeof window.addPrototypeDownloadTask === 'function') {
    const typeName = opsAiQualityActiveTab === 'qualityDailyReport' ? 'AI渠道质量日报' : opsAiQualityActiveTab === 'errorDailyReport' ? '异常情况日报' : '异常情况明细清单';
    window.addPrototypeDownloadTask(typeName, opsAiQualityApplied.dateFrom, opsAiQualityApplied.dateTo);
    if (typeof showToast === 'function') showToast('示例导出任务已添加，请前往「下载列表」查看', true);
  } else if (typeof showToast === 'function') showToast('下载列表尚未就绪，请刷新页面后重试', false);
}

function getMaskedAiQualityTasks() {
  const filter = opsAiQualityApplied;
  return opsMaskedAiDemoTasks.filter(row => row.date >= filter.dateFrom && row.date <= filter.dateTo &&
    (filter.channel === 'all' || row.channel === filter.channel) &&
    (opsAiQualityActiveTab === 'taskStatistics' || (filter.project === 'all' && filter.cultivateType !== '人工')) &&
    (opsAiQualityActiveTab !== 'errorDailyList' || (
      opsManualValueMatches(row.vendor, filter.maskedVendor) && opsManualValueMatches(row.taskCode, filter.maskedTaskCode))));
}

function renderMaskedAiTaskStatistics(tasks) {
  const statusLabels = ['待派发', '处理中', '已完成', '转人工待分配'];
  const countByStatus = rows => {
    const groups = Map.groupBy(rows, row => statusLabels.includes(row.status) ? row.status : '处理中');
    return statusLabels.map(status => groups.get(status)?.length || 0);
  };
  const labels = ['DCC 原任务', ...statusLabels];
  const counts = [tasks.length, ...countByStatus(tasks)];
  const columns = ['统计日期', 'R渠道', ...labels, '其中已退回', 'AI 子任务', '实际外呼', '续号异常拦截'];
  const breakdown = [...Map.groupBy(tasks, row => row.date)].flatMap(([date, dated]) =>
    [...Map.groupBy(dated, row => row.channel)].map(([channel, rows]) => {
      const rounds = rows.flatMap(row => row.rounds);
      return [date, channel, rows.length, ...countByStatus(rows), rows.filter(row => row.returned).length,
        rounds.length, rounds.filter(round => round.call).length,
        rows.filter(row => row.exception === '到期拦截' || row.flow?.blockedAtExpiry).length];
    }));
  return `
    <dl class="ai-task-statistics-summary" aria-label="原任务状态总览">
      ${labels.map((label, index) => `<div><dt>${label}</dt><dd>${aiQualityNf(counts[index])}</dd></div>`).join('')}
    </dl>
    <div class="ai-quality-table-wrap" role="region" aria-label="按日期和渠道统计" tabindex="0">
      <table class="ai-quality-table"><thead><tr>${columns.map(label => `<th class="ai-quality-th" scope="col">${label}</th>`).join('')}</tr></thead>
        <tbody>${breakdown.map(row => `<tr>${row.map(value => `<td class="ai-quality-td">${formatOpsHqCellValue(value)}</td>`).join('')}</tr>`).join('') ||
        `<tr><td class="ai-quality-td" colspan="${columns.length}">暂无符合条件的 AI 原任务</td></tr>`}</tbody></table>
    </div>
    <p class="ai-quality-note">按原任务统计当前状态，已确认退回计入已完成。实际外呼按已有通话记录计数。</p>`;
}

function renderMaskedAiQualityRows(tasks) {
  const groups = Map.groupBy(tasks, row => row.channel);
  const exceptions = tasks.filter(row => row.exception);
  const count = (rows, status) => rows.filter(row => row.exception === status).length;
  const totals = [...groups].map(([channel, rows]) => {
    const rounds = rows.flatMap(row => row.rounds);
    const verified = rounds.filter(round => ['核验通过', '核验不通过'].includes(round.verification));
    const passed = verified.filter(round => round.verification === '核验通过').length;
    return [opsMaskedAiDay, channel, rows.length, rounds.length, rounds.filter(round => round.receipt === '已接单').length,
      rounds.filter(round => round.call).length, rows.filter(row => row.exception === '到期拦截' || row.flow?.blockedAtExpiry).length, rounds.filter(round => round.candidate).length,
      passed, verified.length - passed, verified.length ? `${Math.round(passed / verified.length * 100)}%` : '—',
      rows.reduce((sum, row) => sum + Math.max(0, row.rounds.length - 1), 0),
      rows.reduce((sum, row) => sum + (row.flow?.retries ?? row.receiptCheck?.retries ?? 0), 0),
      rows.filter(row => row.returned).length, rows.filter(row => row.status === '转人工待分配').length];
  });
  const detail = opsAiQualityActiveTab === 'errorDailyList';
  const daily = opsAiQualityActiveTab === 'errorDailyReport';
  const labels = detail ? ['日期','R渠道','DCC任务编码','供应商','异常类型','DCC任务状态','处理结果'] :
    daily ? ['日期','R渠道','接单待核对','确认未接单','供应商拒收','续号异常拦截','停拨待确认','未取得号码','退回待核对','回传待核对'] :
    ['日期','R渠道','原任务量','AI任务量','供应商接单量','实际外呼量','续号异常拦截量','候选提交量','核验通过','核验不通过','核验通过率','重推量','接口补发量','已退回量','转人工待分配量'];
  const rows = detail ? exceptions.map(row => [row.date, row.channel, row.taskCode, row.vendor, row.exception === '到期拦截' ? '续号异常拦截' : row.exception, row.status,
    row.exception === '回传待核对' ? 'DCC已结案，临时池继续核对车巴巴回执' : row.result]) :
    daily ? [...Map.groupBy(exceptions, row => row.channel)].map(([channel, group]) => [opsMaskedAiDay, channel,
      ...labels.slice(2).map(label => count(group, label))]) : totals;
  const html = `<div class="ai-quality-table-wrap" role="region" aria-label="抖音掩码AI统计" tabindex="0">
    <table class="ai-quality-table"><thead><tr>${labels.map(label => `<th class="ai-quality-th" scope="col">${label}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(row => `<tr>${row.map((value, index) => `<td class="ai-quality-td">${detail && index === 2
      ? `<button type="button" class="hq-manual-table-link" onclick="showOpsAiCallWorkorderDetailPage('${value}', true)">${value}</button>`
      : formatOpsHqCellValue(value)}</td>`).join('')}</tr>`).join('') ||
      `<tr><td class="ai-quality-td" colspan="${labels.length}">暂无符合条件的抖音掩码留资记录</td></tr>`}</tbody></table></div>
    ${!daily && !detail ? '<p class="ai-quality-note">核验通过率按已出结果的候选计算。续号异常拦截和接口补发不计入实际外呼量。</p>' : ''}`;
  return {html, count: rows.length};
}

/* —— 主渲染函数 —— */
function renderOpsAiChannelQualityDailyPage() {
  aiQualityCloseHelp();
  const container = document.getElementById('opsAiChannelQualityDailyPage');
  if (!container) return;

  const tabs = [
    { key: 'qualityDailyReport', label: 'AI渠道质量日报' },
    { key: 'taskStatistics', label: 'AI任务统计' },
    { key: 'errorDailyReport', label: '异常情况日报' },
    { key: 'errorDailyList', label: '异常情况明细清单' }
  ];

  const now = new Date();
  const fmt = aiQualityLocalDate;
  const maxDate = fmt(new Date(now.getTime() - 864e5));
  const minDate = fmt(new Date(now.getTime() - 730 * 864e5));

  const f = opsAiQualityFilter;
  const projectOpts = ['<option value="all">全部</option>'].concat(AI_DAILY_PROJECTS.map(p => `<option value="${p}"${f.project === p ? ' selected' : ''}>${p}</option>`)).join('');
  const channels = [...AI_DAILY_CHANNELS, 'R11'];
  const channelOpts = ['<option value="all">全部</option>'].concat(channels.map(c => `<option value="${c}"${f.channel === c ? ' selected' : ''}>${c}</option>`)).join('');

  const taskStatistics = opsAiQualityActiveTab === 'taskStatistics';
  const statisticsTasks = taskStatistics ? getMaskedAiQualityTasks() : null;
  const maskedRows = !taskStatistics && opsAiQualityApplied.source === 'masked' ? renderMaskedAiQualityRows(getMaskedAiQualityTasks()) : null;
  let tableBody = '';
  if (taskStatistics) tableBody = renderMaskedAiTaskStatistics(statisticsTasks);
  else if (maskedRows) tableBody = maskedRows.html;
  else if (opsAiQualityActiveTab === 'qualityDailyReport') tableBody = aiQualityTab1HTML();
  else if (opsAiQualityActiveTab === 'errorDailyReport') tableBody = aiQualityTab2HTML();
  else tableBody = aiQualityTab3HTML();

  const activeTotal = statisticsTasks?.length ?? maskedRows?.count ?? (opsAiQualityActiveTab === 'qualityDailyReport' ? aiQualityRows().length : opsAiQualityActiveTab === 'errorDailyReport' ? aiQualityErrorRows().length : aiQualityDetailRows().length);
  container.innerHTML = `
    <div class="ai-quality-page">
      <nav class="strategy-config-tabs show" role="tablist" aria-label="报表类型">${tabs.map(t => `<button type="button" role="tab" aria-selected="${opsAiQualityActiveTab === t.key}" class="strategy-config-tab${opsAiQualityActiveTab === t.key ? ' active' : ''}" onclick="opsAiQualityActiveTab='${t.key}'; renderOpsAiChannelQualityDailyPage();">${t.label}</button>`).join('')}</nav>
      <section class="card ai-quality-filter-card" aria-label="筛选查询">
        <div class="lead-search-title">筛选查询</div>
        <div class="ai-quality-filter-grid${taskStatistics ? ' is-task-statistics' : ''}">
          ${taskStatistics ? '' : `<label class="ai-quality-field">业务来源<select class="form-input" id="aiQSource" onchange="document.getElementById('aiQMaskedDrilldown').hidden = this.value !== 'masked' || opsAiQualityActiveTab !== 'errorDailyList'"><option value="" ${f.source !== 'masked' ? 'selected' : ''}>常规培育</option><option value="masked" ${f.source === 'masked' ? 'selected' : ''}>抖音掩码留资</option></select></label>`}
          <label class="ai-quality-field ai-quality-date-field">统计日期<div class="ai-quality-date-range"><input class="form-input" type="date" id="aiQDateFrom" value="${f.dateFrom}" min="${minDate}" max="${maxDate}" aria-label="开始日期"><span>至</span><input class="form-input" type="date" id="aiQDateTo" value="${f.dateTo}" min="${minDate}" max="${maxDate}" aria-label="结束日期"></div></label>
          <label class="ai-quality-field">R渠道<select class="form-input" id="aiQChannel" aria-label="R渠道">${channelOpts}</select></label>
          ${taskStatistics ? '' : `<label class="ai-quality-field">大项目名<select class="form-input" id="aiQProject">${projectOpts}</select></label>
          <label class="ai-quality-field">培育类型<select class="form-input" id="aiQCultivate"><option value="all"${f.cultivateType === 'all' ? ' selected' : ''}>全部</option><option value="AI"${f.cultivateType === 'AI' ? ' selected' : ''}>AI</option><option value="人工"${f.cultivateType === '人工' ? ' selected' : ''}>人工</option></select></label>`}
          <div class="ai-quality-filter-actions"><button class="btn-add" type="button" onclick="aiQualitySearch()">查询</button><button class="btn-secondary" type="button" onclick="aiQualityReset()">重置</button></div>
        </div>
        <div class="ai-quality-drilldown" id="aiQMaskedDrilldown" ${f.source === 'masked' && opsAiQualityActiveTab === 'errorDailyList' ? '' : 'hidden'}>
          <label class="ai-quality-field">供应商<input class="form-input" id="aiQMaskedVendor" value="${escapeHtml(f.maskedVendor || '')}"></label>
          <label class="ai-quality-field">DCC任务编码<input class="form-input" id="aiQMaskedTaskCode" value="${escapeHtml(f.maskedTaskCode || '')}"></label>
        </div>
      </section>
      <section class="card ai-quality-results" aria-label="报表结果">
        <div class="lead-toolbar ai-quality-toolbar">${taskStatistics ? '<div class="section-title">抖音掩码留资 <span class="ai-quality-result-count">演示数据</span></div>' : `<div class="section-title">报表结果 <span class="ai-quality-result-count">共 ${activeTotal} 条</span></div>${maskedRows ? '' : '<div class="ai-quality-toolbar-actions"><button class="btn-secondary" type="button" onclick="openAiDailyEmailDrawer()">发送邮件</button><button class="btn-add" type="button" onclick="aiQualityExport()">创建示例导出任务</button></div>'}`}</div>
        ${tableBody}
      </section>
    </div>
  `;
}

/* ==================== AI日报 · 发邮件抽屉（对齐现网 EmailDrawer type=AI：880px 双Tab） ==================== */
let opsAiQualityEmailTab = 'log';
let opsAiQualityEmailLogPage = 1;
let opsAiQualityEmailCfgPage = 1;
let opsAiQualityEmailLogSize = 10;
let opsAiQualityEmailCfgSize = 10;
let opsAiQualityEmailLogDate = '';
let opsAiQualityEmailModal = null; /* 'send' | 'edit' | 'test' */
let opsAiQualityEmailEditId = null;
let opsAiQualityEmailReadonly = false;

let aiDailyEmailLogs = [
  { id: 1, taskName: 'AI渠道质量日报-管理层推送', reportStatDate: '2026-10-12 ~ 2026-10-15', sendTime: '2026-10-16 08:30:00', sender: '黄裕峰', recipientCount: 8, ccCount: 3 },
  { id: 2, taskName: 'AI渠道质量日报-大区运营组', reportStatDate: '2026-10-12 ~ 2026-10-15', sendTime: '2026-10-16 08:31:12', sender: '黄裕峰', recipientCount: 12, ccCount: 0 },
  { id: 3, taskName: 'AI渠道质量日报-管理层推送', reportStatDate: '2026-10-08 ~ 2026-10-11', sendTime: '2026-10-12 08:30:05', sender: '黄裕峰', recipientCount: 8, ccCount: 3 },
  { id: 4, taskName: 'AI渠道质量日报-大区运营组', reportStatDate: '2026-10-08 ~ 2026-10-11', sendTime: '2026-10-12 08:31:00', sender: '黄裕峰', recipientCount: 12, ccCount: 0 },
  { id: 5, taskName: 'AI渠道质量日报-数据质量监控组', reportStatDate: '2026-10-01 ~ 2026-10-07', sendTime: '2026-10-08 09:15:44', sender: '林佩思', recipientCount: 5, ccCount: 2 }
];

let aiDailyEmailConfigs = [
  { id: 1, taskName: 'AI渠道质量日报-管理层推送', to: 'dcc-management@dongfeng-nissan.com.cn', cc: 'nev-ops@dongfeng-nissan.com.cn', title: 'AI渠道质量日报_{日期}', body: '各位领导，请查收 {日期} AI渠道质量日报，详见附件 Excel。', attach: true, lastSend: '2026-10-16 08:30:00', isActive: 1 },
  { id: 2, taskName: 'AI渠道质量日报-大区运营组', to: 'nev-region-ops@dongfeng-nissan.com.cn', cc: '', title: '【AI渠道质量日报】{日期}', body: '各区域同事，{日期} AI渠道质量日报已生成，请关注本区域渠道质量得分与异常情况。', attach: true, lastSend: '2026-10-16 08:31:12', isActive: 1 },
  { id: 3, taskName: 'AI渠道质量日报-数据质量监控组', to: 'data-quality@dongfeng-nissan.com.cn', cc: 'linpeisi@dongfeng-nissan.com.cn', title: 'AI渠道质量日报_数据监控_{日期}', body: '数据质量监控组同事，请查收 {日期} 异常情况日报与明细清单。', attach: false, lastSend: '2026-10-08 09:15:44', isActive: 0 }
];

function aiDailyDateText() {
  return opsAiQualityApplied.dateFrom + ' ~ ' + opsAiQualityApplied.dateTo;
}

function openAiDailyEmailDrawer() {
  opsAiQualityEmailTab = 'log';
  opsAiQualityEmailModal = null;
  renderAiDailyEmailDrawer();
}
function closeAiDailyEmailDrawer() {
  const d = document.getElementById('aiDailyEmailDrawer');
  if (d) d.classList.remove('show');
  document.body.classList.remove('ai-email-open');
}
function aiDailyEmailSwitchTab(key) {
  opsAiQualityEmailTab = key;
  opsAiQualityEmailModal = null;
  renderAiDailyEmailDrawer();
}
function aiDailyEmailSearch() {
  opsAiQualityEmailLogDate = document.getElementById('aiEmailLogDate')?.value || '';
  opsAiQualityEmailLogPage = 1;
  renderAiDailyEmailDrawer();
}
function aiDailyEmailResetSearch() {
  opsAiQualityEmailLogDate = '';
  opsAiQualityEmailLogPage = 1;
  renderAiDailyEmailDrawer();
}
function aiDailyEmailPageSize(kind, value) {
  const size = Number(value);
  if (![5, 10, 20, 50].includes(size)) return;
  if (kind === 'log') { opsAiQualityEmailLogSize = size; opsAiQualityEmailLogPage = 1; }
  else { opsAiQualityEmailCfgSize = size; opsAiQualityEmailCfgPage = 1; }
  renderAiDailyEmailDrawer();
}
function aiDailyEmailSelectPage(kind, value) {
  const total = kind === 'log'
    ? (opsAiQualityEmailLogDate ? aiDailyEmailLogs.filter(log => log.sendTime.slice(0, 10) === opsAiQualityEmailLogDate).length : aiDailyEmailLogs.length)
    : aiDailyEmailConfigs.length;
  const size = kind === 'log' ? opsAiQualityEmailLogSize : opsAiQualityEmailCfgSize;
  const page = Math.min(Math.max(1, Number(value) || 1), Math.max(1, Math.ceil(total / size)));
  if (kind === 'log') opsAiQualityEmailLogPage = page;
  else opsAiQualityEmailCfgPage = page;
  renderAiDailyEmailDrawer();
}
function aiDailyEmailPagerHTML(kind, total, page, size) {
  const totalPages = Math.max(1, Math.ceil(total / size));
  return `<div class="ai-email-list-pager prototype-pagination">
    <span class="prototype-pagination-summary">共 ${total} 条记录，当前第 ${page} / ${totalPages} 页</span>
    <div class="prototype-pagination-controls">
      <select class="prototype-pagination-select" aria-label="每页显示条数" onchange="aiDailyEmailPageSize('${kind}',this.value)">${[5, 10, 20, 50].map(n => `<option value="${n}"${n === size ? ' selected' : ''}>每页 ${n} 条</option>`).join('')}</select>
      <button type="button" class="prototype-pagination-arrow" aria-label="上一页"${page <= 1 ? ' disabled' : ''} onclick="aiDailyEmailSelectPage('${kind}',${page - 1})"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>
      <select class="prototype-pagination-select" aria-label="选择页码" onchange="aiDailyEmailSelectPage('${kind}',this.value)">${Array.from({ length: totalPages }, (_, index) => `<option value="${index + 1}"${index + 1 === page ? ' selected' : ''}>第 ${index + 1} 页</option>`).join('')}</select>
      <button type="button" class="prototype-pagination-arrow" aria-label="下一页"${page >= totalPages ? ' disabled' : ''} onclick="aiDailyEmailSelectPage('${kind}',${page + 1})"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></button>
    </div></div>`;
}

/* —— 立即发送：先校验当天是否已发送（对齐现网 checkPermission） —— */
async function aiDailyCheckAndSend() {
  const dateText = aiDailyDateText();
  const sent = aiDailyEmailLogs.some(l => l.reportStatDate === dateText);
  if (sent) {
    if (await window.DccUI.confirm('报表统计日期 ' + dateText + ' 当天已发送过邮件，是否继续发送？')) {
      opsAiQualityEmailModal = 'send';
      renderAiDailyEmailDrawer();
    }
  } else {
    opsAiQualityEmailModal = 'send';
    renderAiDailyEmailDrawer();
  }
}
function aiDailyEmailAddressList(value) {
  return String(value || '').split(',').map(item => item.trim()).filter(Boolean);
}
function aiDailyEmailAddressValid(value, required) {
  const items = aiDailyEmailAddressList(value);
  return (!required || items.length > 0) && items.every(item => /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(item));
}
function aiDailyEmailEscape(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function aiDailySubmitSend() {
  const to = document.getElementById('aiSendTo').value.trim();
  const subject = document.getElementById('aiSendSubject').value.trim();
  if (!to) { if (typeof showToast === 'function') showToast('请输入收件人', false); return; }
  if (!aiDailyEmailAddressValid(to, true)) { if (typeof showToast === 'function') showToast('收件人邮箱格式不正确，请用英文逗号分隔', false); return; }
  if (!subject) { if (typeof showToast === 'function') showToast('请输入邮件标题', false); return; }
  const dateText = aiDailyDateText();
  const ccVal = document.getElementById('aiSendCc').value.trim();
  if (!aiDailyEmailAddressValid(ccVal, false)) { if (typeof showToast === 'function') showToast('抄送人邮箱格式不正确，请用英文逗号分隔', false); return; }
  aiDailyEmailLogs.unshift({ id: Date.now(), taskName: 'AI渠道质量日报-自定义发送', reportStatDate: dateText, sendTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'), sender: '黄裕峰', recipientCount: aiDailyEmailAddressList(to).length, ccCount: aiDailyEmailAddressList(ccVal).length });
  opsAiQualityEmailModal = null;
  opsAiQualityEmailTab = 'log';
  renderAiDailyEmailDrawer();
  if (typeof showToast === 'function') showToast('已记录模拟发送，未实际投递邮件', true);
}

/* —— 邮件配置操作 —— */
function aiDailyCfgToggle(id) {
  const c = aiDailyEmailConfigs.find(x => x.id === id);
  if (!c) return;
  c.isActive = c.isActive ? 0 : 1;
  renderAiDailyEmailDrawer();
  if (typeof showToast === 'function') showToast(`任务【${c.taskName}】已${c.isActive ? '启用' : '停用'}`, true);
}
async function aiDailyCfgDelete(id) {
  if (!await window.DccUI.confirm('确定删除吗?')) return;
  aiDailyEmailConfigs = aiDailyEmailConfigs.filter(x => x.id !== id);
  renderAiDailyEmailDrawer();
  if (typeof showToast === 'function') showToast('删除成功', true);
}
function aiDailyCfgOpen(modal, id, readonly) {
  opsAiQualityEmailModal = modal;
  opsAiQualityEmailEditId = id || null;
  opsAiQualityEmailReadonly = !!readonly;
  renderAiDailyEmailDrawer();
}
function aiDailyCfgSave() {
  const nameEl = document.getElementById('aiCfgName');
  if (nameEl && !nameEl.value.trim()) { if (typeof showToast === 'function') showToast('请输入邮件任务名称', false); return; }
  if (nameEl.value.trim().length > 100) { if (typeof showToast === 'function') showToast('邮件任务名称不能超过100个字', false); return; }
  const to = document.getElementById('aiCfgTo').value.trim();
  const cc = document.getElementById('aiCfgCc').value.trim();
  const title = document.getElementById('aiCfgTitle').value.trim();
  if (!title) { if (typeof showToast === 'function') showToast('请输入邮件标题', false); return; }
  if (!aiDailyEmailAddressValid(to, true)) { if (typeof showToast === 'function') showToast('收件人邮箱格式不正确', false); return; }
  if (!aiDailyEmailAddressValid(cc, false)) { if (typeof showToast === 'function') showToast('抄送人邮箱格式不正确', false); return; }
  if (opsAiQualityEmailEditId) {
    const c = aiDailyEmailConfigs.find(x => x.id === opsAiQualityEmailEditId);
    if (c) {
      c.taskName = nameEl.value;
      c.to = document.getElementById('aiCfgTo').value;
      c.cc = document.getElementById('aiCfgCc').value;
      c.title = document.getElementById('aiCfgTitle').value;
      c.body = document.getElementById('aiCfgBody').value;
      c.attach = document.getElementById('aiCfgAttach').checked;
    }
    if (typeof showToast === 'function') showToast('配置已更新', true);
  } else {
    aiDailyEmailConfigs.unshift({ id: Date.now(), taskName: nameEl.value, to: document.getElementById('aiCfgTo').value, cc: document.getElementById('aiCfgCc').value, title: document.getElementById('aiCfgTitle').value, body: document.getElementById('aiCfgBody').value, attach: document.getElementById('aiCfgAttach').checked, lastSend: '-', isActive: 1 });
    if (typeof showToast === 'function') showToast('新增配置成功', true);
  }
  opsAiQualityEmailModal = null;
  opsAiQualityEmailTab = 'config';
  renderAiDailyEmailDrawer();
}
function aiDailyCfgSendTest() {
  const el = document.getElementById('aiTestTo');
  if (!el || !el.value.trim()) { if (typeof showToast === 'function') showToast('请输入测试收件人邮箱', false); return; }
  if (!aiDailyEmailAddressValid(el.value, true)) { if (typeof showToast === 'function') showToast('测试收件人邮箱格式不正确', false); return; }
  opsAiQualityEmailModal = null;
  renderAiDailyEmailDrawer();
  if (typeof showToast === 'function') showToast('原型演示：已记录测试发送，未实际投递邮件', true);
}
function aiDailyInsertVar(inputId, val) {
  if (!val) return;
  const el = document.getElementById(inputId);
  if (el) el.value += val;
}

/* —— 邮件抽屉渲染 —— */
function renderAiDailyEmailDrawer() {
  let drawer = document.getElementById('aiDailyEmailDrawer');
  if (!drawer) {
    drawer = document.createElement('div');
    drawer.id = 'aiDailyEmailDrawer';
    drawer.className = 'modal-backdrop';
    document.body.appendChild(drawer);
  }

  const tabBtn = (key, label) => `
    <button type="button" style="padding:6px 16px; border:1px solid ${opsAiQualityEmailTab === key ? '#2563eb' : '#d9d9d9'}; border-bottom-color:${opsAiQualityEmailTab === key ? '#fff' : '#d9d9d9'}; background:${opsAiQualityEmailTab === key ? '#fff' : '#fafafa'}; color:${opsAiQualityEmailTab === key ? '#2563eb' : '#475569'}; font-weight:700; font-size:13px; cursor:pointer; border-radius:6px 6px 0 0;" onclick="aiDailyEmailSwitchTab('${key}')">${label}</button>`;

  let tabContent = '';
  if (opsAiQualityEmailTab === 'log') tabContent = aiDailyEmailLogHTML();
  else tabContent = aiDailyEmailConfigHTML();

  /* 嵌套弹窗（对齐现网 antd Modal：立即发送 600px / 配置编辑 / 发送测试） */
  let modalHTML = '';
  if (opsAiQualityEmailModal === 'send') modalHTML = aiDailySendModalHTML();
  else if (opsAiQualityEmailModal === 'edit') modalHTML = aiDailyConfigModalHTML();
  else if (opsAiQualityEmailModal === 'test') modalHTML = aiDailyTestModalHTML();

  drawer.innerHTML = `
    <div class="ai-email-panel" role="dialog" aria-modal="true" aria-label="发邮件">
      <div class="ai-email-header">
        <span>发邮件</span>
        <button type="button" class="ai-email-close" aria-label="关闭发邮件抽屉" onclick="closeAiDailyEmailDrawer()">✕</button>
      </div>
      <div class="ai-email-tabs">
        ${tabBtn('log', '发送日志')}
        ${tabBtn('config', '邮件配置')}
      </div>
      <div class="ai-email-body">
        ${tabContent}
      </div>
    </div>
    ${modalHTML}
  `;
  drawer.onclick = function(event) { if (event.target === drawer) closeAiDailyEmailDrawer(); };
  drawer.classList.add('show');
  document.body.classList.add('ai-email-open');
}

/* —— 发送日志Tab（列与现网一致：序号/邮件任务名称/报表统计日期/发送时间/发送人/收件人数量/抄送人数量） —— */
function aiDailyEmailLogHTML() {
  const filteredLogs = opsAiQualityEmailLogDate ? aiDailyEmailLogs.filter(log => log.sendTime.slice(0, 10) === opsAiQualityEmailLogDate) : aiDailyEmailLogs;
  const total = filteredLogs.length;
  const totalPages = Math.max(1, Math.ceil(total / opsAiQualityEmailLogSize));
  const page = Math.min(opsAiQualityEmailLogPage, totalPages);
  opsAiQualityEmailLogPage = page;
  const rows = filteredLogs.slice((page - 1) * opsAiQualityEmailLogSize, page * opsAiQualityEmailLogSize);
  const body = rows.map((r, i) => `
    <tr style="background:#fff;">
      ${aiTd((page - 1) * opsAiQualityEmailLogSize + i + 1)}
      ${aiTd(aiDailyEmailEscape(r.taskName), { left: true })}
      ${aiTd(r.reportStatDate)}
      ${aiTd(r.sendTime)}
      ${aiTd(r.sender)}
      ${aiTd(r.recipientCount)}
      ${aiTd(r.ccCount)}
    </tr>`).join('') || '<tr><td class="ai-email-empty" colspan="7">暂无符合条件的发送记录</td></tr>';
  return `
    <div class="ai-email-list-toolbar">
      <div class="ai-email-list-search"><label>发送时间<input class="form-input" id="aiEmailLogDate" type="date" value="${opsAiQualityEmailLogDate}" /></label><button class="btn-blue-primary" type="button" onclick="aiDailyEmailSearch()">查询</button><button class="btn-secondary" type="button" onclick="aiDailyEmailResetSearch()">重置</button></div>
      <button class="btn-outline-blue" type="button" onclick="aiDailyCheckAndSend()">立即发送</button>
    </div>
    <div class="ai-email-table-wrap"><table class="ai-email-table">
      <thead>
        <tr style="background:#f1f5f9;">
          ${aiTh('序号')}${aiTh('邮件任务名称', null, 200)}${aiTh('报表统计日期', null, 190)}${aiTh('发送时间', null, 170)}${aiTh('发送人')}${aiTh('收件人数量')}${aiTh('抄送人数量')}
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table></div>
    ${aiDailyEmailPagerHTML('log', total, page, opsAiQualityEmailLogSize)}`;
}

/* —— 邮件配置Tab（列与现网一致：序号/邮件任务名称/上次发送时间/运行状态/操作） —— */
function aiDailyEmailConfigHTML() {
  const total = aiDailyEmailConfigs.length;
  const totalPages = Math.max(1, Math.ceil(total / opsAiQualityEmailCfgSize));
  const page = Math.min(opsAiQualityEmailCfgPage, totalPages);
  opsAiQualityEmailCfgPage = page;
  const rows = aiDailyEmailConfigs.slice((page - 1) * opsAiQualityEmailCfgSize, page * opsAiQualityEmailCfgSize);
  const body = rows.map((r, i) => `
    <tr style="background:#fff;">
      ${aiTd((page - 1) * opsAiQualityEmailCfgSize + i + 1)}
      ${aiTd(aiDailyEmailEscape(r.taskName), { left: true })}
      ${aiTd(r.lastSend)}
      <td class="ai-email-config-cell">
        <button type="button" class="ai-email-switch${r.isActive ? ' is-on' : ''}" aria-label="${aiDailyEmailEscape(r.taskName)}：${r.isActive ? '已启用，点击停用' : '已停用，点击启用'}" aria-pressed="${!!r.isActive}" onclick="aiDailyCfgToggle(${r.id})"><span></span></button>
      </td>
      <td class="ai-email-config-cell"><div class="ai-email-config-actions">
        <button type="button" onclick="aiDailyCfgOpen('edit', ${r.id})">编辑</button>
        <button type="button" onclick="aiDailyCfgOpen('edit', ${r.id}, true)">查看</button>
        <button type="button" onclick="aiDailyCfgOpen('test', ${r.id})">发送测试</button>
        <button type="button" class="is-danger" onclick="aiDailyCfgDelete(${r.id})">删除</button>
      </div>
      </td>
    </tr>`).join('');
  return `
    <div class="ai-email-list-toolbar is-config">
      <span class="ai-email-list-caption">管理邮件任务、运行状态和测试发送。</span><button class="btn-blue-primary" type="button" onclick="aiDailyCfgOpen('edit', null)">新增配置</button>
    </div>
    <div class="ai-email-table-wrap"><table class="ai-email-table">
      <thead>
        <tr style="background:#f1f5f9;">
          ${aiTh('序号', null, 60)}${aiTh('邮件任务名称', null, 220)}${aiTh('上次发送时间', null, 170)}${aiTh('运行状态')}${aiTh('操作', null, 200)}
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table></div>
    ${aiDailyEmailPagerHTML('config', total, page, opsAiQualityEmailCfgSize)}`;
}

/* —— 立即发送弹窗（对齐现网"发立即发送邮件"Modal：600px） —— */
function aiDailySendModalHTML() {
  const dateText = aiDailyDateText();
  return `
    <div class="ai-email-modal-layer" onclick="if(event.target===this) { opsAiQualityEmailModal=null; renderAiDailyEmailDrawer(); }">
      <div class="ai-email-modal-card" role="dialog" aria-modal="true" aria-label="立即发送邮件">
        <div class="ai-email-modal-header">
          <span style="font-size:15px; font-weight:800;">发立即发送邮件</span>
          <button type="button" class="ai-email-modal-close" aria-label="关闭" onclick="opsAiQualityEmailModal=null; renderAiDailyEmailDrawer();">✕</button>
        </div>
        <div class="ai-email-modal-body">
          <div class="ai-email-demo-note">原型演示：确认后仅在本页新增一条发送日志，不会实际发送邮件。</div>
          <label style="font-weight:700;">报表统计日期
            <input class="form-input" value="${dateText}" disabled style="margin-top:4px; background:#f8fafc; font-weight:400;" /></label>
          <label style="font-weight:700;">收件人 <span style="color:#dc2626;">*</span>
            <input class="form-input" id="aiSendTo" value="dcc-management@dongfeng-nissan.com.cn" placeholder="支持多个收件人，请使用英文逗号(,)分隔" style="margin-top:4px; font-weight:400;" /></label>
          <label style="font-weight:700;">抄送人
            <input class="form-input" id="aiSendCc" value="nev-ops@dongfeng-nissan.com.cn" placeholder="支持多个抄送人，请使用英文逗号(,)分隔" style="margin-top:4px; font-weight:400;" /></label>
          <label style="font-weight:700;">邮件标题 <span style="color:#dc2626;">*</span>
            <div style="display:flex; gap:8px; margin-top:4px;">
              <input class="form-input" id="aiSendSubject" value="AI渠道质量日报_${dateText}" style="font-weight:400;" />
              <select class="form-input" style="width:110px; font-weight:400;" onchange="aiDailyInsertVar('aiSendSubject', this.value); this.value='';">
                <option value="">插入变量</option><option value="{日期}">{日期}</option>
              </select>
            </div>
          </label>
          <label style="font-weight:700;">邮件正文
            <textarea class="form-input" id="aiSendBody" rows="4" style="margin-top:4px; font-weight:400;">各位领导，请查收 ${dateText} AI渠道质量日报，详见附件 Excel。</textarea>
            <div style="display:flex; gap:8px; margin-top:6px;">
              <button class="btn-secondary" type="button" style="padding:5px 12px; font-size:12px;" onclick="aiDailyInsertVar('aiSendBody', '{日期}')">插入变量</button>
            </div>
          </label>
          <label style="font-weight:700;">是否有附件
            <div style="display:flex; gap:18px; margin-top:4px; font-weight:400; align-items:center;">
              <label style="display:flex; align-items:center; gap:5px; cursor:pointer;"><input type="radio" name="aiSendAttach" checked />是</label>
              <label style="display:flex; align-items:center; gap:5px; cursor:pointer;"><input type="radio" name="aiSendAttach" />否</label>
            </div>
          </label>
        </div>
        <div class="ai-email-modal-footer">
          <button class="btn-secondary" type="button" onclick="opsAiQualityEmailModal=null; renderAiDailyEmailDrawer();">取消</button>
          <button class="btn-blue-primary" type="button" onclick="aiDailySubmitSend()">确定发送</button>
        </div>
      </div>
    </div>`;
}

/* —— 配置编辑/查看弹窗（对齐现网邮件配置表单） —— */
function aiDailyConfigModalHTML() {
  const c = aiDailyEmailConfigs.find(x => x.id === opsAiQualityEmailEditId) || { id: null, taskName: '', to: '', cc: '', title: 'AI渠道质量日报_{日期}', body: '', attach: true };
  const ro = opsAiQualityEmailReadonly;
  const dis = ro ? 'disabled' : '';
  return `
    <div class="ai-email-modal-layer" onclick="if(event.target===this) { opsAiQualityEmailModal=null; renderAiDailyEmailDrawer(); }">
      <div class="ai-email-modal-card" role="dialog" aria-modal="true" aria-label="${ro ? '查看' : opsAiQualityEmailEditId ? '编辑' : '新增'}邮件配置">
        <div class="ai-email-modal-header">
          <span style="font-size:15px; font-weight:800;">${ro ? '查看' : opsAiQualityEmailEditId ? '编辑' : '新增'}邮件配置</span>
          <button type="button" class="ai-email-modal-close" aria-label="关闭" onclick="opsAiQualityEmailModal=null; renderAiDailyEmailDrawer();">✕</button>
        </div>
        <div class="ai-email-modal-body">
          <label style="font-weight:700;">邮件任务名称
            <input class="form-input" id="aiCfgName" value="${aiDailyEmailEscape(c.taskName)}" placeholder="仅支持中文、英文、数字、符号，最多100个汉字" ${dis} style="margin-top:4px; font-weight:400;" /></label>
          <label style="font-weight:700;">邮件标题（支持变量，如 {日期}）
            <div style="display:flex; gap:8px; margin-top:4px;">
              <input class="form-input" id="aiCfgTitle" value="${aiDailyEmailEscape(c.title)}" ${dis} style="font-weight:400;" />
              ${ro ? '' : `<select class="form-input" style="width:110px; font-weight:400;" onchange="aiDailyInsertVar('aiCfgTitle', this.value); this.value='';">
                <option value="">插入变量</option><option value="{日期}">{日期}</option>
              </select>`}
            </div>
          </label>
          <label style="font-weight:700;">收件人
            <input class="form-input" id="aiCfgTo" value="${aiDailyEmailEscape(c.to)}" placeholder="支持多个收件人，请使用英文逗号(,)分隔" ${dis} style="margin-top:4px; font-weight:400;" /></label>
          <label style="font-weight:700;">抄送人
            <input class="form-input" id="aiCfgCc" value="${aiDailyEmailEscape(c.cc)}" placeholder="支持多个抄送人，请使用英文逗号(,)分隔" ${dis} style="margin-top:4px; font-weight:400;" /></label>
          <label style="font-weight:700;">邮件正文
            <textarea class="form-input" id="aiCfgBody" rows="4" ${dis} style="margin-top:4px; font-weight:400;">${aiDailyEmailEscape(c.body)}</textarea>
            ${ro ? '' : `<div style="display:flex; gap:8px; margin-top:6px;">
              <button class="btn-secondary" type="button" style="padding:5px 12px; font-size:12px;" onclick="aiDailyInsertVar('aiCfgBody', '{日期}')">插入变量</button>
            </div>`}
          </label>
          <label style="font-weight:700; display:flex; align-items:center; gap:8px;">
            <input type="checkbox" id="aiCfgAttach" ${c.attach ? 'checked' : ''} ${ro ? 'disabled' : ''} />是否有附件（Excel 附件）
          </label>
        </div>
        <div class="ai-email-modal-footer">
          <button class="btn-secondary" type="button" onclick="opsAiQualityEmailModal=null; renderAiDailyEmailDrawer();">${ro ? '关闭' : '取消'}</button>
          ${ro ? '' : `<button class="btn-blue-primary" type="button" onclick="aiDailyCfgSave()">保存配置</button>`}
        </div>
      </div>
    </div>`;
}

/* —— 发送测试弹窗 —— */
function aiDailyTestModalHTML() {
  const c = aiDailyEmailConfigs.find(x => x.id === opsAiQualityEmailEditId) || {};
  return `
    <div class="ai-email-modal-layer" onclick="if(event.target===this) { opsAiQualityEmailModal=null; renderAiDailyEmailDrawer(); }">
      <div class="ai-email-modal-card is-test" role="dialog" aria-modal="true" aria-label="发送测试">
        <div class="ai-email-modal-header"><span>发送测试</span><button type="button" class="ai-email-modal-close" aria-label="关闭" onclick="opsAiQualityEmailModal=null; renderAiDailyEmailDrawer();">✕</button></div>
        <div class="ai-email-modal-body">
        <div class="ai-email-demo-note">原型演示：测试发送不会实际投递邮件。</div>
        <div class="ai-email-test-task">任务：${aiDailyEmailEscape(c.taskName || '-')}</div>
        <label style="font-size:13px; font-weight:700;">测试收件人
          <input class="form-input" id="aiTestTo" placeholder="请输入测试邮箱，多个可用英文逗号分隔" style="margin-top:4px; font-weight:400;" /></label>
        </div>
        <div class="ai-email-modal-footer">
          <button class="btn-secondary" type="button" onclick="opsAiQualityEmailModal=null; renderAiDailyEmailDrawer();">取消</button>
          <button class="btn-blue-primary" type="button" onclick="aiDailyCfgSendTest()">发送测试</button>
        </div>
      </div>
    </div>`;
}


/* ==================== 8. 下载列表 模块 ==================== */
function renderOpsDownloadListPage() {
  const container = document.getElementById('opsDownloadListPage');
  if (!container) return;

  const downloadMockData = [
    { id: 1, type: '外呼任务明细表', creator: '电销主管(张敏)', submitTime: '2026-09-16 14:30:12', status: 1, statusName: '成功', filename: '外呼任务明细表_2026-09-16.xlsx' },
    { id: 2, type: '录音列表导出', creator: '电销主管(张敏)', submitTime: '2026-09-16 11:20:00', status: 1, statusName: '成功', filename: '录音列表导出_2026-09-16.zip' },
    { id: 3, type: '总部NEV日报数据', creator: '系统自动生成', submitTime: '2026-09-16 09:00:00', status: 1, statusName: '成功', filename: '总部NEV日报_2026-09-15.xlsx' },
    { id: 4, type: 'AI渠道质量日报', creator: '电销主管(张敏)', submitTime: '2026-09-16 15:45:00', status: 2, statusName: '进行中', filename: '生成中...' },
    { id: 5, type: '批量下发日志汇总', creator: '系统管理员', submitTime: '2026-09-15 18:00:00', status: 0, statusName: '失败', filename: '导出超时未生成' }
  ];

  container.innerHTML = `
    <div style="padding:16px;">
      <section style="background:#fff; border-radius:12px; padding:16px; margin-bottom:16px; border:1px solid #e2e8f0;">
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:12px;">
          <label style="font-size:12px; color:#64748b;">文件类型<select class="form-input" style="margin-top:4px;"><option>全部类型</option><option>外呼任务明细表</option><option>录音列表导出</option><option>总部NEV日报数据</option></select></label>
          <label style="font-size:12px; color:#64748b;">提交时间范围<div><input class="form-input" type="date" value="2026-09-09" style="width:48%; display:inline-block;" /> ~ <input class="form-input" type="date" value="2026-09-16" style="width:48%; display:inline-block;" /></div></label>
          <div style="display:flex; align-items:flex-end; gap:8px;">
            <button class="btn-blue-primary" type="button" style="padding:8px 18px;" onclick="if(typeof showToast==='function') showToast('列表已更新', true)">查询</button>
            <button class="btn-outline-blue" type="button" style="padding:8px 18px;" onclick="renderOpsDownloadListPage()">🔄 刷新列表</button>
          </div>
        </div>
      </section>

      <section style="background:#fff; border-radius:12px; padding:16px; border:1px solid #e2e8f0;">
        <table class="mw-report-table" style="width:100%; border-collapse:collapse; font-size:13px;">
          <thead>
            <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0; text-align:left;">
              <th style="padding:10px;">序号</th><th style="padding:10px;">文件类型</th><th style="padding:10px;">创建人</th><th style="padding:10px;">提交时间</th><th style="padding:10px;">生成状态</th><th style="padding:10px;">操作 (点击下载)</th>
            </tr>
          </thead>
          <tbody>
            ${downloadMockData.map(item => `
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:10px;">${item.id}</td>
                <td style="padding:10px; font-weight:700;">${item.type}</td>
                <td style="padding:10px;">${item.creator}</td>
                <td style="padding:10px; color:#64748b;">${item.submitTime}</td>
                <td style="padding:10px;">
                  <span style="padding:2px 8px; border-radius:4px; font-size:12px; background:${item.status===1?'#dcfce7':item.status===2?'#dbeafe':'#ffe4e6'}; color:${item.status===1?'#166534':item.status===2?'#1e40af':'#9f1239'};">
                    ${item.statusName}
                  </span>
                </td>
                <td style="padding:10px;">
                  ${item.status === 1 ? `
                    <button type="button" style="color:#2563eb; border:none; background:none; cursor:pointer; font-weight:700;" onclick="if(typeof showToast==='function') showToast('开始下载文件【${item.filename}】...', true)">💾 ${item.filename}</button>
                  ` : item.status === 2 ? `
                    <span style="color:#64748b; font-size:12px;">⏳ 正在生成...</span>
                  ` : `
                    <span style="color:#9f1239; font-size:12px;">生成失败</span>
                  `}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </section>
    </div>
  `;
}


/* ==================== 6. 人工坐席工单 模块 ==================== */
const opsManualWorkordersMockData = [
  { index: 1, taskId: '2026080100000000001', leadId: '1883735719848067112', channelR: 'R6-总部新媒体', customerName: '用户', phone: '18874369548', intentSeries: '2026款探陆', latestSeries: '2026款探陆', followStatus: '已完成', followCount: 5, taskType: '预外呼', initialStatus: '培育中', initialLevel: 'H', initScore: 85, assignType: '首次分配', assignTime: '2026-08-01 00:00:10', agentAccount: '电销D组张敏', store: '广州东风日产天河店', city: '广州', notes: '客户已确认本周六预约到店试驾，关注置换补贴。' },
  { index: 2, taskId: '2026080100000000002', leadId: '1883735719848067115', channelR: 'R1-官网预约', customerName: '陈先生', phone: '15899998888', intentSeries: 'N6', latestSeries: 'N6 智驾版', followStatus: '跟进中', followCount: 3, taskType: '预测外呼', initialStatus: '培育中', initialLevel: 'H', initScore: 72, assignType: '超时转接', assignTime: '2026-08-01 09:15:30', agentAccount: '电销A组李雷', store: '广州东风日产天河店', city: '广州', notes: '原坐席超时未跟进，自动转接后已联系，发送选配手册。' },
  { index: 3, taskId: '2026080100000000003', leadId: '1883735719848067120', channelR: 'R3-车展留资', customerName: '赵女士', phone: '18511112222', intentSeries: 'N7', latestSeries: 'N7 旗舰款', followStatus: '待跟进', followCount: 1, taskType: '预外呼', initialStatus: '待分配', initialLevel: 'A', initScore: 42, assignType: '首次分配', assignTime: '2026-08-01 10:30:00', agentAccount: '电销D组张敏', store: '上海东风日产浦东店', city: '上海', notes: '关注三电终身质保与首发权益。' }
];

let opsManualWorkordersFilter = { startDate: '2026-08-01', endDate: '2026-08-26', keyword: '', followStatus: '', assignType: '', agentAccount: '' };
let opsManualWorkorderDetailTab = 'detail';
let opsActiveManualWorkorder = null;
let opsManualVisitSelection = 'all';
let opsManualCallSelection = null;
let opsManualWorkorderReportSource = '';

function renderOpsManualWorkordersPage() {
  const container = document.getElementById('opsManualWorkordersPage');
  if (!container) return;

  const filteredTasks = opsManualWorkordersMockData.filter(item => {
    const assignDate = item.assignTime.slice(0, 10);
    if (opsManualWorkordersFilter.startDate && assignDate < opsManualWorkordersFilter.startDate) return false;
    if (opsManualWorkordersFilter.endDate && assignDate > opsManualWorkordersFilter.endDate) return false;
    if (opsManualWorkordersFilter.keyword) {
      const kw = opsManualWorkordersFilter.keyword.trim().toLowerCase();
      const match = item.taskId.toLowerCase().includes(kw) || item.leadId.toLowerCase().includes(kw) || item.customerName.toLowerCase().includes(kw) || item.phone.includes(kw);
      if (!match) return false;
    }
    if (opsManualWorkordersFilter.followStatus && item.followStatus !== opsManualWorkordersFilter.followStatus) return false;
    if (opsManualWorkordersFilter.assignType && item.assignType !== opsManualWorkordersFilter.assignType) return false;
    if (opsManualWorkordersFilter.agentAccount && !item.agentAccount.includes(opsManualWorkordersFilter.agentAccount)) return false;
    return true;
  });

  const statusClass = status => ({ '已完成': 'done', '跟进中': 'progress', '待跟进': 'pending', '暂缓': 'paused' }[status] || 'paused');
  container.innerHTML = `
    <section class="mw-report-filter-card">
      <div class="mw-report-filter-title">筛选查询</div>
      <div class="mw-report-filter-grid">
        <label>人工回访工单<input class="form-input" id="mwFilterKeyword" placeholder="请输入工单、线索编码、客户或电话" value="${opsManualWorkordersFilter.keyword}" /></label>
        <label>跟进状态<select class="form-input" id="mwFilterFollowStatus"><option value="">全部</option>${['已完成', '跟进中', '待跟进', '暂缓'].map(value => `<option value="${value}" ${opsManualWorkordersFilter.followStatus === value ? 'selected' : ''}>${value}</option>`).join('')}</select></label>
        <label>分配类型<select class="form-input" id="mwFilterAssignType"><option value="">全部</option>${['首次分配', '重新分配', '超时转接'].map(value => `<option value="${value}" ${opsManualWorkordersFilter.assignType === value ? 'selected' : ''}>${value}</option>`).join('')}</select></label>
        <label>坐席账号<select class="form-input" id="mwFilterAgent"><option value="">全部坐席</option>${[['张敏','电销D组张敏'],['李雷','电销A组李雷'],['王五','电销B组王五'],['赵六','电销C组赵六']].map(([value, label]) => `<option value="${value}" ${opsManualWorkordersFilter.agentAccount === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
        <div class="mw-report-filter-actions"><button class="btn-blue-primary" type="button" onclick="applyOpsManualWorkordersFilter()">查询</button><button class="btn-outline-blue" type="button" onclick="resetOpsManualWorkordersFilter()">重置</button></div>
      </div>
      <div class="mw-report-filter-more"><label>分配时间<div><input class="form-input" type="date" value="${opsManualWorkordersFilter.startDate}" id="mwFilterStartDate" /><span>至</span><input class="form-input" type="date" value="${opsManualWorkordersFilter.endDate}" id="mwFilterEndDate" /></div></label></div>
    </section>

    <section class="mw-report-summary" aria-label="工单统计摘要">
      <div><span>总派发工单</span><strong>128<small> 单</small></strong></div><div><span>已跟进完成</span><strong class="success">105<small> 单（82%）</small></strong></div><div><span>待跟进工单</span><strong class="warning">15<small> 单</small></strong></div><div><span>平均跟进次数</span><strong class="primary">3.4<small> 次/单</small></strong></div><div><span>超时转接比例</span><strong class="danger">3.1%</strong></div>
    </section>

    <section class="mw-report-table-card">
      <div class="mw-report-table-toolbar"><h2>人工坐席工单</h2><div><button class="btn-outline-blue" type="button" onclick="exportOpsManualWorkordersReport()">导出数据</button><select class="form-input" aria-label="排序字段"><option>分配时间</option></select><select class="form-input" aria-label="排序方向"><option>降序</option><option>升序</option></select><button class="btn-outline-blue" type="button">字段显示</button></div></div>
      <div class="mw-report-table-scroll"><table class="mw-report-table">
        <thead>
          <tr><th>序号</th><th>人工回访工单</th><th>培育线索编码</th><th>线索渠道</th><th>客户姓名</th><th>联系电话</th><th>意向车系</th><th>最新留资车系</th><th>跟进状态</th><th>跟进次数</th><th>任务类型</th><th>初始线索状态</th><th>初始意向级别</th><th>分配类型</th><th>分配时间 ↓</th><th>坐席账号</th><th>操作</th></tr>
        </thead>
        <tbody>
          ${filteredTasks.length ? filteredTasks.map(item => `
            <tr><td>${item.index}</td><td class="mono">${item.taskId}</td><td class="mono">${item.leadId}</td><td>${item.channelR}</td><td class="customer">${item.customerName}</td><td class="mono">${item.phone}</td><td>${item.intentSeries}</td><td>${item.latestSeries}</td><td><span class="mw-status ${statusClass(item.followStatus)}">${item.followStatus}</span></td><td class="center strong">${item.followCount}</td><td>${item.taskType}</td><td>${item.initialStatus}</td><td class="center level">${item.initialLevel}</td><td class="${item.assignType === '超时转接' ? 'assign-alert' : ''}">${item.assignType}</td><td class="muted">${item.assignTime}</td><td>${item.agentAccount}</td><td><button class="mw-detail-link" type="button" onclick="openOpsWorkorderDetailModal('${item.taskId}')">详情</button></td></tr>
          `).join('') : `
            <tr><td colspan="17" class="empty">暂无符合条件的人工坐席工单数据</td></tr>
          `}
        </tbody>
      </table></div>
      ${renderOpsReportPagination(filteredTasks.length)}
    </section>
  `;
}

function applyOpsManualWorkordersFilter() {
  opsManualWorkordersFilter.startDate = document.getElementById('mwFilterStartDate')?.value || '';
  opsManualWorkordersFilter.endDate = document.getElementById('mwFilterEndDate')?.value || '';
  opsManualWorkordersFilter.keyword = document.getElementById('mwFilterKeyword')?.value || '';
  opsManualWorkordersFilter.followStatus = document.getElementById('mwFilterFollowStatus')?.value || '';
  opsManualWorkordersFilter.assignType = document.getElementById('mwFilterAssignType')?.value || '';
  opsManualWorkordersFilter.agentAccount = document.getElementById('mwFilterAgent')?.value || '';
  renderOpsManualWorkordersPage();
  if (typeof showToast === 'function') showToast('工单筛选条件已生效', true);
}

function resetOpsManualWorkordersFilter() {
  opsManualWorkordersFilter = { startDate: '2026-08-01', endDate: '2026-08-26', keyword: '', followStatus: '', assignType: '', agentAccount: '' };
  renderOpsManualWorkordersPage();
  if (typeof showToast === 'function') showToast('筛选条件已重置', true);
}

function exportOpsManualWorkordersReport() {
  if (typeof showToast === 'function') showToast('正在导出【人工坐席工单】报表 (CSV)...', true);
}

function showOpsManualWorkorderDetailPage(taskId, reportSource) {
  const task = opsManualCallTaskMockData.find(row => row.taskCode === taskId);
  const item = task ? {
    ...task, taskId: task.taskCode, leadId: task.clueCode, channelR: task.rChannel,
    customerName: task.custName, intentSeries: task.series, initialStatus: task.initialClueStatus
  } : opsManualWorkordersMockData.find(row => row.taskId === taskId);
  if (!item) {
    showToast('未找到对应的人工外呼工单', false);
    return;
  }
  opsMaskedDetailItem = null;
  showOpsManualWorkorderDetail(item, reportSource);
}

function showOpsManualWorkorderDetail(item, reportSource = '') {
  opsManualWorkorderReportSource = reportSource;
  const section = reportSource ? '总部培育报表' : '人工坐席工单';
  opsActiveManualWorkorder = item;
  opsManualVisitSelection = 'all';
  opsManualCallSelection = null;
  opsManualWorkorderDetailTab = 'detail';
  document.querySelector('nav[aria-label="培育策略三级菜单"]')?.classList.add('hidden');
  document.querySelector('.leads-nav')?.classList.remove('show');
  document.querySelector('.reports-nav')?.classList.add('show');
  if (typeof setReportsNavActive === 'function') setReportsNavActive(section);
  if (typeof setSidebarActiveByName === 'function') setSidebarActiveByName('统计报表');
  if (typeof hideLeadPages === 'function') hideLeadPages();
  if (typeof setPolicyContentVisible === 'function') setPolicyContentVisible(false);
  document.getElementById('designStage')?.classList.remove('show');
  if (typeof setPageName === 'function') setPageName(`业务模块 / 统计报表 / ${section} / 工单详情`);
  renderOpsManualWorkorderDetailPage(item);
  document.getElementById('opsManualWorkorderDetailPage')?.classList.add('show');
  document.querySelector('#opsManualWorkorderDetailPage .detail-page-title')?.focus();
}

const opsWorkorderDetailTabs = [
  ['detail', '任务详情'], ['aiCall', 'AI外呼录音'], ['tags', '对话标签'],
  ['quality', '员工质检'], ['review', '智能预评'], ['timeline', '时光轴']
];

function renderOpsWorkorderDetailFrame(pageId, view) {
  const page = document.getElementById(pageId);
  if (!page) return;
  const summary = view.focusLayout ? view.summary : [
    ['任务编码', view.taskCode],
    ['任务状态', view.status, view.status === '已完成' ? 'success' : 'primary'],
    [view.contactLabel || (view.masked ? '客户姓名/电话（脱敏）' : '客户姓名/电话'), [view.customerName, view.phone].filter(Boolean).join(' ')],
    ['意向车系', view.intentSeries],
    ...view.summary
  ];
  const tabs = opsWorkorderDetailTabs.filter(([key]) => view.tabs.includes(key));
  page.innerHTML = `
    <header class="detail-page-header mw-workorder-detail-header">
      <div>
        <h1 class="detail-page-title hq-workorder-heading" tabindex="-1">${view.title}</h1>
        <div class="detail-page-subtitle">业务模块 / 统计报表 / ${escapeHtml(view.path)} / ${formatOpsHqCellValue(view.taskCode)}</div>
      </div>
      <div class="lead-toolbar-right">${view.seatTaskUrl ? `<a class="btn-secondary" href="${escapeHtml(view.seatTaskUrl)}" target="_blank" rel="noopener">打开坐席任务</a>` : ''}${view.handoffUrl ? `<a class="btn-secondary" href="${escapeHtml(view.handoffUrl)}" target="_blank" rel="noopener">查看接口交接</a>` : ''}${view.onCodeHelp ? '<button class="btn-secondary" type="button" data-workorder-code-help="all">编号说明</button>' : ''}<button class="btn-secondary" type="button" data-return-workorder>返回列表</button></div>
    </header>
    <section class="mw-workorder-detail-summary hq-workorder-summary" aria-label="${view.summaryLabel}">
      ${summary.map(([label, value, tone]) => `<div><span>${label}</span><strong class="${tone || ''}">${formatOpsHqCellValue(value)}</strong></div>`).join('')}
    </section>
    <section class="mw-workorder-detail-content hq-shared-workorder-content">
      <div class="hq-workorder-detail-tabs" role="group" aria-label="${view.tabsLabel}">
        ${tabs.map(([key, label]) => `<button type="button" aria-pressed="${view.activeTab === key}" data-workorder-tab="${key}">${label}</button>`).join('')}
      </div>
      <div class="hq-workorder-detail-pane">${view.body}</div>
    </section>`;
  page.querySelector('[data-return-workorder]').onclick = view.onReturn;
  if (view.onCodeHelp) for (const help of page.querySelectorAll('[data-workorder-code-help]')) {
    help.onclick = () => view.onCodeHelp(page, help.dataset.workorderCodeHelp, help);
  }
  for (const button of page.querySelectorAll('[data-workorder-tab]')) {
    button.onclick = () => view.onTab(button.dataset.workorderTab);
  }
}

function renderOpsManualWorkorderDetailPage(item) {
  const source = opsManualWorkorderReportSource;
  const masked = item === opsMaskedDetailItem;
  const path = source
    ? `总部培育报表 / 人工外呼任务明细 / ${source === 'masked' ? '抖音掩码留资' : '常规培育'}`
    : '人工坐席工单';
  renderOpsWorkorderDetailFrame('opsManualWorkorderDetailPage', {
    handoffUrl:item.handoffUrl,
    seatTaskUrl:item.seatTaskUrl,
    onCodeHelp:masked ? (page,key,trigger)=>openOpsWorkorderCodeHelp(page,item,key,trigger) : undefined,
    title: '查看人工坐席工单', path, taskCode: item.taskId, status: item.followStatus, focusLayout:true,
    customerName: item.customerName, phone: item.phone, intentSeries: item.intentSeries, masked,
    contactLabel: masked ? '客户姓名/联系电话' : undefined,
    summaryLabel: '工单摘要', summary: [
      ['客户',item.customerName], ['跟进状态',item.followStatus,item.followStatus === '已完成' ? 'success' : 'primary'],
      ['责任坐席',item.agentAccount], ['当前意向车系',item.intentSeries],
      ['最近跟进',masked ? new Map(item.overview).get('最新跟进时间') : item.lastFollowTime],
      ...(!['已完成','任务终止','已退回临时池','已转门店'].includes(item.followStatus) && hasOpsWorkorderValue(item.nextReviewTime || (masked ? new Map(item.overview).get('计划下次回访时间') : ''))
        ? [['下次回访',item.nextReviewTime || new Map(item.overview).get('计划下次回访时间')]] : [])
    ].filter(([,value]) => hasOpsWorkorderValue(value)),
    tabsLabel: '工单详情分区', tabs: masked ? ['detail', 'aiCall', 'timeline'] : opsWorkorderDetailTabs.map(([key]) => key),
    activeTab: opsManualWorkorderDetailTab, body: renderOpsManualWorkorderDetailContent(item),
    onReturn: returnToOpsManualWorkorderList, onTab: tab => switchOpsManualWorkorderDetailTab(item.taskId, tab)
  });
}

function openOpsWorkorderDetailModal(taskId, reportSource) {
  showOpsManualWorkorderDetailPage(taskId, reportSource);
}

function switchOpsManualWorkorderDetailTab(taskId, tab) {
  if (opsActiveManualWorkorder?.taskId !== taskId) return;
  opsManualWorkorderDetailTab = tab;
  renderOpsManualWorkorderDetailPage(opsActiveManualWorkorder);
  document.querySelector('#opsManualWorkorderDetailPage .hq-workorder-detail-tabs [aria-pressed="true"]')?.focus();
}

// 使用原型中的演示客户和演示编号，补齐复查样例的回访、通话及质检数据。
const opsManualDetailSamples = {
  TASK20260916001: {
    media: '微信公众号', project: '总部新能源小程序预约试驾（演示）',
    aiCount: 3, manualCount: 4, leadStatus: '高意向', leadType: '一般留资线索',
    leadSource: 'DNDC-车巴巴', capturedAt: '2026-09-16 09:12:00', gender: '男',
    store: '广州天河专营店', ipLocation: '广州', smartcode: 'DEMO-SC-001',
    ruleName: '渠道配置器', ruleId: 'DEMO-RULE-001', ruleVersion: '3',
    agentLogin: 'demo-agent-d',
    review: { label: '无效号码', score: 10, reason: '预评时判断该号码无法触达客户。',
      summary: '最近一次留资日期为 2026-09-16，有效留资次数为 0。',
      tags: [['最近一次留资日期', '2026-09-16'], ['有效留资次数', 0]] },
    visits: [
      { createdAt: '2026-09-16 09:42:03', description: '客户关注购车补贴，约定下次确认。', converted: '否' },
      { createdAt: '2026-09-16 09:39:10', submittedAt: '2026-09-16 09:40:12', contact: '无人接听',
        result: '下次回访', nextVisitAt: '2026-09-16 19:00:00', level: 'E', converted: '否',
        description: '本次未接通，安排下次回访。', note: '无人接听' },
      { createdAt: '2026-09-16 09:33:20', submittedAt: '2026-09-16 09:36:48', contact: '正常接通',
        result: '下次回访', level: 'E', converted: '否', description: '确认意向车系，客户同意稍后联系。',
        note: '客户关注试驾及车辆权益。', calls: [{
          id: 'DEMO-MANUAL-CALL-003', duration: 74,
          transcript: [
            ['坐席', '2026-09-16 09:34:02', '您好，我是总部的试驾顾问，请问您还在关注探陆吗？'],
            ['客户', '2026-09-16 09:34:08', '对，我还想了解一下试驾和置换政策。'],
            ['坐席', '2026-09-16 09:34:14', '可以，我先介绍车辆权益，再跟您确认试驾时间。']
          ],
          summary: '客户关注探陆的试驾安排和置换权益。',
          tags: [['客户意向信息', '探陆、置换'], ['时间信息', '稍后联系']],
          concerns: ['试驾安排', '置换权益'],
          quality: { base: 100, deduction: 35, compliance: [],
            strengths: '开场身份清楚，能介绍车辆权益并主动了解试驾意愿。',
            advice: '补充购车时间和用途的询问，结束前确认后续联系安排。',
            groups: [
              { name: '销售引导及话术标准', score: 57, passed: ['报品牌+自我介绍', '确认留资意愿', '问客户城市', '问购车方式', '主动邀请到店试驾', '主动报车辆权益', '主动报车辆价格'], missing: ['问购车时间', '问购车用途', '确认客户姓氏', '添加客户微信', '礼貌结束'] },
              { name: '应对技巧', score: 50, passed: ['置换政策应答', '价格问题应答'], missing: ['不关注挽回技巧', '交叉引导应答', '产品配置应答', '贷款政策应答'] },
              { name: '服务态度', score: 100, passed: ['服务热情度', '通话礼仪'], missing: [] },
              { name: '通话行为', score: 100, passed: ['无效沟通', '静默回复'], missing: [] }
            ] }
        }] },
      { createdAt: '2026-09-16 09:31:00', submittedAt: '2026-09-16 09:31:19', contact: '客户拒绝',
        result: '下次回访', level: 'E', converted: '否', description: '本次通话很短，安排后续回访。',
        calls: [{ id: 'DEMO-MANUAL-CALL-004', duration: 12, skipReason: '时长未达30秒的录音' }] }
    ]
  },
  TASK20260916006: {
    media: '总部自媒体-抖音', project: '总部自媒体直播投放（演示）',
    aiCount: 3, manualCount: 3, leadStatus: '高意向', leadType: '一般留资线索',
    capturedAt: '2026-09-10 15:54:12', gender: '男', intentLevel: 'B（计划3个月内购车）',
    store: '赣州南康专营店（演示）', ipLocation: '赣州', smartcode: 'DEMO-SC-006',
    ruleName: '渠道配置器', ruleId: 'DEMO-RULE-006', ruleVersion: '3', agentLogin: 'demo-agent-e',
    visits: [
      { createdAt: '2026-09-16 14:19:49', converted: '否',
        description: '总部验证号码有效，本次未接通，请门店跟进处理。', note: '无人接听' },
      { createdAt: '2026-09-16 11:25:46', submittedAt: '2026-09-16 11:26:29',
        contact: '无人接听', result: '下次回访', level: 'E', nextVisitAt: '2026-09-16 19:00:00',
        converted: '否', description: '本次未接通，安排下次回访。', note: '无人接听' },
      { createdAt: '2026-09-14 14:48:54', submittedAt: '2026-09-14 14:48:59',
        contact: '客户拒绝', result: '下次回访', level: 'E', nextVisitAt: '2026-09-17 19:00:00',
        converted: '否', description: '客户未继续沟通。' }
    ]
  }
};

function getOpsRegularManualVisits(item) {
  const sample = opsManualDetailSamples[item.taskId];
  const latest = item.lastFollowTime ? {
    submittedAt: item.lastFollowTime, contact: item.lastTouchStatus, result: item.lastReturnResult,
    nextVisitAt: item.nextReviewTime, level: item.lastLevel, reason: item.lastResultReason
  } : null;
  if (!sample?.visits.length) return latest ? [latest] : [];
  return [{ ...latest, ...sample.visits[0] }, ...sample.visits.slice(1)];
}

function renderOpsRegularWorkorderDetail(item) {
  const sample = opsManualDetailSamples[item.taskId] || {};
  const visits = getOpsRegularManualVisits(item);
  const sections = [
    ['跟进概况', [
      ['接收时间', item.receiveTime], ['跟进状态', item.followStatus], ['跟进次数', item.followCount],
      ['最新跟进时间', item.lastFollowTime], ['计划下次回访时间', item.nextReviewTime], ['是否逾期', item.isOverdue],
      ['最新回访结果', item.lastReturnResult], ['最新接触状态', item.lastTouchStatus], ['最新意向级别', item.lastLevel],
      ['最新线索结果原因', item.lastResultReason, 'wide']
    ]],
    ['任务处理信息', [
      ['初始意向级别', item.initialLevel], ['初始化预评分', item.initScore == null ? '' : item.initScore + '分'],
      ['初始线索状态', item.initialStatus], ['线索R渠道', item.channelR], ['媒体名称', sample.media],
      ['新任务类型', item.newTaskType], ['大项目名', sample.project, 'wide'],
      ['人工手动下发', item.manualDispatch], ['人工手动下发更新时间', item.manualDispatchTime],
      ['人工外呼无人接通场景', item.noConnectScene], ['推送到预外呼状态', item.pushPreCallStatus],
      ['试驾排程试点线索', item.driveSchedule], ['任务异常原因', item.taskExpReason],
      ['培育次数-AI', sample.aiCount], ['培育次数-人工', sample.manualCount]
    ]],
    ['线索记录', [
      ['培育线索编码', item.leadId], ['联系电话', item.phone], ['客户姓名', item.customerName],
      ['性别', sample.gender], ['备用电话', sample.backupPhone], ['意向门店', sample.store ?? item.store],
      ['意向级别', sample.intentLevel], ['意向车辆', item.intentSeries], ['最新留资车系', item.latestSeries],
      ['留资时间', sample.capturedAt], ['线索类型', sample.leadType], ['线索来源', sample.leadSource ?? item.initialClueSource],
      ['用户微信号', sample.wechat], ['线索描述', sample.leadDescription], ['IP归属地', sample.ipLocation],
      ['SC', sample.smartcode], ['线索备注', sample.leadNote ?? item.notes], ['线索状态', sample.leadStatus],
      ['保客车型', sample.retainedSeries], ['规则名称', sample.ruleName], ['规则ID', sample.ruleId],
      ['规则版本', sample.ruleVersion], ['策略版本名称', sample.strategyName], ['策略版本ID', sample.strategyId]
    ]],
    ['分配信息', [
      ['分配账号', sample.agentLogin], ['分配账号名称', item.agentAccount], ['分配时间', item.assignTime],
      ['分配规则', item.assignRule]
    ]],
    ...visits.map((visit, index) => ['回访记录 ' + (index + 1), [
      ['创建时间', visit.createdAt], ['提交状态', visit.submittedAt ? '已提交' : ''], ['提交时间', visit.submittedAt],
      ['沟通方式', '人工外呼-官方号'], ['接触状态', visit.contact], ['回访结果', visit.result],
      ['意向级别', visit.level], ['客户性别', sample.gender], ['计划下次回访时间', visit.nextVisitAt],
      ['下发门店', visit.store], ['意向车辆', item.intentSeries], ['购车方式', visit.purchaseMethod],
      ['计划购买时间', visit.purchaseTime], ['备用电话', visit.backupPhone], ['预计到店时间', visit.arrivalTime],
      ['添加企微', visit.wechat], ['结果原因', visit.reason], ['提交人', sample.agentLogin ? sample.agentLogin + ' · ' + item.agentAccount : ''],
      ['预评级分数', visit.score], ['异常原因', visit.exception], ['是否预评分转换', visit.converted]
    ], [
      ['回访描述', visit.description], ['备注信息', visit.note],
      ['通话文本', visit.calls?.flatMap(call => call.transcript || [])], ['下发原因小结', visit.dispatchSummary]
    ]])
  ];
  const notice = [
    item.followStatus === '任务终止' && item.nextReviewTime && item.nextReviewTime !== '-' ? '任务已终止，计划下次回访时间为历史记录。' : '',
    item.followCount > visits.length ? `当前可查看 ${visits.length} 条回访记录，任务累计跟进 ${item.followCount} 次。` : ''
  ].filter(Boolean).join(' ');
  return renderOpsManualFocusedSections(item, sections, notice);
}

function renderOpsPlatformPhoneSummary(platform) {
  const show = formatOpsHqCellValue;
  const explanation = /超过等待窗口|等待已结束/.test(platform.reason || '')
    ? '等待结束后才收到平台号码，系统已选定当前联系电话，因此未更换号码。'
    : /旧提交|归档/.test(platform.reason || '') ? '这次回传属于之前的提交，已保留记录，不更改当前联系电话。'
    : platform.reason || '已保留回传记录，未更改当前联系电话。';
  return `<div class="hq-focus-platform" data-platform-phone-summary><span class="hq-focus-eyebrow">平台回传</span>
    ${platform.status === 'valid_received' ? `<div class="hq-focus-platform-line"><strong>${show(platform.phone || '无明文查看权限')}</strong><span class="hq-focus-badge">${platform.adoption === 'adopted' ? '已采用' : '未采用'}</span></div>
      <p class="hq-focus-muted">${show(opsMaskedReportDate(platform.receivedAt) || '历史时间未记录')}收到${platform.source ? ' · '+show(platform.source) : ''}</p>
      ${platform.adoption !== 'adopted' ? `<p class="hq-focus-explanation">${show(explanation)}</p>` : ''}`
      : `<p>${platform.status === 'no_valid_return' ? '尚未收到有效手机号' : '历史记录不足，无法判断是否回传'}</p>`}
    <span class="hq-focus-help">平台回传号码与当前使用号码可能不同。</span></div>`;
}

function renderOpsPlatformPhoneRecords(platform) {
  if (!platform.records?.length) return '';
  const show = formatOpsHqCellValue;
  return `<section data-platform-phone-records><h3>平台回传记录</h3><div class="hq-focus-table-wrap"><table class="hq-focus-table"><thead><tr><th>收到时间</th><th>回传手机号</th><th>处理结果</th><th>原因</th></tr></thead><tbody>
    ${platform.records.map(record => `<tr><td>${show(opsMaskedReportDate(record.receivedAt) || '历史时间未记录')}</td><td>${show(record.valid ? record.phone || '无明文查看权限' : '无效回传，不展示号码')}</td><td>${record.adoption === 'adopted' ? '已采用' : '未采用'}</td><td>${show(record.reason)}</td></tr>`).join('')}
    </tbody></table></div></section>`;
}

function renderOpsManualFocusedSections(item, sections, notice = '') {
  const masked = item === opsMaskedDetailItem;
  const overview = sections.filter(([title]) => ['跟进概况','任务处理信息'].includes(title)).flatMap(([,fields]) => fields);
  const values = new Map(overview.map(([label,value]) => [label,value]));
  const read = label => values.get(label);
  const exists = hasOpsWorkorderValue;
  const show = value => formatOpsHqCellValue(value);
  const fieldsHtml = fields => renderOpsWorkorderFields(fields.filter(([,value]) => exists(value)), masked);
  const syncPending = item.followStatus === '已完成，回访待补同步';
  const terminal = syncPending || ['已完成','任务终止','已退回临时池','已转门店'].includes(item.followStatus);
  const platform = item.platformReturn || {status:'unknown',records:[]};
  const dispatch = read('正式下发状态');
  const source = read('最终号码来源');
  const latest = sections.find(([title]) => title.startsWith('回访记录'));
  const recent = new Map(latest?.[1] || []);
  const result = read('最新回访结果') || recent.get('回访结果');
  const next = read('计划下次回访时间');
  const waitReason = read('空号等待处理');
  let headline = terminal ? item.followStatus === '已完成' ? '工单已完成' : item.followStatus : '待继续跟进';
  let guidance = terminal ? item.followStatus === '已完成' ? '本次跟进已结束，可查看下方回访与处理记录。' : '总部已停止本次跟进，历史记录保留。'
    : exists(next) ? `按约定时间 ${next} 继续回访。` : '由责任坐席继续跟进并记录回访结果。';
  if (syncPending) {
    headline = '试驾已确认，回访待补同步';
    guidance = '沿原试驾工单补同步本次回访，保留已确认的正式线索与预约。';
  } else if (masked && exists(dispatch)) {
    headline = dispatch === '正式下发成功' ? '线索已下发成功' : dispatch === '下发失败' ? '线索下发失败，待处理' : '号码已确认，等待下发结果';
    guidance = dispatch === '正式下发成功' ? '最终联系电话与线索下发均已确认。' : dispatch === '下发失败' ? '按原下发单重试；成功确认前工单保持未完成。' : '当前仍未确认下发成功，保留原任务，暂停重复提交。';
  } else if (masked && ['未填手机号，等待明文','候选已保存，等待明文'].includes(read('号码确认状态'))) {
    headline = '等待平台回传手机号';
    const deadline = read('空号回传等待截止') || read('等待明文截止时间');
    guidance = `等待至 ${deadline || '本次窗口结束'}，期间暂停拨打与重复回访提交。`;
  } else if (masked && item.followStatus === '待组长处理') {
    headline = '原坐席无法承接，待组长处理'; guidance = '保留原任务和回访信息，由组长在待跟进列表重新分配。';
  } else if (masked && item.followStatus === '待继续跟进') {
    headline = '已恢复跟进'; guidance = waitReason || '20分钟内未取得有效手机号，请继续跟进。';
  } else if (masked && !terminal && exists(waitReason)) {
    guidance = waitReason;
  }
  const tone = item.followStatus === '已完成' ? 'success' : syncPending || /失败|组长|逾期/.test(headline) ? 'warning' : 'info';
  const numberSource = masked ? exists(source) ? source : '' : '';
  const currentNumber = `<section class="hq-focus-card" aria-label="联系号码">
    <h2>联系号码</h2><span class="hq-focus-eyebrow">当前使用手机号</span>
    <strong class="hq-focus-phone">${show(item.phone || '尚未确认')}</strong>
    ${numberSource ? `<p class="hq-focus-muted">来源：${show(numberSource === '坐席填写' ? '坐席提供，已核验' : numberSource)}</p>` : ''}
    ${masked ? renderOpsPlatformPhoneSummary(platform) : ''}
  </section>`;
  const lead = sections.find(([title]) => title === '线索记录')?.[1] || [];
  const leadMap = new Map(lead);
  const intentStore = leadMap.get('当前意向专营店') || leadMap.get('意向门店');
  const companion = `<section class="hq-focus-card" aria-label="${masked ? '线索下发结果' : '客户意向'}"><h2>${masked ? '线索下发结果' : '客户意向'}</h2>
    ${masked ? `<strong class="hq-focus-result">${show(dispatch ? dispatch === '正式下发成功' ? '下发成功' : dispatch : '尚无成功下发记录')}</strong>
      <p class="hq-focus-muted">${exists(result) ? '本次回访：'+show(result) : '以正式下发结果为准'}</p>` : ''}
    <dl class="hq-focus-compact">${fieldsHtml([['意向车系',item.intentSeries],['意向门店',intentStore],...(!masked ? [['最新意向级别',read('最新意向级别')],['最新回访结果',result]] : [])])}</dl>
  </section>`;
  const visits = sections.filter(([title]) => title.startsWith('回访记录'));
  const recentFields = latest ? latest[1].filter(([label]) => ['提交时间','创建时间','接触状态','回访结果','计划下次回访时间','提交人'].includes(label)) : [];
  // Prefer submission time over creation time in the concise preview; both remain in the full record.
  const previewFields = recentFields.filter(([label]) => label !== '创建时间' || !exists(recent.get('提交时间')));
  const recentNotes = latest?.[2]?.filter(([label,value]) => label !== '通话文本' && exists(value)) || [];
  const latestHtml = `<section class="hq-focus-card hq-focus-latest"><h2>最近一次回访 <small>${read('跟进次数') ?? item.followCount ?? visits.length} 次跟进</small></h2>
    ${latest ? `<dl class="hq-task-field-grid">${fieldsHtml(previewFields)}</dl>
      ${recentNotes.length ? `<dl class="hq-task-visit-notes">${fieldsHtml(recentNotes)}</dl>` : '<p class="hq-focus-muted">本次未填写回访描述。</p>'}` : '<p class="hq-focus-muted">暂无回访记录。</p>'}
    ${visits.length ? `<details class="hq-focus-subdetails"><summary>查看完整回访记录（${visits.length}条）</summary>${visits.map(([title,fields,notes]) => renderOpsWorkorderVisit(title,fields.filter(([,value]) => exists(value)),notes)).join('')}</details>` : ''}
  </section>`;
  const mainLabels = new Set(['跟进状态','跟进次数','最新跟进时间','计划下次回访时间','最新回访结果','最新接触状态',
    '平台明文回传状态','平台回传手机号','有效回传时间','回传来源','回传号码采用情况','回传处理说明','平台回传记录','正式下发状态',
    '号码确认状态','最终号码来源','空号等待处理']);
  const technical = overview.filter(([label,value]) => !mainLabels.has(label) && exists(value));
  const platformRecords = masked ? renderOpsPlatformPhoneRecords(platform) : '';
  const technicalExtra = [...(masked ? [['号码核验结果',read('号码确认状态')],['最终号码来源（原记录）',source]] : []),
    ...(terminal && exists(next) ? [['原计划下次回访时间',next]] : []),
    ...(exists(waitReason) ? [['原等待处理说明',waitReason]] : []),
    ...(exists(read('最新接触状态')) && read('最新接触状态') !== recent.get('接触状态')
      ? [['最新接触状态',read('最新接触状态')]] : [])];
  const trace = `<details class="hq-focus-disclosure" data-workorder-trace><summary><span>查看处理明细</span><small>号码核验、回传记录与下发编号</small></summary>
    <div class="hq-focus-disclosure-content"><dl class="hq-task-field-grid">${fieldsHtml([...technicalExtra,...technical])}</dl>${platformRecords}
      ${!technical.length && !platformRecords && !technicalExtra.some(([,value])=>exists(value)) ? '<p class="hq-focus-muted">暂无其他处理信息。</p>' : ''}</div></details>`;
  const secondary = sections.filter(([title]) => ['线索记录','分配信息'].includes(title));
  const original = `<details class="hq-focus-disclosure" data-workorder-origin><summary><span>线索与分配信息</span><small>原始留资、渠道及任务归属</small></summary><div class="hq-focus-disclosure-content">
    ${secondary.map(([title,fields])=>`<section><h3>${escapeHtml(title)}</h3><dl class="hq-task-field-grid">${fieldsHtml(fields)}</dl></section>`).join('')}</div></details>`;
  return `<div class="hq-focused-workorder" data-focused-manual-detail>
    <section class="hq-focus-conclusion is-${tone}" role="status"><span class="hq-focus-eyebrow">当前处理</span><div class="hq-focus-heading"><h2>${escapeHtml(headline)}</h2>${exists(read('任务异常原因')) ? `<span class="hq-focus-alert"><span>需关注</span><span>${show(read('任务异常原因'))}</span></span>` : ''}</div><p>${escapeHtml(guidance)}</p></section>
    <div class="hq-focus-cards">${currentNumber}${companion}</div>${latestHtml}${trace}${original}
    ${notice ? `<p class="hq-workorder-section-note">${escapeHtml(notice)}</p>` : ''}</div>`;
}

const opsWorkorderCodeLabels = ['正式线索编号','原下发单','号码提交编号','培育线索编码（原线索编码）','临时池派单标识','入池关联标识'];

function getOpsWorkorderCodeHelp(item) {
  const values = new Map([...(item.overview || []),...(item.lead || []),...(item.assignment || [])].map(([label,value])=>[label,value]));
  const definitions = [
    {label:'任务编码',value:item.taskId,meaning:'总部DCC接单后建立的跟进工单，坐席日常跟进和运营查询主要使用这个编号。',system:'总部 DCC',usage:'查工单进度、责任坐席和回访记录。'},
    {label:'正式线索编号',meaning:'有效手机号确认并正式下发后，下游成功建立的那条线索的编号。',system:'下游正式线索接收系统；当前模拟链路为车巴巴／接入平台。',usage:'核对下游是否真正收到并建成正式线索。',note:'真实编号格式及返回方需以正式接口回执确认，不能直接当作抖音或联友编号。'},
    {label:'原下发单',meaning:'本次正式下发的交接记录号，代表一次下发业务，而不是另一条客户线索。',system:'下发发起方；当前本地模拟由 DNDC 临时池维护。',usage:'查下发回执，失败时沿原单重试，避免重复下发。'},
    {label:'号码提交编号',meaning:'当前CAND示例是一次手机号候选记录的编号，关联本次号码、核验结果及意向快照。',system:'当前本地模拟：DNDC 临时池号码核验模块。',usage:'核对哪一次号码提交得到哪个核验结果；换号重提可产生新记录。'},
    {label:'培育线索编码（原线索编码）',meaning:'此处实际展示上游原始留资的推送编号，并不是总部DCC新生成的工单编号。',system:'上游送池系统传入，临时池及总部 DCC 保留。',usage:'从总部工单追溯到最初那笔留资，核对重推记录。'},
    {label:'临时池派单标识',meaning:'DNDC临时池把留资派给总部DCC时建立的派单任务编号，与总部工单编号分开。',system:'DNDC 临时池',usage:'核对临时池派给谁、总部是否接单，以及派单重试结果。'},
    {label:'入池关联标识',meaning:'上游送池时携带的关联标识，用于把处理结果对应回原始业务记录。',system:'上游送池系统提供；DNDC 临时池保存并透传。',usage:'跨系统交接和回传时关联原记录。POOL演示前缀不代表由临时池生成。'}
  ];
  return definitions.map(definition => {
    const result = {...definition,value:definition.value || values.get(definition.label)};
    if (result.label === '号码提交编号' && hasOpsWorkorderValue(result.value) && !String(result.value).startsWith('CAND-')) {
      result.meaning = '本条展示号码比对或提交请求的追踪编号，用于关联本次请求与核验响应。';
      result.system = '号码比对／提交的发起方；当前原型由总部 DCC 模拟产生。';
      result.note = '当前字段兼容请求编号与候选记录编号；CAND开头的演示值代表候选记录，不能混作同一种编号。';
    }
    return result;
  });
}

function openOpsWorkorderCodeHelp(page, item, requested, trigger) {
  if (!item || item !== opsMaskedDetailItem) return;
  return showOpsCodeHelpDialog(page,getOpsWorkorderCodeHelp(item),requested,trigger,'任务编码',
    '不同编号用于追踪不同阶段。日常查工单，优先使用总部DCC任务编码。');
}

function showOpsCodeHelpDialog(page, entries, requested, trigger, primary, intro) {
  page.querySelector('[data-workorder-code-dialog]')?.remove();
  const selected = requested === 'all' ? primary : requested;
  const dialog = document.createElement('dialog');
  dialog.className = 'hq-code-help-dialog';
  dialog.dataset.workorderCodeDialog = '';
  dialog.setAttribute('aria-labelledby','hq-code-help-title');
  dialog.setAttribute('aria-describedby','hq-code-help-intro');
  dialog.innerHTML = `<header><div><h2 id="hq-code-help-title">编号说明</h2><p id="hq-code-help-intro">${escapeHtml(intro)}</p></div><button type="button" class="btn-secondary" data-close-code-help aria-label="关闭编号说明">关闭</button></header>
    <div class="hq-code-help-scroll"><ol class="hq-code-help-flow" aria-label="业务处理顺序">${['上游原始留资','临时池派单','总部DCC工单','号码核验','正式下发','下游正式线索'].map(label=>`<li>${label}</li>`).join('')}</ol>
    ${entries.map(entry => `<details class="hq-code-help-entry" data-code-help-entry="${escapeHtml(entry.label)}" ${entry.label === selected ? 'open' : ''}>
      <summary><span>${escapeHtml(entry.label)}</span><code>${escapeHtml(entry.value || '本工单暂无该编号')}</code></summary>
      <dl><div><dt>代表什么</dt><dd>${escapeHtml(entry.meaning)}</dd></div><div><dt>来自哪里</dt><dd>${escapeHtml(entry.system)}</dd></div><div><dt>何时使用</dt><dd>${escapeHtml(entry.usage)}</dd></div></dl>
      ${entry.note ? `<p class="hq-code-help-entry-note">${escapeHtml(entry.note)}</p>` : ''}</details>`).join('')}
      <p class="hq-code-help-note">含DEMO的值均为原型演示编号，不是真实系统回执。说明不改变当前工单的数据或处理状态。</p>
    </div>`;
  page.append(dialog);
  dialog.querySelector('[data-close-code-help]').onclick = () => dialog.close();
  dialog.addEventListener('close', () => { dialog.remove(); if (trigger.isConnected) trigger.focus({preventScroll:true}); },{once:true});
  const panels = [...dialog.querySelectorAll('[data-code-help-entry]')];
  const scrollPanel = entry => {
    const scroller = dialog.querySelector('.hq-code-help-scroll');
    scroller.scrollTop += entry.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 10;
  };
  for (const panel of panels) panel.querySelector('summary').addEventListener('click', event => {
    event.preventDefault();
    const willOpen = !panel.open;
    panels.forEach(other => { other.open = false; });
    panel.open = willOpen;
    if (willOpen) requestAnimationFrame(() => { if (dialog.open) scrollPanel(panel); });
  });
  dialog.showModal();
  const entry = [...dialog.querySelectorAll('[data-code-help-entry]')].find(node=>node.dataset.codeHelpEntry === selected);
  if (entry && requested !== 'all') scrollPanel(entry);
  dialog.querySelector('[data-close-code-help]').focus({preventScroll:true});
}

function renderOpsWorkorderFields(fields, codeHelp = false) {
  return fields.map(([label, value, layout, tone]) => {
    const empty = !hasOpsWorkorderValue(value);
    const wide = !empty && (layout === 'wide' && String(value).length > 24 || String(value).length > 40);
    const valueClass = empty ? 'is-empty' : tone ? `is-${tone}` : label === '初始化预评分' ? 'is-primary' : '';
    return `<div${wide ? ' class="is-wide"' : ''}>
      <dt>${escapeHtml(label)}${codeHelp && (Array.isArray(codeHelp) ? codeHelp : opsWorkorderCodeLabels).includes(label) ? `<button type="button" class="hq-code-help-icon" data-workorder-code-help="${escapeHtml(label)}" aria-label="查看${escapeHtml(label)}说明" title="查看编号说明">?</button>` : ''}</dt><dd${valueClass ? ` class="${valueClass}"` : ''}>${empty ? '—' : formatOpsHqCellValue(value)}</dd>
    </div>`;
  }).join('');
}

function hasOpsWorkorderValue(value) {
  return value != null && !['', '-', '—'].includes(String(value).trim());
}

function renderOpsWorkorderVisit(title, fields, notes = []) {
  const visitOrder = ['创建时间', '提交状态', '提交时间', '沟通方式', '接触状态', '回访结果',
    '意向级别', '客户性别', '计划下次回访时间', '下发门店', '意向车辆', '购车方式'];
  const descriptions = notes.filter(([label, value]) => label !== '通话文本' && hasOpsWorkorderValue(value));
  const lines = notes.find(([label]) => label === '通话文本')?.[1];
  return `<section class="hq-workorder-visit">
    <h3 class="hq-classic-section-title">${escapeHtml(title)}</h3>
    <dl class="hq-task-field-grid">${renderOpsWorkorderFields(orderOpsWorkorderFields(fields, visitOrder))}</dl>
    ${descriptions.length ? `<dl class="hq-task-visit-notes">${renderOpsWorkorderFields(descriptions)}</dl>` : ''}
    ${lines?.length ? renderOpsWorkorderTranscriptDisclosure(title, lines) : ''}
  </section>`;
}

function renderOpsWorkorderTranscriptDisclosure(title, lines) {
  return `<details class="wod-chat-stream">
        <summary class="wod-chat-summary">
          <span class="wod-chat-heading"><strong>通话录音转写</strong><span>${lines.length} 条</span></span>
          <span class="wod-chat-action"><span class="wod-chat-expand">展开</span><span class="wod-chat-collapse">收起</span></span>
        </summary>
        <div class="wod-chat-scroll" role="region" aria-label="${escapeHtml(title)}的通话录音转写" tabindex="0">
          <ul class="wod-chat-list">
          ${lines.map(([speaker, time, text]) => {
            const isCust = speaker === '客户';
            return `<li class="wod-chat-bubble${isCust ? '' : ' is-agent'}">
              <div class="wod-chat-meta">
                <span class="wod-pill ${isCust ? 'wod-pill-gray' : 'wod-pill-blue'}">${escapeHtml(speaker)}</span>
                <time>${escapeHtml(time)}</time>
              </div>
              <div class="wod-chat-text">${escapeHtml(text)}</div>
            </li>`;
          }).join('')}
          </ul>
        </div>
      </details>`;
}

function renderOpsWorkorderConversation(lines) {
  if (!lines?.length) return '<p>暂无通话文本</p>';
  return `<ol>${lines.map(([speaker, time, message]) => `<li>
    <div class="hq-visit-speaker"><span class="${speaker === '客户' ? 'is-customer' : ''}">${escapeHtml(speaker)}</span><time>${escapeHtml(time)}</time></div>
    <div class="hq-visit-message">${escapeHtml(message)}</div>
  </li>`).join('')}</ol>`;
}

function orderOpsWorkorderFields(fields, order) {
  const orderedFields = new Map(fields.map(field => [field[0], field]));
  return [...order.map(label => orderedFields.get(label)).filter(Boolean),
    ...fields.filter(([label]) => !order.includes(label))];
}

function renderOpsWorkorderSections(task, sections, notice = '') {
  const mainSectionNames = ['跟进概况', '任务处理信息'];
  const overview = sections.filter(([title]) => mainSectionNames.includes(title)).flatMap(([, fields]) => fields);
  const order = [
    '接收时间', '跟进状态', '跟进次数', '最新跟进时间', '计划下次回访时间', '是否逾期',
    '最新回访结果', '最新线索结果原因', '初始意向级别', '初始化预评分', '最新意向级别', '线索R渠道',
    '媒体名称', '大项目名', '初始线索状态', '人工手动下发', '人工手动下发更新时间', '人工外呼无人接通场景',
    '推送到预外呼状态', '试驾排程试点线索', '新任务类型', '任务异常原因', '培育次数-AI', '培育次数-人工'
  ];
  const commonLeadFields = ['培育线索编码', '培育线索编码（原线索编码）', '线索R渠道', '客户姓名',
    '联系电话', '原始掩码号', '意向车辆', '当前意向车系', '线索来源'];
  const channel = overview.find(([label]) => label === '线索R渠道');
  const otherSections = sections.filter(([title]) => !mainSectionNames.includes(title));
  return `<div class="hq-classic-workorder-body">
    <h2 class="hq-classic-task-id">任务编码 <strong>${formatOpsHqCellValue(task.taskId)}</strong></h2>
    <dl class="hq-task-field-grid hq-task-overview">${renderOpsWorkorderFields(orderOpsWorkorderFields(overview.filter(field => field !== channel), order))}</dl>
    ${otherSections.map(([title, fields, notes]) => title.startsWith('回访记录')
      ? renderOpsWorkorderVisit(title, fields, notes)
      : `<section>
        <h3 class="hq-classic-section-title">${escapeHtml(title)}</h3>
        <dl class="hq-task-field-grid">${renderOpsWorkorderFields(title === '线索记录'
          ? orderOpsWorkorderFields(channel ? [...fields, channel] : fields, commonLeadFields) : fields)}</dl>
      </section>`).join('')}
    ${notice ? `<p class="hq-workorder-section-note">${escapeHtml(notice)}</p>` : ''}
  </div>`;
}

function renderOpsManualTranscript(lines) {
  if (!lines?.length) return '<p class="hq-workorder-section-note">暂无通话文本</p>';
  return `<ol class="hq-manual-transcript">${lines.map(([speaker, time, text]) => `<li>
    <span>${escapeHtml(speaker)} · ${escapeHtml(time)}</span><div>${escapeHtml(text)}</div>
  </li>`).join('')}</ol>`;
}

function getOpsManualDetailCalls() {
  if (!opsActiveManualWorkorder || opsActiveManualWorkorder === opsMaskedDetailItem) return [];
  return getOpsRegularManualVisits(opsActiveManualWorkorder).flatMap((visit, index) =>
    (visit.calls || []).map(call => ({ ...call, visit: index })));
}

function updateOpsManualCallSelection(visit, callIndex, focusId) {
  opsManualVisitSelection = visit;
  opsManualCallSelection = callIndex;
  renderOpsManualWorkorderDetailPage(opsActiveManualWorkorder);
  document.getElementById(focusId)?.focus();
}

function exportOpsManualCallData(callIndex, kind) {
  const call = getOpsManualDetailCalls()[callIndex];
  const tags = kind === 'tags';
  const records = tags ? call?.tags : call?.transcript;
  if (!records?.length) return;
  const title = tags ? '客户标签' : '通话文本';
  const columns = tags ? ['类别', '标签'] : ['角色', '时间', '通话文本'];
  const csv = [columns, ...records].map(row => row.map(csvEscape).join(','));
  downloadCsvFile(call.id + '_' + title + '.csv', csv, '已导出当前通话' + title);
}

function renderOpsManualQualityResult(quality, appeals) {
  const score = quality.base - quality.deduction;
  const summary = `<section class="hq-workorder-section">
    <h3>本次质检</h3>
    <div class="hq-quality-overview">
      <div class="hq-quality-score">
        <span>质检总分</span>
        <div class="hq-quality-score-value"><strong>${score}</strong><span>分</span></div>
        <dl><div><dt>满分基准</dt><dd>${quality.base} 分</dd></div>
          <div><dt>指标细项扣分</dt><dd>−${quality.deduction} 分</dd></div></dl>
      </div>
      <div class="hq-quality-dimensions">
        <h4>模型诊断</h4>
        ${quality.groups.map(({ name, score: points }) => `<div class="hq-quality-dimension">
          <div><span>${escapeHtml(name)}</span><strong>${points} 分</strong></div>
          <meter min="0" max="100" value="${points}" aria-label="${escapeHtml(name)}"></meter>
        </div>`).join('')}
      </div>
      <div class="hq-quality-guidance">
        <h4>诊断内容及建议</h4>
        <dl><div><dt>优势</dt><dd>${formatOpsHqCellValue(quality.strengths)}</dd></div>
          <div><dt>改进建议</dt><dd>${formatOpsHqCellValue(quality.advice)}</dd></div></dl>
      </div>
    </div>
  </section>`;
  const standards = `<section class="hq-workorder-section hq-quality-standards">
    <header><h3>客服规范</h3><p>可申诉细项 ${appeals} 个</p></header>
    ${quality.groups.map(({name, passed, missing}) => `<details>
      <summary><span>${escapeHtml(name)}</span><small>${missing.length ? missing.length + ' 项未完成' : '全部达标'}</small></summary>
      <ul>${[...missing.map(label => [label, '未完成']), ...passed.map(label => [label, '已达标'])].map(([label, status]) => `
        <li><span>${escapeHtml(label)}</span><span>${status}</span></li>`).join('')}</ul>
    </details>`).join('')}
  </section>`;
  return { summary, standards };
}

function renderOpsManualCallReview(item, qualityMode) {
  const visits = getOpsRegularManualVisits(item);
  const allCalls = getOpsManualDetailCalls();
  const visibleCalls = allCalls.map((call, index) => ({ call, index })).filter(({ call }) =>
    opsManualVisitSelection === 'all' || call.visit === opsManualVisitSelection);
  const current = visibleCalls.find(({ index }) => index === opsManualCallSelection) || visibleCalls[0];
  const call = current?.call;
  const panel = (title, body) => `<section class="hq-workorder-section"><h3>${title}</h3>${body}</section>`;
  const layout = qualityMode ? 'hq-workorder-sections hq-quality-layout' : 'hq-workorder-sections';
  const button = (label, id, checked, action) => `<button class="${qualityMode ? 'hq-quality-picker' : 'btn-secondary'}" type="button" id="${id}" aria-pressed="${checked}" onclick="${action}">${label}</button>`;
  const appealCount = records => records.reduce((count, entry) => count +
    (entry.quality?.groups.reduce((total, group) => total + group.missing.length, 0) || 0), 0);
  const visitName = (label, records) => {
    const count = appealCount(records);
    return qualityMode && count ? label + ' · ' + count + ' 项可申诉' : label;
  };
  const selectVisit = (label, value, records) => {
    const id = 'opsManualReviewVisit-' + value;
    return button(visitName(label, records), id, opsManualVisitSelection === value,
      `updateOpsManualCallSelection(${value === 'all' ? "'all'" : value}, null, '${id}')`);
  };
  const selectors = panel('回访与通话', visits.length ? `
    <div class="hq-manual-review-buttons" role="group" aria-label="筛选回访">
      ${qualityMode ? '<span class="hq-quality-picker-label">回访</span>' : ''}
      ${selectVisit('全部回访', 'all', allCalls)}
      ${visits.map((_, index) => selectVisit('回访记录 ' + (index + 1), index, allCalls.filter(call => call.visit === index))).join('')}
    </div>
    <div class="hq-manual-review-buttons" role="group" aria-label="选择通话">
      ${qualityMode && visibleCalls.length ? '<span class="hq-quality-picker-label">通话</span>' : ''}
      ${visibleCalls.map(({ index, call: entry }) => button(visitName('通话记录 ' + (index + 1), [entry]),
        'opsManualReviewCall-' + index, index === current.index,
        `updateOpsManualCallSelection(${entry.visit === opsManualVisitSelection ? entry.visit : "'all'"}, ${index}, 'opsManualReviewCall-${index}')`)).join('')}
    </div>
    ${call ? `<p class="hq-workorder-section-note">归属回访记录 ${call.visit + 1} · 通话时长 ${call.duration} 秒
      ${call.audioUrl ? '' : ' · 暂无可播放的录音'}</p>
      ${call.audioUrl ? `<audio controls preload="none" src="${escapeHtml(call.audioUrl)}" aria-label="播放当前通话录音"></audio>` : ''}`
      : '<p class="hq-workorder-section-note">所选回访暂无通话记录</p>'}`
    : '<p class="hq-workorder-section-note">暂无回访记录</p>');
  if (!call) return `<div class="${layout}">${selectors}</div>`;

  const exportButton = call.transcript?.length
    ? `<button type="button" class="hq-manual-table-link" onclick="exportOpsManualCallData(${current.index}, 'transcript')">导出录音文本</button>` : '';
  if (qualityMode) {
    const transcript = `<section class="hq-workorder-section hq-visit-conversation hq-quality-transcript">
      <header><h3>当前通话会话记录</h3>${exportButton}</header>
      ${renderOpsWorkorderConversation(call.transcript)}
    </section>`;
    const quality = call.quality;
    if (!quality) {
      const message = call.skipReason ? '不质检原因 · ' + escapeHtml(call.skipReason) : '暂无质检结果';
      return `<div class="${layout}">${selectors}${panel('本次质检', `<p class="hq-quality-empty">${message}</p>`)}${transcript}</div>`;
    }
    const { summary, standards } = renderOpsManualQualityResult(quality, appealCount([call]));
    const compliance = panel('合规及红线', quality.compliance.length
      ? `<ul>${quality.compliance.map(entry => `<li>${escapeHtml(entry)}</li>`).join('')}</ul>`
      : '<p class="hq-quality-empty">可申诉项 0</p>');
    return `<div class="${layout}">${selectors}${summary}
      <div class="hq-quality-evidence"><div class="hq-quality-checks">${standards}${compliance}</div>${transcript}</div>
    </div>`;
  }
  const transcript = panel('当前通话会话记录', exportButton + renderOpsManualTranscript(call.transcript));
  const tags = panel('标签信息', `
    ${call.tags?.length ? `<button type="button" class="hq-manual-table-link" onclick="exportOpsManualCallData(${current.index}, 'tags')">导出客户标签</button>` : ''}
    ${call.skipReason ? `<p class="hq-workorder-section-note">不质检原因 · ${escapeHtml(call.skipReason)}</p>` : ''}
    <h4>客户小结</h4><p>${formatOpsHqCellValue(call.summary || '暂无客户小结')}</p>
    ${call.tags?.length ? `<dl>${call.tags.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>`
      : '<p class="hq-workorder-section-note">暂无标签信息</p>'}
    <h4>关注点</h4><p>${formatOpsHqCellValue(call.concerns?.join('、') || '暂无关注点')}</p>`);
  return `<div class="hq-workorder-sections">${selectors}<div class="hq-manual-review-split">${transcript}${tags}</div></div>`;
}

function renderOpsManualAiRecordingList(item) {
  const columns = [
    ['总部线索ID', 'leadId'], ['总部培育线索编码', 'clueCode'], ['总部培育线索AI回访编码', 'taskCode'],
    ['外呼类型', 'outboundType'], ['通话ID', 'callId'], ['电话号码', 'phone'],
    ['通话标签', 'tags'], ['微信号', 'wechat'], ['通话开始', 'startedAt']
  ];
  const masked = item === opsMaskedDetailItem;
  const ai = item.aiHandoff;
  const rows = ai ? ai.rounds.filter(round => round.call).map(round => ({
    leadId: ai.leadId, taskCode: ai.taskCode, outboundType: 'AI外呼', callId: round.call, phone: ai.phone,
    tags: round.tag, startedAt: round.at && `${ai.date} ${round.at}`
  })) : masked ? [] : (item.aiRecordings || []);
  return `<section class="hq-workorder-section"><h3>AI外呼录音</h3>
    ${ai ? `<button type="button" class="hq-manual-table-link" onclick="showOpsAiCallWorkorderDetailPage('${ai.taskCode}')">查看来源 AI 外呼与核验记录</button>
      ${renderOpsAiDetailFields(ai.rounds.filter(round => round.candidateId).map(round => [round.candidateId,
        [round.call, round.verification].filter(Boolean).join(' · ')]))}` : ''}
    <div class="hq-report-table-scroll hq-manual-ai-recordings" role="region" aria-label="AI外呼录音列表" tabindex="0">
      <table class="mw-report-table"><thead><tr><th scope="col">序号</th>${columns.map(([label]) => `<th scope="col">${label}</th>`).join('')}<th scope="col">操作</th></tr></thead>
      <tbody>${rows.map((row, index) => `<tr><td>${index + 1}</td>${columns.map(([, key]) => `<td>${formatOpsHqCellValue(row[key])}</td>`).join('')}
        <td>${row.audioUrl ? `<audio controls preload="none" src="${escapeHtml(row.audioUrl)}" aria-label="播放AI外呼录音"></audio>` : '暂无录音文件'}</td></tr>`).join('')
        || `<tr><td colspan="${columns.length + 2}" class="hq-manual-recording-empty">暂无AI外呼录音记录</td></tr>`}</tbody></table>
    </div></section>`;
}

function renderOpsManualSmartReview(item) {
  const review = opsManualDetailSamples[item.taskId]?.review;
  if (!review) return '<section class="hq-workorder-section"><h3>智能预评</h3><p class="hq-workorder-section-note">暂无智能预评结果</p></section>';
  return `<section class="hq-workorder-section"><h3>智能预评</h3>
    <div class="hq-manual-review-rating"><strong>${escapeHtml(review.label)} · ${review.score}分</strong>
      <meter min="0" max="100" value="${review.score}" aria-label="智能预评分"></meter></div>
    <p>${escapeHtml(review.reason)}</p><h4>客户特征</h4><h5>画像小结</h5><p>${escapeHtml(review.summary)}</p>
    <h5>行为标签</h5><dl>${review.tags.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${formatOpsHqCellValue(value)}</dd></div>`).join('')}</dl>
  </section>`;
}

function renderOpsFollowupTimeline(records, source = '人工回访') {
  const timeValue = value => {
    const timestamp = window.maskedMonitoring.timestamp(value);
    return Number.isFinite(timestamp) ? timestamp : -Infinity;
  };
  const formatter = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai', dateStyle:'short', timeStyle:'medium'});
  const formatTime = value => Number.isFinite(timeValue(value)) ? formatter.format(timeValue(value)) : value || '时间未记录';
  const ordered = [...records].sort((left, right) => timeValue(right.time) - timeValue(left.time));
  return `<section class="hq-workorder-section"><h3>回访记录</h3>
    ${ordered.length ? `<ol class="hq-manual-transcript hq-followup-timeline">${ordered.map(record => `<li>
      <span>${escapeHtml(formatTime(record.time))}</span>
      <div><strong>${escapeHtml(source)}</strong> · ${escapeHtml([record.contact,record.result].filter(Boolean).join(' · ') || '回访结果未记录')}</div>
      ${record.actor ? `<div class="hq-workorder-section-note">${escapeHtml(record.actor)}</div>` : ''}
      ${record.note ? `<div>${escapeHtml(maskOpsWorkorderNote(record.note))}</div>` : ''}
    </li>`).join('')}</ol>` : '<p class="hq-workorder-section-note">暂无回访记录</p>'}</section>`;
}

function renderOpsManualWorkorderTimeline(item) {
  if (item === opsMaskedDetailItem) return renderOpsFollowupTimeline(item.followupTimeline || []);
  const events = [
    [item.receiveTime, '任务接收'],
    [item.assignTime, '任务分配', item.agentAccount],
    ...getOpsRegularManualVisits(item).map(visit => [visit.submittedAt, '回访已提交', [visit.contact, visit.result].filter(Boolean).join(' · ')])
  ].filter(([time]) => time).sort((left, right) => right[0].localeCompare(left[0]));
  return `<section class="hq-workorder-section"><h3>时光轴</h3>
    ${events.length ? `<ol class="hq-manual-transcript">${events.map(([time, title, note]) => `<li>
      <span>${escapeHtml(time)}</span><div><strong>${title}</strong>${note ? ' · ' + escapeHtml(note) : ''}</div>
    </li>`).join('')}</ol>` : '<p class="hq-workorder-section-note">暂无任务事件</p>'}</section>`;
}

function renderOpsManualWorkorderDetailContent(item) {
  const masked = item === opsMaskedDetailItem;
  switch (opsManualWorkorderDetailTab) {
    case 'aiCall': return renderOpsManualAiRecordingList(item);
    case 'quality': return renderOpsManualCallReview(item, true);
    case 'tags': return renderOpsManualCallReview(item, false);
    case 'review': return renderOpsManualSmartReview(item);
    case 'timeline': return renderOpsManualWorkorderTimeline(item);
    default: return (masked ? renderOpsMaskedFullDetail(item) : renderOpsRegularWorkorderDetail(item));
  }
}


/* ==================== 7. 坐席业绩看板 模块 ==================== */
const opsSdN=['黄思云:B','刘华美:C','李燕幸:C','李文朗:C','黎静文:A','徐伟振:C','文颖诗:C','廖欢:B','朱晓贤:B','徐敏华:C','张美凤:B','符婷:B','高金燕:A','侯三妹:A','朱伟杰:C','黄学全:B','廖伟杰:A','刘丝丝:C','张诗韵:B','卢秋兰:C','王国豪:A','孙茜:B','陶冰:B','林立锋:C','潘婷婷:C','蒲师师:A','邝美兰:A','钟梓萱:A','萧婉仪:A','冯明煜:A','杨磊盼:B','卢梓玮:B','谢欣婷:B','陈豪:A','毕纭嘉:C','韦春燕:C','余静娴:B','王欣彤:A','王桂如:C','李壁妤:B','关思惠:C','郑小巧:A','曾永红:B','张华锋:C','刘丽娟:B','黄玉梅:B','戴文浩:A','陈蔓欣:A','黄子薇:A','邱燕儿:C','唐馨:B','黎翠娟:A','陈小燕:A','林冰:B','谭晓莹:A','朱佳佳:A','林楚龙:B','田紫叶:B','杨志宏:C','陈丽媛:C','陈树彬:A','巫润佳:C','刘正聪:C','冯泳怡:B'].map((x,i)=>{let [name,g]=x.split(':');return{name,g:g+'组',code:'佳佳'+(i+1),t:145+i%8*6,w:28+i%7*3,wd:4+i%3}});
const opsSdDays=['2026-09-01','2026-09-02','2026-09-03','2026-09-04','2026-09-05','2026-09-06','2026-09-07'],opsSdG=['A组','B组','C组'];let opsSdF={1:{s:opsSdDays[6],sh:9,e:opsSdDays[6],eh:11},2:{s:opsSdDays[0],sh:0,e:opsSdDays[6],eh:23}};
const opsSdDur=x=>{x=Math.round(x);return x<60?x+'秒':Math.floor(x/60)+'分'+(x%60?x%60+'秒':'')},opsSdTag=g=>g==='A组'?'a':g==='B组'?'b':'c';

function opsSdCalc(f){
  let ds=opsSdDays.filter(x=>x>=f.s&&x<=f.e),r=opsSdN.map((x,i)=>({...x,p:0,c:0,task:0}));
  ds.forEach((d,di)=>r.forEach((x,i)=>{for(let h=9;h<19;h++){if(d===f.s&&h<f.sh||d===f.e&&h>f.eh||d===opsSdDays[6]&&i>=40)continue;let n=(i*7+di*11+h*3)%17;x.p+=n>12?3:n>8?2:n>5?1:0;x.c+=n>2?70+n*37:0;x.task+=n>4?1+n%3:0}}));
  if(ds.length===1&&f.s===opsSdDays[6]&&f.sh===9&&f.eh===11){
    const cfg={'A组':{p:[8,7,6,5,4,4,3,3,2,2,2,1,1,0],c:[52.25,40,35,30,28,25,22,20,18,15,8,4,2,1.7]},'B组':{p:[9,6,5,4,3,3,2,2,1,1,1,0,0,0],c:[61.3,50,42,35,30,25,22,18,14,10,6,3,1,.73]},'C组':{p:[9,8,7,7,6,5,4,3,3,0,0,0],c:[60,55,50,45,40,38,35,32,25,18,10,8.48]}};
    r.forEach(x=>{x.p=0;x.c=0;x.task=0});
    opsSdG.forEach(g=>{const a=r.filter(x=>x.g===g),q=cfg[g];q.p.forEach((v,i)=>{a[i].p=v;a[i].c=Math.round(q.c[i]*60);a[i].task=1})});
  }
  r.forEach(x=>{x.active=x.p||x.c||x.task;x.eff=Math.round(x.w/x.wd)*ds.length;x.cp=x.eff?x.p/x.eff*100:0});
  let gs=opsSdG.map(g=>{let a=r.filter(x=>x.g===g);return{g,a,p:a.reduce((s,x)=>s+x.p,0),c:a.reduce((s,x)=>s+x.c,0),t:a.reduce((s,x)=>s+Math.round(x.t/30)*ds.length,0)}});
  return{r,gs,on:r.filter(x=>x.active),off:r.filter(x=>!x.active),ds};
}
const opsSdSort=(a,k,t)=>[...a].sort((x,y)=>y[k]-x[k]||y[t]-x[t]||x.name.localeCompare(y.name,'zh-CN'));
function opsSdSelect(id,k,v,hrs){let a=hrs?[...Array(24).keys()]:opsSdDays;return '<select id="opsSd'+id+k+'">'+a.map(x=>'<option '+(x==v?'selected':'')+' value="'+x+'">'+(hrs?x+'点':x)+'</option>').join('')+'</select>'}
function opsSdBars(a,k,col){let m=Math.max(...a.map(x=>x[k]),1);return '<div class="sd-bars">'+a.map(x=>'<div><b>'+x[k]+'</b><i style="height:'+Math.max(3,x[k]/m*190)+'px;background:'+(x[k]?col:'#d9d9d9')+'"></i><span>'+x.name+'</span></div>').join('')+'</div>'}
function opsSdTable(g){let a=opsSdSort(g.a,'p','c'),call=opsSdSort(g.a,'c','p');return '<div class="grp '+opsSdTag(g.g)+'"><b>▶ '+g.g+'</b><span>'+g.a.length+'人（休息 '+g.a.filter(x=>!x.active).length+' 人）· 排程 '+g.p+' 批 · 通话 '+opsSdDur(g.c)+' · 人均排程 '+(g.p/g.a.length).toFixed(2)+' 批</span></div><table><thead><tr><th>#</th><th>姓名</th><th>佳佳代码</th><th>排程量（批）</th><th>目标排程量(日)</th><th>完成度</th><th>组内排程排名</th><th>通话时长</th><th>组内通话排名</th><th>备注</th></tr></thead><tbody>'+a.map((x,i)=>'<tr><td>'+ (i+1)+'</td><td><b>'+x.name+'</b></td><td><em>'+x.code+'</em></td><td class="pc">'+x.p+'</td><td class="pc">'+x.eff+'</td><td>'+x.cp.toFixed(1)+'%</td><td>第 '+(i+1)+' 名</td><td class="call">'+(x.c?opsSdDur(x.c):'—')+'</td><td>第 '+(call.indexOf(x)+1)+' 名</td><td>'+(!x.active?'休息':'')+'</td></tr>').join('')+'</tbody></table>'}
function opsSdTop(a,k,t,blue){return opsSdSort(a,k,t).filter(x=>x[k]>0).slice(0,10).map((x,i)=>'<tr><td>'+(['🥇','🥈','🥉'][i]||i+1)+'</td><td><b>'+x.name+'</b></td><td>'+x.g+'</td><td class="'+(blue?'pc':'call')+'">'+(blue?x.p+'批':opsSdDur(x.c))+'</td><td class="'+(blue?'call':'pc')+'">'+(blue?opsSdDur(x.c):x.p+'批')+'</td></tr>').join('')}

function opsSdPanel(id,title,orange){
  let f=opsSdF[id],d=opsSdCalc(f),p=d.r.reduce((s,x)=>s+x.p,0),c=d.r.reduce((s,x)=>s+x.c,0),t=d.gs.reduce((s,x)=>s+x.t,0);
  return '<section class="major"><div class="major-title '+(orange?'month':'')+'">'+title+'</div><div class="filter">开始日期 '+opsSdSelect(id,'s',f.s)+' 开始小时 '+opsSdSelect(id,'sh',f.sh,1)+' 结束日期 '+opsSdSelect(id,'e',f.e)+' 结束小时 '+opsSdSelect(id,'eh',f.eh,1)+' <button onclick="applyOpsSeatDashboardFilter('+id+')">应用筛选</button><strong>当前时段：'+f.s+f.sh+'点 ～ '+f.e+f.eh+'点（覆盖 '+d.ds.length+' 天，'+d.on.length+' 人在岗）</strong></div><p class="note">数据时点：'+f.s+f.sh+'点 ～ '+f.e+f.eh+'点　|　指标：排程量 + 通话时长　|　完成度=排程量/目标</p><div class="kpis"><div><small>总排程量</small><b>'+p+' <i>批</i></b><span>试驾排程下发 + 试驾线索下发</span></div><div><small>总通话时长</small><b>'+opsSdDur(c)+'</b><span>'+c+'秒 · 累计外呼通话</span></div><div><small>参与小组</small><b>3 <i>组</i></b><span>A组 / B组 / C组</span></div><div><small>休息员工</small><b>'+d.off.length+' <i>人</i></b><span>本时段无回访记录 = 休</span></div></div><div class="box"><h3>一、各小组业绩汇总</h3><table><thead><tr><th>小组</th><th>员工人数</th><th>排程量（批）</th><th>目标排程量(日)</th><th>完成度</th><th>通话时长</th><th>人均排程</th><th>人均通话</th></tr></thead><tbody>'+d.gs.map(g=>'<tr><td>'+g.g+'</td><td>'+g.a.length+'人</td><td class="pc">'+g.p+'</td><td class="pc">'+g.t+'</td><td>'+ (g.p/g.t*100).toFixed(1)+'%</td><td class="call">'+opsSdDur(g.c)+'</td><td>'+ (g.p/g.a.length).toFixed(2)+'</td><td>'+opsSdDur(g.c/g.a.length)+'</td></tr>').join('')+'<tr class="sum"><td>合计</td><td>64人</td><td class="pc">'+p+'</td><td class="pc">'+t+'</td><td>'+ (p/t*100).toFixed(1)+'%</td><td class="call">'+opsSdDur(c)+'</td><td>'+ (p/64).toFixed(2)+'</td><td>'+opsSdDur(c/64)+'</td></tr></tbody></table></div><div class="box"><h3>二、上班全员业绩分布（共 '+d.on.length+' 人在岗）</h3><h4 class="center">上班全员 排程量（单位：批）</h4>'+opsSdBars(opsSdSort(d.on,'p','c'),'p','#1677ff')+'<h4 class="center">上班全员 通话时长（单位：分钟）</h4>'+opsSdBars(opsSdSort(d.on,'c','p').map(x=>({...x,c:Math.round(x.c/60)})),'c','#52c41a')+'</div><div class="box"><h3>三、员工明细业绩（按 A组 → B组 → C组）</h3>'+d.gs.map(opsSdTable).join('')+'</div><div class="box"><h3>四、全员双指标榜单 TOP 10</h3><div class="charts"><table><caption>🥇 排程量 TOP 10（批）</caption><thead><tr><th>排名</th><th>姓名</th><th>小组</th><th>排程量</th><th>通话时长</th></tr></thead><tbody>'+opsSdTop(d.r,'p','c',1)+'</tbody></table><table><caption>🥇 通话时长 TOP 10</caption><thead><tr><th>排名</th><th>姓名</th><th>小组</th><th>通话时长</th><th>排程量</th></tr></thead><tbody>'+opsSdTop(d.r,'c','p',0)+'</tbody></table></div></div></section>';
}

function renderOpsSeatDashboard(){
  let p=document.getElementById('opsSeatDashboardPage');
  if(!p)return;
  p.innerHTML='<main class="sd" style="padding:16px;"><header><h1>🏆 坐席业绩看板（全员晾晒）</h1><p>数据生成日期：2026-09-16　|　覆盖 64 名坐席 A/B/C 三组业绩排名、通话时长与排程下发量全景图。</p></header>'+opsSdPanel(1,'时段业绩大盘（A/B/C 三组）')+'</main>';
}

function applyOpsSeatDashboardFilter(id){
  let s=document.getElementById('opsSd'+id+'s').value,sh=parseInt(document.getElementById('opsSd'+id+'sh').value,10),e=document.getElementById('opsSd'+id+'e').value,eh=parseInt(document.getElementById('opsSd'+id+'eh').value,10);
  if(s>e||s===e&&sh>eh){ if(typeof showToast==='function') showToast('开始时间不能晚于结束时间', true); return; }
  opsSdF[id]={s,sh,e,eh}; renderOpsSeatDashboard();
  if(typeof showToast==='function') showToast('坐席业绩看板筛选已刷新', true);
}


/* 暴露所有渲染方法至全局 window */
window.renderOpsHqNurtureReportPage = renderOpsHqNurtureReportPage;
window.openManualTestDriveAppointmentLeadPage = openManualTestDriveAppointmentLeadPage;
window.renderOpsRecordingListPage = renderOpsRecordingListPage;
window.renderOpsBatchDispatchPage = renderOpsBatchDispatchPage;
window.openOpsBatchDispatchModal = openOpsBatchDispatchModal;
window.openOpsBatchLogModal = openOpsBatchLogModal;
window.openOpsBatchManualDetailModal = openOpsBatchManualDetailModal;
window.toggleOpsBatchAdvancedFilter = toggleOpsBatchAdvancedFilter;
window.applyOpsBatchFilter = applyOpsBatchFilter;
window.resetOpsBatchFilter = resetOpsBatchFilter;
window.toggleAllOpsBatch = toggleAllOpsBatch;
window.toggleOpsBatchRow = toggleOpsBatchRow;
window.renderOpsBatchAiDispatchPage = renderOpsBatchAiDispatchPage;
window.openOpsBatchAiDetailModal = openOpsBatchAiDetailModal;
window.toggleOpsBatchAiAdvancedFilter = toggleOpsBatchAiAdvancedFilter;
window.applyOpsBatchAiFilter = applyOpsBatchAiFilter;
window.resetOpsBatchAiFilter = resetOpsBatchAiFilter;
window.toggleAllOpsBatchAi = toggleAllOpsBatchAi;
window.toggleOpsBatchAiRow = toggleOpsBatchAiRow;
window.renderOpsHqNevDailyPage = renderOpsHqNevDailyPage;
window.renderOpsAiChannelQualityDailyPage = renderOpsAiChannelQualityDailyPage;
window.renderOpsManualWorkordersPage = renderOpsManualWorkordersPage;
window.renderOpsSeatDashboard = renderOpsSeatDashboard;
window.renderOpsDownloadListPage = renderOpsDownloadListPage;

/* ==================== AI外呼任务明细 详情抽屉模块 ==================== */
let opsAiCallWorkorderDetailTab = 'detail';
let opsActiveAiCallWorkorderDetailId = '';

const opsAiCallTaskMockData = [
  {
    index: 1,
    taskCode: 'AI20260916001',
    leadId: 'CLUE1883735719',
    channelR: 'R6-总部新媒体',
    customerName: '张先生',
    phone: '13812345678',
    intentSeries: '2026款探陆',
    latestSeries: '探陆 380T 四驱旗舰版',
    callResult: '已接通-高意向',
    hangupReason: '客户主动挂断',
    callCount: 1,
    rounds: 6,
    duration: 85,
    taskType: 'AI外呼',
    initialStatus: '待分配',
    initialLevel: 'B',
    latestLevel: 'H',
    initScore: 88,
    assignType: '自动分配',
    assignTime: '2026-09-16 09:30:00',
    robotEngine: '科大讯飞AI外呼引擎-01',
    returnResult: '试驾排程下发',
    touchStatus: '用户接通',
    plannedCallTime: '2026-09-16 09:32:00',
    actualCallTime: '2026-09-16 09:32:10',
    latestFollowTime: '2026-09-16 09:33:35',
    isOverdue: '否',
    overdueStatus: '正常发呼',
    promptFirstTouch: '是',
    testDriveScheduled: '已预约(本周六到店)',
    pushPreCallStatus: '推送成功',
    intentTags: '置换补贴, 试驾邀约, 5000金',
    leadSource: '抖音官方直播间',
    isInfoIncomplete: '否',
    exceptionReason: '无异常',
    qualityScore: 98,
    dialogue: [
      { speaker: 'AI机器人', text: '您好，我是东风日产厂家智能顾问，请问您最近关注的2026款探陆，是在考虑置换旧车还是首次购车呢？', time: '09:32:12' },
      { speaker: '客户', text: '嗯，我想把手里的旧车换掉，探陆置换补贴有多少？', tag: '置换意向', time: '09:32:20' },
      { speaker: 'AI机器人', text: '探陆目前尊享最高10000元超级置换补贴，并且支持首付2成起的0息金融政策。您本周六方便到店试驾体验吗？', time: '09:32:32' },
      { speaker: '客户', text: '周六上午十点吧，你们在天河有店吗？', tag: '预约意向', time: '09:32:45' },
      { speaker: 'AI机器人', text: '有的，天河专营店位于天河区黄埔大道。已经为您预约本周六上午10点的探陆试驾，地址和专属顾问电话已发送至您的手机，感谢您的接听！', time: '09:33:10' }
    ]
  },
  {
    index: 2,
    taskCode: 'AI20260916002',
    leadId: 'CLUE1883735720',
    channelR: 'R1-官网预约',
    customerName: '李女士',
    phone: '15988889999',
    intentSeries: 'N6',
    latestSeries: 'N6 550km 智驭版',
    callResult: '已接通-中意向',
    hangupReason: 'AI完成问答挂断',
    callCount: 2,
    rounds: 4,
    duration: 42,
    taskType: 'AI外呼',
    initialStatus: '培育中',
    initialLevel: 'C',
    latestLevel: 'A',
    initScore: 68,
    assignType: '首次分配',
    assignTime: '2026-09-16 10:15:20',
    robotEngine: '冰兰AI外呼引擎-02',
    returnResult: '下次回访',
    touchStatus: '用户接通',
    plannedCallTime: '2026-09-16 10:17:30',
    actualCallTime: '2026-09-16 10:18:00',
    latestFollowTime: '2026-09-16 10:18:42',
    isOverdue: '否',
    overdueStatus: '正常发呼',
    promptFirstTouch: '是',
    testDriveScheduled: '未预约',
    pushPreCallStatus: '推送成功',
    intentTags: '价格咨询, 纯电续航',
    leadSource: '官微小程序',
    isInfoIncomplete: '否',
    exceptionReason: '无异常',
    qualityScore: 95,
    dialogue: [
      { speaker: 'AI机器人', text: '您好，我是东风日产客服，看到您关注了全新纯电N6，目前官方大促优惠3万元，想问下您看重续航还是智驾？', time: '10:18:02' },
      { speaker: '客户', text: '我主要看续航，标称550km实际能跑多少？', tag: '续航询问', time: '10:18:15' },
      { speaker: 'AI机器人', text: 'N6采用全新全固态技术电池包，日常城市及高速综合续航达成率超85%，冬天也有热泵空调加持。', time: '10:18:28' },
      { speaker: '客户', text: '行，我先了解一下，资料发我手机吧。', tag: '资料索取', time: '10:18:38' }
    ]
  },
  {
    index: 3,
    taskCode: 'AI20260916003',
    leadId: 'CLUE1883735721',
    channelR: 'R3-车展留资',
    customerName: '王先生',
    phone: '18677776666',
    intentSeries: 'N7',
    latestSeries: 'N7 620km 旗舰版',
    callResult: '未接通-占线',
    hangupReason: '用户忙线拒接',
    callCount: 1,
    rounds: 0,
    duration: 0,
    taskType: 'AI外呼',
    initialStatus: '待跟进',
    initialLevel: 'B',
    latestLevel: 'B',
    initScore: 45,
    assignType: '重新分配',
    assignTime: '2026-09-16 11:00:15',
    robotEngine: '一知智能外呼引擎-03',
    returnResult: '无人接听下发',
    touchStatus: '忙音/拒接',
    plannedCallTime: '2026-09-16 11:02:00',
    actualCallTime: '2026-09-16 11:02:45',
    latestFollowTime: '2026-09-16 11:02:45',
    isOverdue: '否',
    overdueStatus: '正常发呼',
    promptFirstTouch: '否',
    testDriveScheduled: '未预约',
    pushPreCallStatus: '待重试',
    intentTags: '无',
    leadSource: '广州车展扫码',
    isInfoIncomplete: '否',
    exceptionReason: '用户忙线未建联',
    qualityScore: 80,
    dialogue: []
  },
  {
    index: 4,
    taskCode: 'AI20260916004',
    leadId: 'CLUE1883735722',
    channelR: 'R2-垂媒引流',
    customerName: '赵先生',
    phone: '13566665555',
    intentSeries: 'NX8',
    latestSeries: 'NX8 豪华版',
    callResult: '已接通-邀约到店',
    hangupReason: '客户同意到店',
    callCount: 1,
    rounds: 8,
    duration: 118,
    taskType: 'AI外呼',
    initialStatus: '培育中',
    initialLevel: 'A',
    latestLevel: 'H',
    initScore: 92,
    assignType: '首次分配',
    assignTime: '2026-09-16 13:20:00',
    robotEngine: '科大讯飞AI外呼引擎-02',
    returnResult: '意向线索下发',
    touchStatus: '用户接通',
    plannedCallTime: '2026-09-16 13:21:40',
    actualCallTime: '2026-09-16 13:22:15',
    latestFollowTime: '2026-09-16 13:24:13',
    isOverdue: '否',
    overdueStatus: '正常发呼',
    promptFirstTouch: '是',
    testDriveScheduled: '到店洽谈',
    pushPreCallStatus: '成功',
    intentTags: '竞品对比, 三电质保',
    leadSource: '懂车帝App',
    isInfoIncomplete: '否',
    exceptionReason: '无异常',
    qualityScore: 99,
    dialogue: [
      { speaker: 'AI机器人', text: '您好，我是东风日产厂家顾问，看到您在懂车帝浏览了NX8，请问您对NX8的豪华座椅和三电质保感兴趣吗？', time: '13:22:18' },
      { speaker: '客户', text: '我正在对比比亚迪唐，你们的整车质保怎么算？', tag: '竞品对比', time: '13:22:30' },
      { speaker: 'AI机器人', text: '东风日产NX8提供首任车主终身三电质保和8年/16万公里整车质保，力度超越同级竞品！', time: '13:22:45' },
      { speaker: '客户', text: '那挺好的，周日我可以抽空去深圳福田店试一下。', tag: '邀约成功', time: '13:23:05' }
    ]
  },
  {
    index: 5,
    taskCode: 'AI20260916005',
    leadId: 'CLUE1883735723',
    channelR: 'R6-总部新媒体',
    customerName: '陈女士',
    phone: '13911112222',
    intentSeries: '轩逸',
    latestSeries: '轩逸 超混电驱',
    callResult: '未接通-关机',
    hangupReason: '手机关机',
    callCount: 2,
    rounds: 0,
    duration: 0,
    taskType: 'AI外呼',
    initialStatus: '暂缓',
    initialLevel: 'C',
    latestLevel: 'C',
    initScore: 28,
    assignType: '首次分配',
    assignTime: '2026-09-16 14:45:00',
    robotEngine: '冰兰AI外呼引擎-01',
    returnResult: '休眠失联',
    touchStatus: '关机',
    plannedCallTime: '2026-09-16 14:46:00',
    actualCallTime: '2026-09-16 14:46:20',
    latestFollowTime: '2026-09-16 14:46:20',
    isOverdue: '是',
    overdueStatus: '呼叫超期',
    promptFirstTouch: '否',
    testDriveScheduled: '未预约',
    pushPreCallStatus: '终止',
    intentTags: '无',
    leadSource: '小红书',
    isInfoIncomplete: '是',
    exceptionReason: '手机关机无法接触',
    qualityScore: 70,
    dialogue: []
  }
];

const opsMaskedAiDay = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Shanghai', dateStyle: 'short'})
  .format(Date.now() - 86400000);
const opsMaskedAiDemoTasks = [
  {
    taskCode: 'DCC-DY-AI-001', name: '林女士（演示）', originalMaskedPhone: '*******4501',
    status: '已完成', verification: '核验通过', finalPhone: '13900004501', finalPhoneSource: '第 2 轮 AI 外呼候选',
    result: '总部 DCC 已结案，车巴巴收件待核对', exception: '回传待核对',
    rounds: [
      {id: 'DEMO-AI-001-01', receipt: '已接单', call: 'DEMO-CALL-001', at: '10:08', verification: '核验不通过', candidate: '138****4501'},
      {id: 'DEMO-AI-001-02', receipt: '已接单', call: 'DEMO-CALL-002', at: '10:35', verification: '核验通过', candidate: '139****4501'}
    ],
    events: [
      ['10:00', '总部 DCC 下发虚拟号及有效期，AI 外呼供应商确认接单'],
      ['10:08', '第 1 轮外呼取得号码，供应商回传总部 DCC 核验'],
      ['10:10', '总部 DCC 核验未通过，按「掩码核验不通过」规则在虚拟号有效期内安排重推'],
      ['10:30', '总部 DCC 派发第 2 轮 AI 子任务，供应商确认接单'],
      ['10:35', '第 2 轮外呼取得号码，供应商回传总部 DCC 核验'],
      ['10:36', '总部 DCC 核验通过并确认最终号码，提交合格结果至 DNDC 临时池，总部任务结案'],
      ['10:37', 'DNDC 临时池已回传合格结果，车巴巴收件待核对']
    ]
  },
  {
    taskCode: 'DCC-DY-AI-002', demoRenewalFailure: true, name: '周先生（演示）', originalMaskedPhone: '*******4502',
    status: '接单待核对', verification: '未提交', result: '按原 AI 子任务号查询供应商接单结果', exception: '接单待核对',
    receiptCheck: { time: '11:00', result: 'unknown', retries: 0 },
    rounds: [{id: 'DEMO-AI-002-01', receipt: '待核对'}],
    events: [['11:00', '派单未取得有效回执，保留原 AI 子任务号']]
  },
  {
    taskCode: 'DCC-DY-AI-003', name: '吴女士（演示）', originalMaskedPhone: '*******4503',
    status: '主管待处理', verification: '未提交', result: '自动续号异常，拨前未取得可用号码', exception: '到期拦截',
    rounds: [{id: 'DEMO-AI-003-01', receipt: '已接单'}],
    events: [['14:30', '自动申请新虚拟号，暂未取得回执'], ['15:00', '续号未确认，供应商确认取消排队，未发起通话']]
  },
  {
    taskCode: 'DCC-DY-AI-004', name: '高先生（演示）', originalMaskedPhone: '*******4504',
    status: '停拨待确认', verification: '未提交', result: '客户拒绝继续联系，等待供应商停拨确认', exception: '停拨待确认',
    rounds: [{id: 'DEMO-AI-004-01', receipt: '已接单', call: 'DEMO-CALL-004', at: '13:20'}],
    events: [['13:22', '发送停拨指令，保留拒绝联系标记']]
  },
  {
    taskCode: 'DCC-DY-AI-005', name: '李女士（演示）', originalMaskedPhone: '*******4505',
    status: '退回待核对', verification: '未提交', result: '本轮外呼结束，未取得号码，等待临时池接收确认', exception: '退回待核对',
    rounds: [{id: 'DEMO-AI-005-01', receipt: '已接单', call: 'DEMO-CALL-005', at: '13:40'}],
    events: [['13:45', '拨打额度用尽，提交无号码退回']]
  },
  {
    taskCode: 'DCC-DY-AI-006', name: '陈先生（演示）', originalMaskedPhone: '*******4506',
    status: '已完成', verification: '未提交', result: '临时池确认接收退回，DCC 结案', returned: true,
    rounds: [{id: 'DEMO-AI-006-01', receipt: '已接单', call: 'DEMO-CALL-006', at: '14:05'}],
    events: [['14:08', '无号码退回已取得临时池接收回执']]
  },
  {
    taskCode: 'DCC-DY-AI-007', name: '赵女士（演示）', originalMaskedPhone: '*******4507',
    status: '核验中', verification: '核验中', result: '候选已提交，等待核验结果',
    rounds: [{id: 'DEMO-AI-007-01', receipt: '已接单', call: 'DEMO-CALL-007', at: '14:10', verification: '核验中', candidate: '138****4507'}],
    events: [['14:12', '总部 DCC 收到供应商回传的候选号，等待核验结果，暂停后续外呼']]
  },
  {
    taskCode: 'DCC-DY-AI-008', demoRenewalFailure: true, name: '供应商联调样例', originalMaskedPhone: '*******4588',
    status: '待派发', verification: '未提交', result: '等待派发首轮 AI 子任务',
    rounds: [], events: [], flow: maskedAiDemo.state()
  },
  {
    taskCode: 'DCC-DY-AI-022', name: window.maskedLeadDemo.aiHandoffLead.name,
    originalMaskedPhone: window.maskedLeadDemo.phone(window.maskedLeadDemo.aiHandoffLead), leadId: window.maskedLeadDemo.aiHandoffLead.original,
    manualTaskId: 'DCC-DY-DEMO-022', handoffTag: '需人工跟进',
    status: '待派发', verification: '未提交', result: '等待派发首轮 AI 子任务',
    rounds: [], events: [], flow: maskedAiDemo.state()
  }
].map((task, index) => ({
  ...task, masked: true, leadId: task.leadId || 'DY-AI-DEMO-' + task.taskCode.slice(-3), channel: index < 5 ? 'R11' : 'R4', date: opsMaskedAiDay,
  virtualNumber: '1700000' + (6501 + index), expiry: `${opsMaskedAiDay} 15:00:00`, vendor: 'AI 外呼供应商（演示）'
}));

// Synthetic receipt examples; old tasks remain history-unknown without receipt evidence.
opsMaskedAiDemoTasks.push(...[
  ['026','唐女士（平台有效回传演示）','valid_received','adopted'],
  ['027','王先生（AI候选号采用演示）','no_valid_return',null],
  ['028','刘先生（迟到回传未采用演示）','valid_received','not_adopted']
].map(([suffix,name,status,adoption]) => {
  const taskCode = 'DCC-DY-AI-'+suffix, candidate = '138000045'+suffix.slice(-2);
  const returnedPhone = adoption === 'adopted' ? '139000045'+suffix.slice(-2) : '19900004599';
  const time = adoption === 'adopted' ? '09:50' : '10:15';
  const reason = adoption === 'adopted' ? '可信且关联原线索及本次号码提交，已采用' : '最终号码已确定后才收到回传，仅保留记录，不更改当前联系电话';
  const receipt = {eventId:'PLATFORM-AI-DEMO-'+suffix,submissionId:'AI-SUB-DEMO-'+suffix,valid:true,phone:returnedPhone,
    receivedAt:opsMaskedAiDay+'T'+time+':00+08:00',source:'懂车帝 DCC 回传',adoption,reason};
  return {taskCode,name,masked:true,leadId:'DY-AI-DEMO-'+suffix,channel:'R4',date:opsMaskedAiDay,
    originalMaskedPhone:'*******45'+suffix.slice(-2),virtualNumber:'170000065'+suffix.slice(-2),expiry:opsMaskedAiDay+' 15:00:00',vendor:'AI 外呼供应商（演示）',
    status:'待交接确认',verification:'核验通过',finalPhone:adoption === 'adopted' ? returnedPhone : candidate,
    finalPhoneSource:adoption === 'adopted' ? '懂车帝 DCC 回传' : '第 1 轮 AI 外呼候选',
    result:adoption === 'adopted' ? '已采用平台有效回传号码，下游交接待确认' : '已采用核验通过的AI候选号，下游交接待确认',exception:'回传待核对',
    rounds:[{id:'DEMO-AI-'+suffix+'-01',receipt:'已接单',call:'DEMO-CALL-'+suffix,at:'09:40',contact:'正常接通',tag:'意向沟通',candidate:'138****45'+suffix.slice(-2),candidateId:'AI-CAND-DEMO-'+suffix,verification:'核验通过'}],
    events:[['09:40','AI实际外呼取得候选号'],['09:42','候选号核验通过'],['10:00','已确认当前联系电话，等待下游交接回执']],
    platformPhoneReturn:{status,canViewPlaintext:true,records:status === 'valid_received' ? [receipt] : [],
      ...(status === 'valid_received' ? {phone:returnedPhone,receivedAt:receipt.receivedAt,source:receipt.source,adoption,reason} : {})}
  };
}));

let opsAiTaskSource = '';
const opsAiTaskReports = {
  regular: { filter: {}, page: 1, pageSize: 10 },
  masked: { filter: {}, page: 1, pageSize: 10 }
};

const opsRegularAiTaskColumns = [
  ['任务编码', 'taskCode'], ['培育线索编码', 'leadId'], ['线索R渠道', 'channelR'],
  ['客户姓名', 'customerName'], ['联系电话', 'phone'], ['意向车系', 'intentSeries'],
  ['外呼结果', 'callResult'], ['外呼次数', 'callCount'], ['更新时间', 'updatedAt'],
  ['最新留资车系', 'latestSeries'], ['最新意向级别', 'latestLevel'], ['初始预评分', 'initScore'],
  ['外呼类型', 'outboundType'], ['首次线索状态', 'firstStatus'], ['首次意向级别', 'firstLevel'],
  ['最新回访结果', 'returnResult'], ['最新接触状态', 'touchStatus'],
  ['意向专营店', 'dealerName'], ['最新线索状态', 'latestStatus'], ['SMARTCODE', 'smartCode'],
  ['首次线索来源', 'firstSource'], ['培育沟通方式', 'commMethod'],
  ['同步外呼系统状态', 'syncStatus'], ['同步外呼系统时间', 'syncTime'],
  ['人工客服外呼编码', 'manualAgentCode'], ['AI智能外呼编码', 'aiAgentCode'], ['AI外呼通话ID', 'aiCallId'],
  ['是否逾期', 'isOverdue'], ['超期状态', 'overdueStatus'], ['及时首触', 'promptFirstTouch'],
  ['人工手动下发', 'manualDispatch'], ['人工手动下发更新时间', 'manualDispatchTime'],
  ['人工外呼无人接通场景', 'manualUnconnectedScene'], ['初始线索来源', 'leadSource'],
  ['是否留资未满', 'isInfoIncomplete'], ['线索来源平台', 'leadPlatform']
];

const opsMaskedAiTaskColumns = [
  ['DCC任务编码', 'taskCode'], ['原线索编码', 'leadId'], ['线索R渠道', 'channelR'],
  ['客户姓名', 'customerName'], ['跟进状态', 'followStatus'], ['号码确认状态', 'numberStatus'], ['平台明文回传状态','platformReturnStatus'],
  ['联系电话', 'phone'], ['原始掩码号', 'originalMaskedPhone'], ['虚拟号', 'virtualNumber'],
  ['AI外呼轮次', 'roundCount'], ['虚拟号有效期至', 'expiry'], ['最新处理结果', 'result'], ['最后更新时间', 'updatedAt'],
  ['AI外呼供应商', 'vendor']
];

function getOpsMaskedAiNumberStatus(item) {
  const state = {
    '未提交': 'none', '核验中': 'pending', '核验待核对': 'timed_out',
    '核验不通过': 'failed', '核验通过': 'passed'
  }[item.verification];
  if (state === 'passed' && !item.finalPhone) return '核验通过，待确认最终号码';
  return opsMaskedVerification[state || 'unknown'];
}

function getOpsMaskedAiFollowStatus(item) {
  if (item.returned) return '已退回临时池';
  if (item.status === '核验中') return '已暂停跟进';
  return item.status;
}

function opsAiMaskedSource() {
  return opsHqNurtureActiveTab === 'aiCallTaskDetail' && opsAiTaskSource === 'masked';
}

function opsAiTaskReportState() {
  return opsAiTaskReports[opsAiMaskedSource() ? 'masked' : 'regular'];
}

function switchOpsAiMaskedSource(value) {
  opsAiTaskSource = value;
  renderOpsHqNurtureReportPage();
  document.getElementById('hqFilterAiSource')?.focus();
}

function getOpsAiMaskedUpdatedAt(row) {
  const original = row.events.length ? row.date+' '+row.events.at(-1)[0] : row.date;
  const returned = window.dccMaskedWorklist.platformPhoneReturn(row);
  const latest = [returned.receivedAt,...(returned.records || []).map(record=>record.receivedAt)]
    .filter(value=>Number.isFinite(window.maskedMonitoring.timestamp(value)))
    .sort((left,right)=>window.maskedMonitoring.timestamp(right)-window.maskedMonitoring.timestamp(left))[0];
  return latest && window.maskedMonitoring.timestamp(latest) > window.maskedMonitoring.timestamp(original)
    ? opsMaskedReportDate(latest) : original;
}

function getOpsAiTaskReportRows() {
  if (opsAiMaskedSource()) {
    return opsMaskedAiDemoTasks.map(row => ({
      ...row, customerName: row.name, channelR: row.channel, roundCount: row.rounds.length,
      phone: row.finalPhone, followStatus: getOpsMaskedAiFollowStatus(row),
      numberStatus: getOpsMaskedAiNumberStatus(row),
      platformReturnStatus: window.dccMaskedWorklist.platformPhoneReturn(row).status,
      updatedAt: getOpsAiMaskedUpdatedAt(row)
    }));
  }
  return opsAiCallTaskMockData.map(row => ({
    ...row, updatedAt: row.updatedAt ?? row.latestFollowTime, outboundType: row.outboundType ?? row.taskType,
    firstStatus: row.firstStatus ?? row.initialStatus, firstLevel: row.firstLevel ?? row.initialLevel
  }));
}

const opsAiSharedFilterFields = [
  ['hqFilterTaskCode', '任务编码', 'taskCode'], ['hqFilterClueCode', '线索编码', 'leadId'],
  ['hqFilterAiChannel', '线索R渠道', 'channelR', 'select'], ['hqFilterCustName', '客户姓名', 'customerName']
];
const opsAiRegularFilterFields = [
  ['hqFilterCustTel', '联系电话', 'phone'], ['hqFilterSeries', '意向车系', 'intentSeries'],
  ['hqFilterAiResult', '外呼结果', 'callResult', 'select'], ['hqFilterInitScore', '初始预评分', 'initScore', 'score'],
  ['hqFilterAiOutboundType', '外呼类型', 'outboundType', 'select'],
  ['hqFilterInitialStatus', '首次线索状态', 'firstStatus', 'select'],
  ['hqFilterInitialLevel', '首次意向级别', 'firstLevel', 'select'],
  ['hqFilterLatestLevel', '最新意向级别', 'latestLevel', 'select'],
  ['hqFilterAiTouchStatus', '最新接触状态', 'touchStatus', 'select'],
  ['hqFilterIsOverdue', '是否逾期', 'isOverdue', 'select'],
  ['hqFilterInitialSource', '初始线索来源', 'leadSource', 'select']
];
const opsAiMaskedFilterFields = [
  ['hqFilterCustTel', '联系电话', 'phone'],
  ['hqFilterAiOriginalMaskedPhone', '原始掩码号', 'originalMaskedPhone'],
  ['hqFilterAiState', '跟进状态', 'followStatus', 'select'],
  ['hqFilterAiVerification', '号码确认状态', 'numberStatus', 'select'],
  ['hqFilterAiPlatformReturn','平台明文回传状态','platformReturnStatus','select'],
  ['hqFilterAiVendor', 'AI外呼供应商', 'vendor', 'select']
];

function getOpsAiTaskFilter() {
  return {
    hqFilterStartDate: opsAiMaskedSource() ? '' : '2026-08-01',
    hqFilterEndDate: opsAiMaskedSource() ? '' : '2026-09-16',
    ...opsAiTaskReportState().filter
  };
}

function getFilteredOpsAiTasks() {
  const filter = getOpsAiTaskFilter();
  const advanced = opsAiMaskedSource() ? opsAiMaskedFilterFields : opsAiRegularFilterFields;
  const fields = [...opsAiSharedFilterFields, ...advanced];
  return getOpsAiTaskReportRows().filter(row =>
    opsManualReportDateMatches(row.updatedAt?.slice(0, 10) || '', filter) &&
    fields.every(([id, , key, type]) => {
      if (!filter[id]) return true;
      if (type === 'select') return row[key] === filter[id];
      if (type === 'score') return matchInitScoreFilter(row[key], filter[id]);
      return opsManualValueMatches(row[key], filter[id]);
    }));
}

function renderOpsAiTaskFilters() {
  const masked = opsAiMaskedSource();
  const filter = getOpsAiTaskFilter();
  const rows = getOpsAiTaskReportRows();
  const field = ([id, label, key, type]) => {
    const value = escapeHtml(filter[id] || '');
    if (type === 'select') {
      if (id === 'hqFilterAiPlatformReturn') return `<label for="${id}">${label}<select class="form-input" id="${id}"><option value="">全部</option>${Object.entries(opsPlatformPhoneStates).map(([state,text])=>`<option value="${state}"${state === filter[id] ? ' selected' : ''}>${text}</option>`).join('')}</select></label>`;
      const values = [...new Set(rows.map(row => row[key]).filter(Boolean))];
      return `<label for="${id}">${label}<select class="form-input" id="${id}">
        <option value="">全部</option>${values.map(option => `<option value="${escapeHtml(option)}"${option === filter[id] ? ' selected' : ''}>${escapeHtml(option)}</option>`).join('')}
      </select></label>`;
    }
    const placeholder = type === 'score' ? '例如 60-90' : '请输入';
    return `<label for="${id}">${label}<input class="form-input" id="${id}" value="${value}" placeholder="${placeholder}"></label>`;
  };
  const primary = `
    <label for="hqFilterAiSource">业务来源
      <select class="form-input" id="hqFilterAiSource" onchange="switchOpsAiMaskedSource(this.value)">
        <option value="">常规培育</option><option value="masked" ${masked ? 'selected' : ''}>抖音掩码留资</option>
      </select>
    </label>
    <label class="hq-report-range"><span>更新时间</span><div class="date-range">
      <input class="form-input date-input" type="date" id="hqFilterStartDate" aria-label="开始日期" value="${escapeHtml(filter.hqFilterStartDate)}">
      <span class="date-range-sep">至</span>
      <input class="form-input date-input" type="date" id="hqFilterEndDate" aria-label="结束日期" value="${escapeHtml(filter.hqFilterEndDate)}">
    </div></label>
    ${opsAiSharedFilterFields.map(field).join('')}`;
  return renderOpsManualReportFilters(primary, (masked ? opsAiMaskedFilterFields : opsAiRegularFilterFields).map(field).join(''));
}

function renderOpsAiTaskTable() {
  const masked = opsAiMaskedSource();
  const columns = masked ? opsMaskedAiTaskColumns : opsRegularAiTaskColumns;
  const rows = getFilteredOpsAiTasks();
  const state = opsAiTaskReportState();
  const pages = Math.max(1, Math.ceil(rows.length / state.pageSize));
  state.page = Math.min(state.page, pages);
  const offset = (state.page - 1) * state.pageSize;
  const label = masked ? '抖音掩码AI外呼任务列表' : 'AI外呼任务明细列表';
  const cell = (row, key) => {
    const value = row[key];
    if (key === 'taskCode') {
      return `<button class="hq-manual-table-link" type="button" onclick="showOpsAiCallWorkorderDetailPage('${value}')">${escapeHtml(value)}</button>`;
    }
    if (key === 'platformReturnStatus') return renderOpsManualReportStatus(opsPlatformPhoneStates[value] || '历史未知');
    if (['callResult', 'followStatus', 'numberStatus'].includes(key)) return renderOpsManualReportStatus(value);
    if (key === 'initScore' && value != null) return formatOpsHqCellValue(value + '分');
    return formatOpsHqCellValue(value);
  };
  return `<div class="hq-report-table-scroll" role="region" aria-label="${label}" tabindex="0">
    <table class="mw-report-table hq-manual-report-table hq-ai-report-table">
      <thead><tr><th scope="col">序号</th>${columns.map(([title]) => `<th scope="col">${title}</th>`).join('')}${masked ? '' : '<th scope="col" class="hq-ai-report-action">操作</th>'}</tr></thead>
      <tbody>${rows.slice(offset, offset + state.pageSize).map((row, index) => `<tr>
        <td>${offset + index + 1}</td>${columns.map(([, key]) => `<td>${cell(row, key)}</td>`).join('')}
        ${masked ? '' : `<td class="hq-ai-report-action"><button type="button" class="hq-manual-table-link" onclick="showOpsAiCallWorkorderDetailPage('${row.taskCode}'); switchOpsAiCallWorkorderDetailTab('${row.taskCode}', 'aiCall');">听录音</button></td>`}
      </tr>`).join('') || `<tr><td colspan="${columns.length + (masked ? 1 : 2)}" class="hq-ai-report-empty">暂无符合条件的AI外呼任务</td></tr>`}</tbody>
    </table></div>
    ${renderOpsReportPagination(rows.length, state.pageSize, state.page, pages, 'changeOpsAiTaskPage')}`;
}

function changeOpsAiTaskPage(page, pageSize = opsAiTaskReportState().pageSize, control) {
  Object.assign(opsAiTaskReportState(), { page, pageSize });
  const results = document.getElementById('opsAiTaskReportResults');
  results.innerHTML = renderOpsAiTaskTable();
  const target = results.querySelector(`[aria-label="${control}"]`);
  (target?.disabled ? results.querySelector('[aria-label="当前页"]') : target)?.focus();
}

function showOpsAiCallWorkorderDetailPage(taskCode, fromQuality = false) {
  const item = opsMaskedAiDemoTasks.find(row => row.taskCode === taskCode) ||
    opsAiCallTaskMockData.find(d => d.taskCode === taskCode) || opsAiCallTaskMockData[0];
  opsActiveAiCallWorkorderDetailId = item.taskCode;
  opsAiCallWorkorderDetailTab = 'detail';
  document.querySelector('nav[aria-label="培育策略三级菜单"]')?.classList.add('hidden');
  document.querySelector('.leads-nav')?.classList.remove('show');
  document.querySelector('.reports-nav')?.classList.add('show');
  if (typeof setReportsNavActive === 'function') setReportsNavActive('总部培育报表');
  if (typeof setSidebarActiveByName === 'function') setSidebarActiveByName('统计报表');
  if (typeof hideLeadPages === 'function') hideLeadPages();
  if (typeof setPolicyContentVisible === 'function') setPolicyContentVisible(false);
  document.getElementById('designStage')?.classList.remove('show');
  if (typeof setPageName === 'function') setPageName('业务模块 / 统计报表 / 总部培育报表 / AI外呼工单详情');
  if (item.masked) renderOpsMaskedAiDetail(item, fromQuality);
  else renderOpsAiCallWorkorderDetailPage(item);
  document.getElementById('opsAiCallWorkorderDetailPage')?.classList.add('show');
}

function returnFromOpsAiDetail(fromQuality, taskCode) {
  if (!fromQuality) opsHqNurtureActiveTab = 'aiCallTaskDetail';
  showOpsReportPage(fromQuality ? 'AI渠道质量日报' : '总部培育报表');
  const container = document.getElementById(fromQuality ? 'opsAiChannelQualityDailyPage' : 'opsHqNurtureReportPage');
  [...(container?.querySelectorAll('button') || [])].find(button => button.textContent.trim() === taskCode)?.focus();
}

const opsAiReceiptResults = {
  accepted: '已接单',
  missing: '确认未接单',
  unknown: '仍无法确认'
};

function renderOpsAiReceiptPanel(item, fromQuality) {
  if (!item.receiptCheck) return '';
  const round = item.rounds[0];
  const state = item.receiptCheck;
  const accepted = round.receipt === '已接单';
  const acceptedFeedback = item.exception === '停拨待确认' ? item.result : '供应商已接单，无需补发。';
  const closed = accepted || item.status === '主管待处理';
  return `<section class="hq-workorder-section hq-ai-receipt-panel" aria-labelledby="opsAiReceiptHeading">
    <h3 id="opsAiReceiptHeading" tabindex="-1">供应商接单核对</h3>
    <p class="hq-workorder-section-note">本地演示 · 使用模拟供应商回执和北京时间，无实际外呼。</p>
    <dl>
      <div><dt>原 AI 子任务号</dt><dd>${escapeHtml(round.id)}</dd></div>
      <div><dt>接单回执</dt><dd>${escapeHtml(round.receipt)}</dd></div>
      <div><dt>接口补发次数</dt><dd>${state.retries}</dd></div>
    </dl>
    ${closed ? `<p class="hq-ai-receipt-feedback" role="status">${escapeHtml(accepted ? acceptedFeedback : item.result)}</p>` : `
      <div class="hq-ai-receipt-controls">
        <div>
          <label for="opsAiReceiptTime">演示操作时间</label>
          <input id="opsAiReceiptTime" class="form-input" type="time" min="${state.time}" value="${state.time}">
        </div>
        ${round.receipt === '待核对' ? `<div>
          <label for="opsAiReceiptResult">模拟核对结果</label>
          <select id="opsAiReceiptResult" class="form-input">${Object.entries(opsAiReceiptResults).map(([value, label]) =>
            `<option value="${value}"${value === state.result ? ' selected' : ''}>${label}</option>`).join('')}</select>
        </div>` : ''}
        <button type="button" class="btn-secondary" id="opsAiReceiptAction"
          onclick="handleOpsAiReceiptAction('${item.taskCode}', ${fromQuality})">${round.receipt === '待核对' ? '核对接单结果' : '补发原 AI 子任务'}</button>
      </div>
      <p class="hq-ai-receipt-feedback" id="opsAiReceiptFeedback" role="status">${escapeHtml(item.result)}</p>`}
    <details>
      <summary>查看派发报文字段</summary>
      <pre>${escapeHtml(JSON.stringify({
        dccTaskId: item.taskCode, aiTaskId: round.id, privacyExpiresAt: item.expiry.replace(' ', 'T') + '+08:00'
      }, null, 2))}</pre>
    </details>
  </section>`;
}

function handleOpsAiReceiptAction(taskCode, fromQuality) {
  const item = opsMaskedAiDemoTasks.find(task => task.taskCode === taskCode);
  const state = item?.receiptCheck;
  if (!state || item.taskCode !== opsActiveAiCallWorkorderDetailId) return;
  const round = item.rounds[0];
  if (round.receipt === '已接单' || item.status === '主管待处理') return;
  const timeField = document.getElementById('opsAiReceiptTime');
  const feedback = document.getElementById('opsAiReceiptFeedback');
  const time = timeField.value;
  if (!time || !timeField.checkValidity() || time < state.time) {
    feedback.textContent = '请选择不早于上一次操作的演示时间。';
    timeField.focus();
    return;
  }
  const result = document.getElementById('opsAiReceiptResult')?.value;
  const retry = round.receipt === '确认未接单';
  const operationAt = Date.parse(item.date + 'T' + time + ':00+08:00');
  maskedAiDemo.renewPrivacy(item, time);
  const expiryAt = Date.parse(item.expiry.replace(' ', 'T') + '+08:00');
  const canDispatch = Number.isFinite(operationAt) && Number.isFinite(expiryAt) && operationAt < expiryAt;
  if (retry) {
    if (!canDispatch) {
      feedback.textContent = '续号尚未确认且当前没有可用号码，暂不可补发。';
      timeField.focus();
      return;
    }
    state.retries += 1;
    Object.assign(item, { status: '待外呼', exception: '', result: '沿用原 AI 子任务补发成功，模拟供应商已接单' });
    round.receipt = '已接单';
  } else {
    if (!Object.hasOwn(opsAiReceiptResults, result)) return;
    state.result = result;
    if (result === 'accepted') {
      Object.assign(item, canDispatch
        ? { status: '待外呼', exception: '', result: '核对确认供应商已接单，沿用原 AI 子任务等待外呼' }
        : { status: '停拨待确认', exception: '停拨待确认', result: '核对确认供应商已接单，续号尚未确认，需核对停拨回执' });
      round.receipt = '已接单';
    } else if (result === 'missing') {
      Object.assign(item, canDispatch
        ? { status: '待补发', exception: '确认未接单', result: '供应商确认未接单，可用号码确认后可补发原 AI 子任务' }
        : { status: '主管待处理', exception: '确认未接单', result: '供应商确认未接单，续号尚未确认，暂不可补发' });
      round.receipt = '确认未接单';
    } else {
      item.result = '供应商接单结果仍待核对，暂不可补发';
    }
  }
  state.time = time;
  item.events.push([time, item.result]);
  renderOpsMaskedAiDetail(item, fromQuality);
  (document.getElementById('opsAiReceiptAction') || document.getElementById('opsAiReceiptHeading'))?.focus();
}

function getOpsMaskedAiWorkflowPolicies() {
  const enabled = aiRedialRules.filter(rule => rule.enabled && rule.outboundType === 'AI外呼'
    && rule.newOutboundType === '原外呼类型').sort((a, b) =>
      Number(Boolean(a.demoDefault)) - Number(Boolean(b.demoDefault)) || a.sortOrder - b.sortOrder);
  return {
    verification: enabled.find(rule => rule.attributeType === aiRedialMaskedVerificationFailure),
    unanswered: enabled.find(rule => rule.attributeType === '通话状态' &&
      (rule.callStatuses || [rule.callStatus]).includes('客户未接听') && !rule.outboundLabel && !rule.outboundLabels?.length)
  };
}

function renderOpsMaskedAiWorkflow(item, fromQuality, message = '') {
  if (!item.flow) return '';
  const flow = item.flow;
  const available = maskedAiDemo.available(item);
  const payload = maskedAiDemo.dispatchFields(item);
  const policies = getOpsMaskedAiWorkflowPolicies();
  const round = item.rounds.at(-1);
  const notificationFields = flow.notifications.length ? `<ul class="hq-ai-notifications">${flow.notifications.map(event => `
    <li><strong>${event.label}</strong><span>${item.date} ${event.time}</span>
      <span>${event.acknowledged ? '已确认接收' : '待确认接收'}</span><code>${event.id}</code><span>版本 ${event.version}</span></li>`).join('')}</ul>`
    : '';
  return `<section class="hq-workorder-section hq-ai-receipt-panel" aria-labelledby="opsAiWorkflowTitle">
    <h3 id="opsAiWorkflowTitle" tabindex="-1">AI 任务联调演示</h3>
    <p class="hq-workorder-section-note">按北京时间推进演示。供应商、核验和退回均使用模拟回执，状态在刷新后重置。</p>
    <dl>
      <div><dt>当前演示时间</dt><dd>${item.date} ${flow.time}</dd></div>
      <div><dt>当前 AI 子任务号</dt><dd>${formatOpsHqCellValue(round?.id)}</dd></div>
      <div><dt>接口补发次数</dt><dd>${flow.retries}</dd></div>
      <div><dt>掩码核验重推规则</dt><dd>${formatOpsHqCellValue(policies.verification?.ruleName || '暂无启用规则')}</dd></div>
      ${flow.doNotContact ? '<div><dt>客户联系限制</dt><dd>拒绝继续联系</dd></div>' : ''}
      ${flow.returnId ? `<div><dt>临时池退回标识</dt><dd>${flow.returnId}</dd></div>` : ''}
      ${item.handoffTag ? `<div><dt>演示转人工标签</dt><dd>${escapeHtml(item.handoffTag)}</dd></div>` : ''}
      ${flow.manualOrder ? `<div><dt>人工工单</dt><dd>${formatOpsHqCellValue(flow.manualOrder.taskId)}</dd></div>` : ''}
    </dl>
    ${available.length ? `<form class="hq-ai-receipt-controls" id="opsAiWorkflowForm" data-task="${item.taskCode}"
      data-quality="${fromQuality}" data-round="${round?.id || ''}" data-candidate="${round?.candidateId || ''}"
      data-return-id="${flow.returnId || ''}" onsubmit="submitOpsMaskedAiWorkflow(event)">
      <div><label for="opsAiWorkflowTime">演示操作时间</label>
        <input id="opsAiWorkflowTime" name="time" class="form-input" type="time" min="${flow.time}" value="${flow.time}" required></div>
      <div><label for="opsAiWorkflowAction">演示操作</label>
        <select id="opsAiWorkflowAction" name="action" class="form-input" onchange="updateOpsMaskedAiWorkflowOptions(this.form)">
          ${available.map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}
        </select></div>
      <div id="opsAiWorkflowChoice" hidden><label for="opsAiWorkflowResult">模拟结果</label>
        <select id="opsAiWorkflowResult" name="result" class="form-input" disabled></select></div>
      <button class="btn-secondary" id="opsAiWorkflowSubmit" type="submit">执行演示操作</button>
    </form>` : ''}
    <p role="status" class="hq-ai-receipt-feedback">${escapeHtml(message || item.result)}</p>
    <details><summary>查看派发报文字段</summary><pre>${escapeHtml(JSON.stringify(payload, null, 2))}</pre></details>
    <h4 class="hq-ai-notifications-title">虚拟号状态通知</h4>
    ${notificationFields}
  </section>`;
}

function updateOpsMaskedAiWorkflowOptions(form) {
  const choices = maskedAiDemo.choices[form.elements.action.value];
  const result = form.elements.result;
  document.getElementById('opsAiWorkflowChoice').hidden = !choices;
  result.disabled = !choices;
  result.replaceChildren(...Object.entries(choices || {}).map(([value, name]) => new Option(name, value)));
}

function submitOpsMaskedAiWorkflow(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const item = opsMaskedAiDemoTasks.find(task => task.taskCode === form.dataset.task);
  if (!item?.flow || item.taskCode !== opsActiveAiCallWorkorderDetailId) return;
  const { action, result, time } = form.elements;
  const context = action.value === 'verify' ? form.dataset.candidate : action.value === 'returnReceipt' ? form.dataset.returnId : form.dataset.round;
  const message = maskedAiDemo.step(item, action.value, time.value, result.value, getOpsMaskedAiWorkflowPolicies(), context);
  const order = item.flow.manualOrder;
  const demo = window.maskedLeadDemo;
  if (order && !demo.headquarters.some(row => row.task === order.taskId)) {
    demo.headquarters.push({
      ...demo.aiHandoffLead, task:order.taskId, generatedAt:order.generatedAt, aiHandoff:item,
      association:'POOL-HQ-DEMO-022', dispatch:'DISPATCH-HQ-DEMO-022', receiver:'NEV 总部 DCC',
      routing:{state:'manual',rules:[]}
    });
  }
  renderOpsMaskedAiDetail(item, form.dataset.quality === 'true', message);
  (document.getElementById('opsAiWorkflowAction') || document.getElementById('opsAiWorkflowTitle'))?.focus();
}

function renderOpsAiDetailCard(title, content) {
  return `<section class="hq-ai-detail-card"><h3>${escapeHtml(title)}</h3><div class="hq-ai-detail-card-body">${content}</div></section>`;
}

function renderOpsAiDetailFields(fields) {
  return `<dl class="hq-task-field-grid">${renderOpsWorkorderFields(fields.map(([label, value, tone]) =>
    [label, value, '', tone]))}</dl>`;
}

const opsAiCodeLabels = ['AI任务编码','DCC任务编码','培育线索编码'];

function openOpsAiCodeHelp(page,item,requested,trigger) {
  const masked = Boolean(item.masked), round = masked ? item.rounds.at(-1) : null;
  const entries = [
    {label:masked ? 'DCC任务编码' : 'AI任务编码',value:item.taskCode,meaning:masked ? '总部DCC的AI跟进主工单，用于串起多次派发、外呼及核验。' : '当前AI外呼工单的主编号，用于查询任务、通话和处理记录。',system:'总部 DCC',usage:'日常查询工单进度时优先使用。'},
    {label:'培育线索编码',value:item.leadId,meaning:masked ? '本任务关联的原始掩码留资编号，不是AI供应商任务号。' : '此AI工单对应的业务线索编号。',system:masked ? '上游送入的原留资记录，由总部DCC保留关联。' : '当前工单关联的线索记录；实际提供方以线索接口为准。',usage:'从工单回查原始留资和业务来源。'},
    ...(masked ? [
      {label:'供应商任务号',value:round?.id,meaning:'某一轮派发给AI供应商的子任务编号；同一总部工单可有多轮。',system:'总部DCC与AI供应商派发链路，真实生成方以派发契约确认。',usage:'查接单、核对或补发原AI子任务，避免重复创建。'},
      {label:'通话ID',value:round?.call,meaning:'一次实际通话记录的标识，未实际拨打时可能为空。',system:'外呼供应商的通话记录。',usage:'查录音、标签及本次通话取得的候选号。'},
      {label:'候选记录编号',value:round?.candidateId,meaning:'某次AI识别手机号的核验记录标识，不是原客户线索编号。',system:'当前演示的号码核验记录；实际提供方以核验契约确认。',usage:'核对本轮候选号与核验结果，旧轮次结果不覆盖新轮次。'}
    ] : [])
  ];
  showOpsCodeHelpDialog(page,entries,requested,trigger,masked ? 'DCC任务编码' : 'AI任务编码',
    '主工单、供应商子任务和通话编号属于不同对象。说明中的当前值用于核对本工单，不代表新增业务数据。');
}

function renderOpsAiFocusedDetail(item, detail) {
  const masked = Boolean(item.masked), exists = hasOpsWorkorderValue, show = formatOpsHqCellValue;
  const calls = masked ? item.rounds.filter(round=>round.call) : [];
  const last = calls.at(-1);
  const status = masked ? getOpsMaskedAiFollowStatus(item) : item.taskStatus;
  const exception = masked ? item.exception : item.exceptionReason;
  let headline, guidance;
  if (masked) {
    headline = item.returned ? '已退回临时池' : item.flow?.manualOrder ? '已生成转人工工单'
      : /停拨/.test(exception || '') ? '暂停外呼，等待确认'
      : /回传待核对/.test(exception || '') ? '交接结果待核对'
      : /接单待核对/.test(exception || '') ? '供应商接单结果待核对'
      : item.verification === '核验中' || item.verification === '核验待核对' ? '等待号码核验结果'
      : status === '已完成' ? '总部跟进已结束' : status || '等待任务处理';
    guidance = item.result || '以本任务最新回执和处理记录为准。';
  } else {
    headline = String(item.callResult || '').startsWith('已接通') ? '最近一次外呼已接通'
      : String(item.callResult || '').startsWith('未接通') ? '最近一次外呼未接通' : '查看AI外呼处理进度';
    guidance = exists(item.returnResult) ? '本次处理结果：'+item.returnResult+'。通话结果与后续业务完成情况分别确认。' : '以现有外呼结果和业务记录为准。';
  }
  const warning = exists(exception) && exception !== '无异常';
  const tone = warning ? 'warning' : masked && status === '已完成' ? 'success' : 'info';
  const fields = rows => renderOpsWorkorderFields(rows.filter(([,value])=>exists(value)),opsAiCodeLabels);
  const leadSection = detail.sections[0], extraSections = detail.sections.slice(1);
  const phone = masked ? item.finalPhone : item.phone;
  const platform = window.dccMaskedWorklist.platformPhoneReturn(item);
  const numberCard = `<section class="hq-focus-card"><h2>联系号码</h2><span class="hq-focus-eyebrow">${masked ? '当前使用手机号' : '客户联系电话'}</span>
    <strong class="hq-focus-phone">${show(phone || '尚未确认')}</strong>
    ${masked ? `<p class="hq-focus-muted">${item.finalPhoneSource ? '来源：'+show(item.finalPhoneSource) : '确认后的号码才用于后续业务交接。'}</p>
      <dl class="hq-focus-compact">${fields([['号码确认状态',getOpsMaskedAiNumberStatus(item)],['本轮候选号（脱敏）',last?.candidate]])}</dl>
      ${renderOpsPlatformPhoneSummary(platform)}` : ''}</section>`;
  const executionCard = `<section class="hq-focus-card"><h2>AI执行与交接</h2><dl class="hq-focus-compact">${fields(masked ? [
      ['实际外呼次数',calls.length],['AI子任务数',item.rounds.length],['外呼供应商',item.vendor],['转人工工单',item.flow?.manualOrder?.taskId]
    ] : [['AI外呼结果',item.callResult],['拨打次数',item.callCount+' 次'],['交互轮次',item.rounds+' 轮'],['试驾排程',item.testDriveScheduled],['意向车系',item.intentSeries]])}</dl>
    <p class="hq-focus-help">${masked ? '已派发AI子任务不代表已经拨打；交接是否成功仍以实际回执为准。' : '已接通或已识别意向，不代表正式线索已下发成功。'}</p></section>`;
  const lastFields = masked ? [['实际拨号时间',last?.at && item.date+' '+last.at],['接触状态',last?.contact],['命中标签',last?.tag],['候选号（脱敏）',last?.candidate]]
    : [['实际拨打时间',item.actualCallTime],['AI外呼结果',item.callResult],['通话时长',item.duration+' 秒'],['挂断原因',item.hangupReason],['识别意向标签',item.intentTags]];
  const recent = `<section class="hq-focus-card"><h2>最近一次AI外呼 <small>${masked ? calls.length : item.callCount} 次实际外呼</small></h2>
    ${!masked || last ? `<dl class="hq-task-field-grid">${fields(lastFields)}</dl>${last?.summary || last?.note ? `<p class="hq-focus-explanation">${show(last.summary || last.note)}</p>` : ''}`
      : '<p class="hq-focus-muted">暂无实际外呼记录，已派发子任务不代表已拨打。</p>'}
    ${masked ? `<details class="hq-focus-subdetails" data-ai-disclosure="rounds"><summary>查看完整外呼与核验记录（${item.rounds.length}轮派发）</summary>${detail.roundsTable}${item.flow && calls.length ? '<h3>通话与候选关联</h3>'+detail.recording : ''}</details>` : ''}
  </section>`;
  const trace = `<details class="hq-focus-disclosure" data-ai-disclosure="trace"><summary><span>查看处理明细</span><small>执行记录、核验和交接进度</small></summary><div class="hq-focus-disclosure-content">
    ${extraSections.map(([title,rows])=>`<section><h3>${escapeHtml(title.replace(/^\d+\.\s*/,''))}</h3><dl class="hq-task-field-grid">${fields(rows)}</dl></section>`).join('')}
    ${masked ? renderOpsPlatformPhoneRecords(platform)+'<section><h3>任务处理记录</h3>'+detail.history+'</section>' : ''}</div></details>`;
  const origin = `<details class="hq-focus-disclosure" data-ai-disclosure="origin"><summary><span>线索与分配信息</span><small>原始留资及任务来源</small></summary><div class="hq-focus-disclosure-content"><dl class="hq-task-field-grid">${fields(leadSection[1])}</dl></div></details>`;
  const controls = masked ? [detail.receipt && `<details class="hq-focus-disclosure" data-ai-disclosure="receipt"><summary><span>供应商接单核对</span><small>核对接单或沿原子任务补发</small></summary><div class="hq-focus-disclosure-content">${detail.receipt}</div></details>`,
    detail.workflow && `<details class="hq-focus-disclosure" data-ai-disclosure="workflow"><summary><span>原型联调演示</span><small>模拟外呼、核验与回执，不发送真实请求</small></summary><div class="hq-focus-disclosure-content">${detail.workflow}</div></details>`].filter(Boolean).join('') : '';
  return `<div class="hq-focused-workorder" data-focused-ai-detail><section class="hq-focus-conclusion is-${tone}" role="status"><span class="hq-focus-eyebrow">当前处理</span><div class="hq-focus-heading"><h2>${escapeHtml(headline)}</h2>${warning ? `<span class="hq-focus-alert"><span>需关注</span><span>${escapeHtml(exception)}</span></span>` : ''}</div><p>${escapeHtml(guidance)}</p></section><div class="hq-focus-cards">${numberCard}${executionCard}</div>${recent}${trace}${origin}${controls}</div>`;
}

function renderOpsAiDetailFrame(item, summary, body, fromQuality = false) {
  const source = item.masked ? '抖音掩码留资' : '常规培育';
  const origin = fromQuality ? 'AI渠道质量日报' : '总部培育报表 / AI外呼任务明细';
  const page = document.getElementById('opsAiCallWorkorderDetailPage');
  const opened = page?.dataset.focusedAiTask === item.taskCode ? [...page.querySelectorAll('details[data-ai-disclosure][open]')].map(node=>node.dataset.aiDisclosure) : [];
  const calls = item.masked ? item.rounds.filter(round=>round.call) : [];
  const recentAt = item.masked ? calls.at(-1)?.at && item.date+' '+calls.at(-1).at : item.latestFollowTime;
  const compactSummary = [['客户',item.masked ? item.name : item.customerName],
    [item.masked ? '总部跟进状态' : '任务状态', item.masked ? getOpsMaskedAiFollowStatus(item) : item.taskStatus],
    [item.masked ? '外呼供应商' : 'AI外呼引擎',item.masked ? item.vendor : item.robotEngine],
    ['意向车系',item.intentSeries], ['最近跟进',recentAt]].filter(([,value])=>hasOpsWorkorderValue(value));
  renderOpsWorkorderDetailFrame('opsAiCallWorkorderDetailPage', {
    focusLayout:true,onCodeHelp:(host,key,trigger)=>openOpsAiCodeHelp(host,item,key,trigger),
    title: '查看AI外呼任务工单', path: `${origin} / ${source}`, taskCode: item.taskCode,
    status: item.masked ? getOpsMaskedAiFollowStatus(item) : item.taskStatus,
    customerName: item.masked ? item.name : item.customerName,
    phone: item.masked ? item.finalPhone : item.phone, intentSeries: item.intentSeries, masked: item.masked,
    contactLabel: item.masked ? '客户姓名/联系电话' : undefined,
    summaryLabel: '任务概况', summary:compactSummary, tabsLabel: 'AI工单详情分区',
    tabs: ['detail', 'aiCall', 'tags', 'quality', 'timeline'], activeTab: opsAiCallWorkorderDetailTab, body,
    onReturn: () => returnFromOpsAiDetail(fromQuality, item.taskCode),
    onTab: tab => switchOpsAiCallWorkorderDetailTab(item.taskCode, tab, fromQuality)
  });
  page.dataset.focusedAiTask = item.taskCode;
  for (const disclosure of page.querySelectorAll('details[data-ai-disclosure]')) if(opened.includes(disclosure.dataset.aiDisclosure)) disclosure.open = true;
}

function renderOpsMaskedAiDetail(item, fromQuality, message) {
  const numberStatus = getOpsMaskedAiNumberStatus(item);
  const summary = [['外呼供应商', item.vendor], ['号码确认状态', numberStatus]];
  const calls = item.rounds.filter(round => round.call);
  const events = `<ol class="hq-ai-task-events">${item.events.map(([time, event]) => `<li><time>${escapeHtml(item.date)} ${escapeHtml(time)}</time>　${escapeHtml(event)}</li>`).join('')}</ol>`;
  const history = item.events.length ? events : '<p class="hq-workorder-section-note">暂无任务事件</p>';
  const roundsTable = `
<div class="hq-report-table-scroll" tabindex="0" role="region" aria-label="AI外呼与核验记录">
          <table class="mw-report-table hq-manual-report-table hq-ai-masked-table">
            <thead><tr>${['轮次','供应商任务号','接单回执','通话ID','实际拨号时间','候选号（脱敏）','核验结果'].map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead>
            <tbody>${item.rounds.map((round, index) => `<tr>${[index + 1, round.id, round.receipt, round.call,
              round.at && item.date + ' ' + round.at, round.candidate, round.verification].map(value => `<td>${formatOpsHqCellValue(value)}</td>`).join('')}</tr>`).join('')
              || '<tr><td colspan="7">尚未派发 AI 子任务</td></tr>'}</tbody>
          </table>
        </div>`;
  const callFields = calls.map(round => [round.call, [round.at && `${item.date} ${round.at}`, round.contact, round.candidateId].filter(Boolean).join(' · ')]);
  const recording = calls.length ? renderOpsAiDetailFields(callFields) +
    '<p class="hq-workorder-section-note">已有通话记录，暂无可播放的录音或转写。</p>' :
    '<p class="hq-workorder-section-note">暂无AI外呼通话记录。</p>';
  let body;
  switch (opsAiCallWorkorderDetailTab) {
    case 'aiCall': body = renderOpsAiDetailCard('AI外呼录音', recording); break;
    case 'tags': body = renderOpsAiDetailCard('对话标签', calls.some(round => round.tag)
      ? renderOpsAiDetailFields(calls.filter(round => round.tag).map(round => [round.call, round.tag]))
      : '<p class="hq-workorder-section-note">暂无对话标签。</p>'); break;
    case 'quality': body = renderOpsAiDetailCard('员工质检', '<p class="hq-workorder-section-note">暂无质检结果。</p>'); break;
    case 'timeline': {
      const byCall = new Map();
      for (const round of calls) byCall.set(round.call, round);
      body = renderOpsFollowupTimeline([...byCall.values()].map(round => ({
        time: round.at ? `${item.date} ${round.at}` : '', contact: round.contact,
        result: round.tag || (round.candidate ? '取得候选号码' : ''), actor: item.vendor, note: round.summary || round.note
      })), 'AI回访');
      break;
    }
    default:
      body = renderOpsAiFocusedDetail(item, {
        sections:[
          ['线索记录', [['DCC任务编码',item.taskCode],['培育线索编码',item.leadId],['线索R渠道',item.channel],['客户姓名',item.name],['联系电话',item.finalPhone],['最终号码来源',item.finalPhoneSource],['原始掩码号',item.originalMaskedPhone],['虚拟号',item.virtualNumber],['虚拟号有效期至',item.expiry],['线索来源','抖音掩码留资']]],
          ['AI执行信息', [['外呼供应商',item.vendor],['实际外呼次数',calls.length],['AI子任务数',item.rounds.length],['号码确认状态',numberStatus],['最新处理结果',item.result]]],
          ['跟进与交接', [['跟进状态',getOpsMaskedAiFollowStatus(item)],['异常原因',item.exception]]]
        ], roundsTable, recording, history,
        receipt:renderOpsAiReceiptPanel(item,fromQuality),workflow:renderOpsMaskedAiWorkflow(item,fromQuality,message)
      });
  }
  renderOpsAiDetailFrame(item, summary, `<div class="hq-ai-detail-sections">${body}</div>`, fromQuality);
}

function openOpsAiCallWorkorderDetailModal(taskCode) {
  showOpsAiCallWorkorderDetailPage(taskCode);
}

function switchOpsAiCallWorkorderDetailTab(taskCode, tab, fromQuality = false) {
  const page = document.getElementById('opsAiCallWorkorderDetailPage');
  const item = opsMaskedAiDemoTasks.find(row => row.taskCode === taskCode) ||
    opsAiCallTaskMockData.find(row => row.taskCode === taskCode);
  if (!item || !page?.classList.contains('show')) return;
  opsAiCallWorkorderDetailTab = tab;
  if (item.masked) renderOpsMaskedAiDetail(item, fromQuality);
  else renderOpsAiCallWorkorderDetailPage(item);
  page.querySelector('.hq-workorder-detail-tabs button[aria-pressed="true"]')?.focus();
}

function renderOpsAiCallWorkorderDetailPage(item) {
  const summary = [
    ['AI机器人引擎', item.robotEngine], ['外呼结果', item.callResult, item.callResult.includes('已接通') ? 'success' : 'danger']
  ];
  renderOpsAiDetailFrame(item, summary, renderOpsAiCallWorkorderDetailContent(item));
}

function renderOpsAiCallWorkorderDetailContent(item) {
  let bodyContent = '';
  if (opsAiCallWorkorderDetailTab === 'detail') {
    const sections = [
      ['1. 线索记录', [
        ['AI任务编码', item.taskCode], ['培育线索编码', item.leadId], ['线索R渠道', item.channelR],
        ['客户姓名', item.customerName], ['联系电话', item.phone], ['意向车系', item.intentSeries],
        ['最新留资车系', item.latestSeries], ['初始线索状态', item.initialStatus],
        ['初始意向级别', item.initialLevel && item.initialLevel + '级'], ['初始预评分', item.initScore == null ? '' : item.initScore + '分', 'primary'],
        ['最新意向级别', item.latestLevel && item.latestLevel + '级', 'primary'], ['线索来源', item.leadSource], ['信息是否未满', item.isInfoIncomplete]
      ]],
      ['2. AI外呼与执行记录', [
        ['机器人账号引擎', item.robotEngine, 'engine'], ['AI外呼结果', item.callResult, 'result'], ['挂断原因', item.hangupReason],
        ['拨打次数', item.callCount + ' 次'], ['交互轮次', item.rounds + ' 轮'], ['通话时长', item.duration + ' 秒'],
        ['计划拨打时间', item.plannedCallTime], ['实际拨打时间', item.actualCallTime], ['最新跟进时间', item.latestFollowTime]
      ]],
      ['3. 分配与排程信息', [
        ['分配类型', item.assignType], ['分配时间', item.assignTime], ['是否逾期', item.isOverdue],
        ['超期状态', item.overdueStatus], ['及时首触', item.promptFirstTouch], ['试驾排程', item.testDriveScheduled, 'primary'],
        ['推送到预外呼状态', item.pushPreCallStatus], ['识别意向标签', item.intentTags], ['任务异常原因', item.exceptionReason]
      ]]
    ];
    bodyContent = renderOpsAiFocusedDetail(item,{sections});
  } else if (opsAiCallWorkorderDetailTab === 'aiCall') {
    bodyContent = `
      <div style="background:#fff; border-radius:8px; border:1px solid #e2e8f0; padding:20px;">
        <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:16px; margin-bottom:20px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <button class="btn-blue-primary" type="button" style="width:40px; height:40px; border-radius:50%; padding:0; display:flex; align-items:center; justify-content:center; font-size:18px;" onclick="if(typeof showToast==='function') showToast('播放AI外呼原声音频...', true);">▶</button>
            <div>
              <div style="font-weight:700; color:#0f172a;">AI外呼通话录音 (${item.taskCode}.mp3)</div>
              <div style="font-size:12px; color:#64748b; margin-top:2px;">交互轮次: ${item.rounds} 轮 ｜ 通话时长: ${item.duration}秒 ｜ 外呼引擎: ${item.robotEngine}</div>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="font-size:12px; font-family:monospace; color:#475569;">00:42 / 01:25</span>
            <button class="btn-outline-blue" type="button" style="padding:4px 10px; font-size:12px;" onclick="if(typeof showToast==='function') showToast('已下载录音音频', true);">下载音频</button>
          </div>
        </div>

        <div style="font-weight:700; color:#1e293b; margin-bottom:12px; font-size:14px;">语音转写文本及意向识别轨迹：</div>
        <div style="display:flex; flex-direction:column; gap:12px; max-height:400px; overflow-y:auto; padding-right:8px;">
          ${item.dialogue && item.dialogue.length ? item.dialogue.map(msg => `
            <div style="display:flex; flex-direction:column; align-items:${msg.speaker === '客户' ? 'flex-end' : 'flex-start'};">
              <div style="font-size:11px; color:#94a3b8; margin-bottom:2px;">${msg.speaker} · ${msg.time}</div>
              <div style="max-width:75%; padding:10px 14px; border-radius:8px; font-size:13px; line-height:1.5; background:${msg.speaker === '客户' ? '#eff6ff' : '#f1f5f9'}; color:${msg.speaker === '客户' ? '#1e40af' : '#334155'}; border:${msg.speaker === '客户' ? '1px solid #bfdbfe' : '1px solid #e2e8f0'};">
                ${msg.text}
                ${msg.tag ? `<span style="display:inline-block; margin-left:8px; padding:2px 6px; background:#dcfce7; color:#166534; border-radius:4px; font-size:11px; font-weight:700;">${msg.tag}</span>` : ''}
              </div>
            </div>
          `).join('') : '<div style="text-align:center; padding:30px; color:#94a3b8;">未建联或无语音对话记录</div>'}
        </div>
      </div>
    `;
  } else if (opsAiCallWorkorderDetailTab === 'tags') {
    bodyContent = `
      <div style="display:flex; flex-direction:column; gap:16px;">
        <div style="background:#fff; border-radius:8px; border:1px solid #e2e8f0; padding:16px;">
          <h4 style="margin:0 0 12px 0; font-size:14px; font-weight:700; color:#1e293b;">AI智能分析与意向提取</h4>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:16px; font-size:13px;">
            <div style="background:#f8fafc; padding:12px; border-radius:6px; border:1px solid #e2e8f0;">
              <div style="color:#64748b; font-size:12px;">购买意向预测度</div>
              <div style="font-size:20px; font-weight:700; color:#059669; margin-top:4px;">${item.latestLevel === 'H' ? '92% (极高)' : '75% (较高)'}</div>
            </div>
            <div style="background:#f8fafc; padding:12px; border-radius:6px; border:1px solid #e2e8f0;">
              <div style="color:#64748b; font-size:12px;">客户情绪偏向</div>
              <div style="font-size:20px; font-weight:700; color:#2563eb; margin-top:4px;">积极沟通 / 试驾意向</div>
            </div>
            <div style="background:#f8fafc; padding:12px; border-radius:6px; border:1px solid #e2e8f0;">
              <div style="color:#64748b; font-size:12px;">关注核心卖点</div>
              <div style="font-size:13px; font-weight:700; color:#7c3aed; margin-top:6px;">置换补贴 / 空间配置 / 0息贷款</div>
            </div>
          </div>
        </div>
        <div style="background:#fff; border-radius:8px; border:1px solid #e2e8f0; padding:16px;">
          <h4 style="margin:0 0 12px 0; font-size:14px; font-weight:700; color:#1e293b;">识别标签集合</h4>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${(item.intentTags || '置换补贴, 试驾邀约').split(',').map(tag => `
              <span style="padding:6px 12px; background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; border-radius:16px; font-size:12px; font-weight:600;">🏷️ ${tag.trim()}</span>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  } else if (opsAiCallWorkorderDetailTab === 'quality') {
    bodyContent = `
      <div style="background:#fff; border-radius:8px; border:1px solid #e2e8f0; padding:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:12px; margin-bottom:16px;">
          <div>
            <h4 style="margin:0; font-size:15px; font-weight:700; color:#0f172a;">AI外呼质量检测评估</h4>
            <div style="font-size:12px; color:#64748b; margin-top:2px;">评估引擎：Automated Quality Inspection V2.4</div>
          </div>
          <div style="font-size:24px; font-weight:800; color:#059669;">${item.qualityScore || 95}<small style="font-size:14px; font-weight: normal;"> 分 (优秀)</small></div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:12px; font-size:13px;">
          <div style="padding:10px; background:#f8fafc; border-radius:6px; display:flex; justify-content:space-between;"><span>话术开场白规范：</span><strong style="color:#059669;">✅ 已达标</strong></div>
          <div style="padding:10px; background:#f8fafc; border-radius:6px; display:flex; justify-content:space-between;"><span>意向车系确认：</span><strong style="color:#059669;">✅ 已确认 (${item.intentSeries})</strong></div>
          <div style="padding:10px; background:#f8fafc; border-radius:6px; display:flex; justify-content:space-between;"><span>试驾邀约引导：</span><strong style="color:#059669;">✅ 成功引发</strong></div>
          <div style="padding:10px; background:#f8fafc; border-radius:6px; display:flex; justify-content:space-between;"><span>抢话打断控制：</span><strong style="color:#059669;">✅ 零打断 (合规)</strong></div>
        </div>
      </div>
    `;
  } else if (opsAiCallWorkorderDetailTab === 'timeline') {
    bodyContent = `
      <div style="background:#fff; border-radius:8px; border:1px solid #e2e8f0; padding:20px;">
        <div style="display:flex; flex-direction:column; gap:16px; border-left:2px solid #cbd5e1; padding-left:16px; margin-left:8px;">
          <div style="position:relative;">
            <div style="position:absolute; left:-23px; top:2px; width:12px; height:12px; border-radius:50%; background:#2563eb;"></div>
            <div style="font-weight:700; font-size:13px; color:#0f172a;">${item.assignTime}</div>
            <div style="font-size:12px; color:#475569; margin-top:2px;">线索进入AI外呼池，完成系统规则校验并自动下发至机器人引擎</div>
          </div>
          <div style="position:relative;">
            <div style="position:absolute; left:-23px; top:2px; width:12px; height:12px; border-radius:50%; background:#059669;"></div>
            <div style="font-weight:700; font-size:13px; color:#0f172a;">${item.actualCallTime}</div>
            <div style="font-size:12px; color:#475569; margin-top:2px;">AI机器人 (${item.robotEngine}) 发起外呼，客户成功接通并完成 ${item.rounds} 轮交互</div>
          </div>
          <div style="position:relative;">
            <div style="position:absolute; left:-23px; top:2px; width:12px; height:12px; border-radius:50%; background:#7c3aed;"></div>
            <div style="font-weight:700; font-size:13px; color:#0f172a;">${item.latestFollowTime}</div>
            <div style="font-size:12px; color:#475569; margin-top:2px;">AI识别客户具有强烈购买及试驾意向，线索意向级别升至 ${item.latestLevel} 级，下发试驾排程单</div>
          </div>
        </div>
      </div>
    `;
  }

  return bodyContent;
}

window.showOpsAiCallWorkorderDetailPage = showOpsAiCallWorkorderDetailPage;
window.openOpsAiCallWorkorderDetailModal = openOpsAiCallWorkorderDetailModal;
window.switchOpsAiCallWorkorderDetailTab = switchOpsAiCallWorkorderDetailTab;

/* ==================== 预约试驾明细 数据与详情抽屉模块 ==================== */
const opsTestDriveMockData = [
  {
    index: 1,
    testDriveCode: 'TD20260916001',
    manualTaskCode: 'HF202605280032',
    leadCode: 'PYXS202605280001',
    scheduleCode: 'NEVSP202609080023',
    accessChannel: 'AI外呼排程',
    bookingNo: 'YYTJ202609080023',
    customerName: '张先生',
    phone: '13812345678',
    driveType: '到店试驾',
    driveStore: '广州天河专营店',
    driveSeries: '2026款探陆',
    driveVehicle: '探陆 380T 四驱旗舰版',
    bookingDate: '2026-09-20',
    driveTimeSlot: '10:00-11:30',
    scheduleSubmitTime: '2026-09-16 10:20:15',
    scheduleCreateTime: '2026-09-16 10:22:00',
    isRescheduled: '否',
    rescheduleDate: '-',
    rescheduleTimeSlot: '-',
    rescheduleSeriesCode: '-',
    rescheduleSeriesName: '-',
    statusUpdateTime: '2026-09-16 15:30:20',
    followAdvisor: '陈伟(资深顾问)',
    driveStatus: '已履约',
    cancelReason: '-',
    cancelTag: '-',
    isOverdueCancel: '否',
    isStoreFollowed: '是',
    storeFollowTime: '2026-09-16 11:30:00',
    storeFollowStatus: '已联系邀约',
    storeVisitDesc: '客户确认按时到店，已安排展车与试驾路线',
    latestRetainedSeries: '2026款探陆',
    storeFollowTotalCount: '3次',
    currentLeadLatestStatus: '已到店试驾',
    latestStoreFollowTime: '2026-09-16 14:20:00',
    latestStoreVisitDesc: '试驾体验良好，客户对空间和四驱性能非常满意',
    taskFollowTime: '2026-09-16 10:45:00',
    scheduleDispatchVisitDesc: '已成功下发至天河专营店试驾排程系统',
    contactStatus: '正常接通',
    agentAccount: 'seat_gz_01',
    isHqFollowed: '是',
    teleInitialStatus: '待联系',
    teleTaskActiveTime: '2026-09-16 09:40:00',
    unfulfilledReason: '-',
    visitSubmitTime: '2026-09-16 16:00:00',
    visitContactStatus: '正常接通',
    visitResult: '试驾线索下发',
    intentionLevel: 'A',
    intendedStore: '广州天河专营店',
    leadType: '到店高意向线索',
    nextVisitTime: '2026-09-23 10:00',
    taskFollowVisitDesc: '客户反馈试驾静音与动力表现超出预期，本周末二次到店谈价',
    driveVisitFollowStatus: '已办结'
  },
  {
    index: 2,
    testDriveCode: 'TD20260916002',
    manualTaskCode: 'HF202605250032',
    leadCode: 'PYXS202605250118',
    scheduleCode: 'NEVSP202609070784',
    accessChannel: '人工坐席回访建单',
    bookingNo: 'YYTJ202609070126',
    customerName: '李女士',
    phone: '15988889999',
    driveType: '到店试驾',
    driveStore: '上海浦东专营店',
    driveSeries: 'N6',
    driveVehicle: 'N6 550km 智驭版',
    bookingDate: '2026-09-21',
    driveTimeSlot: '15:00-16:00',
    scheduleSubmitTime: '2026-09-16 11:05:00',
    scheduleCreateTime: '2026-09-16 11:08:20',
    isRescheduled: '是',
    rescheduleDate: '2026-09-23',
    rescheduleTimeSlot: '14:30-15:30',
    rescheduleSeriesCode: 'SERIES_N6',
    rescheduleSeriesName: 'N6',
    statusUpdateTime: '2026-09-16 16:20:00',
    followAdvisor: '张婷',
    driveStatus: '待履约',
    cancelReason: '-',
    cancelTag: '-',
    isOverdueCancel: '否',
    isStoreFollowed: '是',
    storeFollowTime: '2026-09-16 13:00:00',
    storeFollowStatus: '重排已确认',
    storeVisitDesc: '客户改期至周三下午，已调配顶配试驾车',
    latestRetainedSeries: 'N6',
    storeFollowTotalCount: '2次',
    currentLeadLatestStatus: '待到店试驾',
    latestStoreFollowTime: '2026-09-16 16:10:00',
    latestStoreVisitDesc: '微信发送排程确认单及门店电子导航',
    taskFollowTime: '2026-09-16 11:30:00',
    scheduleDispatchVisitDesc: '排程重排指令已同步至浦东专营店系统',
    contactStatus: '正常接通',
    agentAccount: 'seat_sh_03',
    isHqFollowed: '是',
    teleInitialStatus: '待联系',
    teleTaskActiveTime: '2026-09-16 10:15:00',
    unfulfilledReason: '-',
    visitSubmitTime: '2026-09-16 16:30:00',
    visitContactStatus: '正常接通',
    visitResult: '下次回访',
    intentionLevel: 'B',
    intendedStore: '上海浦东专营店',
    leadType: '到店意向线索',
    nextVisitTime: '2026-09-25 15:00',
    taskFollowVisitDesc: '客户因出差申请后延两天，已妥善更新试驾日程',
    driveVisitFollowStatus: '跟进中'
  },
  {
    index: 3,
    testDriveCode: 'TD20260916003',
    manualTaskCode: 'HF202605260032',
    leadCode: 'PYXS202605260045',
    scheduleCode: 'NEVSP202609080301',
    accessChannel: 'AI外呼排程',
    bookingNo: 'YYTJ202609080025',
    customerName: '王先生',
    phone: '18677776666',
    driveType: '到店试驾',
    driveStore: '杭州滨江专营店',
    driveSeries: 'N7',
    driveVehicle: 'N7 620km 激光雷达版',
    bookingDate: '2026-09-19',
    driveTimeSlot: '11:30-12:30',
    scheduleSubmitTime: '2026-09-16 09:10:20',
    scheduleCreateTime: '2026-09-16 09:12:00',
    isRescheduled: '否',
    rescheduleDate: '-',
    rescheduleTimeSlot: '-',
    rescheduleSeriesCode: '-',
    rescheduleSeriesName: '-',
    statusUpdateTime: '2026-09-16 12:00:00',
    followAdvisor: '周浩(产品专家)',
    driveStatus: '已履约',
    cancelReason: '-',
    cancelTag: '-',
    isOverdueCancel: '否',
    isStoreFollowed: '是',
    storeFollowTime: '2026-09-16 10:00:00',
    storeFollowStatus: '已接待试驾',
    storeVisitDesc: '客户现场试驾30分钟，体验高速NOA领航辅助',
    latestRetainedSeries: 'N7',
    storeFollowTotalCount: '4次',
    currentLeadLatestStatus: '已试驾洽谈中',
    latestStoreFollowTime: '2026-09-16 12:00:00',
    latestStoreVisitDesc: '已出具按揭金融购车预算方案',
    taskFollowTime: '2026-09-16 09:30:00',
    scheduleDispatchVisitDesc: '排程系统下发成功，滨江店前台已接单',
    contactStatus: '正常接通',

    agentAccount: 'seat_bj_02',
    isHqFollowed: '是',
    teleInitialStatus: '待联系',
    teleTaskActiveTime: '2026-09-16 08:50:00',
    unfulfilledReason: '-',
    visitSubmitTime: '2026-09-20 16:30:00',
    visitContactStatus: '正常接通',
    visitResult: '已缴纳购车订金',
    intentionLevel: 'H',
    intendedStore: '杭州滨江专营店',
    leadType: '高意向定单线索',
    nextVisitTime: '—',
    taskFollowVisitDesc: '客户已于周末在滨江专营店签订购车合同并缴纳两万元订金，排单国庆前提车，试驾回访流程圆满办结闭环',
    driveVisitFollowStatus: '已办结',
    visitRecords: [
      {
        round: 3,
        isLatest: true,
        visitSubmitTime: '2026-09-20 16:30:00',
        visitContactStatus: '正常接通',
        visitResult: '已缴纳购车订金',
        intentionLevel: 'H',
        intendedStore: '杭州滨江专营店',
        leadType: '高意向定单线索',
        nextVisitTime: '—',
        taskFollowVisitDesc: '客户已于周末在滨江专营店签订购车合同并缴纳两万元订金，排单国庆前提车，试驾回访流程圆满办结闭环',
        driveVisitFollowStatus: '已办结',
        agentAccount: 'seat_bj_02'
      },
      {
        round: 2,
        isLatest: false,
        visitSubmitTime: '2026-09-19 14:00:00',
        visitContactStatus: '正常接通',
        visitResult: '试驾体验优秀',
        intentionLevel: 'A',
        intendedStore: '杭州滨江专营店',
        leadType: '高意向到店洽谈',
        nextVisitTime: '2026-09-20 16:00',
        taskFollowVisitDesc: '客户现场试驾N7超混电驱表现超出预期，对高速NOA领航辅助极度认可，正在申请限时金融置换权益',
        driveVisitFollowStatus: '跟进中',
        agentAccount: 'seat_bj_02'
      },
      {
        round: 1,
        isLatest: false,
        visitSubmitTime: '2026-09-16 12:15:00',
        visitContactStatus: '企微跟进',
        visitResult: '确认到店时间',
        intentionLevel: 'B',
        intendedStore: '杭州滨江专营店',
        leadType: '到店意向线索',
        nextVisitTime: '2026-09-19 14:00',
        taskFollowVisitDesc: '排程系统下发成功后企微核对，客户确认周末到店，已做好试驾专车电量及保险预留',
        driveVisitFollowStatus: '跟进中',
        agentAccount: 'seat_bj_02'
      }
    ]
  },
  {
    index: 4,
    testDriveCode: 'TD20260916004',
    manualTaskCode: 'HF202605240032',
    leadCode: 'PYXS202605240076',
    scheduleCode: 'NEVSP202609080027',
    accessChannel: '人工坐席回访建单',
    bookingNo: 'YYTJ202609080027',
    customerName: '赵先生',
    phone: '13566665555',
    driveType: '到店试驾',
    driveStore: '成都高新专营店',
    driveSeries: 'NX8',
    driveVehicle: 'NX8 旗舰四驱版',
    bookingDate: '2026-09-22',
    driveTimeSlot: '14:00-15:30',
    scheduleSubmitTime: '2026-09-16 14:15:30',
    scheduleCreateTime: '2026-09-16 14:18:00',
    isRescheduled: '否',
    rescheduleDate: '-',
    rescheduleTimeSlot: '-',
    rescheduleSeriesCode: '-',
    rescheduleSeriesName: '-',
    statusUpdateTime: '2026-09-16 15:45:00',
    followAdvisor: '黄晓(高级顾问)',
    driveStatus: '待履约',
    cancelReason: '-',
    cancelTag: '-',
    isOverdueCancel: '否',
    isStoreFollowed: '是',
    storeFollowTime: '2026-09-16 15:00:00',
    storeFollowStatus: '已排期到店',
    storeVisitDesc: '已与客户确认到店试驾时间并预留车位',
    latestRetainedSeries: 'NX8',
    storeFollowTotalCount: '1次',
    currentLeadLatestStatus: '待到店试驾',
    latestStoreFollowTime: '2026-09-16 15:45:00',
    latestStoreVisitDesc: '试驾车辆电量及保险手续已核验齐备',
    taskFollowTime: '2026-09-16 14:30:00',
    scheduleDispatchVisitDesc: '试驾排程已下发至高新店专人跟进',
    contactStatus: '正常接通',
    agentAccount: 'seat_sz_05',
    isHqFollowed: '否',
    teleInitialStatus: '待联系',
    teleTaskActiveTime: '2026-09-16 14:00:00',
    unfulfilledReason: '-',
    visitSubmitTime: '2026-09-24 14:30:00',
    visitContactStatus: '正常接通',
    visitResult: '意向提升-推进订金',
    intentionLevel: 'A',
    intendedStore: '成都高新专营店',
    leadType: '高意向定单线索',
    nextVisitTime: '2026-09-28 10:00',
    taskFollowVisitDesc: '客户已于昨日完成深度试驾，对NX8底盘舒适性及隔音表现高度认可，正在对比竞品，已向客户提供置换补贴政策，推进国庆前下订',
    driveVisitFollowStatus: '跟进中',
    visitRecords: [
      {
        round: 2,
        isLatest: true,
        visitSubmitTime: '2026-09-24 14:30:00',
        visitContactStatus: '正常接通',
        visitResult: '意向提升-推进订金',
        intentionLevel: 'A',
        intendedStore: '成都高新专营店',
        leadType: '高意向定单线索',
        nextVisitTime: '2026-09-28 10:00',
        taskFollowVisitDesc: '客户已于昨日完成深度试驾，对NX8底盘舒适性及隔音表现高度认可，正在对比竞品，已向客户提供置换补贴政策，推进国庆前下订',
        driveVisitFollowStatus: '跟进中',
        agentAccount: 'seat_sz_05'
      },
      {
        round: 1,
        isLatest: false,
        visitSubmitTime: '2026-09-16 15:50:00',
        visitContactStatus: '企微跟进',
        visitResult: '试驾排程下发',
        intentionLevel: 'B',
        intendedStore: '成都高新专营店',
        leadType: '到店意向线索',
        nextVisitTime: '2026-09-24 14:00',
        taskFollowVisitDesc: '客户工作繁忙，已确认工作日下午到店试驾',
        driveVisitFollowStatus: '跟进中',
        agentAccount: 'seat_sz_05'
      }
    ]
  },
  {
    index: 5,
    testDriveCode: 'TD20260916005',
    manualTaskCode: 'HF202605270032',
    leadCode: 'PYXS202605270093',
    scheduleCode: 'NEVSP202609080024',
    accessChannel: 'AI外呼排程',
    bookingNo: 'YYTJ202609080024',
    customerName: '陈女士',
    phone: '13911112222',
    driveType: '到店试驾',
    driveStore: '深圳南山专营店',
    driveSeries: '轩逸',
    driveVehicle: '轩逸 超混电驱 双擎版',
    bookingDate: '2026-09-18',
    driveTimeSlot: '16:30-17:30',
    scheduleSubmitTime: '2026-09-15 11:20:00',
    scheduleCreateTime: '2026-09-15 11:23:10',
    isRescheduled: '否',
    rescheduleDate: '-',
    rescheduleTimeSlot: '-',
    rescheduleSeriesCode: '-',
    rescheduleSeriesName: '-',
    statusUpdateTime: '2026-09-16 09:30:00',
    followAdvisor: '刘洋',
    driveStatus: '已取消',
    cancelReason: '客户行程变动临时出差',
    cancelTag: '用户取消',
    isOverdueCancel: '否',
    isStoreFollowed: '是',
    storeFollowTime: '2026-09-16 09:10:00',
    storeFollowStatus: '已取消试驾',
    storeVisitDesc: '客户表示国庆后再行安排到店',
    latestRetainedSeries: '轩逸',
    storeFollowTotalCount: '2次',
    currentLeadLatestStatus: '预约取消待重新邀约',
    latestStoreFollowTime: '2026-09-16 09:30:00',
    latestStoreVisitDesc: '已保留意向权益，节后继续跟进回访',
    taskFollowTime: '2026-09-15 11:40:00',
    scheduleDispatchVisitDesc: '已同步取消试驾排程，释放车辆资源',
    contactStatus: '正常接通',
    agentAccount: 'seat_cd_02',
    isHqFollowed: '是',
    teleInitialStatus: '待联系',
    teleTaskActiveTime: '2026-09-15 11:00:00',
    unfulfilledReason: '客户临时异地出差无法履约',
    visitSubmitTime: '2026-09-16 09:35:00',
    visitContactStatus: '正常接通',
    visitResult: '下次回访',
    intentionLevel: 'C',
    intendedStore: '深圳南山专营店',
    leadType: '取消预约待跟进',
    nextVisitTime: '2026-10-08 10:00',
    taskFollowVisitDesc: '客户取消本次预约，意向仍在，已标记国庆节后首日回访',
    driveVisitFollowStatus: '已办结'
  }

];

// 批量指派演示数据：额外生成多条待主管分配工单，便于验证多选、全选和批量指派流程。
[
  ['TD20260916006', 'YYTJ202609080026', '周先生', '137****4567', '成都高新专营店', 'N6', '2026-09-23', '09:30-10:30', 'AI外呼排程'],
  ['TD20260916007', 'YYTJ202609080028', '孙女士', '158****7832', '上海浦东专营店', 'N7', '2026-09-24', '13:30-14:30', 'AI外呼排程'],
  ['TD20260916008', 'YYTJ202609080029', '吴先生', '136****2198', '广州天河专营店', 'NX8', '2026-09-25', '15:00-16:00', 'AI外呼排程'],
  ['TD20260916009', 'YYTJ202609080030', '郑女士', '186****9041', '杭州滨江专营店', '轩逸', '2026-09-26', '10:30-11:30', 'AI外呼排程'],
  ['TD20260916010', 'YYTJ202609080031', '何先生', '139****6725', '深圳南山专营店', 'N6', '2026-09-27', '14:00-15:00', 'AI外呼排程']
].forEach((seed, offset) => {
  opsTestDriveMockData.push(Object.assign({}, opsTestDriveMockData[4], {
    index: 6 + offset,
    testDriveCode: seed[0],
    bookingNo: seed[1],
    customerName: seed[2],
    phone: seed[3],
    driveStore: seed[4],
    intendedStore: seed[4],
    driveSeries: seed[5],
    latestRetainedSeries: seed[5],
    bookingDate: seed[6],
    driveTimeSlot: seed[7],
    accessChannel: seed[8],
    scheduleCode: 'NEVSP20260908' + String(32 + offset).padStart(4, '0'),
    scheduleSubmitTime: '2026-09-16 10:' + String(30 + offset).padStart(2, '0') + ':00',
    scheduleCreateTime: '2026-09-16 10:' + String(32 + offset).padStart(2, '0') + ':00',
    statusUpdateTime: '2026-09-16 10:' + String(35 + offset).padStart(2, '0') + ':00',
    driveStatus: '待履约',
    cancelReason: '-',
    cancelTag: '-',
    unfulfilledReason: 'AI 试驾回访任务待主管分配',
    visitResult: '待分配',
    leadType: 'AI未履约试驾回访任务',
    driveVisitFollowStatus: '待分配',
    assignmentPath: '主管分配',
    assignee: '待指派',
    assignmentStatus: '待主管分配',
    assignmentTime: '—',
    __pending: true
  }));
});

opsTestDriveMockData.push({
  index: 11, testDriveCode:'TD-DEMO-INVALID', bookingNo:'YY-DEMO-INVALID', scheduleCode:'NEVSP-DEMO-INVALID',
  customerName:'梁先生（演示）', phone:'138****3160', accessChannel:'AI外呼排程', driveType:'到店试驾',
  driveStore:'广州东风日产天河店', driveSeries:'N7', bookingDate:'2026-12-05', driveTimeSlot:'14:00–15:00',
  driveStatus:'已取消', cancelTag:'系统取消', cancelReason:'号码无效，系统结案', isRescheduled:'否',
  isStoreFollowed:'否', isHqFollowed:'否', visitRecords:[], statusUpdateTime:'2026-12-05 13:30',
  driveVisitFollowStatus:'无需总部回访'
});

// 工单分配属性：人工建单默认原人直派，AI 建单按规则自动分配或进入主管分配池。
opsTestDriveMockData.forEach((item, index) => {
  const isManual = item.accessChannel === '人工坐席回访建单';
  const isPending = item.__pending === true || index === 4;
  item.assignmentPath = isPending ? '主管分配' : (isManual ? '原人直派' : '自动分配');
  item.assignee = isPending ? '待指派' : (isManual ? item.agentAccount : ['电销B组-王五', '电销A组-李雷', '电销C组-赵六'][index % 3]);
  item.assignmentStatus = isPending ? '待主管分配' : '已分配';
  item.assignmentTime = isPending ? '—' : (item.scheduleCreateTime || item.scheduleSubmitTime || '—');
});

Object.assign(opsTestDriveMockData.find(row => row.testDriveCode === 'TD-DEMO-INVALID'), {
  assignmentPath:'—', assignmentStatus:'无需分配', assignee:'—', assignmentTime:'—'
});

function makeSeatDriveWorkorder(task) {
  const sameStoreReschedule = task.t3Submission?.sameStore ? task.t3Submission : null;
  const visitRecords = task.visitRecords.map(record => ({
    round: record.round, visitSubmitTime: record.time, visitContactStatus: record.contactStatus,
    visitResult: record.visitResult, intentionLevel: record.intentLevel,
    intendedStore: record.intentStore, leadType: record.leadType,
    nextVisitTime: record.nextVisitTime, driveVisitFollowStatus: record.followStatus,
    taskFollowVisitDesc: escapeHtml(record.desc), agentAccount: record.agent
  }));
  const latest = visitRecords[0];
  return {
    t3Demo: task.t3Demo, t3Submission: task.t3Submission, visitRecords, seatDriveId: task.id,
    index: opsTestDriveMockData.length + window.getDemoSeatDriveTasks().indexOf(task) + 1,
    testDriveCode: task.id, bookingNo: task.driveInfo.bookingCode, scheduleCode: task.driveInfo.scheduleCode,
    manualTaskCode: task.leadInfo.taskCode, leadCode: task.leadInfo.leadCode, customerName: task.name, phone: task.phone,
    accessChannel: task.leadInfo.leadSource, driveType: task.driveInfo.driveType, driveStore: task.leadInfo.intentStore,
    driveSeries: task.series, bookingDate: task.driveInfo.appointmentDate, driveTimeSlot: task.driveInfo.driveTimeSlot,
    driveStatus: sameStoreReschedule ? '待履约' : task.driveInfo.driveStatus,
    isRescheduled: sameStoreReschedule || task.t3Demo?.storeRescheduled ? '是' : '否',
    driveVehicle: task.driveInfo.driveVehicle || '—', scheduleSubmitTime: '—', scheduleCreateTime: task.leadInfo.createTime || '—',
    rescheduleDate: sameStoreReschedule?.date || '—', rescheduleTimeSlot: sameStoreReschedule?.period || '—',
    rescheduleSeriesName: sameStoreReschedule?.series || '—', statusUpdateTime: latest?.visitSubmitTime || task.receivedAt,
    cancelReason: task.driveInfo.driveStatus === '逾期未到店' ? '逾期未到店核销' :
      task.driveInfo.cancelTag === '用户取消' ? '客户临时出差' : '门店车辆调配冲突',
    cancelTag: task.driveInfo.cancelTag, isOverdueCancel: task.driveInfo.driveStatus === '逾期未到店' ? '是' : '否', unfulfilledReason: '—',
    followAdvisor: '—', isStoreFollowed: '—', storeFollowTime: '—', storeFollowStatus: '—', storeVisitDesc: '—',
    latestRetainedSeries: task.series, storeFollowTotalCount: '—', currentLeadLatestStatus: '—',
    latestStoreFollowTime: '—', latestStoreVisitDesc: '—',
    agentAccount: '张敏', isHqFollowed: latest ? '是' : '否', teleTaskActiveTime: task.receivedAt,
    taskFollowTime: latest?.visitSubmitTime || '—', contactStatus: latest?.visitContactStatus || '—',
    scheduleDispatchVisitDesc: task.t3Submission?.result || '—', teleInitialStatus: '待回访',
    visitSubmitTime: latest?.visitSubmitTime || '—', visitContactStatus: latest?.visitContactStatus || '—',
    visitResult: latest?.visitResult || '—', taskFollowVisitDesc: latest?.taskFollowVisitDesc || '—',
    driveVisitFollowStatus: latest?.driveVisitFollowStatus || '待回访',
    assignmentPath: '原人直派', assignmentStatus: '已分配', assignmentTime: task.assignedAt, assignee: '张敏'
  };
}

function openOpsTestDriveDetailPage(testDriveCode, origin, originId) {
  const item = getTestDriveWorkorders().find(row => row.testDriveCode === testDriveCode);
  if (!item) return;

  if (typeof hideLeadPages === 'function') hideLeadPages();
  document.getElementById('designStage')?.classList.remove('show');
  if (typeof setPolicyContentVisible === 'function') setPolicyContentVisible(false);

  // 记录来源入口，用于准确返回列表
  const page = document.getElementById('opsTestDriveDetailPage');
  if (!page) return;
  page.dataset.origin = origin || '';
  page.dataset.originId = originId || '';
  page.dataset.appointmentSourceEntry = (document.getElementById('opsHqNurtureReportPage')?.dataset.appointmentSourceEntry === 'manual') ? 'manual' : 'report';

  if (typeof setPageName === 'function') {
    setPageName(`NEV培育 / 试驾排程 / 试驾排程工单 / ${item.bookingNo || item.testDriveCode}`);
  }

  page.innerHTML = renderTestDriveDetailPageHtml(item);
  page.classList.add('show');
}

function openOpsTestDriveDetailModal(testDriveCode) {
  openOpsTestDriveDetailPage(testDriveCode);
}

function closeOpsTestDriveDetailModal() {
  returnOpsTestDriveList();
}

function returnOpsTestDriveList() {
  const page = document.getElementById('opsTestDriveDetailPage');
  if (page) page.classList.remove('show');
  const source = page?.dataset.appointmentSourceEntry || 'manual';
  if (page?.dataset.origin === 'push') return window.openDemoTestDrivePushDetail(page.dataset.originId);
  if (page?.dataset.origin === 'dashboard') return showReportsPage('AI试驾排程效能看板');
  if (page?.dataset.origin === 'seat') return window.openSeatDriveTask(page.dataset.originId);
  if (source === 'manual' && typeof openManualTestDriveAppointmentLeadPage === 'function') {
    openManualTestDriveAppointmentLeadPage();
  } else if (typeof showOpsReportPage === 'function') {
    showOpsReportPage('总部培育报表');
    switchOpsHqNurtureTab('testDriveDetail');
  } else if (typeof showTestDriveSchedulingPage === 'function') {
    showTestDriveSchedulingPage('manual');
  }
}

function switchTestDriveDetailTab(btnEl, panelId) {
  const page = btnEl.closest('.lead-page');
  if (!page) return;
  page.querySelectorAll('.detail-tab').forEach(t => t.classList.remove('active'));
  page.querySelectorAll('.detail-tab-panel').forEach(p => p.classList.remove('active'));
  btnEl.classList.add('active');
  const target = page.querySelector('#' + panelId);
  if (target) target.classList.add('active');
}

function getTestDriveVisitRecords(item) {
  if (Array.isArray(item.visitRecords)) return item.visitRecords;
  return [
    {
      round: 1,
      isLatest: true,
      visitSubmitTime: item.visitSubmitTime || '—',
      visitContactStatus: item.visitContactStatus || '—',
      visitResult: item.visitResult || '—',
      intentionLevel: item.intentionLevel || '—',
      intendedStore: item.intendedStore || item.driveStore || '—',
      leadType: item.leadType || '—',
      nextVisitTime: item.nextVisitTime && item.nextVisitTime !== '-' ? item.nextVisitTime : '未设置',
      driveVisitFollowStatus: item.driveVisitFollowStatus || '—',
      taskFollowVisitDesc: item.taskFollowVisitDesc && item.taskFollowVisitDesc !== '-' ? item.taskFollowVisitDesc : '—',
      agentAccount: item.agentAccount || '—'
    }
  ];
}

function renderTestDriveDetailPageHtml(item) {
  const logs = getTestDriveSystemLogs(item);
  const visitRecords = getTestDriveVisitRecords(item);
  const latestVisit = visitRecords[0] || {};
  const latestVisitStatusClass = latestVisit.driveVisitFollowStatus === '已办结' ? 'green' : 'blue';
  const statusClass = item.driveStatus === '已履约' ? 'green' : item.driveStatus === '待履约' ? 'blue' : 'red';
  const displayPhone = item.phone ? item.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '—';
  const customerGender = item.customerName && item.customerName.includes('女士') ? '女' : '男';

  return `
    <div class="detail-page-header">
      <div>
        <div class="detail-page-title">查看预约试驾详情</div>
        <div class="detail-page-subtitle">试驾排程 / 试驾排程工单 / ${item.bookingNo || item.testDriveCode}</div>
        ${item.sourceTaskCode ? `<div class="detail-page-subtitle">原培育任务 ${escapeHtml(item.sourceTaskCode)}${item.buildCallbackCode ? ' · 建单回访 ' + escapeHtml(item.buildCallbackCode) : ' · 模拟预约'}</div>` : ''}
        ${item.maskedDccReference ? `<div class="detail-page-subtitle">总部 DCC 工单 ${escapeHtml(item.maskedDccReference)} · ${escapeHtml(item.maskedSyncStatus)}</div>` : ''}
      </div>
      <div style="display:flex; gap:10px; align-items:center;">
        ${item.pushRecordId ? `<button class="btn-secondary" type="button" onclick="openDemoTestDrivePushDetail('${item.pushRecordId}')">查看中台推送</button>` : ''}
        ${item.seatDriveId ? `<button class="btn-secondary" type="button" onclick="openSeatDriveTask('${item.seatDriveId}')">打开坐席回访</button>` : ''}
        ${item.maskedHandoffUrl ? `<a class="btn-secondary" href="${escapeHtml(item.maskedHandoffUrl)}" target="_blank" rel="noopener">查看接口交接</a>` : ''}
        <button class="btn-secondary" type="button" onclick="if(typeof showToast==='function') showToast('已成功复制预约单号：' + '${item.bookingNo}', true);">复制单号</button>
        <button class="btn-secondary" type="button" onclick="returnOpsTestDriveList()">返回列表</button>
      </div>
    </div>

    <!-- 核心指标摘要栏 (6 宫格卡片) -->
    <div class="lead-summary-grid">
      <div class="lead-summary-item">
        <div class="lead-summary-label">预约单号</div>
        <div class="lead-summary-value" style="font-family:monospace; display:flex; flex-direction:column; align-items:flex-start; gap:6px;">
          <span>${item.bookingNo || item.testDriveCode}</span>
          <span style="font-size:11px; padding:1px 6px; border-radius:3px; font-weight:600; font-family:-apple-system,sans-serif; background:${item.accessChannel && item.accessChannel.includes('AI') ? '#ede9fe' : '#f1f5f9'}; color:${item.accessChannel && item.accessChannel.includes('AI') ? '#6d28d9' : '#475569'}; border:1px solid ${item.accessChannel && item.accessChannel.includes('AI') ? '#ddd6fe' : '#cbd5e1'};">${item.accessChannel || '试驾排程'}</span>
        </div>
      </div>
      <div class="lead-summary-item">
        <div class="lead-summary-label">客户姓名</div>
        <div class="lead-summary-value">${item.customerName || '—'}</div>
      </div>
      <div class="lead-summary-item">
        <div class="lead-summary-label">联系电话</div>
        <div class="lead-summary-value" style="font-family:monospace;">${displayPhone}</div>
      </div>
      <div class="lead-summary-item">
        <div class="lead-summary-label">试驾履约状态</div>
        <div class="lead-summary-value">
          <span class="tag-chip ${statusClass}">${item.driveStatus || '—'}</span>
        </div>
      </div>
      <div class="lead-summary-item">
        <div class="lead-summary-label">预约车系</div>
        <div class="lead-summary-value">${item.driveSeries || '—'}</div>
      </div>
      <div class="lead-summary-item">
        <div class="lead-summary-label">预约专营店</div>
        <div class="lead-summary-value">${item.driveStore || '—'}</div>
      </div>
    </div>

    <!-- Tab 导航条 -->
    <div class="detail-tabs">
      <button class="detail-tab active" type="button" onclick="switchTestDriveDetailTab(this, 'testDriveDetailInfoPanel')">预约详情</button>
      <button class="detail-tab" type="button" onclick="switchTestDriveDetailTab(this, 'testDriveSystemLogPanel')">系统日志</button>
    </div>

    <!-- Tab 1: 预约详情面板 -->
    <div class="detail-tab-panel active" id="testDriveDetailInfoPanel">
      <!-- 分组 1: 基础信息 -->
      <section class="detail-section">
        <div class="detail-section-title">基础信息</div>
        <div class="detail-section-body">
          <div class="lead-detail-item">
            <div class="lead-detail-label">客户姓名</div>
            <div class="lead-detail-value">${item.customerName || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">性别</div>
            <div class="lead-detail-value">${customerGender}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">联系电话</div>
            <div class="lead-detail-value" style="font-family:monospace;">${displayPhone}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">备用电话</div>
            <div class="lead-detail-value">—</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">IP地址归属地</div>
            <div class="lead-detail-value">广东广州</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">预约专营店</div>
            <div class="lead-detail-value"><strong>${item.intendedStore || item.driveStore || '—'}</strong></div>
          </div>
        </div>
      </section>

      <!-- 分组 2: 试驾预约信息 -->
      <section class="detail-section">
        <div class="detail-section-title">试驾预约信息</div>
        <div class="detail-section-body">
          <div class="lead-detail-item">
            <div class="lead-detail-label">试驾来源渠道</div>
            <div class="lead-detail-value"><span style="display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:4px; font-size:12px; font-weight:600; background:${item.accessChannel && item.accessChannel.includes('AI') ? '#ede9fe' : '#f1f5f9'}; color:${item.accessChannel && item.accessChannel.includes('AI') ? '#6d28d9' : '#475569'}; border:1px solid ${item.accessChannel && item.accessChannel.includes('AI') ? '#ddd6fe' : '#e2e8f0'};">${item.accessChannel || '—'}</span></div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">预约单号</div>
            <div class="lead-detail-value"><strong style="font-family:monospace;">${item.bookingNo || '—'}</strong></div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">试驾类型</div>
            <div class="lead-detail-value"><span class="tag-chip blue">${item.driveType || '—'}</span></div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">预约车系</div>
            <div class="lead-detail-value">${item.driveSeries || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">预约车型配置</div>
            <div class="lead-detail-value">${item.driveVehicle || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">预约试驾日期</div>
            <div class="lead-detail-value"><strong style="color:#2563eb;">${item.bookingDate || '—'}</strong></div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">预约试驾时段</div>
            <div class="lead-detail-value">${item.driveTimeSlot || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">试驾履约状态</div>
            <div class="lead-detail-value"><span class="tag-chip ${statusClass}">${item.driveStatus || '—'}</span></div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">取消发起方</div>
            <div class="lead-detail-value">${item.cancelTag && item.cancelTag !== '-' ? item.cancelTag : '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">取消原因说明</div>
            <div class="lead-detail-value">${item.cancelReason && item.cancelReason !== '-' ? item.cancelReason : '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">是否超时取消</div>
            <div class="lead-detail-value">${item.isOverdueCancel || '否'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">未到店原因</div>
            <div class="lead-detail-value">${item.unfulfilledReason && item.unfulfilledReason !== '-' ? item.unfulfilledReason : '—'}</div>
          </div>
        </div>
      </section>

      <!-- 分组 3: 排程与改期记录 -->
      <section class="detail-section">
        <div class="detail-section-title">排程与改期记录</div>
        <div class="detail-section-body">
          <div class="lead-detail-item">
            <div class="lead-detail-label">排程提交时间</div>
            <div class="lead-detail-value">${item.scheduleSubmitTime || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">系统排程建单时间</div>
            <div class="lead-detail-value">${item.scheduleCreateTime || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">是否改期重排</div>
            <div class="lead-detail-value"><span class="tag-chip ${item.isRescheduled === '是' ? 'orange' : 'gray'}">${item.isRescheduled || '—'}</span></div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">改期试驾日期</div>
            <div class="lead-detail-value">${item.rescheduleDate && item.rescheduleDate !== '-' ? item.rescheduleDate : '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">改期试驾时段</div>
            <div class="lead-detail-value">${item.rescheduleTimeSlot && item.rescheduleTimeSlot !== '-' ? item.rescheduleTimeSlot : '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">改期意向车系</div>
            <div class="lead-detail-value">${item.rescheduleSeriesName && item.rescheduleSeriesName !== '-' ? item.rescheduleSeriesName : '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">排程最后更新时间</div>
            <div class="lead-detail-value">${item.statusUpdateTime || '—'}</div>
          </div>
        </div>
      </section>

      <!-- 分组 4: 任务分配信息 -->
      <section class="detail-section">
        <div class="detail-section-title">任务分配信息</div>
        <div class="detail-section-body">
          <div class="lead-detail-item">
            <div class="lead-detail-label">分派路径</div>
            <div class="lead-detail-value"><strong style="color:${item.assignmentPath === '自动分配' ? '#2563eb' : item.assignmentPath === '主管分配' ? '#7c3aed' : '#475569'};">${item.assignmentPath || '—'}</strong></div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">责任人</div>
            <div class="lead-detail-value">${item.assignee || '待指派'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">分配状态</div>
            <div class="lead-detail-value"><span class="tag-chip ${item.assignmentStatus === '待主管分配' ? 'orange' : 'green'}">${item.assignmentStatus || '—'}</span></div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">分配时间</div>
            <div class="lead-detail-value">${item.assignmentTime || '—'}</div>
          </div>
        </div>
      </section>

      <!-- 分组 5: 专营店接洽与线索动态 -->
      <section class="detail-section">
        <div class="detail-section-title">专营店接洽与线索动态</div>
        <div class="detail-section-body">
          <div class="lead-detail-item">
            <div class="lead-detail-label">门店接待顾问</div>
            <div class="lead-detail-value">${item.followAdvisor || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">门店是否跟进</div>
            <div class="lead-detail-value">${item.isStoreFollowed || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">门店首次跟进时间</div>
            <div class="lead-detail-value">${item.storeFollowTime || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">门店接待状态</div>
            <div class="lead-detail-value">${item.storeFollowStatus || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">门店累计跟进次数</div>
            <div class="lead-detail-value">${item.storeFollowTotalCount || '1次'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">线索当前状态</div>
            <div class="lead-detail-value"><span class="tag-chip green">${item.currentLeadLatestStatus || '—'}</span></div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">最新留资车系</div>
            <div class="lead-detail-value">${item.latestRetainedSeries && item.latestRetainedSeries !== '-' ? item.latestRetainedSeries : '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">门店最后跟进时间</div>
            <div class="lead-detail-value">${item.latestStoreFollowTime || '—'}</div>
          </div>
          <div class="lead-detail-item" style="grid-column:span 2;">
            <div class="lead-detail-label">门店首跟纪要</div>
            <div class="lead-detail-value">${item.storeVisitDesc && item.storeVisitDesc !== '-' ? item.storeVisitDesc : '—'}</div>
          </div>
          <div class="lead-detail-item" style="grid-column:span 3;">
            <div class="lead-detail-label">门店最新跟进纪要</div>
            <div class="lead-detail-value">${item.latestStoreVisitDesc && item.latestStoreVisitDesc !== '-' ? item.latestStoreVisitDesc : '—'}</div>
          </div>
        </div>
      </section>

      <!-- 分组 5: 总部外呼任务记录 -->
      <section class="detail-section">
        <div class="detail-section-title">总部外呼任务记录</div>
        <div class="detail-section-body">
          <div class="lead-detail-item">
            <div class="lead-detail-label">外呼坐席账号</div>
            <div class="lead-detail-value" style="font-family:monospace;">${item.agentAccount || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">总部是否跟进</div>
            <div class="lead-detail-value">${item.isHqFollowed || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">外呼任务派发时间</div>
            <div class="lead-detail-value">${item.teleTaskActiveTime || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">总部首次外呼时间</div>
            <div class="lead-detail-value">${item.taskFollowTime || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">外呼接通状态</div>
            <div class="lead-detail-value"><span class="tag-chip green">${item.contactStatus || '—'}</span></div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">电销初始触达状态</div>
            <div class="lead-detail-value">${item.teleInitialStatus || '—'}</div>
          </div>
          <div class="lead-detail-item" style="grid-column:span 3;">
            <div class="lead-detail-label">下发确认沟通纪要</div>
            <div class="lead-detail-value">${item.scheduleDispatchVisitDesc && item.scheduleDispatchVisitDesc !== '-' ? item.scheduleDispatchVisitDesc : '—'}</div>
          </div>
        </div>
      </section>

      <!-- 分组 6: 试驾后回访督导记录 (支持多次回访时间轴轮次卡片流) -->
      <section class="detail-section">
        <div class="detail-section-title" style="display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:10px;">
            <span>试驾后回访督导记录</span>
            <span style="display:inline-block; font-size:12px; font-weight:600; padding:2px 10px; border-radius:12px; background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe;">累计回访 ${visitRecords.length} 次</span>
          </div>
          <div style="font-size:12px; font-weight:500; color:#64748b;">
            最新闭环状态：<span class="tag-chip ${latestVisitStatusClass}">${latestVisit.driveVisitFollowStatus || '—'}</span>
          </div>
        </div>
        <div style="padding:14px 16px; background:#f8fafc; display:flex; flex-direction:column; gap:14px;">
          ${visitRecords.map((rec, idx) => {
            const isLatest = idx === 0;
            const roundNum = rec.round || (visitRecords.length - idx);
            const contactChipClass = rec.visitContactStatus === '正常接通' ? 'green' : rec.visitContactStatus === '企微跟进' ? 'blue' : 'gray';
            const resultChipClass = rec.visitResult === '试驾排程下发' ? 'blue' : 'green';
            const followStatusChipClass = rec.driveVisitFollowStatus === '已办结' ? 'green' : 'gray';

            return `
              <div style="border:1px solid ${isLatest ? '#93c5fd' : '#e2e8f0'}; border-radius:8px; background:#ffffff; box-shadow:${isLatest ? '0 2px 6px rgba(37,99,235,0.06)' : '0 1px 2px rgba(0,0,0,0.02)'}; overflow:hidden;">
                <div style="padding:10px 14px; background:${isLatest ? '#eff6ff' : '#f8fafc'}; border-bottom:1px solid ${isLatest ? '#dbeafe' : '#edf2f7'}; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="display:inline-block; width:9px; height:9px; border-radius:50%; background:${isLatest ? '#2563eb' : '#94a3b8'}; box-shadow:${isLatest ? '0 0 0 3px rgba(37,99,235,0.2)' : 'none'};"></span>
                    <strong style="font-size:13px; color:${isLatest ? '#1e40af' : '#334155'};">第 ${roundNum} 次回访</strong>
                    ${isLatest ? '<span class="tag-chip blue" style="font-size:11px; padding:1px 8px;">最新记录</span>' : '<span class="tag-chip gray" style="font-size:11px; padding:1px 8px;">历史记录</span>'}
                  </div>
                  <div style="font-size:12px; color:#64748b; display:flex; align-items:center; gap:14px;">
                    <span>回访时间：<strong style="color:#1e293b; font-family:monospace;">${rec.visitSubmitTime || '—'}</strong></span>
                    ${rec.agentAccount ? `<span>坐席账号：<code style="background:${isLatest ? '#dbeafe' : '#f1f5f9'}; padding:1px 6px; border-radius:4px; font-size:11px;">${rec.agentAccount}</code></span>` : ''}
                  </div>
                </div>

                <div class="detail-section-body" style="padding:0;">
                  <div class="lead-detail-item">
                    <div class="lead-detail-label">试驾后回访时间</div>
                    <div class="lead-detail-value" style="font-family:monospace;">${rec.visitSubmitTime || '—'}</div>
                  </div>
                  <div class="lead-detail-item">
                    <div class="lead-detail-label">试驾后回访接通情况</div>
                    <div class="lead-detail-value"><span class="tag-chip ${contactChipClass}">${rec.visitContactStatus || '—'}</span></div>
                  </div>
                  <div class="lead-detail-item">
                    <div class="lead-detail-label">试驾后回访结果</div>
                    <div class="lead-detail-value"><span class="tag-chip ${resultChipClass}">${rec.visitResult || '—'}</span></div>
                  </div>
                  <div class="lead-detail-item">
                    <div class="lead-detail-label">意向级别</div>
                    <div class="lead-detail-value"><span class="tag-chip blue">${rec.intentionLevel || '—'}</span></div>
                  </div>
                  <div class="lead-detail-item">
                    <div class="lead-detail-label">线索类型</div>
                    <div class="lead-detail-value">${rec.leadType || '—'}</div>
                  </div>
                  <div class="lead-detail-item">
                    <div class="lead-detail-label">预约专营店</div>
                    <div class="lead-detail-value"><strong>${rec.intendedStore || item.intendedStore || item.driveStore || '—'}</strong></div>
                  </div>
                  <div class="lead-detail-item">
                    <div class="lead-detail-label">下次回访时间</div>
                    <div class="lead-detail-value" style="font-family:monospace;">${rec.nextVisitTime && rec.nextVisitTime !== '-' ? rec.nextVisitTime : '未设置'}</div>
                  </div>
                  <div class="lead-detail-item" style="grid-column:span 2;">
                    <div class="lead-detail-label">回访闭环状态</div>
                    <div class="lead-detail-value"><span class="tag-chip ${followStatusChipClass}">${rec.driveVisitFollowStatus || '—'}</span></div>
                  </div>
                  <div class="lead-detail-item" style="grid-column:span 3; background:${isLatest ? '#fcfdfd' : '#fff'};">
                    <div class="lead-detail-label">试驾后回访详细纪要</div>
                    <div class="lead-detail-value" style="line-height:1.6; color:#1e293b;">${rec.taskFollowVisitDesc && rec.taskFollowVisitDesc !== '-' ? rec.taskFollowVisitDesc : '—'}</div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- 分组 7: 系统单号链路溯源 -->
      <section class="detail-section">
        <div class="detail-section-title">系统单号链路溯源</div>
        <div class="detail-section-body">
          <div class="lead-detail-item">
            <div class="lead-detail-label">回访工单编码</div>
            <div class="lead-detail-value" style="font-family:monospace;">${item.manualTaskCode || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">培育线索编码</div>
            <div class="lead-detail-value" style="font-family:monospace; color:#2563eb;">${item.leadCode || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">试驾排程编码</div>
            <div class="lead-detail-value" style="font-family:monospace; color:#7c3aed;">${item.scheduleCode || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">预约单号</div>
            <div class="lead-detail-value" style="font-family:monospace; color:#2563eb;">${item.bookingNo || '—'}</div>
          </div>
          <div class="lead-detail-item">
            <div class="lead-detail-label">试驾来源渠道</div>
            <div class="lead-detail-value">${item.accessChannel || 'AI外呼排程'}</div>
          </div>

        </div>
      </section>
    ${item.t3Demo ? `<section class="detail-section">
      <div class="detail-section-title">T+3 未重排</div>
      <div class="detail-section-body">
        <div class="lead-detail-item"><div class="lead-detail-label">原试驾工单号</div><div class="lead-detail-value">${escapeHtml(item.testDriveCode)}</div></div>
        ${item.t3Submission ? `<div class="lead-detail-item"><div class="lead-detail-label">本次排程</div><div class="lead-detail-value">${[item.t3Submission.store, item.t3Submission.series, item.t3Submission.date, item.t3Submission.period, '试驾车 ' + item.t3Submission.car].map(escapeHtml).join(' · ')}</div></div>
        <div class="lead-detail-item"><div class="lead-detail-label">提交结果</div><div class="lead-detail-value">${escapeHtml(item.t3Submission.route)} · ${escapeHtml(item.t3Submission.result)}</div></div>` : ''}
      </div>
      <details class="lead-detail-item">
        <summary>原型演示说明（仅供验收）</summary>
        <div class="lead-detail-value">本条使用模拟的联友 T+3 标识。${escapeHtml(item.t3Demo.note)}</div>
      </details>
    </section>` : ''}
    </div>

    <!-- Tab 2: 系统日志面板 -->
    <div class="detail-tab-panel" id="testDriveSystemLogPanel">
      <div class="log-table-card">
        <table class="log-table">
          <thead>
            <tr>
              <th style="width:170px;">时间</th>
              <th style="width:130px;">节点</th>
              <th style="width:130px;">操作人</th>
              <th style="width:110px;">操作类型</th>
              <th>说明</th>
              <th style="width:100px;">结果</th>
            </tr>
          </thead>
          <tbody>
            ${logs.map(log => `
              <tr>
                <td style="font-family:monospace; color:#475569;">${log.time}</td>
                <td><span class="tag-chip blue">${log.node}</span></td>
                <td><strong>${log.operator}</strong></td>
                <td>${log.type}</td>
                <td style="color:#334155;">${log.desc}</td>
                <td><span class="tag-chip ${log.result.includes('成功') || log.result.includes('已') ? 'green' : 'gray'}">${log.result}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function getTestDriveSystemLogs(item) {
  if (item.seatDriveId || item.maskedDccReference || item.pushRecordId || item.testDriveCode === 'TD-DEMO-INVALID') return [];
  const submitTime = item.bookingDate ? `${item.bookingDate} 09:15:00` : (item.scheduleCreateTime || '2026-09-15 09:15:00');
  const dispatchTime = item.teleTaskActiveTime && item.teleTaskActiveTime !== '-' ? item.teleTaskActiveTime : (item.scheduleSubmitTime || '2026-09-15 09:30:00');
  const followTime = item.taskFollowTime && item.taskFollowTime !== '-' ? item.taskFollowTime : '2026-09-15 10:15:00';
  const storeTime = item.storeFollowTime && item.storeFollowTime !== '-' ? item.storeFollowTime : '2026-09-15 14:00:00';
  const driveTime = (item.bookingDate && item.bookingDate !== '-') ? `${item.bookingDate} ${(item.driveTimeSlot && item.driveTimeSlot !== '-') ? item.driveTimeSlot.split('-')[0] : '10:00'}:00` : '2026-09-20 10:00:00';
  const visitTime = item.visitSubmitTime && item.visitSubmitTime !== '-' ? item.visitSubmitTime : '2026-09-16 16:00:00';

  return [
    {
      time: submitTime,
      node: '客户预约留资',
      operator: '客户本人(小程序)',
      type: '留资进件',
      desc: `客户提交预约试驾，预约专营店：${item.driveStore || '专营店'}，预约车系：${item.driveSeries || '指定车系'}，预约配置：${item.driveVehicle || '—'}。`,
      result: '建单成功'
    },
    {
      time: dispatchTime,
      node: '外呼任务派发',
      operator: '系统自动派发',
      type: '任务分配',
      desc: `外呼任务已派发至坐席 ${item.agentAccount || '坐席'}，生成回访工单 ${item.manualTaskCode || '—'}。`,
      result: '派发成功'
    },
    {
      time: followTime,
      node: '总部外呼确认',
      operator: item.agentAccount || '总部坐席',
      type: '电话外呼',
      desc: `坐席完成下发确认沟通，外呼接通状态：${item.contactStatus || '正常接通'}，下发纪要：${item.scheduleDispatchVisitDesc || '排程下发至专营店'}。`,
      result: '已下发'
    },
    {
      time: storeTime,
      node: '专营店接洽对接',
      operator: item.followAdvisor || '专营店顾问',
      type: '门店跟进',
      desc: `门店接待顾问确认接收排程，接待状态：${item.storeFollowStatus || '已联系邀约'}，首跟纪要：${item.storeVisitDesc || '已安排展车'}。`,
      result: '对接中'
    },
    {
      time: driveTime,
      node: '试驾排程履约',
      operator: item.followAdvisor || '专营店顾问',
      type: '到店试驾',
      desc: `试驾履约状态变更：${item.driveStatus || '已履约'}${item.isRescheduled === '是' ? `（已改期至 ${item.rescheduleDate || ''} ${item.rescheduleTimeSlot || ''}）` : ''}。`,
      result: item.driveStatus || '已履约'
    },
    {
      time: visitTime,
      node: '试驾后督导回访',
      operator: item.agentAccount || '总部坐席',
      type: '督导回访',
      desc: `总部坐席回访客户，试驾后回访接通情况：${item.visitContactStatus || '正常接通'}，试驾后回访结果：${item.visitResult || '下次回访'}，纪要：${item.taskFollowVisitDesc || '体验良好'}。`,
      result: item.driveVisitFollowStatus || '已办结'
    }
  ];
}

// 快速横向滚动至指定业务分组
function scrollTableToGroup(groupId, btnEl) {
  const container = document.getElementById('testDriveTableScrollWrap');
  const target = document.getElementById(groupId);
  setTestDriveFieldView('group');
  requestAnimationFrame(() => {
    if (container && target) {
      // 扣除左侧冻结列宽度（约273px），确保目标表头直接贴齐冻结列右侧
      const leftPos = Math.max(0, target.offsetLeft - 273);
      container.scrollTo({ left: leftPos, behavior: 'smooth' });
    }
    setActiveTestDriveGroup(groupId);
  });
}

function setActiveTestDriveGroup(groupId) {
  document.querySelectorAll('.test-drive-group-nav .btn-group-anchor[data-group-id]').forEach(btn => {
    const isActive = btn.dataset.groupId === groupId;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-current', isActive ? 'true' : 'false');
  });
  document.querySelectorAll('.test-drive-group-nav .view-anchor').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('#testDriveDetailTable th[id^="groupCol"]').forEach(header => {
    header.classList.toggle('is-active-group', header.id === groupId);
  });
}

function setTestDriveFieldView(view) {
  const coreTable = document.getElementById('testDriveCoreTableWrap');
  const fullTable = document.getElementById('testDriveTableScrollWrap');
  if (!coreTable || !fullTable) return;
  const showCore = view === 'core';
  coreTable.style.display = showCore ? 'block' : 'none';
  fullTable.style.display = showCore ? 'none' : 'block';
  document.querySelectorAll('.test-drive-group-nav .btn-group-anchor').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('#testDriveDetailTable th[id^="groupCol"]').forEach(header => header.classList.remove('is-active-group'));
}

function showTestDriveCoreFields(btnEl) {
  setTestDriveFieldView('core');
  if (btnEl) btnEl.classList.add('active');
}

function showTestDriveFullFields(btnEl) {
  setTestDriveFieldView('all');
  const container = document.getElementById('testDriveTableScrollWrap');
  if (container) container.scrollTo({ left:0, behavior:'smooth' });
  if (btnEl) btnEl.classList.add('active');
}

function bindTestDriveGroupNavigation() {
  const container = document.getElementById('testDriveTableScrollWrap');
  if (!container || container.dataset.groupNavigationBound === 'true') return;
  const groupIds = ['groupColBooking', 'groupColSchedule', 'groupColExecution', 'groupColStore', 'groupColHq', 'groupColTrace'];
  let rafId = 0;
  const syncActiveGroup = () => {
    const viewportStart = container.scrollLeft + 273 + 12;
    let currentGroup = groupIds[0];
    groupIds.forEach(groupId => {
      const header = document.getElementById(groupId);
      if (header && header.offsetLeft <= viewportStart) currentGroup = groupId;
    });
    setActiveTestDriveGroup(currentGroup);
  };
  const scheduleSync = () => {
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(syncActiveGroup);
  };
  container.addEventListener('scroll', scheduleSync, { passive:true });
  container.dataset.groupNavigationBound = 'true';
}

// 打开字段命名映射手册弹窗
function openTestDriveFieldMappingModal() {
  let modal = document.getElementById('testDriveFieldMappingModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'testDriveFieldMappingModal';
    modal.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; z-index:9999; background:rgba(15,23,42,0.65); display:flex; justify-content:center; align-items:center; backdrop-filter:blur(3px);';
    modal.innerHTML = `
      <div style="background:#fff; width:94%; max-width:1300px; height:88vh; border-radius:12px; box-shadow:0 25px 50px -12px rgba(0,0,0,0.25); display:flex; flex-direction:column; overflow:hidden;">
        <header style="padding:16px 24px; background:#1e293b; color:#fff; display:flex; justify-content:space-between; align-items:center; border-bottom:3px solid #2563eb;">
          <div>
            <h3 style="margin:0; font-size:16px; font-weight:700; display:flex; align-items:center; gap:8px;">
              <span>📋 人工坐席预约明细 · 字段具象化与开发数据映射手册</span>
              <span style="font-size:11px; padding:2px 8px; border-radius:999px; background:#2563eb; color:#fff;">48项字段</span>
            </h3>
            <p style="margin:4px 0 0; font-size:12px; color:#94a3b8;">已全面落实方案A复合表头分类及圆润具象化重命名，供产品设计与研发1:1对照执行</p>
          </div>
          <div style="display:flex; gap:10px; align-items:center;">
            <button type="button" style="color:#93c5fd; border:1px solid #3b82f6; background:rgba(37,99,235,0.25); padding:6px 14px; font-size:12px; font-weight:600; border-radius:4px; cursor:pointer;" onclick="window.open('DccLead.assets/docs/专题资料/DccLead_预约明细字段映射手册.html', '_blank')">在新窗口打开完整手册 ↗</button>
            <button type="button" style="background:none; border:none; color:#94a3b8; font-size:22px; cursor:pointer; line-height:1;" onclick="closeTestDriveFieldMappingModal()">✕</button>
          </div>
        </header>
        <div style="flex:1; overflow:hidden; background:#f8fafc;">
          <iframe src="DccLead.assets/docs/专题资料/DccLead_预约明细字段映射手册.html" style="width:100%; height:100%; border:none;"></iframe>
        </div>
        <footer style="padding:12px 24px; background:#f8fafc; border-top:1px solid #e2e8f0; display:flex; justify-content:flex-end; align-items:center;">
          <button type="button" style="height:32px; padding:0 20px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; font-weight:500; cursor:pointer;" onclick="closeTestDriveFieldMappingModal()">完成查阅，返回列表</button>
        </footer>
      </div>
    `;
    document.body.appendChild(modal);
  } else {
    modal.style.display = 'flex';
  }
}

function closeTestDriveFieldMappingModal() {
  const modal = document.getElementById('testDriveFieldMappingModal');
  if (modal) modal.style.display = 'none';
}

window.opsTestDriveMockData = opsTestDriveMockData;
window.openOpsTestDriveDetailPage = openOpsTestDriveDetailPage;
window.openOpsTestDriveDetailModal = openOpsTestDriveDetailModal;
window.closeOpsTestDriveDetailModal = closeOpsTestDriveDetailModal;
window.returnOpsTestDriveList = returnOpsTestDriveList;
window.switchTestDriveDetailTab = switchTestDriveDetailTab;
window.scrollTableToGroup = scrollTableToGroup;
window.openTestDriveFieldMappingModal = openTestDriveFieldMappingModal;
window.closeTestDriveFieldMappingModal = closeTestDriveFieldMappingModal;
window.getSortedTestDriveData = getSortedTestDriveData;
window.handleTestDriveSortChange = handleTestDriveSortChange;
window.toggleTestDriveFieldPicker = toggleTestDriveFieldPicker;
window.renderTestDriveFieldPicker = renderTestDriveFieldPicker;
window.closeTestDriveFieldPicker = closeTestDriveFieldPicker;
window.handleTestDriveFieldToggle = handleTestDriveFieldToggle;
window.resetTestDriveFields = resetTestDriveFields;
window.exportOpsTestDriveData = exportOpsTestDriveData;
window.renderTestDriveTableBodies = renderTestDriveTableBodies;

/* ==================== 留资未满任务明细 Mock数据与详情弹窗 ==================== */
const opsInfoNotFullMockData = [
  {
    index: 1,
    taskCode: 'NF20260916001',
    leadCode: 'CLUE1883735730',
    channelR: 'R6-总部新媒体',
    customerName: '张敏捷',
    phone: '138****5678',
    intentSeries: '2026款探陆',
    latestIntentSeries: '2026款探陆 380T旗舰版',
    followStatus: '跟进中',
    followCount: 3,
    taskType: '人工外呼',
    initialLeadStatus: '待补全',
    initialIntentLevel: 'H',
    assignType: '首次分配',
    assignTime: '2026-09-16 08:30:00',
    assignAccount: 'HQ_AGENT_01',
    assignAccountName: '电销D组-张敏',
    assignRule: '留资未满兜底补全分配规则',
    latestVisitResult: '信息补全沟通中',
    latestContactStatus: '已接通',
    latestIntentLevel: 'H',
    latestLeadResultReason: '客户补充了常驻城市广州与置换旧车意向',
    planNextVisitTime: '2026-09-17 10:00',
    receiveTime: '2026-09-16 08:35:10',
    latestFollowTime: '2026-09-16 09:40:22',
    isOverdue: '否',
    overdueStatus: '正常时效',
    timelyFirstTouch: '达标(12min)',
    manualDispatch: '是',
    manualDispatchUpdateTime: '2026-09-16 09:50:00',
    noAnswerScene: '已振铃接听',
    pushPreCallStatus: '无需推送',
    testDriveSchedule: '已生成排程',
    initialLeadSource: '抖音信息流广告',
    leadSourcePlatform: '巨量引擎'
  },
  {
    index: 2,
    taskCode: 'NF20260916002',
    leadCode: 'CLUE1883735731',
    channelR: 'R2-垂媒引流',
    customerName: '李思媛',
    phone: '159****9999',
    intentSeries: 'N6',
    latestIntentSeries: 'N6 550km智驾版',
    followStatus: '已完成',
    followCount: 5,
    taskType: '人工外呼',
    initialLeadStatus: '待补全',
    initialIntentLevel: 'A',
    assignType: '首次分配',
    assignTime: '2026-09-16 09:15:00',
    assignAccount: 'HQ_AGENT_02',
    assignAccountName: '电销A组-李雷',
    assignRule: '纯电专属培育分配规则',
    latestVisitResult: '补全成功并邀约试驾',
    latestContactStatus: '已接通',
    latestIntentLevel: 'H',
    latestLeadResultReason: '补全了联系人真名及意向专营店浦东店',
    planNextVisitTime: '2026-09-18 14:30',
    receiveTime: '2026-09-16 09:20:00',
    latestFollowTime: '2026-09-16 10:05:40',
    isOverdue: '否',
    overdueStatus: '正常时效',
    timelyFirstTouch: '达标(8min)',
    manualDispatch: '是',
    manualDispatchUpdateTime: '2026-09-16 10:15:00',
    noAnswerScene: '已振铃接听',
    pushPreCallStatus: '已推送',
    testDriveSchedule: '已生成排程',
    initialLeadSource: '汽车之家车系页',
    leadSourcePlatform: '汽车之家'
  },
  {
    index: 3,
    taskCode: 'NF20260916003',
    leadCode: 'CLUE1883735732',
    channelR: 'R1-官网预约',
    customerName: '王建国',
    phone: '186****6666',
    intentSeries: 'N7',
    latestIntentSeries: 'N7 620km激光雷达版',
    followStatus: '待跟进',
    followCount: 1,
    taskType: '人工外呼',
    initialLeadStatus: '待分配',
    initialIntentLevel: 'B',
    assignType: '重新分配',
    assignTime: '2026-09-16 10:40:00',
    assignAccount: 'HQ_AGENT_03',
    assignAccountName: '电销B组-王五',
    assignRule: '座席空闲轮询规则',
    latestVisitResult: '未接通-待重呼',
    latestContactStatus: '无人接听',
    latestIntentLevel: 'B',
    latestLeadResultReason: '首次致电响铃超时，缺少购车预算与分期偏好',
    planNextVisitTime: '2026-09-16 15:30',
    receiveTime: '2026-09-16 10:42:15',
    latestFollowTime: '2026-09-16 11:10:00',
    isOverdue: '否',
    overdueStatus: '正常时效',
    timelyFirstTouch: '达标(18min)',
    manualDispatch: '否',
    manualDispatchUpdateTime: '-',
    noAnswerScene: '连续响铃超时30秒',
    pushPreCallStatus: '待推送',
    testDriveSchedule: '未生成',
    initialLeadSource: '东风日产官网移动端',
    leadSourcePlatform: '官方微信小程序'
  },
  {
    index: 4,
    taskCode: 'NF20260916004',
    leadCode: 'CLUE1883735733',
    channelR: 'R3-车展留资',
    customerName: '赵海峰',
    phone: '135****5555',
    intentSeries: 'NX8',
    latestIntentSeries: 'NX8 旗舰四驱版',
    followStatus: '已完成',
    followCount: 4,
    taskType: '人工外呼',
    initialLeadStatus: '培育中',
    initialIntentLevel: 'H',
    assignType: '首次分配',
    assignTime: '2026-09-16 11:20:00',
    assignAccount: 'HQ_AGENT_04',
    assignAccountName: '电销C组-赵六',
    assignRule: '展会留资高优规则',
    latestVisitResult: '补全成功-流转门店',
    latestContactStatus: '已接通',
    latestIntentLevel: 'H',
    latestLeadResultReason: '已补齐意向专营店深圳福田店与提车时间要求',
    planNextVisitTime: '2026-09-17 11:00',
    receiveTime: '2026-09-16 11:22:00',
    latestFollowTime: '2026-09-16 11:45:10',
    isOverdue: '否',
    overdueStatus: '正常时效',
    timelyFirstTouch: '达标(5min)',
    manualDispatch: '是',
    manualDispatchUpdateTime: '2026-09-16 11:50:00',
    noAnswerScene: '已振铃接听',
    pushPreCallStatus: '无需推送',
    testDriveSchedule: '已生成排程',
    initialLeadSource: '车展现场二维码互动',
    leadSourcePlatform: '车展现场物料'
  },
  {
    index: 5,
    taskCode: 'NF20260916005',
    leadCode: 'CLUE1883735734',
    channelR: 'R6-总部新媒体',
    customerName: '陈雅莉',
    phone: '139****2222',
    intentSeries: '轩逸',
    latestIntentSeries: '轩逸 超混电驱 双擎版',
    followStatus: '跟进中',
    followCount: 2,
    taskType: '人工外呼',
    initialLeadStatus: '待补全',
    initialIntentLevel: 'C',
    assignType: '首次分配',
    assignTime: '2026-09-16 14:10:00',
    assignAccount: 'HQ_AGENT_01',
    assignAccountName: '电销D组-张敏',
    assignRule: '留资未满兜底补全分配规则',
    latestVisitResult: '信息核对中',
    latestContactStatus: '已接通',
    latestIntentLevel: 'B',
    latestLeadResultReason: '用户表示在开会，只补全了省市，预算需二次联系',
    planNextVisitTime: '2026-09-16 17:30',
    receiveTime: '2026-09-16 14:12:00',
    latestFollowTime: '2026-09-16 14:35:18',
    isOverdue: '否',
    overdueStatus: '正常时效',
    timelyFirstTouch: '达标(15min)',
    manualDispatch: '否',
    manualDispatchUpdateTime: '-',
    noAnswerScene: '已振铃接听',
    pushPreCallStatus: '待推送',
    testDriveSchedule: '未生成',
    initialLeadSource: '微信视频号直播间',
    leadSourcePlatform: '腾讯微信生态'
  }
];

function openOpsInfoNotFullDetailModal(taskCode) {
  const item = opsInfoNotFullMockData.find(d => d.taskCode === taskCode) || opsInfoNotFullMockData[0];
  let modalEl = document.getElementById('opsInfoNotFullDetailModal');
  if (!modalEl) {
    modalEl = document.createElement('div');
    modalEl.id = 'opsInfoNotFullDetailModal';
    modalEl.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(15,23,42,0.45); z-index:9999; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(2px);';
    document.body.appendChild(modalEl);
  }

  modalEl.innerHTML = `
    <div style="background:#fff; width:960px; max-width:96vw; max-height:92vh; border-radius:12px; box-shadow:0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1); display:flex; flex-direction:column; overflow:hidden;">
      <header style="padding:16px 20px; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; background:#f8fafc;">
        <div style="display:flex; align-items:center; gap:10px;">
          <span style="display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:6px; background:#fef3c7; color:#d97706; font-weight:bold;">📋</span>
          <h3 style="margin:0; font-size:16px; font-weight:700; color:#0f172a;">留资未满任务详情 - ${item.taskCode}</h3>
          <span style="padding:2px 8px; border-radius:4px; font-size:12px; font-weight:600; background:${item.followStatus === '已完成' ? '#dcfce7' : item.followStatus === '跟进中' ? '#e0f2fe' : '#fef3c7'}; color:${item.followStatus === '已完成' ? '#166534' : item.followStatus === '跟进中' ? '#0369a1' : '#92400e'};">${item.followStatus}</span>
          <span style="padding:2px 6px; border-radius:4px; font-size:12px; font-weight:700; background:#fee2e2; color:#991b1b;">意向${item.latestIntentLevel}级</span>
        </div>
        <button type="button" style="border:none; background:none; font-size:20px; line-height:1; cursor:pointer; color:#64748b; padding:4px;" onclick="closeOpsInfoNotFullDetailModal()">✕</button>
      </header>

      <div style="padding:20px; overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:20px; font-size:13px; color:#334155;">
        <!-- 分组 1: 任务与线索核心信息 -->
        <div>
          <div style="font-weight:700; font-size:14px; color:#0f172a; margin-bottom:10px; display:flex; align-items:center; gap:6px;">
            <span style="width:3px; height:14px; background:#2563eb; border-radius:2px; display:inline-block;"></span>
            任务与线索核心信息
          </div>
          <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:12px; background:#f8fafc; padding:14px; border-radius:8px; border:1px solid #e2e8f0;">
            <div><span style="color:#64748b;">任务编码：</span><strong style="font-family:monospace; color:#2563eb;">${item.taskCode}</strong></div>
            <div><span style="color:#64748b;">线索编码：</span><span style="font-family:monospace; color:#475569;">${item.leadCode}</span></div>
            <div><span style="color:#64748b;">线索R渠道：</span>${item.channelR}</div>
            <div><span style="color:#64748b;">任务类型：</span><span style="padding:2px 6px; border-radius:4px; font-size:12px; background:#eff6ff; color:#1e40af;">${item.taskType}</span></div>
            <div><span style="color:#64748b;">客户姓名：</span><strong style="color:#0f172a;">${item.customerName}</strong></div>
            <div><span style="color:#64748b;">联系电话：</span><span style="font-family:monospace;">${item.phone}</span></div>
            <div><span style="color:#64748b;">意向车系：</span>${item.intentSeries}</div>
            <div><span style="color:#64748b;">最新意向车系：</span><strong style="color:#0284c7;">${item.latestIntentSeries}</strong></div>
            <div><span style="color:#64748b;">初始线索状态：</span>${item.initialLeadStatus}</div>
            <div><span style="color:#64748b;">初始意向级别：</span><span style="padding:2px 6px; border-radius:4px; font-size:12px; font-weight:700; background:#fef3c7; color:#92400e;">${item.initialIntentLevel}级</span></div>
            <div><span style="color:#64748b;">跟进次数：</span><strong style="color:#0f172a;">${item.followCount} 次</strong></div>
            <div><span style="color:#64748b;">跟进状态：</span>${item.followStatus}</div>
          </div>
        </div>

        <!-- 分组 2: 分配与流转属性 -->
        <div>
          <div style="font-weight:700; font-size:14px; color:#0f172a; margin-bottom:10px; display:flex; align-items:center; gap:6px;">
            <span style="width:3px; height:14px; background:#7c3aed; border-radius:2px; display:inline-block;"></span>
            分配流转与规则配置
          </div>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; background:#f8fafc; padding:14px; border-radius:8px; border:1px solid #e2e8f0;">
            <div><span style="color:#64748b;">分配类型：</span>${item.assignType}</div>
            <div><span style="color:#64748b;">分配时间：</span>${item.assignTime}</div>
            <div><span style="color:#64748b;">分配规则：</span><span style="color:#4f46e5; font-weight:500;">${item.assignRule}</span></div>
            <div><span style="color:#64748b;">分配账号：</span><span style="font-family:monospace;">${item.assignAccount}</span></div>
            <div><span style="color:#64748b;">分配账号名称：</span><strong style="color:#0f172a;">${item.assignAccountName}</strong></div>
            <div><span style="color:#64748b;">接收时间：</span>${item.receiveTime}</div>
          </div>
        </div>

        <!-- 分组 3: 回访、接触与意向判定 -->
        <div>
          <div style="font-weight:700; font-size:14px; color:#0f172a; margin-bottom:10px; display:flex; align-items:center; gap:6px;">
            <span style="width:3px; height:14px; background:#059669; border-radius:2px; display:inline-block;"></span>
            回访沟通与线索转化记录
          </div>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; background:#f8fafc; padding:14px; border-radius:8px; border:1px solid #e2e8f0;">
            <div><span style="color:#64748b;">最新回访结果：</span><strong style="color:#2563eb;">${item.latestVisitResult}</strong></div>
            <div><span style="color:#64748b;">最新接触状态：</span><span style="padding:2px 6px; border-radius:4px; font-size:12px; background:${item.latestContactStatus === '已接通' ? '#dcfce7' : '#fee2e2'}; color:${item.latestContactStatus === '已接通' ? '#166534' : '#991b1b'};">${item.latestContactStatus}</span></div>
            <div><span style="color:#64748b;">最新意向级别：</span><span style="padding:2px 6px; border-radius:4px; font-size:12px; font-weight:700; background:#fee2e2; color:#991b1b;">${item.latestIntentLevel}级</span></div>
            <div style="grid-column:span 3;"><span style="color:#64748b;">最新线索结果原因：</span><strong style="color:#0f172a;">${item.latestLeadResultReason}</strong></div>
            <div><span style="color:#64748b;">计划下次回访时间：</span><strong style="color:#2563eb;">${item.planNextVisitTime}</strong></div>
            <div><span style="color:#64748b;">最新跟进时间：</span>${item.latestFollowTime}</div>
            <div><span style="color:#64748b;">试驾排程：</span><span style="padding:2px 6px; border-radius:4px; font-size:12px; background:${item.testDriveSchedule === '已生成排程' ? '#ecfdf5' : '#f1f5f9'}; color:${item.testDriveSchedule === '已生成排程' ? '#047857' : '#64748b'};">${item.testDriveSchedule}</span></div>
          </div>
        </div>

        <!-- 分组 4: 履约、逾期与首触监控 -->
        <div>
          <div style="font-weight:700; font-size:14px; color:#0f172a; margin-bottom:10px; display:flex; align-items:center; gap:6px;">
            <span style="width:3px; height:14px; background:#ea580c; border-radius:2px; display:inline-block;"></span>
            时效监控、首触与无人接通场景
          </div>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; background:#f8fafc; padding:14px; border-radius:8px; border:1px solid #e2e8f0;">
            <div><span style="color:#64748b;">是否逾期：</span><span style="padding:2px 6px; border-radius:4px; font-size:12px; background:${item.isOverdue === '是' ? '#fee2e2' : '#f1f5f9'}; color:${item.isOverdue === '是' ? '#991b1b' : '#64748b'};">${item.isOverdue}</span></div>
            <div><span style="color:#64748b;">超期状态：</span><span style="padding:2px 6px; border-radius:4px; font-size:12px; background:${item.overdueStatus === '正常时效' ? '#f0fdf4' : '#fef2f2'}; color:${item.overdueStatus === '正常时效' ? '#15803d' : '#b91c1c'};">${item.overdueStatus}</span></div>
            <div><span style="color:#64748b;">及时首触：</span><span style="padding:2px 6px; border-radius:4px; font-size:12px; background:${item.timelyFirstTouch.includes('达标') ? '#dcfce7' : '#fee2e2'}; color:${item.timelyFirstTouch.includes('达标') ? '#166534' : '#991b1b'};">${item.timelyFirstTouch}</span></div>
            <div><span style="color:#64748b;">人工手动下发：</span>${item.manualDispatch}</div>
            <div><span style="color:#64748b;">人工手动下发更新时间：</span>${item.manualDispatchUpdateTime}</div>
            <div><span style="color:#64748b;">人工外呼无人接通场景：</span>${item.noAnswerScene}</div>
          </div>
        </div>

        <!-- 分组 5: 渠道归因与外呼联动 -->
        <div>
          <div style="font-weight:700; font-size:14px; color:#0f172a; margin-bottom:10px; display:flex; align-items:center; gap:6px;">
            <span style="width:3px; height:14px; background:#0284c7; border-radius:2px; display:inline-block;"></span>
            来源归因与预外呼协同
          </div>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; background:#f8fafc; padding:14px; border-radius:8px; border:1px solid #e2e8f0;">
            <div><span style="color:#64748b;">推送到预外呼状态：</span><span style="padding:2px 6px; border-radius:4px; font-size:12px; background:${item.pushPreCallStatus === '已推送' ? '#eff6ff' : '#f8fafc'}; color:${item.pushPreCallStatus === '已推送' ? '#1d4ed8' : '#64748b'};">${item.pushPreCallStatus}</span></div>
            <div><span style="color:#64748b;">初始线索来源：</span>${item.initialLeadSource}</div>
            <div><span style="color:#64748b;">线索来源平台：</span><strong style="color:#0f172a;">${item.leadSourcePlatform}</strong></div>
          </div>
        </div>
      </div>

      <footer style="padding:14px 20px; border-top:1px solid #e2e8f0; display:flex; justify-content:flex-end; gap:10px; background:#f8fafc;">
        <button type="button" style="height:32px; padding:0 16px; background:#fff; border:1px solid #d9d9d9; border-radius:4px; font-size:13px; cursor:pointer;" onclick="closeOpsInfoNotFullDetailModal()">关闭</button>
        <button type="button" style="height:32px; padding:0 16px; background:#2563eb; border:1px solid #2563eb; color:#fff; border-radius:4px; font-size:13px; cursor:pointer;" onclick="if(typeof showToast==='function') showToast('已成功复制留资未满任务单号：' + '${item.taskCode}', true);">复制单号</button>
      </footer>
    </div>
  `;
  modalEl.style.display = 'flex';
}

function closeOpsInfoNotFullDetailModal() {
  const modalEl = document.getElementById('opsInfoNotFullDetailModal');
  if (modalEl) modalEl.style.display = 'none';
}

window.opsInfoNotFullMockData = opsInfoNotFullMockData;
window.openOpsInfoNotFullDetailModal = openOpsInfoNotFullDetailModal;
window.closeOpsInfoNotFullDetailModal = closeOpsInfoNotFullDetailModal;

/* ==================== 短信记录 Mock数据与详情弹窗 ==================== */
const opsMessageRecordMockData = [
  {
    index: 1,
    msgId: 'MSG20260916001',
    phone: '138****5678',
    taskCode: 'TASK20260916001',
    templateName: '预约到店试驾确认模板',
    content: '【东风日产】尊敬的张敏捷先生，您预约的2026款探陆试驾已排程成功，时间：本周六 10:00，地点：广州天河专营店（天河区黄埔大道西668号），顾问李强将为您接待，详询020-88886666。如需调整时间可直接回复本短信。退订回T',
    sendStatus: '发送成功',
    createTime: '2026-09-16 09:30:15',
    sendTime: '2026-09-16 09:30:18',
    agentAccount: '电销D组-张敏 (HQ_AGENT_01)'
  },
  {
    index: 2,
    msgId: 'MSG20260916002',
    phone: '159****9999',
    taskCode: 'TASK20260916002',
    templateName: '试驾邀约关怀模板',
    content: '【东风日产】尊敬的李思媛女士，诚邀您体验N6 550km智驾版，尊享首任车主三电终身质保及专属到店体验礼一份。点击链接快速预约您的专属试驾时段：nissan.cn/t/N6Drive。退订回T',
    sendStatus: '发送成功',
    createTime: '2026-09-16 10:15:02',
    sendTime: '2026-09-16 10:15:05',
    agentAccount: '电销A组-李雷 (HQ_AGENT_02)'
  },
  {
    index: 3,
    msgId: 'MSG20260916003',
    phone: '186****6666',
    taskCode: 'TASK20260916003',
    templateName: '未接通关怀短信模板',
    content: '【东风日产】尊敬的王建国先生，刚才总部客服致电为您解答N7车型权益，未能与您取得联系。我们稍后将再次致电，您也可直接回复方便接听电话的时间段。感谢您的关注！退订回T',
    sendStatus: '发送成功',
    createTime: '2026-09-16 11:00:20',
    sendTime: '2026-09-16 11:00:23',
    agentAccount: '电销B组-王五 (HQ_AGENT_03)'
  },
  {
    index: 4,
    msgId: 'MSG20260916004',
    phone: '135****5555',
    taskCode: 'TASK20260916004',
    templateName: '置换补贴专项优惠模板',
    content: '【东风日产】尊敬的赵海峰先生，您关注的全新NX8尊享至高12000元国家及厂家置换双重补贴，本月订车额外赠送全车隔热防爆膜及3年免费保养。点击查阅置换评估方案：nissan.cn/t/NX8Subsidy。退订回T',
    sendStatus: '发送失败',
    createTime: '2026-09-16 13:20:00',
    sendTime: '2026-09-16 13:20:05',
    agentAccount: '电销C组-赵六 (HQ_AGENT_04)'
  },
  {
    index: 5,
    msgId: 'MSG20260916005',
    phone: '139****2222',
    taskCode: 'TASK20260916005',
    templateName: '试驾满意度回访模板',
    content: '【东风日产】尊敬的陈雅莉女士，感谢您体验全新轩逸超混电驱车型。为了给您提供更好的服务，诚邀您对本次试驾顾问的服务进行评价：满意请回复1，一般请回复2，不满意请回复3。祝您生活愉快！退订回T',
    sendStatus: '发送成功',
    createTime: '2026-09-16 14:45:10',
    sendTime: '2026-09-16 14:45:13',
    agentAccount: '电销D组-张敏 (HQ_AGENT_01)'
  }
];

function openOpsMessageRecordDetailModal(msgId) {
  const item = opsMessageRecordMockData.find(d => d.msgId === msgId) || opsMessageRecordMockData[0];
  let modalEl = document.getElementById('opsMessageRecordDetailModal');
  if (!modalEl) {
    modalEl = document.createElement('div');
    modalEl.id = 'opsMessageRecordDetailModal';
    modalEl.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(15,23,42,0.45); z-index:9999; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(2px);';
    document.body.appendChild(modalEl);
  }

  const field = (label,value) => `<div class="sms-detail-field"><dt>${label}</dt><dd>${escapeHtml(value || '—')}</dd></div>`;
  modalEl.innerHTML = `
    <div class="sms-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="smsDetailTitle">
      <header class="sms-detail-header"><div><h3 id="smsDetailTitle">短信发送详情</h3><div class="sms-detail-id">${escapeHtml(item.msgId)}</div></div><button class="sms-detail-close" type="button" aria-label="关闭详情" onclick="closeOpsMessageRecordDetailModal()">×</button></header>
      <div class="sms-detail-body">
        <section><h4>基本发送信息</h4><dl class="sms-detail-grid">${field('发送手机',item.phone)}${field('发送方式',item.sendMethod || '自动发送')}${field('发送状态',item.sendStatus)}${field('结果说明',item.failureReason)}${field('提交次数',item.attemptCount || '—')}${field('任务编码',item.taskCode)}${field('引用模板名称',item.templateName)}${field('发送坐席账号',item.agentAccount)}</dl></section>
        <section><h4>短信正文</h4><div class="sms-detail-content">${escapeHtml(item.content)}</div><div class="sms-detail-note">正文长度：${item.content.length} 字符</div></section>
        <section><h4>发送时间</h4><dl class="sms-detail-grid">${field('创建时间',item.createTime)}${field('发送时间',item.sendTime)}</dl></section>
      </div>
      <footer class="sms-detail-footer"><button type="button" class="btn-secondary" onclick="closeOpsMessageRecordDetailModal()">关闭</button><button type="button" class="btn-primary" onclick="copyOpsSmsContent('${item.msgId}')">复制短信内容</button></footer>
    </div>`;
  modalEl.style.display = 'flex';
}

async function copyOpsSmsContent(msgId) {
  const item = opsMessageRecordMockData.find(row=>row.msgId===msgId); if(!item) return;
  try { await navigator.clipboard.writeText(item.content); showToast('已复制短信内容',true); }
  catch { showToast('复制失败，请选中短信正文手动复制',false); }
}

function closeOpsMessageRecordDetailModal() {
  const modalEl = document.getElementById('opsMessageRecordDetailModal');
  if (modalEl) modalEl.style.display = 'none';
}

window.opsMessageRecordMockData = opsMessageRecordMockData;
window.openOpsMessageRecordDetailModal = openOpsMessageRecordDetailModal;
window.closeOpsMessageRecordDetailModal = closeOpsMessageRecordDetailModal;
