(() => {
  const agents = { 'A001': '张伟', 'A002': '李娜' };
  const statuses = {
    accepted: ['已接单', 'success'],
    replayed: ['重推已核对', 'info'],
    recovered: ['回执已核对', 'info'],
    invalid: ['校验失败', 'danger'],
    failed: ['建单失败', 'danger'],
    pending: ['回执待核对', 'info']
  };

  const monitoring = window.maskedMonitoring;
  const monitorFields = {
    firstWarning: {
      title: '首跟提醒', unit: '分钟',
      purpose: '提醒坐席尽快做第一次跟进。达到设定时间还没有首跟记录，预警清单就显示「待首跟提醒」。',
      example: '默认 30 分钟。9:00 上班时接到一条可拨线索，9:30 还没有首跟记录就提醒。',
      note: '从派单和虚拟号可拨两者较晚的时间开始，只累计在班时间。未首跟转派后，新坐席重新计时。'
    },
    firstOverdue: {
      title: '首跟超时', unit: '分钟',
      purpose: '让主管看到长时间还没有做第一次跟进的线索，方便优先催办。达到设定时间，预警清单显示「首跟超时」。',
      example: '默认 120 分钟（2 小时）。9:00 开始计时，11:00 还没有首跟记录就标为超时。',
      note: '和首跟提醒从同一时间起算。首跟超时时间须大于首跟提醒时间。'
    },
    idle: {
      title: '长时间未跟进', unit: '分钟',
      purpose: '找出已有跟进记录、还在待处理且没有约下次回访的线索。从最近一次跟进起，达到设定时间仍没有新记录，就显示「长时间未跟进」。',
      example: '默认 1440 分钟（24 小时）。周一 10:00 跟进后没约下次，周二 10:00 仍无新记录就预警。',
      note: '已约回访的线索按约定时间判断，到点还没有本次回访记录就标为「回访逾期」。'
    }
  };
  const { headquarters, date: demoDate, phone: demoPhone, smartcode: demoSmartcode, smartCodeProfile } = window.maskedLeadDemo;
  const phone = row => row.local ? row.maskedPhone : demoPhone(row);
  const confirmedContacts = new WeakMap();
  const phoneWaitReason = '20分钟内未取得有效手机号，请继续跟进。';
  function archivePhoneWait(row) {
    if (!row.followupPhoneWait) return;
    (row.phoneWaitHistory ||= []).push({...row.followupPhoneWait, supersededAt:new Date().toISOString()});
    delete row.followupPhoneWait;
  }
  function startPhoneWait(row, submissionId) {
    archivePhoneWait(row);
    observePlatformPhone(row);
    if (row.followupVerification?.status === 'failed') delete row.followupVerification;
    const submittedAt = new Date().toISOString();
    row.followupPhoneWait = {id: submissionId, submissionId, status:'waiting_provider', hasCandidate:false,
      submittedAt, deadline:new Date(Date.parse(submittedAt) + 20 * 60 * 1000).toISOString(), owner:row.owner,
      needsSupervisor:false, original:row.original, association:row.association};
    row.followupComplete = false;
    return row.followupPhoneWait;
  }
  function settlePhoneWait(row, now = Date.now()) {
    const wait = row.followupPhoneWait;
    if (row.local || wait?.status !== 'waiting_provider' || Date.parse(wait.deadline) > now) return false;
    wait.status = 'expired'; wait.expiredAt = new Date(now).toISOString();
    wait.needsSupervisor = wait.ownerAvailable === false;
    wait.reason = phoneWaitReason;
    row.followupComplete = false;
    return true;
  }

  function observePlatformPhone(row) {
    row.platformPhoneReturn ||= {status:'no_valid_return',records:[],canViewPlaintext:true};
  }
  function recordPlatformPhone(row, event) {
    observePlatformPhone(row);
    const audit = row.platformPhoneReturn;
    const record = {eventId:crypto.randomUUID(), receivedAt:new Date().toISOString(),source:'懂车帝 DCC 回传',
      ...event, phone:event.valid ? event.phone : null};
    audit.records = [...(audit.records || []), record];
    const latest = audit.records.filter(item => item.valid).at(-1);
    Object.assign(audit, latest ? {status:'valid_received',phone:latest.phone,receivedAt:latest.receivedAt,
      source:latest.source,adoption:latest.adoption,reason:latest.reason} : {status:'no_valid_return'});
  }
  const platformPhoneReturn = row => row.platformPhoneReturn || {status:'unknown',records:[]};
  function contactPhone(row) {
    const verification = row.testDriveRequest?.verification || row.followupVerification;
    return row.finalContactPhone?.phone || confirmedContacts.get(row)
      || (verification?.status === 'passed' ? verification.fullNumber || verification.maskedPhone : '')
      || row.testDrive?.maskedPhone || '';
  }
  function virtualPhone(row) {
    const number = row.privacy?.number;
    // The static fixtures use a fixed middle segment for their synthetic virtual numbers.
    return !row.local && number ? number.replace('****', '0000') : number;
  }
  const smartcode = row => row.local ? row.smartcode : demoSmartcode(row);
  const handoffUrl = row => 'DccLead.assets/docs/专题资料/DNDC线索中心_抖音接口交接查询.html?' + new URLSearchParams(
    row.local ? {mode:'local',keyword:row.dispatch} : {keyword:row.original}
  );
  const seatTaskUrl = row => 'DccLead.html?' + new URLSearchParams({
    prototypePage:'masked-seat-workbench',maskedTask:row.task,maskedSeat:row.owner,...(row.local ? {dccMode:'local'} : {})
  });
  const localTime = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai', dateStyle: 'short', timeStyle: 'medium'
  });
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const tag = ([label, tone]) => `<span class="sd-tag sd-tag-${tone}">${label}</span>`;
  const action = (label, style, name, id) => `<button class="action-btn ${style}" type="button" data-${name}="${id}">${label}</button>`;
  const displayOwner = owner => owner ? `${agents[owner]}（${owner}）` : '未分配';
  const eventsFor = record => {
    if (record.local) return record.events;
    const events = [[record.time, '收到临时池派单', record.dispatch]];
    if (!record.task) return [...events, [record.time, statuses[record.status][0], record.reason]];
    events.push([record.time, '建单成功', record.task]);
    if (record.status === 'recovered') {
      events.push(['09:14:31', '发出接单回执', '临时池随后发起接单结果核对。'],
        ['09:15:18', '返回核对结果', '返回原总部任务编号 ' + record.task]);
    } else {
      events.push([record.time, '返回接单结果', record.task]);
    }
    if (record.status === 'replayed') events.push(['09:12:20', '收到重复派送', '沿用原总部任务编号 ' + record.task]);
    if (record.privacy) {
      events.push([record.time, '自动申请虚拟号', '按原推送 ID ' + record.original + ' 申请']);
      if (record.privacy.status !== 'processing') {
        events.push([record.time, '取号结果', privacyLabels[record.privacy.initialStatus || record.privacy.status]]);
      }
      events.sort(([timeA], [timeB]) => timeA.localeCompare(timeB));
    }
    const firstAssignment = record.demoTransfers?.[0];
    if (record.owner) events.push([(firstAssignment?.previousAssignedAt || record.assignedAt)?.slice(11) || '09:07:20',
      '主管人工派单', displayOwner(firstAssignment?.fromOwner || record.owner)]);
    for (const transfer of record.demoTransfers || []) {
      events.push([transfer.assignedAt, '主管转派', displayOwner(transfer.fromOwner) + ' → ' + displayOwner(transfer.owner) + (transfer.reason ? '；转派原因：' + transfer.reason : '')]);
    }
    events.push(...(record.demoPrivacyEvents || []));
    return events;
  };

  const assignmentScopes = { new: '新任务分配', old: '旧任务分配', overdue: '逾期任务分配' };
  const scopes = { ...assignmentScopes, stats: '人工任务统计', errors: '接单异常' };
  const receivedAt = row => row.local ? row.receivedAt : demoDate + ' ' + row.time;
  const routingLabels = {
    ai: 'AI跟进', manual: '人工待分配', unmatched: '未命中 · 待人工分配',
    conflict: '规则冲突 · 待主管处理', review: '分配条件待核对'
  };
  const routingLabel = row => {
    if (!row.task || row.status === 'pending') return '';
    if (row.owner) return '人工跟进';
    if (row.routing?.state === 'ai' && !row.followupComplete) {
      const privacy = privacyStatus(row);
      if (!privacy || privacy === 'processing') return 'AI跟进 · 等待取号';
      if (privacy !== 'available') return 'AI跟进 · 暂不可拨';
    }
    return routingLabels[row.routing?.state] || '待人工分配';
  };
  const taskColumns = [
    ['任务编码', row => row.task], ['线索编码', row => row.original],
    ['上次跟进坐席', row => row.previousAgent ? displayOwner(row.previousAgent) : ''], ['上次跟进坐席名称', row => agents[row.previousAgent]],
    ['客户姓名', row => row.name], ['性别', row => row.gender],
    ['联系电话', contactPhone], ['原始掩码号', phone],
    ['意向车系', row => row.intentSeriesName],
    ['线索类型', row => row.type], ['线索来源', row => row.entry],
    ['SMARTCODE', smartcode], ['渠道编码', row => row.channel],
    ['初始意向级别', row => row.intent], ['留资时间', row => row.captureTime],
    ['任务接收时间', receivedAt], ['当前坐席', row => displayOwner(row.owner)],
    ['分配规则', row => row.owner && '人工分配'], ['意向专营店', row => row.intentionStore]
  ];
  const intakeColumns = [
    ['入池关联标识', row => row.association], ['临时池派单任务标识', row => row.dispatch],
    ['油电类型', row => row.power], ['车系 ID', row => row.series],
    ['原报文有效意向门店 ID', row => row.intentionStore], ['送池门店 ID', row => row.store], ['接单结果', row => statuses[row.status][0]]
  ];
  const dateLabel = value => Number.isFinite(value) ? localTime.format(new Date(value)) : '';
  const firstFollowup = row => monitoring.followupTimes(row).first;
  const assignmentStatus = row => {
    if (row.followupComplete) return '已完成';
    settlePhoneWait(row);
    if (row.followupPhoneWait?.needsSupervisor) return '待组长处理';
    if (row.followupPhoneWait?.status === 'waiting_provider') return '等待明文手机号';
    if (row.testDriveRequest || ['pending', 'waiting_provider', 'timed_out', 'passed'].includes(row.followupVerification?.status)) return '已冻结';
    if (row.manualFollowup?.result === 'candidate' && !row.followupVerification) return '核验结果待核对';
    if (row.status === 'pending') return '接单待核对';
    return row.owner ? '待跟进' : '待分配';
  };
  const callStates = new Map([
    ['connected', '已接通'], ['no_answer', '无人接听'], ['busy', '忙音/秘书台'], ['invalid', '空号']
  ]);
  const latestContact = row => (row.manualFollowupHistory || [row.manualFollowup])
    .map(visit => callStates.get(visit?.contactStatus)).find(Boolean);
  const scColumns = ['落地平台', '媒体名称', '大项目名称']
    .map((label, index) => [label, row => smartCodeProfile(smartcode(row))[index]]);
  const followupColumns = [
    ['任务状态', assignmentStatus],
    ['是否已首跟', row => Number.isFinite(firstFollowup(row)) ? '是' : row.previousAgent || row.manualFollowup ? '' : '否'],
    ['实际首跟时间', row => dateLabel(firstFollowup(row))],
    ['上次回访时间', row => dateLabel(monitoring.timestamp(row.manualFollowup?.visitedAt))],
    ['下次回访时间', row => dateLabel(monitoring.timestamp(row.manualFollowup?.nextVisitAt))],
    ['电话接听状态', latestContact]
  ];
  const privacyLabels = {
    processing: '取号中', available: '可拨', failed: '取号失败', timeout: '超时待核对',
    not_received: '已确认未取号', expired: '号码不可用'
  };
  const demoRenewalLead = 24 * 60 * 60 * 1000;
  function renewDemoPrivacy(row) {
    if (!row.local && !row.followupComplete && row.privacy?.number && ['available', 'expired'].includes(row.privacy.status)
        && monitoring.timestamp(row.privacy.expiresAtRaw || row.privacy.expiresAt) <= Date.now() + demoRenewalLead) {
      const expires = new Date(Date.now() + 90 * demoRenewalLead);
      const tail = (Number(row.privacy.number.slice(-4)) + 1) % 10000;
      Object.assign(row.privacy, {status: 'available', number: '170****' + String(tail).padStart(4, '0'),
        expiresAt: localTime.format(expires), expiresAtRaw: expires.toISOString()});
    }
  }
  const privacyStatus = row => {
    renewDemoPrivacy(row);
    return row.privacy?.status === 'available'
    && monitoring.timestamp(row.privacy.expiresAtRaw || row.privacy.expiresAt) <= Date.now() ? 'expired' : row.privacy?.status;
  };
  const privacyColumns = [
    ['虚拟号', virtualPhone], ['虚拟号有效期至', row => row.privacy?.expiresAt],
    ['虚拟号状态', row => privacyLabels[privacyStatus(row)] || '待取号']
  ];
  function overdueInfo(row) {
    if(row.bucket!=='overdue')return {type:'',time:'',duration:''};
    const state=monitoring.task(row,Date.now(),privacyStatus(row));
    const alert=state.alerts.find(item=>['callback','first','idle'].includes(item.type));
    if(alert) {
      const elapsed=alert.type==='first' ? state.waiting-monitoring.settings().firstOverdue*60000 : Date.now()-alert.at-(alert.type==='idle'?monitoring.settings().idle*60000:0);
      return {type:monitoring.types[alert.type],time:dateLabel(alert.at)+(alert.type==='first'?'（首跟计时起点）':''),duration:monitoring.duration(Math.max(0,elapsed))};
    }
    return {type:row.overdueEvidence?.type || '原分类标记逾期',time:row.overdueEvidence?.at || '',duration:'原记录未提供'};
  }
  const classificationColumns = [
    ['逾期类型',row=>overdueInfo(row).type],['逾期依据时间',row=>overdueInfo(row).time],['逾期时长',row=>overdueInfo(row).duration]
  ];
  const columns = [
    ...taskColumns.slice(0, 2), ['跟进方式', routingLabel], ...followupColumns.slice(0, 2),
    privacyColumns[2], intakeColumns[2], ...followupColumns.slice(2),
    ...taskColumns.slice(2), ...scColumns, ...intakeColumns.filter((_, index) => index !== 2), ...privacyColumns.slice(0, 2), ...classificationColumns
  ];
  const byColumn = {...Object.fromEntries(columns), '坐席账号':row=>row.owner};
  const displayField = (row, label, value) => value ||
    (label === '坐席账号' && row.task && row.routing?.state !== 'ai' ? '未分配' : '—');
  const quickFilters = [
    ['客户姓名', byColumn['客户姓名'], 'text'], ['联系电话', byColumn['联系电话'], 'text'], ['意向车系']
  ];
  const advancedFilters = [
    ['线索来源'], ['渠道编码'], ['初始意向级别'], ['跟进方式'],
    ['分配规则'], ['是否有上次坐席跟进', row => row.previousAgent ? '是' : '否'],
    ['留资时间', byColumn['留资时间'], 'date'],
    ['意向专营店'], ['油电类型'], ['任务接收时间', receivedAt, 'date'],
    ['任务状态'], ['是否已首跟'], ['电话接听状态'], ['下次回访时间', byColumn['下次回访时间'], 'date'],
    ...scColumns.map(([label]) => [label]),
    ['入池关联标识', byColumn['入池关联标识'], 'text']
  ];
  const filtersList = [...quickFilters, ...advancedFilters];
  const privacyTones = { available: 'success', processing: 'info', timeout: 'warning', failed: 'danger', expired: 'danger' };
  const optionDefaults = { 坐席账号: Object.keys(agents), 初始意向级别: DccLeadIntent.codes('high'), 分配规则: ['人工分配'] };

  function readIntake(snapshot) {
    const {lead, taskId, dccTaskId, receiptStatus, receiptReason, events, owner, assignedAt, followupComplete, noPhoneReturn, followupVerification, followupDispatch, followupPhoneWait, platformPhoneReturn, finalContactPhone, manualFollowup, manualFollowupHistory, manualFollowupCount, firstFollowupAt, privacy, routing} = snapshot;
    const accepted = receiptStatus === 'accepted';
    const recovered = events.some(event => event.kind === 'acceptance_checked' && event.status === 'accepted');
    const replayed = events.some(event => event.kind === 'duplicate_intake');
    const status = accepted ? (recovered ? 'recovered' : replayed ? 'replayed' : 'accepted')
      : receiptStatus === 'pending_confirmation' ? 'pending' : 'failed';
    const titles = {
      dispatch_sent: '收到临时池派单', dcc_task_created: '建单成功', acceptance_returned: '接单回执',
      acceptance_checked: '核对接单结果', duplicate_intake: '收到重复推送',
      privacy_requested: '自动申请虚拟号', privacy_result: '取号结果', privacy_checked: '核对取号结果', privacy_renewed: '取得新虚拟号', dcc_no_phone_returned: '未取得手机号，已退回临时池', dcc_task_transferred: '主管转派'
    };
    const log = events.map(event => [
      localTime.format(new Date(event.at)), titles[event.kind],
      event.kind === 'dcc_task_transferred' ? displayOwner(event.fromOwner) + ' → ' + displayOwner(event.owner) + (event.reason ? '；转派原因：' + event.reason : '')
        : event.receiverTaskId || event.reason?.replaceAll('隐私号', '虚拟号') || (event.kind === 'privacy_requested'
        ? `第 ${event.attempt} 次请求 · 原推送 ID ${event.originalPushId}`
        : event.kind === 'duplicate_intake' ? '沿用原接单记录' : taskId)
    ]);
    const firstDispatch = events.find(event => event.kind === 'dispatch_sent');
    const privacyReady = events.find(event => ['privacy_result', 'privacy_checked'].includes(event.kind) &&
      (event.status === 'available' || event.reason === '取得隐私号并绑定原总部 DCC 任务。'));
    return {
      id: taskId, local: true, task: dccTaskId, original: lead.originalPushId,
      association: lead.associationId, dispatch: taskId, status, reason: receiptReason,
      entry: lead.entry, channel: lead.rChannel, power: lead.powerType, series: lead.carSeriesId,
      intentionStore: lead.originalIntentionStoreId, store: lead.storeId, maskedPhone: lead.maskedPhone,
      owner, routing, assignedAtRaw: assignedAt, assignedAt: assignedAt ? localTime.format(new Date(assignedAt)) : '', followupComplete, noPhoneReturn, followupVerification, followupDispatch, followupPhoneWait, platformPhoneReturn, finalContactPhone, manualFollowup, manualFollowupHistory, manualFollowupCount, firstFollowupAt,
      storeHandoffAttempts: snapshot.storeHandoffAttempts,
      privacy: privacy ? {...privacy, availableAt: privacyReady?.at, expiresAtRaw: privacy.expiresAt,
        expiresAt: privacy.expiresAt ? localTime.format(new Date(privacy.expiresAt)) : ''} : null,
      smartcode: lead.smartcode, receivedAt: firstDispatch ? localTime.format(new Date(firstDispatch.at)) : '—', events: log
    };
  }

  async function requestMaskedWorkspace(action, body, token) {
    const response = await fetch('/dcc/workspace/' + action, {
      method: body ? 'POST' : 'GET',
      headers: {...(token ? {Authorization: 'Bearer ' + token} : {}), ...(body ? {'Content-Type': 'application/json'} : {})},
      body: body ? JSON.stringify(body) : undefined
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || '操作失败，请重新查询。');
    return result;
  }

  const pendingFollowup = row => Boolean(row.task && row.owner && row.status !== 'pending'
    && row.routing?.state !== 'ai' && !row.followupComplete);
  window.dccMaskedWorklist = {
    agents,
    startPhoneWait, settlePhoneWait, archivePhoneWait, phoneWaitReason,
    observePlatformPhone, recordPlatformPhone, platformPhoneReturn,
    phone,
    contactPhone,
    virtualPhone,
    setConfirmedContact: (row, number) => confirmedContacts.set(row, number),
    smartcode,
    handoffUrl,
    seatTaskUrl,
    privacyStatus,
    demoRenewalLead,
    privacyLabels,
    privacyTones,
    pendingFollowup,
    request: requestMaskedWorkspace,
    read: readIntake,
    demoRows: account => headquarters.filter(row => row.owner === account)
  };

  window.renderMaskedLeadIntake = (root, options = {}) => {
    const monitorMode = options.mode === 'monitor';
    const assignmentMode = options.mode === 'assignment';
    root.dataset.assignmentMode = options.mode || 'standalone';
    const params = new URLSearchParams(location.search);
    const poolTask = params.get('poolTask');
    const localWorkspace = params.get('dccMode') === 'local' && !poolTask;
    const routingRules = localWorkspace || poolTask ? [] : compileMaskedIntakeRules();
    const records = localWorkspace || poolTask ? [] : headquarters;
    if (!localWorkspace && !poolTask) {
      records.filter(row => row.task && !row.owner && !row.aiHandoff).forEach(row => {
        row.routing = evaluateMaskedIntakeRules(routingRules, {
          ...row, smartcode: smartcode(row), dealer: row.intentionStore || '无意向门店'
        }, receivedAt(row));
      });
    }
    let localToken;
    let remoteMonitorSettings;
    const monitorLimits = () => remoteMonitorSettings || monitoring.settings();
    let fetchVersion = 0;
    let saving = false;
    let statisticsTimer;
    let lastStatisticsRead = localWorkspace ? null : Date.now();
    let statisticsStatus = '';
    const today = () => localWorkspace ? localTime.format(new Date()).slice(0, 10) : demoDate;
    let scope = monitorMode ? 'stats' : 'new';
    const criteria = { tasks: new FormData(), errors: new FormData() };
    const taskState = () => criteria.tasks.get('taskState') || 'unassigned';
    let page = 1;
    let size = 10;
    let targets = [];
    let sort = '任务接收时间';
    let direction = 'desc';
    const columnKey='dcc.masked.assignment.columns.v2';
    const assignmentColumnOrder=['任务编码','客户姓名','任务状态','当前坐席','上次跟进坐席','意向车系','虚拟号状态','虚拟号有效期至','是否已首跟','下次回访时间','任务接收时间','逾期类型','逾期依据时间','逾期时长'];
    const defaultColumns=new Set(assignmentColumnOrder.filter(label=>!label.startsWith('逾期')));
    const columnPreferences = new Map(window.assignmentListUtils.read(columnKey,[]));
    const visibleColumn = label => columnPreferences.get(label) ?? (
      assignmentMode ? (label.startsWith('逾期') ? scope==='overdue' : defaultColumns.has(label)) : label !== '电话接听状态'
    );
    const selected = new Set();
    const counts = {};
    const get = selector => root.querySelector(selector);
    const isManualTask = row => Boolean(row.task) && row.routing?.state !== 'ai';
    const assignmentOptions = read => [...new Set(records.filter(row => poolTask || isManualTask(row)).map(read).filter(Boolean))];
    const renderFilter = ([label, value = byColumn[label], type]) => {
      if (type === 'text') return `<label class="search-field"><span class="masked-filter-label">${label}</span>
        <input class="lead-input" name="${label}" aria-label="${label}" placeholder="请输入${label}"></label>`;
      if (type === 'date') return `<fieldset class="masked-filter-range"><legend class="masked-filter-label">${label}</legend>
        <div class="date-range"><input class="lead-input" type="date" name="${label}开始" aria-label="${label}开始">
        <span class="date-range-sep">至</span><input class="lead-input" type="date" name="${label}结束" aria-label="${label}结束"></div></fieldset>`;
      const options = optionDefaults[label] || assignmentOptions(value);
      return `<label class="search-field"><span class="masked-filter-label">${label}</span>
        <select class="lead-select" name="${label}" aria-label="${label}" data-filter-options="${label}">
          <option value="">${label === '意向车系' ? '全部车系' : '全部'}</option>
          ${options.map(option => `<option>${escape(option)}</option>`).join('')}</select></label>`;
    };
    const ownerOptions = Object.entries(agents).map(([account, name]) => `<option value="${account}">${name}（${account}）</option>`).join('');
    root.innerHTML = `
      <main class="masked-intake" aria-label="抖音掩码留资">
        <nav class="strategy-config-tabs show" aria-label="掩码留资监控功能" ${assignmentMode ? 'hidden' : ''}>
          ${Object.entries(scopes).filter(([key]) => poolTask ? key !== 'stats' : !Object.hasOwn(assignmentScopes, key)).map(([key,label]) => `<button class="strategy-config-tab" type="button" data-scope="${key}">${label}</button>`).join('')}
        </nav>
        <form class="filter-row masked-intake-filters"><div class="lead-search-panel">
          <div class="lead-search-title">筛选查询</div>
          <div class="lead-search-grid compact${poolTask || assignmentMode ? '' : ' has-task-state'}">
          <div class="search-field"><label for="masked-task">任务编码</label><input id="masked-task" class="lead-input" name="task" placeholder="请输入任务编码" autocomplete="off"></div>
          <div class="search-field"><label for="masked-original">线索编码</label><input id="masked-original" class="lead-input" name="original" placeholder="请输入线索编码" autocomplete="off"></div>
          ${quickFilters.map(renderFilter).join('')}
          ${poolTask || assignmentMode ? '' : `<label class="search-field"><span class="masked-filter-label">处理范围</span>
            <select class="lead-select" name="taskState" aria-label="处理范围"><option value="unassigned">待分配</option><option value="todo">待跟进</option><option value="all">全部待处理</option></select></label>`}
            <div class="lead-search-actions">
              <button class="btn-add" type="submit">查询</button><button class="btn-secondary" type="reset">重置</button>
            </div>
          </div>
          <details class="lead-search-more"><summary>更多筛选</summary><div class="lead-search-grid masked-intake-more">
            ${poolTask ? renderFilter(['坐席账号']) : `
              <label class="search-field"><span class="masked-filter-label">查询范围</span><select class="lead-select" name="category"><option value="">当前分类</option><option value="all">全部分类</option></select></label>
              <label class="search-field"><span class="masked-filter-label">坐席账号</span><select class="lead-select" name="owner"><option value="">全部坐席</option>${ownerOptions}</select></label>
              <label class="search-field"><span class="masked-filter-label">虚拟号状态</span><select class="lead-select" name="privacy">
                <option value="">全部状态</option><option value="waiting">待取号</option>
                ${Object.entries(privacyLabels).map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}
              </select></label>
              <label class="search-field" data-transfer-filter><span class="masked-filter-label">转派状态</span>
                <select class="lead-select" name="transferability"><option value="">全部状态</option><option value="eligible">仅看可转派</option></select></label>`}
            ${advancedFilters.map(renderFilter).join('')}
          </div></details>
        </div></form>
        <form class="filter-row masked-error-filters" hidden><div class="lead-search-panel">
          <div class="lead-search-title">筛选查询</div>
          <div class="lead-search-grid masked-error-grid">
            <div class="search-field"><label for="masked-error-id">线索标识</label>
              <input class="lead-input" id="masked-error-id" name="identifier" placeholder="原推送 ID、入池关联标识或派单标识" autocomplete="off"></div>
            <div class="search-field"><label for="masked-error-status">异常类型</label>
              <select class="lead-select" id="masked-error-status" name="status">
                <option value="">全部</option>
                <option value="invalid">${statuses.invalid[0]}</option>
                <option value="failed">${statuses.failed[0]}</option>
              </select></div>
            <fieldset><legend>接收日期</legend><div class="sd-date-range">
              <input class="lead-input" name="start" type="date" aria-label="接收开始日期">至
              <input class="lead-input" name="end" type="date" aria-label="接收结束日期">
            </div></fieldset>
            <div class="lead-search-actions">
              <button class="btn-add" type="submit">查询</button><button class="btn-secondary" type="reset">重置</button>
            </div>
          </div>
        </div></form>
        <section class="card masked-intake-results" aria-label="接单查询结果">
        <div class="lead-toolbar" id="masked-actions">
          <div class="lead-toolbar-left"><div class="section-title" id="masked-list-title">抖音掩码留资列表</div>
          <span class="sd-modal-count" id="masked-list-scope" hidden>范围：全部分类</span>
          <span id="masked-list-selection" class="sd-assignment-selection"></span></div>
          <div class="lead-toolbar-right">
          <button class="btn-add" type="button" data-all>分配筛选结果</button>
          <button class="btn-secondary" type="button" data-selected>分配选中任务</button><button class="btn-secondary" type="button" data-export>导出</button>
          <select class="lead-select" id="masked-sort" aria-label="排序字段">
            ${['任务接收时间','任务编码','线索编码'].map(label => `<option value="${label}">${label}</option>`).join('')}</select>
          <select class="lead-select" id="masked-direction" aria-label="排序方向">
            <option value="desc">降序</option><option value="asc">升序</option></select>
          <div class="field-picker">
            <button class="btn-secondary" type="button" data-fields aria-expanded="false" aria-controls="masked-fields">字段显示</button>
            <div class="field-picker-panel" id="masked-fields">
              <button class="btn-secondary" type="button" data-reset-columns>恢复默认</button><div class="field-picker-grid">${columns.map(([label]) => `<label class="field-check">
                <input type="checkbox" checked data-column="${label}" aria-label="显示${label}">${label}</label>`).join('')}</div>
            </div>
          </div>
          <label class="masked-intake-role" for="masked-role">演示视角
            <select class="lead-select" id="masked-role">
              <option value="supervisor">主管</option>
              ${Object.entries(agents).map(([account,name]) => `<option value="${account}">坐席 · ${name}（${account}）</option>`).join('')}
            </select>
          </label>
        </div></div>
          ${poolTask ? '' : `<div class="sd-assignment-category-row" id="masked-list-categories"><span class="sd-assignment-category-label">任务分类</span><div class="sd-assignment-segments" role="group" aria-label="任务分类">${Object.entries(assignmentScopes).map(([key,label]) => `<button type="button" class="sd-assignment-segment" data-scope="${key}">${label}</button>`).join('')}</div></div>`}
          <p class="assignment-feedback" role="status" id="masked-feedback"></p><p class="assignment-scope-note" data-assignment-note>新任务：首次分配；旧任务：已分配且需再次分配；逾期：沿用现行运营规则。分配筛选结果覆盖全部分页；全选仅选择当前页可分配任务。</p>
          <div class="lead-table-wrap" tabindex="0" role="region" aria-label="抖音掩码留资记录">
            <table class="lead-table masked-intake-table"><thead></thead><tbody></tbody></table>
          </div>
          <footer class="sd-pagination prototype-pagination">
            <div class="sd-pagination-info prototype-pagination-summary" role="status" id="masked-count"></div>
            <div class="sd-pagination-btns prototype-pagination-controls">
              <select class="sd-page-size prototype-pagination-select" aria-label="每页条数" id="masked-size">${[5,10,20,50].map(n => `<option value="${n}"${n === size ? ' selected' : ''}>每页 ${n} 条</option>`).join('')}</select>
              <button class="sd-page-btn prototype-pagination-arrow" type="button" aria-label="上一页" data-page="-1"><span aria-hidden="true">‹</span></button>
              <select class="prototype-pagination-select" aria-label="选择页码" id="masked-page"></select>
              <button class="sd-page-btn prototype-pagination-arrow" type="button" aria-label="下一页" data-page="1"><span aria-hidden="true">›</span></button>
            </div>
          </footer>
        </section>
        <section class="card masked-intake-results" id="masked-statistics" aria-labelledby="masked-statistics-title" hidden>
          <div class="lead-toolbar"><div class="section-title" id="masked-statistics-title">抖音掩码留资人工任务统计</div><div id="masked-statistics-controls"><button type="button" class="btn-secondary" data-monitor-settings>总部预警配置</button></div></div>
          <div id="masked-statistics-summary" class="masked-statistics-summary" aria-live="polite"></div>
          <p class="masked-monitor-rule">首跟按演示班次 09:00–18:00 累计。回访到约定时间即逾期。</p>
          <form id="masked-monitor-settings" class="masked-monitor-settings" aria-label="总部预警配置" hidden>
            <p>保存后，未完成任务按最新阈值判断。${localWorkspace ? '主管和坐席共用本地联调配置。' : '配置保存在此原型浏览器中。'}</p>
            <div class="masked-monitor-setting-fields">
              ${Object.entries(monitorFields).map(([key, field]) => `<div class="masked-monitor-setting">
                <div class="masked-monitor-setting-label">
                  <label for="masked-monitor-${key}">${field.title}</label>
                  <button type="button" class="masked-monitor-help-button" data-monitor-help="${key}" aria-label="查看${field.title}说明" aria-haspopup="dialog">?</button>
                </div>
                <div class="masked-monitor-setting-value">
                  <input id="masked-monitor-${key}" name="${key}" aria-label="${field.title}（${field.unit}）" type="number" min="1" max="525600" required>
                  <span aria-hidden="true">${field.unit === '分钟' ? '分钟' : '分钟前'}</span>
                </div>
              </div>`).join('')}
            </div>
            <div class="masked-monitor-setting-actions">
              <button type="submit" class="btn-primary">保存配置</button>
              <button type="button" class="btn-secondary" data-monitor-settings>收起</button>
            </div>
          </form>
          <p id="masked-monitor-settings-status" class="masked-monitor-footnote" role="status" hidden></p>
          <section class="masked-monitor-section" aria-labelledby="masked-alert-title">
            <div class="masked-monitor-heading">
              <div><h3 id="masked-alert-title">预警清单</h3><span id="masked-monitor-updated" role="status"></span></div>
              <div class="masked-monitor-filters">
                <label><span id="masked-monitor-seat-label">坐席</span><select id="masked-monitor-seat" class="lead-select" aria-labelledby="masked-monitor-seat-label"><option value="">全部坐席</option>
                  ${Object.entries(agents).map(([account, name]) => `<option value="${account}">${name}（${account}）</option>`).join('')}
                </select></label>
                <label>预警类型<select id="masked-monitor-type" class="lead-select"><option value="">全部预警</option>
                  ${Object.entries(monitoring.types).map(([key, title]) => `<option value="${key}">${title}</option>`).join('')}
                </select></label>
              </div>
            </div>
            <div class="lead-table-wrap"><table class="lead-table" id="masked-monitor-alerts">
              <thead><tr><th>任务编码 / 客户</th><th>负责坐席</th><th>预警原因</th><th>最近跟进</th><th>虚拟号有效期至</th><th>操作</th></tr></thead>
              <tbody></tbody>
            </table></div>
            <p class="masked-monitor-footnote" id="masked-alert-count" role="status"></p>
          </section>
          <section class="masked-monitor-section" aria-labelledby="masked-efficiency-title">
            <div class="masked-monitor-heading"><div><h3 id="masked-efficiency-title">坐席效率</h3>
              <span>首跟从派单与虚拟号可拨两者较晚的时间起算。首跟指标统计今日可跟进任务。</span></div></div>
            <div class="lead-table-wrap"><table class="lead-table" id="masked-efficiency-table">
              <thead><tr><th>坐席账号</th><th>今日已分配量</th><th>待跟进量</th><th>待首跟</th><th>预警任务</th>
                <th id="masked-first-rate">首跟及时率</th><th>首跟耗时中位数</th><th>已完成量</th><th>操作</th></tr></thead><tbody></tbody>
            </table></div>
            <p class="masked-monitor-footnote">首跟率样本包含已记录首跟或已达到首跟提醒时间的任务。完成量包含已取得临时池核验通过结果的任务，以及临时池已接收的无手机号退回任务。</p>
          </section>
        </section>
      </main>
      <section class="masked-intake-detail" aria-labelledby="masked-detail-title" hidden>
        <div class="detail-page-header">
          <div><h1 class="detail-page-title" id="masked-detail-title" tabindex="-1">接单详情</h1>
            <div class="detail-page-subtitle" id="masked-detail-subtitle"></div></div>
          <div class="detail-page-actions">
            <button type="button" class="btn-secondary" data-return-list>返回列表</button></div>
        </div>
        <div class="lead-summary-grid"></div>
        <div class="lead-detail-content"></div>
      </section>
      <dialog class="masked-monitor-help-dialog" id="masked-monitor-help" aria-labelledby="masked-monitor-help-title">
        <header class="masked-monitor-help-header">
          <h2 id="masked-monitor-help-title"></h2>
          <button type="submit" form="masked-monitor-help-close" class="masked-monitor-help-close" aria-label="关闭说明">×</button>
        </header>
        <div class="masked-monitor-help-copy">
          <p data-help-purpose></p>
          <div class="masked-monitor-help-example"><strong>举个例子</strong><p data-help-example></p></div>
          <p class="masked-monitor-help-note" data-help-note></p>
        </div>
        <form id="masked-monitor-help-close" method="dialog" class="masked-monitor-help-actions"><button class="btn-primary" type="submit" autofocus>知道了</button></form>
      </dialog>
      <dialog class="masked-intake-assign" aria-labelledby="masked-assign-title">
        <form method="dialog">
          <header class="sd-modal-header"><h2 class="sd-modal-title" id="masked-assign-title">坐席排班</h2><button class="sd-btn" type="button" data-cancel>关闭</button></header>
          <div class="sd-modal-body">
            <dl class="masked-transfer-summary" data-transfer-summary hidden>
              <div><dt>任务编码</dt><dd data-transfer-task></dd></div>
              <div><dt>当前坐席</dt><dd data-transfer-current></dd></div>
            </dl>
            <p class="masked-transfer-note" data-transfer-note hidden>转派后由新坐席接续处理，保留历史跟进、回访约定和逾期记录；计时沿用现有运营规则。</p>
            <div class="masked-seat-context"><span id="masked-assign-scope"></span><span id="masked-target-count"></span></div>
            <div class="sd-modal-filter"><label>坐席账号<input class="sd-form-input" name="account" placeholder="搜索坐席账号或姓名"></label>
              <button class="sd-btn sd-btn-primary" type="button" data-agent-search>查询</button><button class="sd-btn" type="button" data-agent-reset>重置</button></div>
            <div class="sd-modal-table-wrap"><table class="sd-data-table">
              <thead><tr><th>序号</th><th>坐席账号</th><th>今日已分配量</th><th>待跟进量</th><th>分配数量</th></tr></thead>
              <tbody></tbody></table></div>
            <label class="assignment-transfer-reason" data-transfer-reason-field hidden>转派原因（必填）<textarea class="sd-form-input" name="transferReason" maxlength="200" placeholder="请输入本次转派原因" disabled></textarea></label>
            <p role="status" id="masked-assign-feedback"></p>
          </div>
          <div class="sd-modal-footer">
            <span class="sd-modal-assigned-count" id="masked-assigned-count"></span>
            <button class="sd-btn" type="button" data-cancel>取消</button>
            <button class="sd-btn sd-btn-info" type="button" data-average>平均分配</button>
            <button class="sd-btn sd-btn-primary" type="submit">确定</button>
          </div>
        </form>
      </dialog>
`;

    const forms = { tasks: get('.masked-intake-filters'), errors: get('.masked-error-filters') };
    const checklistRole = get('.masked-intake-role');
    const toolbar = get('.lead-toolbar-right');
    const role = get('#masked-role');
    const detail = get('.masked-intake-detail');
    const list = get('.masked-intake');
    const scrollArea = root.closest('.content');
    let listScroll = 0;
    let detailTrigger;
    const assign = get('.masked-intake-assign');
    const accountInput = assign.querySelector('[name=account]');
    const transferReason = assign.querySelector('[name=transferReason]');
    const transfer = assign;
    const transferForm = transfer.querySelector('form');
    const transferFeedback = get('#masked-assign-feedback');
    let transferTarget;
    let transferSnapshots = [];
    const isSupervisor = () => role.value === 'supervisor';
    const canSee = row => isSupervisor() || role.value === row.owner;
    const eligible = row => !poolTask && isSupervisor() && isManualTask(row) && row.status !== 'pending' && !row.owner;
    const transferFilter = get('[data-transfer-filter]');
    const transferBlockReason = row => {
      if (!pendingFollowup(row) || (row.local && !row.assignedAtRaw)) return '暂无可转派的派单';
      settlePhoneWait(row);
      if (row.followupPhoneWait?.status === 'waiting_provider') return '等待明文回传';
      if (row.testDriveRequest) return '试驾申请处理中';
      const verification = row.followupVerification?.status;
      if (verification === 'waiting_provider') return '等待明文回传';
      if (verification === 'pending') return '手机号核验中';
      if (verification === 'timed_out') return '核验结果待确认';
      if (verification === 'passed') return '号码核验已通过';
      return '';
    };
    const canTransfer = row => !poolTask && isSupervisor() && !transferBlockReason(row);
    const canSelect = row => eligible(row) || canTransfer(row);
    const matches = row => {
      if (!canSee(row)) return false;
      if (scope === 'errors' && row.task) return false;
      if (scope === 'errors') {
        const fields = criteria.errors;
        const identifier = (fields.get('identifier') || '').trim().toLowerCase();
        const status = fields.get('status');
        const start = fields.get('start');
        const end = fields.get('end');
        const date = receivedAt(row).slice(0, 10);
        return (!identifier || [row.original, row.association, row.dispatch].some(id => id.toLowerCase().includes(identifier))) &&
          (!status || row.status === status) && (!start || date >= start) && (!end || date <= end);
      }
      if (poolTask ? !row.task : !isManualTask(row)) return false;
      if(!poolTask && row.assignmentQueueResolved)return false;
      const fields = criteria.tasks;
      if (fields.get('category') !== 'all' && (row.bucket || 'new') !== scope) return false;
      if (!poolTask) {
        if(assignmentMode){
          if(row.owner && !pendingFollowup(row))return false;
          if(fields.get('category')!=='all' && scope==='new' && row.owner)return false;
        }else{
          const state = taskState();
          if (row.owner ? state === 'unassigned' || !pendingFollowup(row) : state === 'todo') return false;
        }
        const owner = fields.get('owner');
        const privacy = fields.get('privacy');
        if ((owner && owner !== row.owner) || (privacy && privacy !== (privacyStatus(row) || 'waiting'))) return false;
        if ((assignmentMode || taskState() !== 'unassigned') && isSupervisor() && fields.get('transferability') === 'eligible' && !canTransfer(row)) return false;
      }
      for (const [key, value] of [['task', row.task], ['original', row.original]]) {
        if (!(value || '').toLowerCase().includes((fields.get(key) || '').trim().toLowerCase())) return false;
      }
      return filtersList.every(([label, value = byColumn[label], type]) => {
        const actual = value(row) || '';
        if (type === 'date') {
          const start = fields.get(label + '开始');
          const end = fields.get(label + '结束');
          const date = actual.slice(0, 10);
          return (!start && !end) || (date && (!start || date >= start) && (!end || date <= end));
        }
        const wanted = (fields.get(label) || '').trim();
        return !wanted || (type === 'text' ? actual.toLowerCase().includes(wanted.toLowerCase()) : actual === wanted);
      }) && (!poolTask || !fields.get('坐席账号') || fields.get('坐席账号') === row.owner);
    };
    const currentRows = () => records.filter(matches).sort((left,right) => {
      const read = byColumn[sort];
      const compare = (read(left) || '').localeCompare(read(right) || '');
      return direction === 'asc' ? compare : -compare;
    });
    const tableColumns = () => scope === 'errors'
      ? ['线索编码','线索来源','油电类型','渠道编码','任务接收时间','接单结果'].map(label => [label, byColumn[label]]).concat([['失败原因', row => row.reason]])
      : assignmentMode ? [...columns].sort(([left],[right])=>{
        const priority=label=>assignmentColumnOrder.includes(label)?assignmentColumnOrder.indexOf(label):assignmentColumnOrder.length;
        return priority(left)-priority(right);
      }) : columns;

    function seatStats(account) {
      const owned = records.filter(row => isManualTask(row) && row.owner === account);
      return {
        assignedToday: owned.filter(row => row.assignedAt?.slice(0, 10) === today()).length,
        pending: owned.filter(pendingFollowup).length,
        completed: owned.filter(row => row.followupComplete).length
      };
    }

    const monitorSettings = get('#masked-monitor-settings');
    const monitorSettingsStatus = get('#masked-monitor-settings-status');
    const monitorSeat = get('#masked-monitor-seat');
    const monitorType = get('#masked-monitor-type');
    const formatTime = value => Number.isFinite(value) ? localTime.format(new Date(value)) : '—';
    const monitorTask = (row, now) => monitoring.task(row, now, privacyStatus(row), monitorLimits());

    function renderStatistics() {
      const now = Date.now();
      const visible = records.filter(row => isManualTask(row) && canSee(row));
      const assigned = visible.filter(row => row.owner && row.status !== 'pending');
      const limits = monitorLimits();
      const measured = assigned.map(row => monitoring.task(row, now, privacyStatus(row), limits));
      get('#masked-first-rate').textContent = limits.firstWarning + ' 分钟内首跟率';
      const pending = visible.filter(pendingFollowup).length;
      const completed = visible.filter(row => row.followupComplete);
      const returned = completed.filter(row => row.noPhoneReturn?.status === 'accepted'
        && row.noPhoneReturn.kind !== 'store_handoff').length;
      const summary = [
        ['待跟进', pending, 'pending'],
        ['可拨', visible.filter(row => pendingFollowup(row) && privacyStatus(row) === 'available').length, 'available'],
        ['已完成', completed.length, 'completed']
      ];
      if (isSupervisor()) summary.unshift(['待分配', visible.filter(eligible).length, 'unassigned']);
      get('#masked-statistics-summary').innerHTML = summary.map(([label, count, tone]) =>
        `<div class="masked-metric" data-tone="${tone}"><span>${label}</span><strong>${count}</strong><span>条</span>${tone === 'completed' && returned
          ? `<small class="masked-metric-note">其中退回临时池 ${returned} 条</small>` : ''}</div>`
      ).join('');
      monitorSeat.closest('label').hidden = !isSupervisor();
      get('#masked-statistics-controls [data-monitor-settings]').hidden = !isSupervisor();
      if (!isSupervisor()) {
        monitorSettings.hidden = true;
        monitorSettingsStatus.hidden = true;
      }
      get('#masked-monitor-updated').textContent = statisticsStatus ||
        (lastStatisticsRead ? `最近更新 ${formatTime(lastStatisticsRead)} · 每 30 秒更新` : '正在读取本地任务');
      const riskTasks = measured.concat(isSupervisor() ? visible.filter(row =>
        !row.owner && row.status !== 'pending'
      ).map(row => monitorTask(row, now)) : []);
      renderAlerts(riskTasks, now);

      get('#masked-efficiency-table tbody').innerHTML = Object.entries(agents)
        .filter(([account]) => isSupervisor() || account === role.value)
        .map(([account, name]) => {
          const stats = seatStats(account);
          const performance = monitoring.efficiency(measured.filter(item => item.row.owner === account),
            now, value => localTime.format(new Date(value)).slice(0, 10), limits);
          const assignedToday = measured.filter(item => item.row.owner === account &&
            item.row.assignedAt?.slice(0, 10) === localTime.format(new Date(now)).slice(0, 10)).length;
          return `<tr><td>${account} · ${name}</td><td>${assignedToday}</td><td>${stats.pending}</td><td>${performance.awaiting}</td>
            <td>${performance.alerts ? action(String(performance.alerts), 'view', 'seat-alerts', account) : '0'}</td>
            <td>${performance.rate == null ? '—' : `${performance.rate}% <small>（${performance.sample} 条）</small>`}</td>
            <td>${monitoring.duration(performance.median)}</td><td>${stats.completed}</td>
            <td>${stats.pending ? action('查看待跟进', 'view', 'seat-todo', account) : '—'}</td></tr>`;
        }).join('');
    }

    function renderAlerts(tasks, now) {
      const alerts = tasks.filter(item => !isSupervisor() || !monitorSeat.value || item.row.owner === monitorSeat.value)
        .map(item => ({...item, alerts: item.alerts.filter(alert => !monitorType.value || alert.type === monitorType.value)
          .sort((a, b) => a.priority - b.priority || (a.at ?? Infinity) - (b.at ?? Infinity))}))
        .filter(item => item.alerts.length)
        .sort((a, b) => a.alerts[0].priority - b.alerts[0].priority ||
          (a.alerts[0].at ?? Infinity) - (b.alerts[0].at ?? Infinity));
      const activeTask = document.activeElement?.dataset.maskedMonitorDetail;
      get('#masked-monitor-alerts tbody').innerHTML = alerts.length ? alerts.map(item => `
        <tr><td><strong>${escape(item.row.task)}</strong>${item.row.name ? `<small>${escape(item.row.name)}</small>` : ''}</td>
          <td>${escape(displayOwner(item.row.owner))}</td>
          <td><div class="masked-monitor-tags">${item.alerts.map(alert => {
            const description = ['first', 'waiting'].includes(alert.type) ? `已等待 ${monitoring.duration(item.waiting)}`
              : ['callback', 'idle'].includes(alert.type) ? `逾时 ${monitoring.duration(now - alert.at)}`
              : alert.type === 'blocked' ? privacyLabels[item.state] : '';
            return `<div>${tag([monitoring.types[alert.type], alert.priority <= 1 ? 'danger' : 'warning'])}
              ${description ? `<small>${escape(description)}</small>` : ''}</div>`;
          }).join('')}</div></td>
          <td>${formatTime(item.last)}</td><td>${formatTime(item.expiry)}</td>
          <td>${action('查看任务', 'view', 'masked-monitor-detail', escape(item.row.id))}</td></tr>`).join('')
        : '<tr><td colspan="6" class="sd-table-empty">当前范围暂无预警任务</td></tr>';
      get('#masked-alert-count').textContent = `共 ${alerts.length} 条预警任务`;
      if (activeTask) [...get('#masked-monitor-alerts').querySelectorAll('[data-masked-monitor-detail]')]
        .find(button => button.dataset.maskedMonitorDetail === activeTask)?.focus({preventScroll: true});
    }

    async function readStatistics() {
      if (localWorkspace) await refreshDccWorklist(false, true);
      else {
        lastStatisticsRead = Date.now();
        renderStatistics();
      }
    }

    function scheduleStatisticsRead() {
      clearTimeout(statisticsTimer);
      if (scope !== 'stats' || list.hidden || !detail.hidden) return;
      statisticsTimer = setTimeout(async () => {
        if (!list.isConnected || list.hidden || scope !== 'stats') return;
        await readStatistics();
        scheduleStatisticsRead();
      }, 30_000);
    }

    function render() {
      records.forEach(row => settlePhoneWait(row));
      const statistics = scope === 'stats';
      const assignmentList = !poolTask && Object.hasOwn(assignmentScopes, scope);
      const categories = get('#masked-list-categories');
      if (categories) categories.hidden = !assignmentList;
      get('#masked-list-selection').textContent = assignmentList ? `已选择 ${selected.size} 条` : '';
      forms.tasks.hidden = scope === 'errors' || statistics;
      const showTransferStatus = assignmentList && isSupervisor() && (assignmentMode || taskState() !== 'unassigned');
      if (transferFilter) {
        transferFilter.hidden = !showTransferStatus;
        forms.tasks.elements.transferability.disabled = !isSupervisor();
        for (const option of forms.tasks.elements.owner.options) {
          option.hidden = Boolean(option.value) && !isSupervisor() && option.value !== role.value;
        }
      }
      const roleHost = statistics ? get('#masked-statistics-controls') : toolbar;
      if (checklistRole.parentElement !== roleHost) roleHost.append(checklistRole);
      if (!poolTask) checklistRole.hidden = false;
      forms.errors.hidden = scope !== 'errors';
      get('[aria-label="接单查询结果"]').hidden = statistics;
      get('#masked-statistics').hidden = !statistics;
      if (statistics) renderStatistics();
      scheduleStatisticsRead();
      const rows = currentRows();
      for (const field of root.querySelectorAll('[data-column]')) field.checked = visibleColumn(field.dataset.column);
      const headings = tableColumns().filter(([label]) => scope === 'errors' || visibleColumn(label));
      if(assignmentMode)get('.masked-intake-table').style.setProperty('min-width',Math.max(1100,(headings.length+3)*120)+'px','important');
      const canAssign = rows.filter(eligible);
      const selectable = assignmentList && isSupervisor() && (assignmentMode || taskState() !== 'todo');
      for(const id of [...selected])if(!rows.some(row=>row.id===id && canSelect(row)))selected.delete(id);
      get('#masked-list-selection').textContent=`已选择 ${selected.size} 条`; 
      const totalPages = Math.max(1, Math.ceil(rows.length / size));
      page = Math.min(page, totalPages);
      const offset = (page - 1) * size;
      for (const tab of root.querySelectorAll('[data-scope]')) {
        tab.hidden = tab.hasAttribute('data-assignment-return') ? (monitorMode ? false : assignmentList) : (!isSupervisor() && tab.dataset.scope === 'errors');
        const active = tab.dataset.scope === scope;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-pressed', String(active));
      }
      get('[data-all]').hidden = !selectable || !canAssign.length;
      get('[data-selected]').hidden = !selectable;
      get('[data-all]').disabled = !canAssign.length;
      get('[data-selected]').disabled = !selected.size;
      const transferSelection=rows.some(row=>selected.has(row.id) && row.owner) || (!selected.size && ['old','overdue'].includes(scope));
      get('[data-selected]').textContent=(transferSelection?'转派选中任务':'分配选中任务')+(selected.size?` (${selected.size})`:'');
      get('[data-fields]').closest('.field-picker').hidden = scope === 'errors';
      get('#masked-sort option[value="任务编码"]')?.toggleAttribute('disabled', scope === 'errors');
      get('#masked-list-title').textContent = poolTask ? '总部 DCC 接单联调记录' : scope === 'errors' ? '接单异常列表' : '人工任务分配列表';
      get('#masked-list-scope').hidden = !assignmentList || criteria.tasks.get('category') !== 'all';
      const pageAssignable=rows.slice(offset,offset+size).filter(canSelect);
      const selection = selectable ? `<th><input type="checkbox" aria-label="全选当前页可操作任务" data-select-all ${pageAssignable.length ? '' : 'disabled'} ${pageAssignable.length && pageAssignable.every(row=>selected.has(row.id)) ? 'checked' : ''}></th>` : '';
      get('.masked-intake-table thead').innerHTML = `<tr>${selection}<th>序号</th>${headings.map(([label]) => {
        const active = sort === label;
        return `<th scope="col"${active ? ` aria-sort="${direction === 'asc' ? 'ascending' : 'descending'}"` : ''}>
          ${label}${active ? ` <span class="masked-sort-mark" aria-hidden="true">${direction === 'asc' ? '↑' : '↓'}</span>` : ''}</th>`;
      }).join('')}<th scope="col">${assignmentList || showTransferStatus ? '转派状态 / 操作' : '操作'}</th></tr>`;
      const categoryCount=records.filter(row=>canSee(row) && isManualTask(row) && !row.followupComplete && !row.assignmentQueueResolved && (criteria.tasks.get('category')==='all' || (row.bucket || 'new')===scope)).length;
      const emptyMessage=scope==='errors' ? '暂无符合筛选条件的接单异常' : categoryCount ? `当前分类有 ${categoryCount} 条待处理任务，未匹配当前筛选条件` : '当前分类暂无待处理任务';
      get('.masked-intake-table tbody').innerHTML = rows.length ? rows.slice(offset, offset + size).map((row, index) => {
        const checkbox = selectable ? `<td><input type="checkbox" aria-label="选择 ${row.task}" data-select-row="${row.id}" ${canSelect(row) ? '' : 'disabled'} ${selected.has(row.id) ? 'checked' : ''}></td>` : '';
        const values = headings.map(([label, read]) => {
          const value = read(row);
          if (label === '跟进方式' && value) return `<td>${tag([value, row.routing?.state === 'ai' ? 'info' : row.routing?.state === 'conflict' || row.routing?.state === 'review' ? 'warning' : 'success'])}</td>`;
          if (label === '接单结果') return `<td>${tag(statuses[row.status])}</td>`;
          if (label === '任务状态') return `<td>${tag([value, value === '已冻结' ? 'warning' : 'info'])}</td>`;
          if (assignmentList && label === '虚拟号状态') return `<td>${tag([value, privacyTones[privacyStatus(row)] || 'info'])}</td>`;
          if (assignmentList && label === '坐席账号') return `<td>${escape(displayOwner(row.owner))}</td>`;
          if (assignmentList && row.owner && label === '下次回访时间' && monitoring.timestamp(row.manualFollowup?.nextVisitAt) <= Date.now()) {
            return `<td>${tag(['回访逾期', 'danger'])} ${escape(value)}</td>`;
          }
          const text = displayField(row, label, value);
          if(label==='逾期依据时间')return `<td class="masked-category-evidence" title="${escape(text)}"><span>${escape(text)}</span></td>`;
          const mono = ['任务编码', '线索编码', '联系电话', '原始掩码号', 'SMARTCODE'].includes(label) ? ' class="is-mono"' : '';
          return `<td${mono}>${escape(text)}</td>`;
        }).join('');
        const showRowTransfer = showTransferStatus && Boolean(row.owner);
        const reason = showRowTransfer ? transferBlockReason(row) : '';
        const transferStatus = showRowTransfer
          ? `<div class="assignment-transfer-state"><strong>${reason ? '不可转派' : '可转派'}</strong>${reason ? `<span>${escape(reason)}</span>` : ''}</div>`
          : '';
        return `<tr class="${selected.has(row.id) ? 'is-selected' : ''}">${checkbox}<td>${offset + index + 1}</td>${values}
          <td>${transferStatus}<div class="action-btns">${action('详情', 'view', 'masked-detail', row.id)}${eligible(row) ? action('分配', 'edit', 'masked-assign', row.id) : ''}${showRowTransfer && !reason ? action('转派', 'edit', 'masked-transfer', row.id) : ''}</div></td></tr>`;
      }).join('') : `<tr><td colspan="${headings.length + (selectable ? 3 : 2)}" class="sd-table-empty">${emptyMessage} <button type="button" class="action-btn edit" data-clear-filters>清空筛选</button></td></tr>`;
      const selectAll=get('[data-select-all]');if(selectAll){selectAll.indeterminate=pageAssignable.some(row=>selected.has(row.id)) && !pageAssignable.every(row=>selected.has(row.id));selectAll.setAttribute('aria-checked',selectAll.indeterminate?'mixed':String(selectAll.checked));}
      get('[data-export]').hidden=!assignmentList;
      get('[data-assignment-note]').hidden=!assignmentList;
      if(assignmentMode)get('[data-assignment-note]').textContent = scope==='new' ? '新任务：首次分配。分配筛选结果覆盖全部分页；全选仅选择当前页可分配任务。' : scope==='old' ? '旧任务：已分配且需再次转派。可勾选后批量转派；全选仅选择当前页可转派任务，也可逐条转派。' : '逾期任务：沿用现行运营规则。可勾选后批量转派，全选仅选择当前页可转派任务；核验中、等待明文回传、试驾申请处理中不可转派。';
      get('#masked-count').textContent = `共 ${rows.length} 条记录，当前第 ${page} / ${totalPages} 页`;
      get('#masked-page').innerHTML = Array.from({length: totalPages}, (_, index) => `<option value="${index + 1}">第 ${index + 1} 页</option>`).join('');
      get('#masked-page').value = String(page);
      get('[data-page="-1"]').disabled = page === 1;
      get('[data-page="1"]').disabled = page === totalPages;
    }

    function showDetail(row, trigger, refresh = false) {
      const fromMonitor = (refresh ? detailTrigger : trigger)?.dataset.maskedMonitorDetail;
      const fields = [
        ['任务编码', escape(row.task || '未建单')], ['线索编码', escape(row.original)],
        ['联系电话', escape(contactPhone(row) || '—')], ['原始掩码号', escape(phone(row) || '—')],
        ['接单结果', tag(statuses[row.status])],
        ['任务归属', row.task ? escape(row.routing?.state === 'ai' ? row.routing.target : displayOwner(row.owner)) : '—'], ['任务接收时间', receivedAt(row)]
      ];
      const buildSection = (title, entries, actions = '') => `<section class="detail-section">
        <div class="detail-section-title">${title}</div><div class="detail-section-body">
          ${entries.map(([label,value]) => `<div class="lead-detail-item"><div class="lead-detail-label">${label}</div>
            <div class="lead-detail-value">${escape(displayField(row, label, value))}</div></div>`).join('')}
        </div>${actions}</section>`;
      const privacy = row.privacy;
      const privacyState=privacyStatus(row);
      const canRetryPrivacy=isSupervisor() && row.task && !row.followupComplete && (localWorkspace ? privacy?.canRetry : ['failed','not_received'].includes(privacyState));
      const canReconcilePrivacy=isSupervisor() && row.task && !row.followupComplete && (localWorkspace ? privacy?.canReconcile : privacyState==='timeout');
      const privacyActions = row.task && privacy ? `<div class="masked-privacy-actions">
        ${canReconcilePrivacy ? action('核对取号结果', 'edit', 'privacy-reconcile', row.id) : ''}
        ${canRetryPrivacy ? action('重新取号', 'edit', 'privacy-retry', row.id) : ''}
        <span id="masked-privacy-feedback" role="status">${escape(privacyState==='expired'
          ? '系统尚未取得可用虚拟号。' : privacy?.reason?.replaceAll('隐私号', '虚拟号') || '')}</span>
      </div>` : '';
      get('#masked-detail-title').textContent = row.task ? '任务详情' : '接单详情';
      get('#masked-detail-subtitle').textContent = '抖音掩码留资 · ' + (row.task ? '任务编码：' + row.task : '线索编码：' + row.original);
      detail.querySelector('.lead-summary-grid').innerHTML = fields.map(([label,value]) => `
        <div class="lead-summary-item"><div class="lead-summary-label">${label}</div>
        <div class="lead-summary-value">${value}</div></div>`).join('');
      detail.querySelector('.lead-detail-content').innerHTML = `
        <div class="detail-tabs" aria-label="接单详情分类">
          <button class="detail-tab active" type="button" data-detail-panel="info" aria-controls="masked-detail-info" aria-pressed="true">任务信息</button>
          <button class="detail-tab" type="button" data-detail-panel="logs" aria-controls="masked-detail-logs" aria-pressed="false">任务日志（${eventsFor(row).length}）</button>
        </div>
        <div class="detail-tab-panel active" id="masked-detail-info">
          ${row.task ? `<section class="ux-task-status" aria-label="虚拟号状态与处理"><h3>虚拟号状态</h3>${tag([privacyColumns.find(([label]) => label === '虚拟号状态')?.[1](row) || privacyState, privacyTones[privacyState] || 'info'])}${privacyActions}</section>` : ''}
          ${row.task ? buildSection('虚拟号信息', privacyColumns.map(([label,read]) => [label, read(row)])) : ''}
          ${buildSection('接单信息', [[row.task ? '接单说明' : '失败原因', row.reason || '已返回总部任务编号。'],
            ...intakeColumns.map(([label,read]) => [label, read(row)])])}
          ${row.task && row.status !== 'pending' ? buildSection('任务分类信息', [['任务分类',assignmentScopes[row.bucket || 'new']], ...classificationColumns.map(([label,read])=>[label,read(row)])]) : ''}
          ${row.task && row.status !== 'pending' ? buildSection('接单后分配', [
            ['跟进方式', routingLabel(row)],
            ['匹配策略', row.routing?.rules.map(rule => `${rule.dimension} · ${rule.name}（${rule.id}）`).join('；')],
            ['外呼类型', row.routing?.target],
            ['分配比例配置', [...new Set(row.routing?.rules.map(rule => rule.policyId).filter(Boolean))].join('、')],
            ['策略版本', row.routing?.version ?? (row.routing ? '原型演示' : '')],
            ['分配判断时间', row.routing?.decidedAt && localTime.format(new Date(row.routing.decidedAt))]
          ]) : ''}
          ${row.noPhoneReturn ? buildSection('任务结案', [['结果', row.noPhoneReturn.kind === 'store_handoff' ?
            (row.noPhoneReturn.dispatchStatus === 'accepted' ? '门店已接单' : '已交接DNDC临时池，门店接单待处理') : '未取得手机号，已退回临时池'],
            ['承接门店 ID', row.noPhoneReturn.storeId], ['转派单号', row.noPhoneReturn.handoffId],
            ['临时池退回回执', row.noPhoneReturn.receiptId], ['限制继续联系', row.noPhoneReturn.doNotContact ? '是' : '否'],
            ['临时池接收时间', formatTime(monitoring.timestamp(row.noPhoneReturn.returnedAt))], ['回访描述', row.manualFollowup?.note]]) : ''}
          ${row.testDrive ? buildSection('试驾交接', [['试驾工单号',row.testDrive.id],['正式线索编号',row.testDrive.formalLeadId],
            ['回访同步状态',row.testDrive.syncStatus==='pending'?'待补同步':'已同步']]) : ''}
          ${fromMonitor ? buildSection('任务跟进', [
            ['分配时间', row.assignedAt], ['首跟计时起点', formatTime(monitorTask(row, Date.now()).start)],
            ['最近跟进时间', formatTime(monitorTask(row, Date.now()).last)],
            ['下次回访时间', row.manualFollowup?.nextVisitAt && localTime.format(new Date(row.manualFollowup.nextVisitAt))],
            ['最近回访描述', row.manualFollowup?.note]
          ]) : ''}
          ${buildSection('线索与任务信息', [...taskColumns, ...scColumns, ...followupColumns].map(([label,read]) => [label, read(row)]))}
        </div>
        <div class="detail-tab-panel" id="masked-detail-logs">
          <div class="log-table-card"><table class="log-table"><thead><tr><th>时间</th><th>节点</th><th>说明</th></tr></thead>
          <tbody>${eventsFor(row).map(([time,title,description]) =>
            `<tr><td>${escape(row.local || time.length > 8 ? time : demoDate + ' ' + time)}</td><td>${title}</td><td>${escape(description)}</td></tr>`).join('')}</tbody></table></div>
        </div>`;
      if (!refresh) {
        listScroll = scrollArea.scrollTop;
        detailTrigger = trigger;
      }
      list.hidden = true;
      clearTimeout(statisticsTimer);
      detail.hidden = false;
      setPageName(row.task ? 'NEV培育 / 培育任务 / 任务分配 / 任务详情' : 'NEV培育 / 培育任务 / 掩码留资监控 / 接单详情');
      if (!refresh) {
        scrollArea.scrollTop = 0;
        get('#masked-detail-title').focus({preventScroll: true});
      }
    }

    function showList() {
      detail.hidden = true;
      list.hidden = false;
      setPageName('NEV培育 / 培育任务');
      scrollArea.scrollTop = listScroll;
      detailTrigger?.focus({preventScroll: true});
      if (scope === 'stats') {
        readStatistics();
        scheduleStatisticsRead();
      }
    }

    const availableAgentIds = () => Object.keys(agents).filter(id => !transferTarget || transferSnapshots.some(row=>row.owner!==id));

    function transferAssignments() {
      const slots=[];
      for(const [owner,count] of Object.entries(counts)){
        if(!Number.isInteger(count) || count<0 || count>targets.length)return null;
        for(let i=0;i<count;i++)slots.push(owner);
      }
      if(slots.length!==targets.length)return null;
      const matched=slots.map(()=>-1);
      const match=(index,seen)=>{
        for(let slot=0;slot<slots.length;slot++){
          if(seen.has(slot) || slots[slot]===transferSnapshots[index].owner)continue;
          seen.add(slot);
          if(matched[slot]===-1 || match(matched[slot],seen)){matched[slot]=index;return true;}
        }
        return false;
      };
      for(let index=0;index<targets.length;index++)if(!match(index,new Set()))return null;
      return matched.map((index,slot)=>({...transferSnapshots[index],newOwner:slots[slot]}));
    }

    function updateCounts() {
      const count = Object.values(counts).reduce((sum, value) => sum + value, 0);
      const valid=Object.values(counts).every(value=>Number.isInteger(value) && value>=0 && value<=targets.length);
      const assignment=transferTarget && valid && count===targets.length ? transferAssignments() : null;
      get('#masked-assigned-count').textContent = `已${transferTarget ? '选择' : '分配'}：${count} / ${targets.length} 条`;
      get('#masked-assign-feedback').textContent = !valid ? '请填写有效的非负整数。' : count>targets.length ? '分配数量超过待处理任务数。' : transferTarget && count===targets.length && !assignment ? '当前数量无法避开各任务的原坐席，请调整数量或使用平均分配。' : '';
      assign.querySelector('[type=submit]').disabled = saving || !valid || count!==targets.length || Boolean(transferTarget && (!assignment || !transferReason.value.trim()));
    }

    function openTransfer(rows, source) {
      const chosen=rows.filter(canTransfer);
      if(!chosen.length)return;
      transferTarget=chosen[0];targets=chosen;
      transferSnapshots=chosen.map(row=>({id:row.id,task:row.task,owner:row.owner,assignedAt:row.assignedAtRaw || row.assignedAt || ''}));
      transferReason.value='';transferReason.disabled=false;transferReason.required=true;
      assign.querySelector('[data-transfer-reason-field]').hidden=false;
      for(const id of Object.keys(agents))counts[id]=0;
      accountInput.value='';
      get('#masked-assign-title').textContent='坐席排班 · 转派任务';
      assign.querySelector('[type=submit]').textContent='确认转派';
      assign.querySelector('[data-transfer-summary]').hidden=false;
      assign.querySelector('[data-transfer-note]').hidden=false;
      assign.querySelector('[data-transfer-task]').textContent=chosen.length===1?chosen[0].task:`已选择 ${chosen.length} 条任务`;
      assign.querySelector('[data-transfer-current]').textContent=[...new Set(chosen.map(row=>displayOwner(row.owner)))].join('、');
      get('#masked-assign-scope').textContent=`范围：${source}；每条任务不得转回原坐席`;
      get('#masked-target-count').textContent=`待转派：${chosen.length} 条`;
      renderAgents();assign.showModal();accountInput.focus();
    }

    function renderAgents(query = '') {
      const rows = Object.entries(agents).filter(([id]) => availableAgentIds().includes(id)).filter(([id,name]) => id.toLowerCase().includes(query.toLowerCase()) || name.includes(query));
      assign.querySelector('tbody').innerHTML = rows.length ? rows.map(([id,name], index) => {
        const stats = seatStats(id);
        return `<tr><td>${index + 1}</td><td>${id} · ${name}</td>
          <td>${stats.assignedToday}</td><td>${stats.pending}</td>
          <td><input type="number" class="sd-form-input sd-assign-count" min="0" max="${targets.length}" step="1" value="${counts[id]}" data-seat="${id}" aria-label="${name}分配数量"></td></tr>`;
      }).join('')
        : '<tr><td colspan="5" class="sd-table-empty">暂无数据</td></tr>';
      updateCounts();
    }

    function openAssign(rows, source) {
      transferTarget = null;transferSnapshots=[];
      transferReason.value='';transferReason.disabled=true;transferReason.required=false;assign.querySelector('[data-transfer-reason-field]').hidden=true;
      assign.querySelector('[data-transfer-summary]').hidden = true;
      assign.querySelector('[data-transfer-note]').hidden = true;
      get('#masked-assign-title').textContent = '坐席排班';
      assign.querySelector('[type=submit]').textContent = '确定';
      targets = rows.filter(eligible);
      if (!targets.length) return;
      for (const id of Object.keys(agents)) counts[id] = 0;
      accountInput.value = '';
      const category = criteria.tasks.get('category') === 'all' ? '全部分类' : assignmentScopes[scope];
      get('#masked-assign-scope').textContent = `范围：${category} · ${source}；查询 ${rows.length} 条，可分配 ${targets.length} 条，排除 ${rows.length-targets.length} 条`;
      get('#masked-target-count').textContent = `待分配：${targets.length} 条`;
      renderAgents();
      assign.showModal();
    }

    function restart() {
      selected.clear();
      page = 1;
      get('#masked-feedback').textContent = '';
      render();
    }
    for (const [kind, form] of Object.entries(forms)) {
      form.addEventListener('submit', event => {
        event.preventDefault();
        criteria[kind] = new FormData(form);
        restart();
        if (poolTask) refreshDccIntake();
        else if (localWorkspace) refreshDccWorklist();
      });
      form.addEventListener('reset', event => {
        event.preventDefault();
        for(const field of form.querySelectorAll('input,select,textarea'))field.value=field.tagName==='SELECT' ? field.options[0]?.value || '' : '';
        if(kind==='tasks' && !poolTask && !assignmentMode)form.elements.taskState.value=scope==='new'?'unassigned':'all';
        criteria[kind]=new FormData(form);restart();
      });
    }
    role.addEventListener('change', () => {
      monitorSeat.value = '';
      if (scope === 'errors' && !isSupervisor()) scope = monitorMode ? 'stats' : 'new';
      forms.tasks.reset();
      if (localWorkspace) refreshDccWorklist(true);
    });
    monitorSettings.addEventListener('submit', async event => {
      event.preventDefault();
      if (!isSupervisor()) return;
      const values = Object.fromEntries([...new FormData(monitorSettings)].map(([key, value]) => [key, Number(value)]));
      monitorSettingsStatus.hidden = false;
      if (!monitoring.validSettings(values)) {
        monitorSettingsStatus.textContent = '首跟超时须晚于首跟提醒。';
        return;
      }
      const submit = monitorSettings.querySelector('button[type="submit"]');
      submit.disabled = true;
      try {
        if (localWorkspace) {
          if (!localToken) throw new Error('本地工作台正在连接，请稍后保存。');
          const result = await workspaceRequest('monitor-settings', values);
          remoteMonitorSettings = result.monitorSettings;
        } else if (!monitoring.saveSettings(values)) {
          throw new Error('此浏览器暂时无法保存配置。');
        }
      } catch (error) {
        monitorSettingsStatus.textContent = error.message;
        return;
      } finally {
        submit.disabled = false;
      }
      monitorSettingsStatus.textContent = '已保存，未完成任务已按最新阈值更新。';
      monitorSettings.hidden = true;
      renderStatistics();
      get('#masked-statistics-controls [data-monitor-settings]').focus();
    });
    monitorSeat.addEventListener('change', renderStatistics);
    monitorType.addEventListener('change', renderStatistics);
    root.addEventListener('change', event => {
      const input = event.target;
      if (input.hasAttribute('data-select-all')) {
        selected.clear();
        if (input.checked) currentRows().slice((page-1)*size,page*size).filter(canSelect).forEach(row => selected.add(row.id));
        render();
      }
      if (input.dataset.selectRow) {
        if (input.checked && currentRows().some(row=>row.id===input.dataset.selectRow && canSelect(row))) selected.add(input.dataset.selectRow);
        else selected.delete(input.dataset.selectRow);
        render();
      }
      if (input.dataset.column) {
        columnPreferences.set(input.dataset.column, input.checked);
        window.assignmentListUtils.save(columnKey,[...columnPreferences]);
        render();
      }
      if (input.name === 'taskState') {
        criteria.tasks.set('taskState', input.value);
        restart();
      }
      if (input.id === 'masked-sort') { sort = input.value; restart(); }
      if (input.id === 'masked-direction') { direction = input.value; restart(); }
      if (input.id === 'masked-page') { page = Number(input.value);selected.clear();render(); }
      if (input.id === 'masked-size') { size = Number(input.value); restart(); }
    });
    root.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !get('#masked-fields').classList.contains('show')) return;
      get('#masked-fields').classList.remove('show');
      get('[data-fields]').setAttribute('aria-expanded', 'false');
      get('[data-fields]').focus();
    });
    assign.addEventListener('input', event => {
      const input = event.target;
      if(input===transferReason){updateCounts();return;}
      if (!input.dataset.seat) return;
      counts[input.dataset.seat] = input.validity.valid ? Number(input.value) : 0;
      updateCounts();
    });

    root.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!event.target.closest('.field-picker')) {
        get('#masked-fields').classList.remove('show');
        get('[data-fields]').setAttribute('aria-expanded', 'false');
      }
      if (!button) return;
      const help = monitorFields[button.dataset.monitorHelp];
      if (help) {
        const dialog = get('#masked-monitor-help');
        get('#masked-monitor-help-title').textContent = help.title;
        dialog.querySelector('[data-help-purpose]').textContent = help.purpose;
        dialog.querySelector('[data-help-example]').textContent = help.example;
        dialog.querySelector('[data-help-note]').textContent = help.note;
        dialog.showModal();
        return;
      }
      if (button.hasAttribute('data-monitor-settings') && isSupervisor()) {
        monitorSettings.hidden = !monitorSettings.hidden;
        monitorSettingsStatus.hidden = true;
        if (!monitorSettings.hidden) {
          for (const [key, value] of Object.entries(monitorLimits())) monitorSettings.elements[key].value = value;
          monitorSettings.elements.firstWarning.focus();
        } else get('#masked-statistics-controls [data-monitor-settings]').focus();
        return;
      }
      const {scope:next, page:step, maskedDetail, maskedAssign} = button.dataset;
      if (button.hasAttribute('data-assignment-return') && monitorMode) {
        window.__switchNurtureAssignmentSource('masked');
        return;
      }
      if (next) {
        if (!poolTask && next !== scope && Object.hasOwn(assignmentScopes, next)) {
          forms.tasks.elements.category.value = '';
          criteria.tasks.delete('category');
          const defaultState=next==='new'?'unassigned':'all';
          if(!assignmentMode){forms.tasks.elements.taskState.value=defaultState;criteria.tasks.set('taskState',defaultState);}
          else criteria.tasks.delete('taskState');
        }
        scope = next;
        if (scope === 'errors' && sort === '任务编码') { sort = '任务接收时间'; get('#masked-sort').value = sort; }
        restart();
        if (scope === 'stats' && localWorkspace) refreshDccWorklist(false, true);
      }
      const alertSeat = button.dataset.seatAlerts;
      if (alertSeat && (isSupervisor() || alertSeat === role.value)) {
        monitorSeat.value = alertSeat;
        monitorType.value = '';
        renderStatistics();
        (isSupervisor() ? monitorSeat : monitorType).focus();
      }
      const assignedSeat = button.dataset.seatTodo;
      if (assignedSeat && (isSupervisor() || assignedSeat === role.value)) {
        if (monitorMode) {
          window.__openMaskedAssignedTasks(assignedSeat, role.value);
          return;
        }
        forms.tasks.reset();
        forms.tasks.elements.owner.value = assignedSeat;
        forms.tasks.elements.category.value = 'all';
        if(forms.tasks.elements.taskState)forms.tasks.elements.taskState.value = 'todo';
        forms.tasks.querySelector('.lead-search-more').open = true;
        criteria.tasks = new FormData(forms.tasks);
        scope = 'new';
        restart();
        (forms.tasks.elements.taskState || forms.tasks.elements.owner).focus();
      }
      if (step) { page += Number(step); render(); }
      if (button.hasAttribute('data-clear-filters')) { (scope==='errors' ? forms.errors : forms.tasks).reset(); }
      if (button.hasAttribute('data-reset-columns')) {
        columnPreferences.clear();window.assignmentListUtils.save(columnKey,[]);render();
      }
      if (button.hasAttribute('data-export')) {
        const rows=currentRows(), fields=tableColumns().filter(([label])=>visibleColumn(label));
        get('#masked-feedback').textContent=window.assignmentListUtils.exportCsv('抖音掩码留资_'+scope,fields.map(([label])=>label),rows.map(row=>fields.map(([label,read])=>displayField(row,label,read(row))))) ? `已导出当前筛选结果 ${rows.length} 条（全部分页、当前显示字段）。` : '暂无符合筛选条件的数据可导出。';
      }
      if (button.hasAttribute('data-fields')) {
        const open = get('#masked-fields').classList.toggle('show');
        button.setAttribute('aria-expanded', String(open));
      }
      const detailId = maskedDetail || button.dataset.maskedMonitorDetail;
      if (detailId) {
        const row = records.find(row => row.id === detailId);
        if (row && canSee(row)) showDetail(row, button);
      }
      for (const [kind, id] of [['reconcile', button.dataset.privacyReconcile], ['retry', button.dataset.privacyRetry]]) {
        if (id) {
          updatePrivacy(kind, id, button);
          return;
        }
      }
      if (button.dataset.detailPanel) {
        for (const tab of detail.querySelectorAll('[data-detail-panel]')) {
          const active = tab === button;
          tab.setAttribute('aria-pressed', String(active));
          tab.classList.toggle('active', active);
          detail.querySelector('#' + tab.getAttribute('aria-controls')).classList.toggle('active', active);
        }
      }
      if (maskedAssign) openAssign(records.filter(row => row.id === maskedAssign), '单条任务');
      if (button.dataset.maskedTransfer) {
        const row=records.find(item=>item.id===button.dataset.maskedTransfer);
        if(row && canTransfer(row))openTransfer([row],'单条任务转派');
      }
      if (button.hasAttribute('data-all')) openAssign(currentRows(), '当前查询结果');
      if (button.hasAttribute('data-selected')) {
        const chosen=currentRows().filter(row=>selected.has(row.id));
        if(chosen.some(row=>row.owner) && chosen.some(row=>!row.owner))get('#masked-feedback').textContent='请将待分配任务和待转派任务分开选择。';
        else if(chosen.some(row=>row.owner))openTransfer(chosen,'已勾选任务转派');
        else openAssign(chosen,'已勾选任务');
      }
      if (button.hasAttribute('data-return-list')) showList();
      if (button.hasAttribute('data-cancel') && !saving) assign.close();
      if (button.hasAttribute('data-agent-reset')) { accountInput.value = ''; renderAgents(); }
      if (button.hasAttribute('data-agent-search')) renderAgents(accountInput.value.trim());
      if (button.hasAttribute('data-average')) {
        const ids = availableAgentIds();
        if (!ids.length) return;
        if(transferTarget){
          for(const id of Object.keys(counts))counts[id]=0;
          for(const row of transferSnapshots){
            const owner=ids.filter(id=>id!==row.owner).sort((a,b)=>counts[a]-counts[b])[0];
            if(owner)counts[owner]++;
          }
        }else ids.forEach((id, index) => { counts[id] = Math.floor(targets.length / ids.length) + Number(index < targets.length % ids.length); });
        renderAgents(accountInput.value.trim());
      }
    });
    assign.querySelector('form').addEventListener('submit', async event => {
      event.preventDefault();
      if (transferTarget) { await submitTransfer(event); return; }
      if (saving || !targets.length || targets.some(row => !eligible(row)) || Object.values(counts).reduce((a, b) => a + b, 0) !== targets.length) return;
      let index = 0;
      const assignments = [];
      for (const [owner, count] of Object.entries(counts)) {
        for (const row of targets.slice(index, index + count)) assignments.push({taskId: row.id, owner});
        index += count;
      }
      if (localWorkspace) {
        saving = true;
        updateCounts();
        try {
          await workspaceRequest('assign', {assignments});
        } catch (error) {
          get('#masked-assign-feedback').textContent = error.message;
          return;
        } finally {
          saving = false;
          assign.querySelector('[type=submit]').disabled = false;
        }
      } else {
        for (const {taskId, owner} of assignments) {
          const row = targets.find(target => target.id === taskId);
          row.owner = owner;
          if(['old','overdue'].includes(row.bucket))row.assignmentQueueResolved=true;
          row.assignedAt = demoDate + ' 09:20:00';
        }
      }
      assign.close();
      selected.clear();
      if (localWorkspace) await refreshDccWorklist();
      else render();
      get('#masked-feedback').textContent = `已分配 ${assignments.length} 条任务。`;
    });
    const workspaceRequest = (action, body) => requestMaskedWorkspace(action, body, localToken);

    transfer.addEventListener('cancel', event => {
      if (saving) event.preventDefault();
    });
    async function submitTransfer(event) {
      event.preventDefault();
      const reason=transferReason.value.trim();
      const assignments=transferAssignments();
      if(saving || !isSupervisor() || !reason || reason.length>200 || !assignments)return;
      saving=true;
      const controls=[...transferForm.querySelectorAll('button,input,select,textarea')];
      controls.forEach(control=>control.disabled=true);
      transferFeedback.textContent='正在逐条转派…';
      const successes=[],failures=[];
      try {
        for(const item of assignments){
          const row=records.find(record=>record.id===item.id);
          try {
            if(!row || row.owner!==item.owner || (row.assignedAtRaw || row.assignedAt || '')!==item.assignedAt)throw new Error('任务归属已变化，请刷新后重试。');
            if(!canTransfer(row))throw new Error(transferBlockReason(row) || '当前不可转派');
            if(item.newOwner===row.owner)throw new Error('不能转回原坐席。');
            if(localWorkspace){
              const saved=await workspaceRequest('transfer',{taskId:item.id,fromOwner:item.owner,fromAssignedAt:item.assignedAt,owner:item.newOwner,reason});
              row.owner=saved.owner;row.assignedAtRaw=saved.assignedAt;row.assignedAt=localTime.format(new Date(saved.assignedAt));
            }else{
              const assignedAt=localTime.format(new Date());
              (row.demoTransfers ||= []).push({fromOwner:item.owner,previousAssignedAt:row.assignedAt,owner:item.newOwner,assignedAt,reason});
              row.previousAgent=item.owner;row.owner=item.newOwner;row.assignedAt=assignedAt;
              if(['old','overdue'].includes(row.bucket))row.assignmentQueueResolved=true;
              if(row.followupPhoneWait?.needsSupervisor){row.followupPhoneWait.needsSupervisor=false;row.followupPhoneWait.resolvedBy='supervisor';row.followupPhoneWait.resolvedAt=new Date().toISOString();}
            }
            selected.delete(item.id);successes.push(item);
          }catch(error){failures.push({...item,reason:error.message || '转派失败，请刷新任务状态。'});}
        }
        assign.close();
        if(localWorkspace)await refreshDccWorklist();
        selected.clear();
        for(const item of failures){const row=records.find(record=>record.id===item.id);if(row && row.owner===item.owner && (row.assignedAtRaw || row.assignedAt || '')===item.assignedAt && canTransfer(row))selected.add(row.id);}
        render();
        get('#masked-feedback').textContent=`转派成功 ${successes.length} 条，失败 ${failures.length} 条。`+(failures.length?' '+failures.map(item=>`${item.task}：${item.reason}`).join('；'):'');
        forms.tasks.elements.task.focus();
      }finally{
        saving=false;controls.forEach(control=>control.disabled=false);transferTarget=null;transferSnapshots=[];
      }
    }

    async function updatePrivacy(kind, id, button) {
      if (!isSupervisor()) return;
      const target=records.find(row=>row.id===id);
      if(!target || !target.task || target.followupComplete)return;
      const permitted=localWorkspace ? (kind==='retry'?target.privacy?.canRetry:target.privacy?.canReconcile)
        : kind==='retry'?['failed','not_received'].includes(privacyStatus(target)):privacyStatus(target)==='timeout';
      if(!permitted)return;
      const section = button.closest('.masked-privacy-actions');
      if (section.querySelector('button:disabled')) return;
      const buttons = [...section.querySelectorAll('button')];
      buttons.forEach(item => { item.disabled = true; });
      const feedback = get('#masked-privacy-feedback');
        feedback.textContent = '正在处理取号请求…';
      try {
        let row;
        if(localWorkspace){
          const snapshot = await workspaceRequest('privacy/' + encodeURIComponent(id) + '/' + kind, {});
          row = readIntake(snapshot);
        }else{
          row=target;
          row.privacy.initialStatus ||= row.privacy.status;
          const at=localTime.format(new Date());
          row.demoPrivacyEvents ||= [];
          if(kind==='reconcile'){
            const unknown=row.privacy.scenario==='timeout-unknown';
            Object.assign(row.privacy,{status:unknown?'timeout':'not_received',reason:unknown?'演示：原请求结果仍未确认，请稍后核对。':'演示核对完成：原请求未取得号码，可以重新取号。'});
            row.demoPrivacyEvents.push([at,'核对取号结果',row.privacy.reason]);
          }else{
            const expires=new Date(Date.now()+90*86400000);
            row.privacy.attempt=(row.privacy.attempt || 1)+1;
            Object.assign(row.privacy,{status:'available',number:'170****'+String(6100+Number(row.id)).slice(-4),availableAt:new Date().toISOString(),expiresAt:localTime.format(expires),expiresAtRaw:expires.toISOString(),reason:''});
            row.demoPrivacyEvents.push([at,'主管重新取号','演示：发起第 '+row.privacy.attempt+' 次取号请求，沿用原任务。'],[at,'取号结果','演示：已取得可用虚拟号。']);
          }
        }
        const existing = records.find(record => record.id === id);
        if (existing) Object.assign(existing, row);
        render();
        const trigger = get('[data-masked-detail="' + id + '"]') || detailTrigger;
        if (feedback.isConnected && !detail.hidden) {
          showDetail(row, trigger, true);
          detailTrigger = trigger;
          const nextFeedback = get('#masked-privacy-feedback');
          if (nextFeedback && !nextFeedback.textContent.trim()) nextFeedback.textContent = '号码状态已更新。';
          (detail.querySelector('[data-privacy-retry], [data-privacy-reconcile]') || get('#masked-detail-title')).focus({preventScroll: true});
        }
      } catch (error) {
        feedback.textContent = error.message || '读取号码状态失败。';
      } finally {
        buttons.forEach(item => { item.disabled = false; });
      }
    }

    async function refreshDccWorklist(switching = false, statisticsOnly = false) {
      const version = ++fetchVersion;
      if (switching) {
        lastStatisticsRead = null;
        statisticsStatus = '';
        records.length = 0;
        localToken = undefined;
        restart();
      }
      const feedback = get('#masked-feedback');
      if (!statisticsOnly) feedback.textContent = '正在读取本地工作台…';
      try {
        if (!localToken) {
          const {token} = await workspaceRequest('session', {account: role.value});
          if (version !== fetchVersion) return;
          localToken = token;
        }
        const {items, monitorSettings: latestLimits} = await workspaceRequest('tasks');
        if (version !== fetchVersion || !list.isConnected || (statisticsOnly && (scope !== 'stats' || list.hidden))) return;
        if (monitoring.validSettings(latestLimits)) remoteMonitorSettings = latestLimits;
        records.splice(0, records.length, ...items.map(readIntake));
        lastStatisticsRead = Date.now();
        statisticsStatus = '';
        if (statisticsOnly && scope === 'stats' && !list.hidden) {
          renderStatistics();
          return;
        }
        for (const field of filtersList) {
          const [label, value = byColumn[label], type] = field;
          if (type || optionDefaults[label]) continue;
          const select = forms.tasks.elements.namedItem(label);
          const saved = select.value;
          select.options.length = 1;
          for (const option of assignmentOptions(value)) select.add(new Option(option));
          select.value = [...select.options].some(option => option.value === saved) ? saved : '';
          if (saved && !select.value) criteria.tasks.delete(label);
        }
        restart();
        feedback.textContent = '本地联调 · ' + (isSupervisor() ? '主管' : displayOwner(role.value));
      } catch {
        if (version === fetchVersion) {
          statisticsStatus = '暂时无法更新 · ' + (lastStatisticsRead ? `最近成功 ${formatTime(lastStatisticsRead)}` : '等待下次自动更新');
          get('#masked-monitor-updated').textContent = statisticsStatus;
          if (!statisticsOnly) feedback.textContent = '无法读取本地工作台，请重新查询。';
        }
      }
    }

    async function refreshDccIntake() {
      const feedback = get('#masked-feedback');
      feedback.textContent = '正在读取本地接单记录…';
      try {
        const response = await fetch('/dcc/intake/' + encodeURIComponent(poolTask));
        if (!response.ok) throw new Error('读取接单记录失败');
        const row = readIntake(await response.json());
        records.splice(0, records.length, row);
        scope = row.task ? 'new' : 'errors';
        restart();
        feedback.textContent = '本地模拟接单数据';
      } catch {
        feedback.textContent = '无法读取这笔本地接单记录，请核对派单标识后重新查询。';
      }
    }

    const linkedLead = params.get('maskedLead');
    const linkedRow = records.find(row => row.original === linkedLead);
    const linkedPending = linkedRow && pendingFollowup(linkedRow);
    const linkedDetail = linkedRow && (linkedRow.routing?.state === 'ai' || (linkedRow.owner && !linkedPending));
    if (linkedRow && !linkedDetail) {
      scope = linkedRow.task ? linkedRow.bucket || 'new' : 'errors';
      const kind = linkedRow.task ? 'tasks' : 'errors';
      if(linkedPending && !poolTask){
        if(forms.tasks.elements.taskState)forms.tasks.elements.taskState.value='todo';
        else if(assignmentMode && (linkedRow.bucket || 'new')==='new')forms.tasks.elements.category.value='all';
      }
      forms[kind].elements.namedItem(linkedRow.task ? 'original' : 'identifier').value = linkedRow.original;
      criteria[kind] = new FormData(forms[kind]);
    }
    root.maskedController = {
      suspend() {
        selected.clear();
        clearTimeout(statisticsTimer);
        detail.hidden = true;
        list.hidden = false;
      },
      resume() { selected.clear(); render(); },
      showTodo(account, perspective) {
        role.value = perspective;
        forms.tasks.reset();
        forms.tasks.elements.owner.value = account;
        forms.tasks.elements.category.value = 'all';
        if(forms.tasks.elements.taskState)forms.tasks.elements.taskState.value = 'todo';
        forms.tasks.querySelector('.lead-search-more').open = true;
        criteria.tasks = new FormData(forms.tasks);
        scope = 'new';
        restart();
        (forms.tasks.elements.taskState || forms.tasks.elements.owner).focus();
      }
    };
    render();
    if (linkedDetail) showDetail(linkedRow);
    if (poolTask) refreshDccIntake();
    if (localWorkspace) refreshDccWorklist();
  };
})();
