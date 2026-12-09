(() => {
  const data = window.dccMaskedWorklist;
  const monitoring = window.maskedMonitoring;
  let privacyTimer;
  const params = new URLSearchParams(location.search);
  const local = params.get('dccMode') === 'local';
  const driveScenario = local ? null : params.get('maskedDriveScenario');
  const initialVerification = params.get('maskedVerificationScenario');
  let verificationScenario = ['passed', 'failed', 'timeout'].includes(initialVerification) ? initialVerification : 'sample';
  const providerOutcomes = {
    same: '模拟回传 · 与坐席号码一致',
    different: '模拟回传 · 与坐席号码不一致',
    timeout: '模拟 20 分钟到期无有效回传',
    invalid: '模拟无效号码回传', unrelated: '模拟回传无法关联本任务'
  };
  const maskPhone = phone => phone.slice(0, 3) + '****' + phone.slice(-4);
  const pendingSeatPhones = new WeakMap();

  function waitingForProvider(phone, requestId) {
    const submittedAt = new Date().toISOString();
    const attempt = { status: 'waiting_provider', maskedPhone: maskPhone(phone), requestId, submittedAt,
      deadline: new Date(Date.parse(submittedAt) + 20 * 60 * 1000).toISOString() };
    pendingSeatPhones.set(attempt, phone);
    return attempt;
  }

  function decidePhone(row, attempt, outcome) {
    if (['invalid', 'unrelated'].includes(outcome)) {
      data.recordPlatformPhone(row,{valid:false,adoption:'not_adopted',submissionId:attempt.requestId || attempt.candidateId,reason:outcome === 'invalid' ? '号码格式无效，未采用' : '无法关联本次任务，未采用'});
      return Object.assign(attempt, {
      ignoredReason: outcome === 'invalid' ? '回传号码无效，继续等待有效回传；到期仍可采用已核验候选号。' : '回传无法关联当前任务，未采用；继续原等待窗口。'});
    }
    const seatPhone = pendingSeatPhones.get(attempt) || attempt.demoCandidatePhone;
    if (!mobileNumber.test(seatPhone || '')) return {...attempt, ignoredReason: '未找到已核验的候选号，请核对原提交记录。'};
    const fullNumber = outcome === 'different'
      ? (seatPhone === '19900004599' ? '19900004588' : '19900004599') : seatPhone;
    if (outcome !== 'timeout') data.recordPlatformPhone(row,{valid:true,phone:fullNumber,adoption:'adopted',submissionId:attempt.requestId || attempt.candidateId,reason:'可信且关联本次提交，已采用'});
    data.setConfirmedContact(row, fullNumber);
    return { ...attempt, maskedPhone: maskPhone(fullNumber), status: 'passed',
      source: outcome === 'timeout' ? '坐席填写' : '懂车帝 DCC 回传', ignoredReason: null };
  }

  const needsFormalDispatch = row => ['intent_lead', 'test_drive_lead', 'test_drive'].includes(row.manualFollowup?.visitResult);
  function prepareFormalDispatch(row) {
    if (row.followupVerification?.status !== 'passed' || !needsFormalDispatch(row)) return;
    row.followupDispatch ||= {id: 'DISPATCH-DEMO-' + (row.followupVerification.requestId || row.followupVerification.candidateId || row.id),
      status: 'pending', attempts: 0};
    row.followupComplete = false;
  }
  function completeFromReceipts(row) {
    const confirmed = row.followupVerification?.status === 'passed' && row.followupDispatch?.status === 'confirmed'
      && Boolean(row.followupDispatch.formalLeadId)
      && (row.manualFollowup?.visitResult !== 'test_drive' || Boolean(row.followupDispatch.testDriveOrderId));
    row.followupComplete = Boolean(confirmed);
  }
  function renderFormalDispatch(row) {
    const delivery = row.followupDispatch;
    if (!delivery) return '';
    const labels = {pending:'最终号码已确认，待正式下发', failed:'正式下发失败，任务未完成',
      pending_confirmation:'正式下发结果待核对，任务未完成', confirmed:'正式下发已确认，任务已完成'};
    const buttons = local ? (delivery.status === 'pending_confirmation' ? [['reconcile','核对原下发结果']]
      : delivery.status === 'failed' ? [['retry','按原单重试']] : [])
      : delivery.status === 'pending' ? [['success','模拟正式下发成功'],['fail','模拟下发失败'],['unknown','模拟回执待核对']]
      : delivery.status === 'failed' ? [['retry','按原单重试']]
      : delivery.status === 'pending_confirmation' ? [['reconcile','核对原下发结果']] : [];
    return `<div class="nt-masked-verification" data-formal-dispatch data-tone="${delivery.status === 'confirmed' ? 'success' : 'warning'}" role="status">
      <strong>${safe(labels[delivery.status] || '正式下发待确认')}</strong>
      <p>原下发单 ${safe(delivery.id)} · 最终号码 ${safe(row.followupVerification.maskedPhone)}</p>
      ${delivery.formalLeadId ? `<p>正式线索 ${safe(delivery.formalLeadId)}</p>` : ''}
      ${delivery.reason ? `<p>${safe(delivery.reason)}</p>` : ''}
      <p>${delivery.status === 'confirmed' ? '号码核验与正式下发均已确认。' : '保留原任务，暂停外呼和重复回访提交；结果不明先核对原单。'}</p>
      <div class="nt-form-actions">${buttons.map(([action,label]) => `<button type="button" class="nt-btn nt-btn-default" data-masked-dispatch-action="${action}">${label}</button>`).join('')}</div>
      <p data-formal-dispatch-feedback></p>
    </div>`;
  }

  function renderProviderActions(attempt, hook) {
    return `<p>候选号 ${safe(attempt.maskedPhone)} · 密文比对一致</p>
      <p>等待明文至 ${safe(dateTime(attempt.deadline))}，期间原工单冻结。</p>
      ${attempt.ignoredReason ? `<p>${safe(attempt.ignoredReason)}</p>` : ''}
      <div class="nt-form-actions">${Object.entries(providerOutcomes).map(([outcome, text]) =>
        `<button type="button" class="nt-btn nt-btn-default" ${hook}="${outcome}">${text}</button>`).join('')}</div>`;
  }
  const safe = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
  const known = value => safe(value || '—');
  const mobilePattern = '1[3-9][0-9]{9}';
  const mobileNumber = new RegExp('^' + mobilePattern + '$');
  const mobilePrefixPattern = '1[3-9][0-9]{5}';
  const mobilePrefix = new RegExp('^' + mobilePrefixPattern + '$');
  const mobileDisplayPattern = '1[3-9][0-9] ?[0-9]{4}';
  const phonePrefixDigits = value => String(value || '').replace(/\s/g, '');
  const formatPhonePrefix = value => value.length > 3 ? value.slice(0, 3) + ' ' + value.slice(3) : value;
  const mobileError = '请输入手机号前 7 位，例如 1380000。';
  const originalPhoneTail = row => String(data.phone(row) || '').trim().match(/[0-9]{4}$/)?.[0] || '';
  const missingPhoneTail = '原始掩码号缺少后 4 位，暂时无法提交手机号核验。';
  const formComparisons = new WeakMap();
  const comparisonMessages = {
    passed: '手机号与原线索一致，提交后保存为候选号。',
    failed: '手机号与原线索不匹配，请向客户确认前 7 位。',
    timeout: '暂未确认比对结果，请重试。'
  };

  function compareSeatPhone(form, row, retry = false) {
    const input = form.elements.phonePrefix;
    const phoneTail = originalPhoneTail(row);
    const prefix = phonePrefixDigits(input.value);
    if (input.disabled || !phoneTail || !mobilePrefix.test(prefix)) return null;
    const phone = prefix + phoneTail;
    let attempt = formComparisons.get(form);
    if (attempt?.phone !== phone) {
      // Standalone demo responses model the comparison service. No vendor request is sent.
      const samplePrefix = driveScenario === 'verification-failed' ? '1380001' : '1380000';
      const scenario = verificationScenario === 'sample'
        ? (prefix === samplePrefix ? 'passed' : 'failed') : verificationScenario;
      attempt = {phone, id: 'COMPARE-DEMO-' + ++comparisonSequence, status: scenario};
      formComparisons.set(form, attempt);
    } else if (retry && attempt.status === 'timeout') {
      attempt.status = 'passed';
    }
    const message = form.querySelector('#ntMaskedPhoneComparison');
    message.textContent = comparisonMessages[attempt.status];
    message.classList.toggle('nt-masked-field-error', attempt.status !== 'passed');
    form.querySelector('[data-masked-compare-retry]').hidden = attempt.status !== 'timeout';
    return attempt;
  }

  let comparisonSequence = 0;
  let account = Object.hasOwn(data.agents, params.get('maskedSeat')) ? params.get('maskedSeat') : 'A001';
  let rows = [];
  let token;
  let requestVersion = 0;
  let verificationTimer;
  let loaded = false;
  const queues = {new: '新任务', today: '当日跟进', overdue: '逾期任务', future: '未来任务'};
  const contacts = {
    connected: '正常接通', no_answer: '无人接听', wechat_follow_up: '企微跟进',
    rejected: '客户拒绝', busy: '忙音/秘书台', invalid: '空号'
  };
  const results = {
    callback: '下次回访', return_no_phone: '回访完成（未取得手机号）', candidate: '提交客户手机号核验',
    test_drive: '试驾排程下发', handoff_store: '未取得手机号，转门店跟进'
  };
  const savedResultLabel = result => getReturnVisitResultOptions().find(option=>option.value===result)?.label || results[result] || ({recorded:'记录本次跟进', completed:'回访完成', dispatch_store:'下发门店'})[result];
  const shanghai = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai', dateStyle:'short', timeStyle:'short'});
  const dateTime = value => {
    const time = monitoring.timestamp(value);
    return Number.isFinite(time) ? shanghai.format(time) : '';
  };
  let activeQueue = !local && ['today', 'completed'].includes(params.get('maskedQueue')) ? params.get('maskedQueue') : 'new';
  let selected = '';
  let keyword = '';
  let linkedTask = params.get('maskedTask');
  let outboundToolbar;
  let intentCatalog;
  let demoOpen = false;
  let predictiveExpanded = false;
  let assistantCollapsed = false;
  let assistantTab = 'details';
  let assistantKeyword = '';
  let loading = false;
  let error = '';
  let success = '';
  const predictiveCalls = [];
  const predictiveStatus = {
    queued: '排队中', dialing: '拨号中', waiting_seat: '接通待转坐席', in_call: '坐席通话中',
    ended: '通话已结束', no_answer: '客户未接听', blocked: '拨前拦截', canceled: '已移出队列'
  };
  const predictiveActive = call => ['queued', 'dialing', 'waiting_seat', 'in_call'].includes(call.status);

  const ownedRows = () => (local ? rows : data.demoRows(account)).filter(row => row.owner === account);
  const pendingRows = () => ownedRows().filter(data.pendingFollowup);
  const matchingRows = rows => rows.filter(row => [row.task, row.original, row.name, data.phone(row)]
    .some(value => String(value || '').toLowerCase().includes(keyword.toLowerCase())));
  const privacyLabel = row => data.privacyLabels[data.privacyStatus(row)] || '待取号';
  const privacyDeadline = row => monitoring.timestamp(row.privacy?.expiresAtRaw || row.privacy?.expiresAt);
  const phoneWaiting = row => row?.followupPhoneWait?.status === 'waiting_provider';
  const needsSupervisor = row => Boolean(row?.followupPhoneWait?.needsSupervisor);
  const dialPaused = row => Boolean(phoneWaiting(row) || needsSupervisor(row) || row.testDriveRequest || row.followupVerification && ['waiting_provider', 'passed'].includes(row.followupVerification.status) && !row.followupComplete);
  const canDial = row => !row.followupComplete && !row.testDrive && !dialPaused(row) &&
    data.privacyStatus(row) === 'available' && privacyDeadline(row) > Date.now();
  const missingVerificationResult = row => !row.followupComplete && !row.followupVerification &&
    row.manualFollowup?.result === 'candidate';
  const handoffContacts = new Set(['connected', 'no_answer', 'busy', 'wechat_follow_up']);
  const handoffStore = (row, chosen) => chosen || row.intentionStore || row.store;
  const handoffStatus = {
    pending_confirmation: '门店接单待核对', not_received: '门店确认未接单',
    rejected: '门店接单失败', accepted: '门店已接单'
  };

  function renderStoreHandoff(receipt) {
    const status = receipt.dispatchStatus;
    const action = status === 'pending_confirmation' ? 'reconcile' :
      ['not_received', 'rejected'].includes(status) ? 'retry' : null;
    return `<div class="nt-masked-verification" data-tone="${status === 'accepted' ? 'success' : 'warning'}" role="status">
      <strong>${safe(handoffStatus[status])}</strong>
      <div class="nt-masked-verification-meta"><span>承接门店 ${known(intentCatalog.storeName(receipt.storeId))}</span>
        <span>转派单 ${known(receipt.handoffId)}</span>
        ${receipt.storeTaskId ? `<span>门店任务 ${safe(receipt.storeTaskId)}</span>` : ''}</div>
      <p>${status === 'accepted' ? '抖音门店线索管理继续跟进，总部保留原回访记录。' :
        '总部已停止跟进。门店接单确认后才能接手。'}</p>
      ${action ? `<button type="button" class="nt-btn nt-btn-default" data-masked-handoff-action="${action}">
        ${action === 'reconcile' ? '核对门店接单' : '补发原转派单'}</button><span data-masked-handoff-feedback></span>` : ''}
    </div>`;
  }

  function predictiveEligibility(row) {
    return row && canDial(row) && Boolean(row.privacy?.number) && !missingVerificationResult(row)
      && (!row.followupVerification || row.followupVerification.status === 'failed');
  }

  const awaitingPredictiveVisit = call => !call.linked && ['ended', 'no_answer'].includes(call.status);
  const predictiveVisitContacts = call => call.status === 'ended' ? ['connected', 'rejected'] : ['no_answer'];

  function renderPredictiveQueue(current) {
    const calls = predictiveCalls.filter(call => call.seat === account);
    const latest = calls.findLast(call => call.taskId === current?.id);
    const displayed = calls.filter(call => predictiveActive(call) || call === latest);
    const enqueue = predictiveEligibility(current) && (!latest || (!predictiveActive(latest) && !awaitingPredictiveVisit(latest)));
    const actions = {
      queued: [['dial', '模拟出队拨号'], ['cancel', '移出队列']],
      dialing: [['connected', '模拟客户接通'], ['no_answer', '模拟未接听']],
      waiting_seat: [['handoff', '转当前坐席']],
      in_call: [['hangup', '结束通话']]
    };
    return `${current && !current.followupComplete ? `<button type="button" class="nt-page-action" data-masked-predictive="enqueue" ${enqueue ? '' : 'disabled'}>将当前任务加入预测队列</button>` : ''}
      ${displayed.length ? `<ul class="nt-masked-predictive-list">${displayed.map(call => `<li>
        <div><strong>${safe(call.task)}</strong><span class="sd-tag sd-tag-info">${predictiveStatus[call.status]}</span></div>
        ${call.recordId ? `<p>话单 ${safe(call.recordId)}${call.linked ? ' · 已关联回访' : awaitingPredictiveVisit(call) ? ' · 待提交回访' : ''}</p>` : ''}
        ${call.reason ? `<p>${safe(call.reason.replaceAll('隐私号', '虚拟号'))}</p>` : ''}
        <div>${(actions[call.status] || []).map(([action, label]) =>
          `<button type="button" class="nt-page-action" data-masked-predictive="${action}" data-call="${call.id}">${label}</button>`).join('')}</div>
      </li>`).join('')}</ul>` : '<p>暂无预测外呼记录。</p>'}`;
  }

  function predictivePanel(row) {
    const activeCount = activePredictiveCount();
    return `<section class="nt-masked-section nt-masked-predictive" aria-label="人工预测外呼">
      <details data-predictive-details ${predictiveExpanded || activeCount ? 'open' : ''}>
        <summary><strong>人工预测外呼</strong><span class="sd-tag sd-tag-info">演示</span>
          <span class="sd-tag sd-tag-warning" data-predictive-count ${activeCount ? '' : 'hidden'}>${activeCount} 通处理中</span></summary>
        <div data-predictive-queue>${renderPredictiveQueue(row)}</div>
      </details><p role="status" data-predictive-status></p></section>`;
  }

  const activePredictiveCount = () => predictiveCalls.filter(call => call.seat === account && predictiveActive(call)).length;

  function advancePredictive(action, id, current) {
    const call = predictiveCalls.find(item => item.id === Number(id) && item.seat === account);
    const engaged = predictiveCalls.some(item => item.seat === account && predictiveActive(item) && item.status !== 'queued');
    if (action === 'enqueue' && predictiveEligibility(current)) {
      const existing = predictiveCalls.filter(item => item.taskId === current.id);
      if (!existing.some(predictiveActive) && !existing.some(awaitingPredictiveVisit)) {
        predictiveCalls.push({id: predictiveCalls.length + 1, taskId: current.id, task: current.task, seat: account, status: 'queued'});
        return '已加入预测队列。';
      }
    }
    if (call?.status === 'queued' && action === 'cancel') call.status = 'canceled';
    if (call?.status === 'queued' && action === 'dial') {
      if (engaged) return '当前坐席还有一通预测外呼待处理。';
      const row = ownedRows().find(item => item.id === call.taskId);
      if (!predictiveEligibility(row)) {
        call.status = 'blocked';
        call.reason = '任务或虚拟号当前不可拨，未发起外呼。';
        return call.reason;
      }
      call.status = 'dialing';
      call.recordId = `DEMO-PRED-${String(call.id).padStart(4, '0')}`;
    }
    if (call?.status === 'dialing' && action === 'connected') call.status = 'waiting_seat';
    if (call?.status === 'dialing' && action === 'no_answer') call.status = 'no_answer';
    if (call?.status === 'waiting_seat' && action === 'handoff') {
      if (!pendingRows().some(row => row.id === call.taskId)) {
        call.status = 'canceled';
        call.reason = '原任务已不在当前坐席的待跟进列表，未转接。';
        return call.reason;
      }
      call.status = 'in_call';
    }
    if (call?.status === 'in_call' && action === 'hangup') call.status = 'ended';
    return call ? predictiveStatus[call.status] : '';
  }

  function queueFor(row) {
    if (row.followupComplete) return 'completed';
    if (row.testDriveRequest) return 'today';
    const plan = row.manualFollowup?.nextVisitAt;
    if (plan && monitoring.timestamp(plan) <= Date.now()) return 'overdue';
    const plannedDay = dateTime(plan).slice(0, 10);
    const today = dateTime(Date.now()).slice(0, 10);
    if (plannedDay) {
      if (plannedDay < today) return 'overdue';
      if (plannedDay > today) return 'future';
      return 'today';
    }
    return row.manualFollowup || row.followupVerification ? 'today' : 'new';
  }

  function renderQueues(pending) {
    return `<div class="nt-queue-group nt-group-normal" aria-label="掩码任务队列">
      ${Object.entries(queues).map(([key,label]) => `<div class="nt-queue-block"><button type="button"
        data-nt-masked-queue="${key}" class="nt-queue-header ${activeQueue === key ? 'active' : ''}"
        aria-pressed="${activeQueue === key}"><span class="nt-queue-name">${label}</span>
        <span class="nt-queue-count">${pending.filter(row => queueFor(row) === key).length}</span></button></div>`).join('')}
    </div>`;
  }

  function currentIntent(row) {
    return {carSeriesId: row.series || null, storeId: row.intentionStore || null, ...row.manualFollowup?.intent};
  }

  function seriesLabel(code, row) {
    if (row?.series === code && row.intentSeriesName) return row.intentSeriesName;
    return ({'DEMO-NEV-01': '新能源车系 A（演示）', 'DEMO-NEV-02': '新能源车系 B（演示）'})[code] || code;
  }

  const demoNewEnergySeries = new Set(['DEMO-NEV-01', 'DEMO-NEV-02', 'N6', 'N7', 'NX8', 'ARIYA艾睿雅']);
  const demoDriveVehicles = {
    'DLR-GD-GZ-001': {'DEMO-NEV-01': ['01', '02'], N6: ['06'], N7: ['07']},
    'B0139': {N7: ['03']},
    'G2973': {N7: ['01']}
  };
  const schedulingContacts = ['connected','wechat_follow_up'];
  const demoDriveSlots = ['10:00–11:00', '14:00–15:00', '16:00–17:00'];
  const driveDates = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Shanghai', dateStyle: 'short'});

  function driveInventory(series, store) {
    const fleet = demoDriveVehicles[store]?.[series] || [];
    if (!fleet.length) return [];
    const firstDay = Date.parse(driveDates.format(Date.now()) + 'T00:00:00+08:00');
    return [1, 2, 3].map((offset, index) => ({
      date: driveDates.format(firstDay + offset * 86400000),
      slots: demoDriveSlots.map((period, slotIndex) => ({
        period, past:slotIndex===2, full:index===1, cars:fleet.slice(0, slotIndex === 0 ? 1 : fleet.length)
      }))
    }));
  }

  const ordinaryBookings = new Map();
  const bookingContacts = new WeakMap();

  function hasCustomerConflict(task, phone, date, period) {
    if (!phone) return false;
    const scheduled = [...ordinaryBookings.keys(),
      ...Object.keys(data.agents).flatMap(agent=>data.demoRows(agent))];
    return scheduled.some(other=>{
      if (other === task || bookingContacts.get(other) !== phone) return false;
      const booking = other.testDriveBooking || other.testDrive || other.testDriveRequest?.booking;
      return booking?.date === date && booking.period === period;
    });
  }

  const getSlot = (series, store, day, period) => driveInventory(series, store)
    .find(item=>item.date===day)?.slots.find(item=>item.period===period);

  function availableCars(series, store, day, period) {
    const slot = getSlot(series,store,day,period);
    if (!slot || slot.past || slot.full) return [];
    const demoTasks = Object.keys(data.agents).flatMap(agent => data.demoRows(agent));
    const bookings = [...ordinaryBookings.values(), ...demoTasks.map(row =>
      row.testDrive || (row.testDriveRequest?.stage === 'receipt' ? row.testDriveRequest.booking : null))];
    return slot.cars.filter(car => !bookings.some(booking =>
      booking?.series === series && booking.store === store && booking.date === day &&
        booking.period === period && booking.car === car));
  }

  function validDriveCar(series, store, day, period, car) {
    const slot = getSlot(series,store,day,period);
    return Boolean(slot && !slot.past && slot.cars.includes(car));
  }

  function renderDriveDetails(booking) {
    return [booking.id, booking.seriesName, booking.storeName, booking.date, booking.period, '试驾车 ' + booking.car,
      '联系手机号 ' + booking.maskedPhone]
      .map(safe).join(' · ');
  }

  function renderDriveFields() {
    return `<fieldset class="nt-masked-drive nt-form-item-wide" data-masked-drive hidden disabled>
      <legend>试驾排程 <span>联友接口模拟</span></legend>
      <p data-drive-status role="status">请先选择当前意向专营店。</p>
      <div class="nt-form-grid">
        <label class="nt-form-item" for="ntDriveDate">预约日期<select class="nt-form-ctl nt-input" id="ntDriveDate" name="driveDate" required></select></label>
        <label class="nt-form-item" for="ntDrivePeriod">排程时间段<select class="nt-form-ctl nt-input" id="ntDrivePeriod" name="drivePeriod" required></select></label>
        <label class="nt-form-item" for="ntDriveCar">试驾车<select class="nt-form-ctl nt-input" id="ntDriveCar" name="driveCar" required></select></label>
      </div>
      <button type="button" class="nt-btn nt-btn-default nt-drive-records" data-drive-records disabled>查看试驾记录</button>
    </fieldset>`;
  }

  function syncDrive(form, row, ordinary = false) {
    const {carSeriesId, storeId, result, contactStatus, driveDate, drivePeriod, driveCar} = form.elements;
    const option = result.querySelector('[value="test_drive"]');
    const eligible = (ordinary || !local && !row.testDrive) && demoNewEnergySeries.has(carSeriesId.value);
    if (option) option.disabled = !eligible || !schedulingContacts.includes(contactStatus.value);
    if (option?.disabled && result.value === 'test_drive') result.value = '';
    const section = form.querySelector('[data-masked-drive]');
    section.hidden = section.disabled = result.value !== 'test_drive';
    if (section.hidden) {
      delete section.dataset.selection;
      return;
    }

    const selection = [carSeriesId.value, storeId.value].join('|');
    const reset = selection !== section.dataset.selection;
    section.dataset.selection = selection;
    const inventory = driveInventory(carSeriesId.value, storeId.value);
    const refresh = (select, placeholder, options, clear = reset) => {
      const previousValue = clear ? '' : select.value;
      select.replaceChildren(new Option(placeholder, ''), ...options);
      select.value = [...select.options].some(item => item.value === previousValue && !item.disabled) ? previousValue : '';
      select.disabled = options.length === 0;
    };
    refresh(driveDate, '请选择预约日期', inventory.map(day => new Option(day.date, day.date)));
    const dateChanged = section.dataset.date !== driveDate.value;
    section.dataset.date = driveDate.value;
    const day = inventory.find(item => item.date === driveDate.value);
    const carsFor = period => {
      const slot = day?.slots.find(item=>item.period===period);
      if (!slot || slot.past) return [];
      const available = availableCars(carSeriesId.value, storeId.value, driveDate.value, period);
      return (available.length ? available : slot.cars)
        .filter(car => section.dataset.conflict !== driveResourceKey(carSeriesId.value, storeId.value, driveDate.value, period, car));
    };
    refresh(drivePeriod, '请选择时间段', (day?.slots || []).map(({period,past}) => {
      const count = availableCars(carSeriesId.value, storeId.value, driveDate.value, period).length;
      const slot = new Option(period + (past ? ' · 已过' : count ? ' · ' + count + ' 辆可约' : ' · 已满'), period);
      slot.disabled = past;
      return slot;
    }), reset || dateChanged);
    const periodChanged = section.dataset.period !== drivePeriod.value;
    section.dataset.period = drivePeriod.value;
    refresh(driveCar, '请选择试驾车', carsFor(drivePeriod.value).map(car => new Option('试驾车 ' + car, car)),
      reset || dateChanged || periodChanged);
    section.querySelector('[data-drive-records]').disabled = !day;
    section.querySelector('[data-drive-status]').textContent = !storeId.value ? '请先选择当前意向专营店。' :
      !inventory.length ? '这个门店暂无该车系的试驾排程。可更换门店，或选择下次回访。' :
      day && !day.slots.some(({period}) => availableCars(carSeriesId.value,storeId.value,driveDate.value,period).length) ? '当天已约满，仍可选择时段，提交时会提示冲突。' :
      '按客户确认的门店和车系选择日期、时间段与试驾车。';
    if (reset && storeId.value && !inventory.length) showDriveWarning(form, '专营店暂无可预约试驾车辆。', 'store');
  }

  function renderOrdinaryDrive(task, fields) {
    if (task.testDriveBooking) return `<p class="nt-form-item-wide nt-visit-saved" role="status">试驾排程已下发 · ${renderDriveDetails(task.testDriveBooking)}</p>`;
    if (!schedulingContacts.includes(fields.contactStatus) || !demoNewEnergySeries.has(fields.intentCar)) {
      return '<p class="nt-form-item-wide nt-masked-feedback">试驾排程下发需正常接通或通过企微跟进，并确认新能源车系。</p>';
    }
    return `<form class="nt-form-item-wide" data-ordinary-drive>
      <input type="hidden" name="contactStatus" value="${safe(fields.contactStatus)}">
      <input type="hidden" name="carSeriesId" value="${safe(fields.intentCar)}">
      <input type="hidden" name="storeId" value="${safe(fields.intentStore || '')}">
      <select name="result" hidden><option value="test_drive">试驾排程下发</option></select>
      ${renderDriveFields()}
    </form>`;
  }

  function bindOrdinaryDrive(form, task, catalog) {
    intentCatalog = catalog;
    const fields = task.formData;
    const names = ['driveDate', 'drivePeriod', 'driveCar'];
    const saved = names.map(name=>fields[name]);
    syncDrive(form, task, true);
    for (const [index, name] of names.entries()) {
      form.elements[name].value = saved[index] || '';
      syncDrive(form, task, true);
    }
    form.onchange = () => {
      syncDrive(form, task, true);
      for (const name of names) fields[name] = form.elements[name].value;
    };
    form.onsubmit = event => event.preventDefault();
    form.querySelector('[data-drive-records]').onclick = () => showDriveRecords(form);
  }

  function confirmOrdinaryDrive(task, fields, proceed, cancel) {
    const args = [fields.intentCar,fields.intentStore,fields.driveDate,fields.drivePeriod,fields.driveCar];
    const form = document.querySelector('[data-ordinary-drive]');
    if (!form || task.testDriveBooking || !validDriveCar(...args)) return false;
    const duplicate = hasCustomerConflict(task,task.phone,fields.driveDate,fields.drivePeriod);
    const full = !availableCars(...args.slice(0,4)).includes(fields.driveCar);
    if (!duplicate && !full) return false;
    const message = duplicate ? '这个联系电话在同一时段已有预约。' : '所选时段或车辆已满。';
    openDriveDialog(form, '试驾记录', `<p>${message}请确认是否继续提交。</p>`,
      '<button class="nt-btn nt-btn-default" value="edit" autofocus>去修改</button><button class="nt-btn nt-btn-primary" value="proceed">继续提交</button>',
      action=>action==='proceed' ? proceed() : cancel());
    return true;
  }

  function bookOrdinaryDrive(task, fields, allowFull) {
    if (task.testDriveBooking) return task.testDriveBooking;
    const {intentCar:series, intentStore:store, driveDate:date, drivePeriod:period, driveCar:car} = fields;
    if (!schedulingContacts.includes(fields.contactStatus) || !demoNewEnergySeries.has(series)) {
      throw new Error('试驾排程下发需正常接通或通过企微跟进，并确认新能源车系。');
    }
    const conflict = !availableCars(series,store,date,period).includes(car) || hasCustomerConflict(task,task.phone,date,period);
    if (!validDriveCar(series, store, date, period, car) || !allowFull && conflict) {
      throw new Error('请选择仍可预约的门店、日期、时间段和试驾车。');
    }
    const booking = {id:'TD-DEMO-'+task.id, series, store, date, period, car,
      seriesName:series, storeName:intentCatalog.storeName(store), maskedPhone:maskPhone(task.phone)};
    ordinaryBookings.set(task, booking);
    bookingContacts.set(task, task.phone);
    task.testDriveBooking = booking;
    return booking;
  }

  function openDriveDialog(form, title, content, actions, onClose) {
    const dialog = document.createElement('dialog');
    dialog.className = 'nt-drive-dialog';
    dialog.setAttribute('aria-labelledby', 'ntDriveDialogTitle');
    dialog.innerHTML = `<form method="dialog">
      <header><h2 id="ntDriveDialogTitle">${safe(title)}</h2><button aria-label="关闭" value="close">×</button></header>
      <div class="nt-drive-dialog-body">${content}</div>
      <footer>${actions}</footer>
    </form>`;
    form.after(dialog);
    dialog.addEventListener('close', () => {
      const action = dialog.returnValue;
      dialog.remove();
      onClose?.(action);
    }, {once: true});
    dialog.showModal();
    return dialog;
  }

  function showDriveWarning(form, message, field, proceed) {
    openDriveDialog(form, '温馨提示', `<p>${safe(message)}</p>`, `
      <button class="nt-btn nt-btn-default" value="edit" autofocus>去修改</button>
      ${proceed ? '<button class="nt-btn nt-btn-primary" value="proceed">继续提交</button>' : ''}
    `, action => {
      if (action === 'proceed') proceed();
      if (action === 'edit') {
        const target = field === 'store' ? form.querySelector('[data-masked-store-picker]') || form.closest('#ntVisitForm')?.querySelector('[data-action="open-store-picker"]') : form.elements[field];
        target?.focus();
      }
    });
  }

  function showDriveRecords(form) {
    const {storeId, carSeriesId, driveDate, driveCar} = form.elements;
    const cars = demoDriveVehicles[storeId.value]?.[carSeriesId.value] || [];
    const mockRecords = [
      ['09:30–10:00', '已逾期', '门店创建'],
      ['10:30–11:00', '待试驾', '总部创建 · 待确认'],
      ['11:30–12:00', '待试驾', '总部创建']
    ];
    const dialog = openDriveDialog(form, '试驾记录', `
      <p>${safe(intentCatalog.storeName(storeId.value))} · ${safe(driveDate.value)} · 模拟记录</p>
      <label for="ntDriveRecordCar">试驾车辆</label>
      <select class="nt-input" id="ntDriveRecordCar">${cars.map(car =>
        `<option value="${safe(car)}" ${driveCar.value === car ? 'selected' : ''}>试驾车 ${safe(car)}</option>`).join('')}</select>
      <ol class="nt-drive-record-list" aria-label="车辆排程时间轴"></ol>
    `, '<button class="nt-btn nt-btn-default" value="close">关闭记录</button>');
    const select = dialog.querySelector('select');
    const list = dialog.querySelector('ol');
    const refresh = () => {
      const entries = select.value === cars[0] ? mockRecords : mockRecords.slice(2);
      list.innerHTML = entries.map(([period, status, source]) => `<li><time>${period}</time>
        <span>${source}</span><strong data-status="${status}">${status}</strong></li>`).join('');
    };
    select.addEventListener('change', refresh);
    refresh();
  }

  function driveResourceKey(...fields) {
    return fields.join('|');
  }

  function renderDriveProgress(row) {
    const request = row.testDriveRequest;
    if (request) {
      if (request.stage === 'waiting_provider') {
        return `<div class="nt-masked-verification" data-tone="warning" role="status">
          <strong>试驾申请已保存 · 等待明文回传</strong>
          ${renderProviderActions(request.verification, 'data-drive-action')}
        </div>`;
      }
      const [label, message, action, button] = {
        dispatch: ['手机号已核验，待正式下发', '手机号和本次排程信息将一起交接入平台。', 'dispatch', '模拟接入平台下发'],
        receipt: ['正式线索已下发，试驾回执待核对', '保留原申请，先核对试驾排程工单。', 'check', '核对预约结果']
      }[request.stage];
      return `<div class="nt-masked-verification" data-tone="warning" role="status">
        <strong>${label}</strong>
        <p>${safe(request.dispatchError || message)} 原申请 ${safe(request.id)} · ${safe(request.booking.maskedPhone)}</p>
        ${request.verification?.source ? `<p>最终号码来源 ${safe(request.verification.source)}</p>` : ''}
        ${request.formalLeadId ? `<p>正式线索 ${safe(request.formalLeadId)}</p>` : ''}
        <button type="button" class="nt-btn nt-btn-default" data-drive-action="${action}">${request.dispatchError ? '按原申请重试正式下发' : button}</button>
      </div>`;
    }
    if (!row.testDrive) return '';
    const pending = row.testDrive.syncStatus === 'pending';
    return `<div class="nt-masked-verification" data-drive-progress data-tone="${pending ? 'warning' : 'success'}" role="status" tabindex="-1">
      <strong>已预约试驾（演示）</strong>
      <p>${renderDriveDetails(row.testDrive)}</p>
      <p>正式线索 ${safe(row.testDrive.formalLeadId)} · 原掩码工单已完成</p>
      <p>${pending ? '联友已建单，回访同步待处理。' : '回访已同步（演示）。'}</p>
      ${pending ? '<button type="button" class="nt-btn nt-btn-default" data-drive-action="sync">重试回访同步</button>' : ''}
    </div>`;
  }

  function saveDriveVisit(row, booking, visit) {
    if (row.testDriveRequest?.verification?.status !== 'passed' || !booking.formalLeadId || !booking.id) return;
    row.followupDispatch = {...row.followupDispatch, id: row.testDriveRequest.id, status:'confirmed',
      formalLeadId: booking.formalLeadId, testDriveOrderId: booking.id};
    row.testDrive = booking;
    row.followupVerification = row.testDriveRequest.verification;
    row.followupComplete = true;
    const previousRecords = row.manualFollowupHistory || (row.manualFollowup ? [row.manualFollowup] : []);
    row.manualFollowup = { ...visit, testDrive: booking };
    row.manualFollowupHistory = [row.manualFollowup, ...previousRecords].slice(0, 30);
    const call = predictiveCalls.find(item => item.recordId === visit.predictiveRecordId && item.taskId === row.id);
    if (call) call.linked = true;
  }

  function advanceDriveRequest(row, action) {
    const request = row.testDriveRequest;
    if (!request) return false;
    if (request.stage === 'waiting_provider' && Object.hasOwn(providerOutcomes, action)) {
      request.verification = decidePhone(row, request.verification, action);
      if (request.verification.status !== 'passed') return true;
      request.booking.maskedPhone = request.verification.maskedPhone;
      row.followupDispatch = {id:request.id, status:'pending', attempts:0};
      request.stage = 'dispatch';
      return true;
    }
    if (request.stage === 'dispatch' && action === 'dispatch') {
      row.followupDispatch.attempts += 1;
      if (driveScenario === 'dispatch-failed' && row.followupDispatch.attempts === 1) {
        row.followupDispatch.status = 'failed';
        request.dispatchError = '模拟正式下发失败，原任务未完成。可按原申请重试。';
        return true;
      }
      delete request.dispatchError;
      request.formalLeadId = 'LEAD-DRIVE-DEMO-' + row.id;
      row.followupDispatch.formalLeadId = request.formalLeadId;
      if (driveScenario === 'timeout') {
        row.followupDispatch.status = 'pending_confirmation';
        request.stage = 'receipt';
        return true;
      }
    } else if (request.stage !== 'receipt' || action !== 'check') {
      return false;
    }
    saveDriveVisit(row, {...request.booking, id: 'TD-DEMO-' + row.id, formalLeadId: request.formalLeadId}, request.visit);
    delete row.testDriveRequest;
    return true;
  }

  function renderIntentField(name, label, selected, choices) {
    if (selected && !choices.has(selected)) choices.set(selected, selected);
    return `<div class="nt-form-item"><label for="ntMaskedIntent-${name}">${label}</label>
      <select id="ntMaskedIntent-${name}" name="${name}" class="nt-form-ctl nt-input">
        <option value="">暂未确认</option>
        ${[...choices].map(([code, text]) => `<option value="${safe(code)}" ${code === selected ? 'selected' : ''}>${safe(text)}</option>`).join('')}
      </select></div>`;
  }

  function renderFollowupForm(row) {
    const phoneTail = originalPhoneTail(row);
    const verification = row.followupVerification;
    const visit = row.manualFollowup;
    const callbackOverdue = queueFor(row) === 'overdue';
    const handoff = row.noPhoneReturn?.kind === 'store_handoff' ? row.noPhoneReturn : null;
    const locked = phoneWaiting(row) || needsSupervisor(row) || row.followupComplete || row.testDriveRequest || row.testDrive ||
      verification && verification.status !== 'failed';
    const intent = currentIntent(row);
    const series = new Map(intentCatalog.series.map(code => [code, code]));
    for (const code of ['DEMO-NEV-01', 'DEMO-NEV-02']) series.set(code, seriesLabel(code, row));
    const options = values => values.map(({value,label}) =>
      `<option value="${safe(value)}">${safe(label)}</option>`).join('');
    const savedFields = visit?.fields || {};
    const field = (name,label,choices) => `<div class="nt-form-item"><label for="ntMasked-${name}">${label}</label>
      <select class="nt-form-ctl nt-input" id="ntMasked-${name}" data-visit-field="${name}">
        <option value="">请选择</option>${choices.map(item=> {
          const {value,label} = typeof item === 'string' ? {value:item,label:item} : item;
          return `<option value="${safe(value)}" ${(savedFields[name] || row[name]) === value ? 'selected' : ''}>${safe(label)}</option>`;
        }).join('')}
      </select></div>`;
    const contactOptions = intentCatalog.contactStatusOptions;
    return `<section class="nt-section nt-visit-form-section nt-masked-visit" aria-label="回访提交">
      <div class="nt-section-header static"><span class="nt-section-title">回访提交</span>
        <span class="nt-masked-result">${handoff ? handoffStatus[handoff.dispatchStatus] : row.testDriveRequest ? '原工单已冻结' : row.followupDispatch && !row.followupComplete ? '待交接确认' : verification || missingVerificationResult(row) ? '手机号核验' : row.followupComplete ? '已完成' : '待提交'}</span></div>
      <div class="nt-section-body">
        ${visit?.nextVisitAt ? `<p class="nt-visit-saved nt-masked-current-plan" data-masked-callback-plan${callbackOverdue ? ' data-overdue' : ''} role="status">
          <strong>${callbackOverdue ? '回访逾期' : '当前预约'}</strong><time datetime="${safe(visit.nextVisitAt)}">${safe(dateTime(visit.nextVisitAt))}</time>
        </p>` : ''}
        ${renderPhoneWait(row)}
        ${handoff ? renderStoreHandoff(handoff) : verification ? renderVerificationProgress(row) : missingVerificationResult(row)
          ? '<p class="nt-masked-verification" data-tone="warning" role="status">历史提交缺少核验记录，请核对原回访和提交记录。</p>' : row.noPhoneReturn
          ? `<p class="nt-visit-saved">${row.noPhoneReturn.doNotContact ? '已退回临时池，保留客户拒绝继续联系的限制。' : '未取得手机号，已退回临时池。'}</p>` : ''}
        ${renderDriveProgress(row)}
        ${locked ? '' : `<form class="nt-masked-submit">
          <div class="nt-form-grid">
            <div class="nt-form-item"><label for="ntMaskedContact">接触状态</label>
              <select id="ntMaskedContact" name="contactStatus" class="nt-form-ctl nt-input" required>
                <option value="">请选择接触状态</option>${options(contactOptions)}</select></div>
            <div class="nt-form-item" data-masked-field="phone">
              <label for="ntMaskedCustomerPhone">客户提供的手机号<span id="ntMaskedPhoneRequirement">（选填）</span></label>
              <div class="nt-masked-phone-entry">
                <input class="nt-form-ctl nt-input" id="ntMaskedCustomerPhone" name="phonePrefix" type="tel" inputmode="numeric"
                  autocomplete="off" maxlength="8" pattern="${mobileDisplayPattern}" aria-describedby="ntMaskedPhoneEntryHint ntMaskedPhoneTail ntMaskedMobileError${local ? '' : ' ntMaskedPhoneComparison'}"
                  placeholder="___ ____">
                <span class="nt-masked-phone-tail" id="ntMaskedPhoneTail" aria-label="固定后4位 ${safe(phoneTail || '缺失')}">${safe(phoneTail || '—')}</span>
                <svg class="nt-masked-phone-lock" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v3"/></svg>
              </div>
              <p id="ntMaskedPhoneEntryHint" class="nt-masked-phone-entry-hint">后4位已带入，只需填写前7位</p>
              ${phoneTail ? '' : `<p class="nt-masked-field-error">${missingPhoneTail}</p>`}
              <p id="ntMaskedDrivePhoneHint" class="nt-masked-drive-phone-hint" hidden>请填写客户确认的真实手机号，用于试驾预约联系。</p>
              <p id="ntMaskedMobileError" class="nt-masked-field-error" aria-live="polite" hidden></p>
              ${local ? '' : `<p id="ntMaskedPhoneComparison" aria-live="polite"></p>
              <button type="button" class="nt-btn nt-btn-default" data-masked-compare-retry hidden>重试比对</button>`}</div>
            ${field('gender','性别',intentCatalog.genderOptions)}
            <div class="nt-form-item"><label for="ntMaskedResult">回访结果</label>
              <select id="ntMaskedResult" name="result" class="nt-form-ctl nt-input" required>
                <option value="">请选择回访结果</option>${options(getReturnVisitResultOptions())}</select></div>
            ${field('intentLevel','意向级别',intentCatalog.intentLevelOptions)}
            <div class="nt-form-item"><label for="ntMaskedAltPhone">备用电话</label><input class="nt-form-ctl nt-input" id="ntMaskedAltPhone" type="tel" maxlength="11" data-visit-field="altPhone" value="${safe(savedFields.altPhone || '')}"></div>
            <div class="nt-form-item nt-form-item-plain"><label>上次回访时间</label>
              <div class="nt-form-ctl nt-plain">${known(dateTime(visit?.visitedAt))}</div></div>
            <div class="nt-form-item" data-masked-field="nextVisitAt" hidden>
              <label for="ntMaskedNextVisit">下次回访时间</label>
              <input type="datetime-local" class="nt-form-ctl nt-input" id="ntMaskedNextVisit" name="nextVisitAt"></div>
            ${renderIntentField('carSeriesId', '意向车辆', intent.carSeriesId, series)}
            <div class="nt-form-item">
              <label for="ntMaskedIntentStore">意向门店</label>
              <input type="hidden" name="storeId" value="${safe(intent.storeId)}">
              <button type="button" id="ntMaskedIntentStore" class="nt-form-ctl nt-select-nav" data-masked-store-picker aria-haspopup="dialog">
                <span class="nt-select-value ${intent.storeId ? '' : 'placeholder'}">${safe(intentCatalog.storeName(intent.storeId) || '请选择意向门店')}</span>
                <span class="nt-select-arrow-r" aria-hidden="true">›</span>
              </button>
            </div>
            ${field('purchaseType','购车方式',intentCatalog.purchaseTypeOptions)}
            ${field('planBuyTime','计划购买时间',intentCatalog.planBuyTimeOptions)}
            ${field('wecomStatus','添加企微',intentCatalog.addWecomOptions)}
            <div class="nt-form-item" data-masked-arrival><label for="ntMaskedArrival">预计到店时间</label>
              <input type="datetime-local" class="nt-form-ctl nt-input" id="ntMaskedArrival" data-visit-field="expectStoreTime" disabled></div>
            <div class="nt-form-item" data-masked-reason><label for="ntMaskedReason">结果原因</label>
              <select class="nt-form-ctl nt-input" id="ntMaskedReason" data-visit-field="resultReason"></select></div>
            <div class="nt-form-item" data-masked-abnormal hidden><label for="ntMaskedAbnormal">异常原因</label>
              <select class="nt-form-ctl nt-input" id="ntMaskedAbnormal" data-visit-field="abnormalReason"></select></div>
            <div class="nt-form-item" data-masked-competitor hidden><label for="ntMaskedCompetitor">战败车型</label>
              <input class="nt-form-ctl nt-input" id="ntMaskedCompetitor" data-visit-field="competitorCar" placeholder="请输入竞品品牌和车型"></div>
            ${renderDriveFields()}
            <div class="nt-form-item nt-form-item-wide"><label for="ntMaskedVisitNote">回访描述</label>
              <textarea id="ntMaskedVisitNote" class="nt-form-ctl nt-textarea" name="note" rows="3" maxlength="100"
                placeholder="填写本次沟通内容和约定事项"></textarea></div>
            <div class="nt-form-item nt-form-item-wide"><label for="ntMaskedRemark">备注信息</label>
              <textarea class="nt-form-ctl nt-textarea" id="ntMaskedRemark" data-visit-field="remark" rows="2" maxlength="100"></textarea></div>
            <div class="nt-form-item-wide nt-masked-visit-actions">
              <button type="button" class="nt-btn nt-btn-default" data-masked-visit-action="handoff_store" aria-pressed="false">未取得手机号，转门店跟进</button>
            </div>
            <div class="nt-form-item-wide" data-masked-return-restriction hidden><label><input type="checkbox" name="doNotContact" disabled> 客户明确要求停止后续联系</label></div>
          </div>
          <p class="nt-masked-return-note" data-nt-masked-return-note hidden>请写明客户要求停止联系的经过。临时池接收后，总部停止跟进，任务不转派门店。</p>
          <p class="nt-masked-return-note" data-masked-handoff-note hidden></p>
          <p class="nt-masked-feedback" role="status" data-nt-masked-submit-status></p>
          <div class="nt-form-actions"><button class="nt-btn nt-btn-primary" type="submit">回访提交</button></div>
        </form>`}
      </div>
    </section>`;
  }

  function renderPhoneWait(row) {
    const wait = row.followupPhoneWait;
    if (!wait || wait.status === 'provider_confirmed' || row.followupVerification) return '';
    const waiting = wait.status === 'waiting_provider';
    return `<div class="nt-masked-verification" data-phone-wait data-tone="warning" role="status">
      <strong>${waiting ? '等待明文手机号' : wait.needsSupervisor ? '原坐席无法承接，待组长处理' : wait.resolvedBy || wait.resumeState === 'reassigned' ? '已转派，待继续跟进' : '已恢复原坐席跟进'}</strong>
      <p>${!waiting && (wait.resolvedBy || wait.resumeState === 'reassigned') ? '组长已指定可承接坐席，请继续原任务跟进。' : waiting ? `未填写客户手机号，等待有效回传至 ${safe(dateTime(wait.deadline))}。等待期间暂停拨打与重复回访提交。` : safe(wait.reason || data.phoneWaitReason)}</p>
      <p>责任坐席 ${safe(data.agents[row.owner] || row.owner)}（${safe(row.owner)}） · 本次回访、下发意向和门店车系已保留；任务未完成。</p>
      ${wait.needsSupervisor ? '<p>原坐席无法承接，请组长在「抖音掩码留资待跟进」中转派，转派前保留原归属。</p>' : ''}
      ${waiting && !local ? `<div class="nt-form-actions">
        <button type="button" class="nt-btn nt-btn-default" data-phone-wait-action="valid">模拟可信有效回传</button>
        <button type="button" class="nt-btn nt-btn-default" data-phone-wait-action="invalid">模拟无效回传</button>
        <button type="button" class="nt-btn nt-btn-default" data-phone-wait-action="unrelated">模拟无法关联的回传</button>
        <button type="button" class="nt-btn nt-btn-default" data-phone-wait-action="timeout">模拟20分钟到期</button>
        <button type="button" class="nt-btn nt-btn-default" data-phone-wait-action="unavailable">模拟原坐席无法承接并到期</button>
      </div>` : ''}
      ${wait.ignoredReason ? `<p>${safe(wait.ignoredReason)}</p>` : ''}
      <p>本次提交 ${safe(wait.submissionId || wait.id)}</p>
    </div>`;
  }

  function verificationLabel(verification) {
    if (!verification) return '待提交';
    if (verification.status === 'passed') {
      return '最终号码已确认';
    }
    return {waiting_provider:'候选已保存，等待明文', pending:'已提交，核验中', timed_out:'核验超时待确认', failed:'核验未通过'}[verification.status] || '待核验';
  }

  function verificationTone(verification) {
    if (verification.status === 'passed') return 'success';
    if (verification.status === 'failed') return 'danger';
    return verification.status === 'timed_out' ? 'warning' : 'info';
  }

  function renderVerificationProgress(row) {
    const verification = row.followupVerification;
    if (row.followupDispatch) return renderFormalDispatch(row);
    const label = verificationLabel(verification);
    if (verification.status === 'waiting_provider') {
      return `<div class="nt-masked-verification" data-tone="warning" role="status">
        <strong>${label}</strong>
        <p>等待懂车帝回传手机号。等待期间暂停外呼与再次提交回访。</p>
        ${renderProviderActions(verification, 'data-masked-provider-outcome')}
      </div>`;
    }
    const guidance = verification.status === 'failed'
      ? (canDial(row) ? '可继续跟进，确认后提交更正号码。' : '虚拟号当前不可拨，请查看任务状态。')
      : verification.status === 'passed'
        ? (verification.source ? `最终号码来源 ${verification.source}；正式下发回执另行确认。` : '已记录手机号核验通过结果，尚不能据此判定下发完成。')
        : '等待核验结果，任务暂留在待跟进。';
    return `<div class="nt-masked-verification" data-tone="${verificationTone(verification)}" role="status">
      <strong>${label}</strong>
      <div class="nt-masked-verification-meta"><span>已提交号码 ${known(verification.maskedPhone)}</span>
        <span>提交时间 ${known(dateTime(verification.submittedAt))}</span></div>
      ${verification.status === 'failed' && verification.reason ? `<div>未通过原因 ${safe(verification.reason)}</div>` : ''}
      <div>${safe(guidance)}</div>
    </div>`;
  }

  function card(row) {
    return `<button type="button" class="nt-task-card ${row.id === selected ? 'active' : ''}"
      data-nt-masked-task="${safe(row.id)}" data-queue="${queueFor(row)}" aria-pressed="${row.id === selected}">
      <span class="nt-task-card-top"><span class="nt-task-name" title="${known(row.name || row.original || row.task)}">${known(row.name || row.original || row.task)}</span>
        ${row.followupComplete ? '' : dialPaused(row) ? '<span class="sd-tag sd-tag-warning">外呼已暂停</span>' : `<span data-privacy-card-status class="sd-tag sd-tag-${data.privacyTones[data.privacyStatus(row)] || 'info'}">${privacyLabel(row)}</span>`}</span>
      <span class="nt-task-card-bottom"><span class="nt-task-phone">${known(data.phone(row))}</span>
        ${seriesLabel(currentIntent(row).carSeriesId, row) ? `<span class="nt-task-separator">·</span><span class="nt-task-series" title="${safe(seriesLabel(currentIntent(row).carSeriesId, row))}">${safe(seriesLabel(currentIntent(row).carSeriesId, row))}</span>` : ''}</span>
      ${row.followupPhoneWait && !row.followupVerification ? `<span class="nt-masked-verification-card sd-tag sd-tag-warning">${phoneWaiting(row) ? '等待明文手机号' : needsSupervisor(row) ? '待组长处理' : '待继续跟进'}</span>` : ''}
      ${row.followupVerification ? `<span class="nt-masked-verification-card sd-tag sd-tag-${verificationTone(row.followupVerification)}">${row.followupDispatch && !row.followupComplete ? '待交接确认' : verificationLabel(row.followupVerification)}</span>` : ''}
      ${missingVerificationResult(row) ? '<span class="nt-masked-verification-card sd-tag sd-tag-info">历史提交缺少核验记录</span>' : ''}
      ${row.manualFollowup?.nextVisitAt ? `<span class="nt-masked-card-time">预约回访 ${safe(dateTime(row.manualFollowup.nextVisitAt))}</span>` : ''}</button>`;
  }

  function overviewTime(row, now = Date.now()) {
    const planned = monitoring.timestamp(row.manualFollowup?.nextVisitAt);
    const value = dateTime(Number.isFinite(planned) ? planned : (row.assignedAtRaw || row.assignedAt));
    if (!value) return '待处理';
    if (!row.followupComplete && Number.isFinite(planned) && planned <= now) {
      const minutes = Math.floor((now - planned) / 60000);
      const hours = Math.floor(minutes / 60);
      if (hours >= 24) return `已逾期 ${Math.floor(hours / 24)} 天`;
      if (hours > 0) return `逾期 ${hours} h`;
      return minutes > 0 ? `逾期 ${minutes} 分钟` : '逾期不足 1 分钟';
    }
    const [day, time] = value.split(' ');
    const today = dateTime(now).slice(0, 10);
    const daysAhead = (Date.parse(day) - Date.parse(today)) / 86400000;
    if (daysAhead === 0) return '今日 ' + time;
    return daysAhead > 0 ? daysAhead + 'd后 ' + time : value;
  }

  function detail(row) {
    const level = row.manualFollowup?.fields?.intentLevel || row.intentLevel;
    const levelColor = intentCatalog.intentLevelOptions.find(item => item.value === level)?.color || '#475569';
    const timeLabel = overviewTime(row);
    return `<section class="nt-masked-detail">
      <div class="nt-task-overview no-communication-insight">
        <header class="nt-overview-head">
          <div class="nt-overview-customer">
            <div class="nt-overview-title-row"><strong>${known(row.name || row.original || row.task)}</strong>${data.phone(row) ? `<span>${safe(data.phone(row))}</span>` : ''}</div>
            <div class="nt-overview-meta">任务编号 ${known(row.task)} · 人工跟进 · <span data-masked-overview-time class="${timeLabel.includes('逾期') ? 'nt-overview-overdue' : ''}">${safe(timeLabel)}</span></div>
          </div>
          <div class="nt-overview-owner">${level ? `<span class="nt-overview-level" style="background:${levelColor}12;color:${levelColor}">意向 ${safe(level)}</span>` : ''}<span title="当前处理人：${safe(account)}">当前处理人：${safe(account)}</span></div>
        </header>
      </div>
      <div class="nt-masked-follow-main">
      ${privacyPanel(row)}
      ${local ? '' : predictivePanel(row)}
      ${renderFollowupForm(row)}
      </div>
    </section>`;
  }

  function privacyPanel(row) {
    return `<section class="nt-masked-section nt-masked-privacy" aria-label="虚拟号外呼">
        <div class="nt-masked-section-head"><h4>虚拟号外呼</h4>
          ${row.followupComplete ? '<span class="sd-tag sd-tag-info">任务已完成</span>'
            : dialPaused(row) ? '<span class="sd-tag sd-tag-warning" data-dial-paused>外呼已暂停</span>'
            : `<span class="sd-tag sd-tag-${data.privacyTones[data.privacyStatus(row)] || 'info'}">${privacyLabel(row)}</span>`}</div>
        <dl class="nt-masked-fields"><div><dt>虚拟号</dt><dd>${known(data.virtualPhone(row))}</dd></div>
        <div><dt>有效期至</dt><dd>${known(row.privacy?.expiresAt)}</dd></div></dl>
        ${row.privacy?.reason ? `<p class="nt-masked-feedback">${safe(row.privacy.reason.replaceAll('隐私号', '虚拟号'))}</p>` : ''}
      </section>`;
  }

  function renderAssistant(row) {
    const records = row?.manualFollowupHistory || (row?.manualFollowup ? [row.manualFollowup] : []);
    const groups = row ? [
      {title:'基础信息', summary:[data.phone(row), privacyLabel(row)].filter(Boolean).join(' · '),
        fields:[['客户姓名', row.name], ['原始掩码号', data.phone(row)], ['虚拟号状态', privacyLabel(row)]]},
      {title:'来源与意向信息', summary:[row.entry, row.intentSeriesName || row.series].filter(Boolean).join(' · '),
        fields:[['线索来源', row.entry], ['渠道编码', row.channel], ['SmartCode', data.smartcode(row), true],
        ['原意向车系', row.intentSeriesName || row.series], ['原意向门店 ID', row.intentionStore, true], ['送池门店 ID', row.store, true],
        ...(row.manualFollowup?.intent ? [['当前意向车系', seriesLabel(currentIntent(row).carSeriesId, row) || '暂未确认'],
          ['当前意向专营店', intentCatalog.storeName(currentIntent(row).storeId) || '暂未确认']] : [])]},
      {title:'业务标识信息', summary:'任务编码、原线索 ID', fields:[['任务编码', row.task, true], ['原线索 ID', row.original, true],
        ['入池关联标识',row.association,true],['临时池派单标识',row.dispatch,true]]}
    ] : [];
    const keyword = assistantKeyword.toLowerCase();
    const filtered = groups.map(group => ({...group, fields:group.fields.filter(([label, value]) =>
      !keyword || [label, value].some(item => String(item || '').toLowerCase().includes(keyword)))}))
      .filter(group => group.fields.length);
    let body = '<p class="nt-masked-assistant-empty">请选择一条掩码任务。</p>';
    if (row && assistantTab === 'details') {
      const renderField = ([label, value, copyable]) => `<div class="nt-lead-detail-row">
        <span class="nt-lead-detail-label">${safe(label)}</span>
        <span class="nt-lead-detail-value" title="${safe(value || '')}" ${label === '虚拟号状态' ? 'data-privacy-assistant-status' : ''}>${known(value)}</span>
        ${copyable && value && !['-', '—'].includes(value) ? `<button type="button" class="nt-lead-detail-copy" aria-label="复制${safe(label)}" title="复制${safe(label)}" data-masked-copy="${safe(value)}">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>` : ''}
      </div>`;
      body = filtered.length ? window.renderNurtureLeadDisclosures(filtered, 0, renderField, 'nt-masked-lead-details', 'masked-lead-details')
        : '<p class="nt-masked-assistant-empty">未找到符合条件的线索字段。</p>';
      if (!assistantKeyword) body += `<a class="nt-btn nt-btn-default" href="${safe(data.handoffUrl(row))}" target="_blank" rel="noopener">查看接口交接</a>`;
    }
    if (row && assistantTab === 'records') {
      body = records.map(record => `<article class="nt-masked-lead-group nt-masked-visit-record">
        <strong>${known(savedResultLabel(record.visitResult || record.result))}</strong>
        <div>${known(contacts[record.contactStatus] || (record.contactStatus === 'not_called' ? '未外呼' : ''))} · 跟进于 ${known(dateTime(record.visitedAt))}</div>
        ${record.nextVisitAt ? `<div>当时预约 ${safe(dateTime(record.nextVisitAt))}</div>` : ''}
        ${record.dispatchReceipt ? `<p>合格结果交接 · ${safe(record.dispatchReceipt)}</p>` : ''}
        ${record.testDrive ? `<div>试驾安排 · ${renderDriveDetails(record.testDrive)}</div>` : ''}
        ${record.intent ? `<div>${[
          Object.hasOwn(record.intent, 'carSeriesId') ? '意向车系 ' + (seriesLabel(record.intent.carSeriesId, row) || '暂未确认') : '',
          Object.hasOwn(record.intent, 'storeId') ? '意向专营店 ' + (intentCatalog.storeName(record.intent.storeId) || '暂未确认') : ''
        ].filter(Boolean).map(safe).join(' · ')}</div>` : ''}
        ${record.note ? `<p>${safe(record.note)}</p>` : ''}
        ${record.predictiveRecordId ? `<p>人工预测外呼话单 ${safe(record.predictiveRecordId)}</p>` : ''}
      </article>`).join('') || '<p class="nt-masked-assistant-empty">暂无回访记录。</p>';
    }
    const tabs = [['details','线索详情'], ['records','回访记录']];
    return `<aside class="nt-right-panel nt-masked-assistant" aria-label="客户辅助信息">
      <div class="nt-assistant-header"><h3>客户辅助信息</h3>
        <button type="button" class="nt-assistant-close" aria-label="关闭客户辅助信息" data-masked-assistant-close>×</button></div>
      <form class="nt-search-ai nt-masked-assistant-search">
        <input class="nt-search-ai-input" name="query" aria-label="搜索线索字段" placeholder="搜索线索字段" value="${safe(assistantKeyword)}">
        <button class="nt-search-ai-btn" type="submit">搜 索</button></form>
      <div class="nt-right-tabs" role="tablist" aria-label="客户辅助信息">
        ${tabs.map(([key,label]) => `<button type="button" class="nt-rt-tab ${assistantTab === key ? 'active' : ''}"
          data-masked-assistant-tab="${key}" role="tab" aria-selected="${assistantTab === key}">
          ${label}${key === 'records' ? `<span class="nt-rt-count">${records.length}</span>` : ''}</button>`).join('')}
      </div>
      <div class="nt-right-body">${body}</div>
    </aside>`;
  }

  function renderDemoSettings() {
    return `<details class="nt-visit-demo nt-masked-demo" ${demoOpen ? 'open' : ''}>
      <summary>原型演示设置</summary>
      <p>${local ? '本地联调服务仍使用原核验契约。请使用独立原型演示接单系统择号。' : '模拟抖音密文比对结果，或切换演示坐席。'}</p>
      <form class="nt-visit-demo-row">
        <label>演示坐席
          <select name="seat" ${loading ? 'disabled' : ''}>${Object.entries(data.agents).map(([key, name]) =>
            `<option value="${key}" ${key === account ? 'selected' : ''}>${safe(name)}（${key}）</option>`).join('')}</select>
        </label>
        ${local ? '' : `<label>手机号密文比对
          <select name="numberVerification"><option value="sample" ${verificationScenario === 'sample' ? 'selected' : ''}>按样例号码比对（模拟）</option>
          <option value="passed" ${verificationScenario === 'passed' ? 'selected' : ''}>一致（模拟）</option>
          <option value="failed" ${verificationScenario === 'failed' ? 'selected' : ''}>不一致（模拟）</option>
          <option value="timeout" ${verificationScenario === 'timeout' ? 'selected' : ''}>超时，重试后取得结果（模拟）</option></select>
        </label>`}
        <div class="nt-visit-demo-actions"><button type="submit" class="nt-btn nt-btn-default" ${loading ? 'disabled' : ''}>应用演示设置</button></div>
      </form>
    </details>`;
  }

  function render(page, tabs, switchScope, focus) {
    clearTimeout(privacyTimer);
    const demoFocus = focus === '.nt-masked-demo summary';
    const centerScroll = demoFocus ? page.querySelector('.nt-masked-center')?.scrollTop : 0;
    ownedRows().forEach(row => data.settlePhoneWait(row));
    const pending = pendingRows();
    const completed = ownedRows().filter(row => row.followupComplete);
    if (linkedTask && (!local || loaded)) {
      const linked = [...pending, ...completed].find(row => row.task === linkedTask || row.original === linkedTask);
      if (linked) {
        activeQueue = queueFor(linked);
        selected = linked.id;
      } else {
        keyword = linkedTask;
      }
      linkedTask = null;
    }
    const completeView = activeQueue === 'completed';
    const matches = matchingRows(completeView ? completed : pending);
    if (loading === false && !matches.some(row => queueFor(row) === activeQueue) && focus === '[name="keyword"]' && keyword && matches.length) {
      activeQueue = queueFor(matches[0]);
    }
    let visible = matches.filter(row => queueFor(row) === activeQueue);
    const current = visible.find(row => row.id === selected) || visible[0];
    selected = current?.id || '';
    const dialPhone = () => current && canDial(current) ? current.privacy?.number || null : null;
    const renderItems = () => visible.length ? visible.map(card).join('') :
      `<div class="nt-queue-empty">${loading || error ? '' : keyword ? '暂无符合查询条件的掩码任务' : completeView ? '暂无已完成的掩码任务' : '暂无待跟进的掩码任务'}</div>`;
    page.innerHTML = `<div class="nt-page-shell">
      ${outboundToolbar.render({masked: true, assistantCollapsed, dialPhone: dialPhone()})}
      <div class="nt-workspace nt-masked-workspace ${assistantCollapsed ? 'assistant-collapsed' : ''}" role="region" aria-label="抖音掩码人工外呼">
        <aside class="nt-left-panel">
          <div class="nt-panel-head"><span class="nt-panel-title">外呼列表</span>${tabs()}
            <form class="nt-search-box nt-masked-search" aria-label="搜索掩码任务">
              <input class="nt-search-input" name="keyword" value="${safe(keyword)}" aria-label="任务编码、线索 ID 或号码尾号"
                placeholder="任务编码、线索 ID 或号码尾号">
              <button class="nt-search-icon-btn" aria-label="查询" type="submit">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              </button>
            </form></div>
          <div class="nt-queue-list">
            <div class="nt-masked-counts">
              <button type="button" data-nt-mask-phase="pending" aria-pressed="${!completeView}">待跟进 <b>${pending.length}</b></button>
              <button type="button" data-nt-mask-phase="complete" aria-pressed="${completeView}">已完成 <b>${completed.length}</b></button>
            </div>
            <p class="nt-masked-list-status" role="status">${safe(error || success || (loading ? '正在读取掩码待办…' : ''))}</p>
            ${completeView ? '' : renderQueues(pending)}
            <div class="nt-queue-items nt-active-queue-items">${renderItems()}</div>
          </div>
        </aside>
        <main class="nt-center-panel nt-masked-center">
          ${current ? detail(current) : '<div class="nt-queue-empty">待跟进任务的留资线索与跟进结果将在这里显示</div>'}
          ${!local && !current && predictiveCalls.some(call => call.seat === account && predictiveActive(call)) ? predictivePanel() : ''}
          <div class="nt-masked-demo-footer">${renderDemoSettings()}</div>
        </main>
        <div class="nt-masked-assistant-slot" ${assistantCollapsed ? 'hidden' : ''}>${renderAssistant(current)}</div>
      </div>
      ${outboundToolbar.dialogs(dialPhone())}
    </div>`;
    const shell = page.querySelector('.nt-masked-workspace');
    shell.querySelector('[data-predictive-details]')?.addEventListener('toggle', event => {
      predictiveExpanded = event.currentTarget.open;
    });
    let displayedPrivacy = current?.privacy?.expiresAtRaw || current?.privacy?.expiresAt;
    const updatePrivacy = async () => {
      if (!local && ownedRows().some(row => data.settlePhoneWait(row))) { render(page,tabs,switchScope); return; }
      if (!shell.isConnected || !page.getClientRects().length) return;
      const time = Date.now();
      if (local && current && !current.followupComplete && token &&
          privacyDeadline(current) - time <= data.demoRenewalLead) {
        try {
          const refreshed = await data.request('tasks', undefined, token);
          if (!shell.isConnected) return;
          const updated = refreshed.items.map(data.read).find(row => row.id === current.id);
          if (updated) current.privacy = updated.privacy;
        } catch { /* Keep the last known binding and retry on the next check. */ }
      }
      if (current) {
        data.privacyStatus(current);
        const headerTime = shell.querySelector('[data-masked-overview-time]');
        const label = overviewTime(current, time);
        if (headerTime && headerTime.textContent !== label) {
          headerTime.textContent = label;
          headerTime.classList.toggle('nt-overview-overdue', label.includes('逾期'));
        }
        const currentExpiry = current.privacy?.expiresAtRaw || current.privacy?.expiresAt;
        if (currentExpiry !== displayedPrivacy) {
          displayedPrivacy = currentExpiry;
          shell.querySelector('[aria-label="虚拟号外呼"]').outerHTML = privacyPanel(current);
          if (!local) shell.querySelector('[data-predictive-queue]').innerHTML = renderPredictiveQueue(current);
          page.querySelector('.nt-masked-submit')?.onchange?.();
          redrawToolbar(false);
          updateAssistant();
        }
      }
      if (!completeView) {
        if (current) activeQueue = queueFor(current);
        const list = shell.querySelector('.nt-active-queue-items');
        const nextVisible = matches.filter(row => queueFor(row) === activeQueue);
        if (nextVisible.length !== visible.length || nextVisible.some(row => !visible.includes(row))) {
          if (!current && nextVisible.length) {
            render(page, tabs, switchScope);
            return;
          }
          const focusedTask = list.contains(document.activeElement) ? document.activeElement.dataset.ntMaskedTask : '';
          visible = nextVisible;
          list.innerHTML = renderItems();
          if (focusedTask) [...list.querySelectorAll('[data-nt-masked-task]')]
            .find(button => button.dataset.ntMaskedTask === focusedTask)?.focus({preventScroll:true});
        }
        shell.querySelectorAll('[data-nt-masked-queue]').forEach(button => {
          const key = button.dataset.ntMaskedQueue;
          button.classList.toggle('active', key === activeQueue);
          button.setAttribute('aria-pressed', String(key === activeQueue));
          button.querySelector('.nt-queue-count').textContent = pending.filter(row => queueFor(row) === key).length;
        });
        const plan = shell.querySelector('[data-masked-callback-plan]');
        if (plan) {
          const overdue = activeQueue === 'overdue';
          const label = plan.querySelector('strong');
          const text = overdue ? '回访逾期' : '当前预约';
          if (label.textContent !== text) label.textContent = text;
          plan.toggleAttribute('data-overdue', overdue);
        }
      }
      shell.querySelectorAll('[data-nt-masked-task]').forEach(button => {
        const row = visible.find(item => item.id === button.dataset.ntMaskedTask);
        const status = button.querySelector('[data-privacy-card-status]');
        if (status) {
          status.textContent = privacyLabel(row);
          status.className = 'sd-tag sd-tag-' + (data.privacyTones[data.privacyStatus(row)] || 'info');
        }
      });
      if (current) {
        const enqueue = shell.querySelector('[data-masked-predictive="enqueue"]');
        if (enqueue && !predictiveEligibility(current)) enqueue.disabled = true;
        const expired = data.privacyStatus(current) === 'expired' && !current.followupComplete;
        if (expired) {
          page.querySelectorAll('[data-nt-outbound-action="dial"], [data-nt-outbound-action="open-dial-modal"], [data-nt-outbound-action="submit-dial"]')
            .forEach(button => { button.disabled = true; });
          const dialStatus = page.querySelector('[data-masked-dial-status]');
          if (dialStatus) {
            dialStatus.classList.add('is-expired');
            dialStatus.textContent = '当前没有可用号码，暂时无法外呼。';
          }
          const status = shell.querySelector('[aria-label="虚拟号外呼"] .sd-tag');
          if (!status.hasAttribute('data-dial-paused')) {
            status.textContent = '号码不可用';
            status.className = 'sd-tag sd-tag-danger';
          }
          const assistantStatus = shell.querySelector('[data-privacy-assistant-status]');
          if (assistantStatus) assistantStatus.textContent = '号码不可用';
        }
      }
      const boundary = pending.reduce((next, row) => {
        const waitDeadline = phoneWaiting(row) ? Date.parse(row.followupPhoneWait.deadline) : Infinity;
        const planned = monitoring.timestamp(row.manualFollowup?.nextVisitAt);
        const expiry = monitoring.timestamp(row.privacy?.expiresAtRaw || row.privacy?.expiresAt);
        const renewAt = expiry - data.demoRenewalLead;
        return Math.min(next, waitDeadline > time ? waitDeadline : Infinity, planned > time ? planned : Infinity, expiry > time ? expiry : Infinity,
          renewAt > time ? renewAt : Infinity);
      }, Infinity);
      privacyTimer = setTimeout(updatePrivacy, Math.min(30_000, boundary - time));
    };
    const updateAssistant = () => {
      const slot = page.querySelector('.nt-masked-assistant-slot');
      slot.hidden = assistantCollapsed;
      slot.innerHTML = renderAssistant(current);
      slot.closest('.nt-workspace').classList.toggle('assistant-collapsed', assistantCollapsed);
      page.querySelector('[data-nt-top-menu-action="toggle-assistant"]').textContent =
        assistantCollapsed ? '展开辅助信息' : '收起辅助信息';
    };
    const redrawToolbar = (focusDialog = true) => {
      const options = {masked: true, assistantCollapsed, dialPhone: dialPhone()};
      const template = document.createElement('template');
      template.innerHTML = outboundToolbar.render(options);
      page.querySelector('.nt-outbound-wrap').replaceWith(template.content.querySelector('.nt-outbound-wrap'));
      page.querySelector('.nt-outbound-modal-mask')?.remove();
      page.querySelector('.nt-page-shell').insertAdjacentHTML('beforeend', outboundToolbar.dialogs(dialPhone()));
      if (focusDialog) page.querySelector('.nt-outbound-modal-mask button')?.focus();
    };
    const scopeSelector = page.querySelector('[data-task-scope-select]');
    scopeSelector.addEventListener('change', () => switchScope(scopeSelector.value));
    page.onclick = event => {
      const copy = event.target.closest('[data-masked-copy]');
      if (copy) {
        Promise.resolve().then(() => navigator.clipboard.writeText(copy.dataset.maskedCopy))
          .then(() => showToast?.('已复制', true), () => showToast?.('复制失败，请手动选择字段值', false));
        return;
      }
      const driveRecords = event.target.closest('[data-drive-records]');
      if (driveRecords) {
        showDriveRecords(driveRecords.form);
        return;
      }
      const dispatchAction = event.target.closest('[data-masked-dispatch-action]');
      if (dispatchAction && current?.followupDispatch) {
        const action = dispatchAction.dataset.maskedDispatchAction;
        const delivery = current.followupDispatch;
        if (local) {
          if (!['reconcile','retry'].includes(action)) return;
          dispatchAction.disabled = true;
          data.request('tasks/' + encodeURIComponent(current.id) + '/formal-dispatch/' + action, {}, token)
            .then(snapshot => { Object.assign(current, data.read(snapshot)); activeQueue = queueFor(current); render(page,tabs,switchScope); })
            .catch(error => { if (dispatchAction.isConnected) { dispatchAction.disabled=false; page.querySelector('[data-formal-dispatch-feedback]').textContent=error.message; } });
          return;
        }
        if (delivery.status === 'pending' && ['success','fail','unknown'].includes(action)) {
          delivery.attempts += 1;
          delivery.status = {success:'confirmed',fail:'failed',unknown:'pending_confirmation'}[action];
          delivery.reason = action === 'fail' ? '模拟接入平台明确返回失败，沿原单重试。' : action === 'unknown' ? '未收到明确回执，先核对原单，不重复下发。' : '';
        } else if (delivery.status === 'failed' && action === 'retry') {
          delivery.status = 'pending'; delivery.reason = '沿原下发单重试。';
        } else if (delivery.status === 'pending_confirmation' && action === 'reconcile') {
          delivery.status = 'confirmed'; delivery.reason = '已按原单查到正式线索成功回执（演示）。';
        } else return;
        if (delivery.status === 'confirmed') delivery.formalLeadId ||= 'FORMAL-DEMO-' + current.id;
        completeFromReceipts(current);
        if (current.followupComplete) current.manualFollowup.dispatchReceipt = delivery.id;
        activeQueue = queueFor(current);
        success = current.followupComplete ? '最终号码有效且正式线索下发成功，任务已完成。' : '正式下发尚未确认成功，任务保持未完成。';
        render(page,tabs,switchScope);
        return;
      }
      const waitAction = event.target.closest('[data-phone-wait-action]');
      if (waitAction && !local && phoneWaiting(current)) {
        if (data.settlePhoneWait(current)) { render(page,tabs,switchScope); return; }
        const wait = current.followupPhoneWait;
        const action = waitAction.dataset.phoneWaitAction;
        if (action === 'valid') {
          const fullNumber = '19900004599';
          wait.status = 'provider_confirmed'; wait.confirmedAt = new Date().toISOString();
          data.recordPlatformPhone(current,{valid:true,phone:fullNumber,adoption:'adopted',submissionId:wait.submissionId,waitId:wait.id,reason:'可信且关联本次提交，已采用'});
          data.setConfirmedContact(current, fullNumber);
          current.followupVerification = {status:'passed',source:'懂车帝 DCC 回传',maskedPhone:maskPhone(fullNumber),
            requestId:wait.id,submittedAt:wait.submittedAt};
          current.manualFollowup.visitResult ||= current.manualFollowup.result;
          current.manualFollowup.finalMaskedPhone = maskPhone(fullNumber);
          prepareFormalDispatch(current);
          success = '有效明文已关联本次提交，等待正式下发成功回执。';
        } else if (['timeout','unavailable'].includes(action)) {
          wait.ownerAvailable = action !== 'unavailable';
          wait.deadline = new Date().toISOString(); data.settlePhoneWait(current);
          success = wait.needsSupervisor ? '原坐席无法承接，请组长重新分配。' : data.phoneWaitReason;
        } else {
          data.recordPlatformPhone(current,{valid:false,adoption:'not_adopted',submissionId:wait.submissionId,waitId:wait.id,reason:action === 'invalid' ? '号码格式无效，未采用' : '无法关联本次任务，未采用'});
          wait.ignoredReason = action === 'invalid' ? '回传号码无效，继续原等待窗口。' : '回传无法关联本次任务，继续原等待窗口。';
        }
        activeQueue = queueFor(current); render(page,tabs,switchScope); return;
      }
      const providerAction = event.target.closest('[data-masked-provider-outcome]');
      if (providerAction && !local && current?.followupVerification?.status === 'waiting_provider') {
        const outcome = providerAction.dataset.maskedProviderOutcome;
        if (!Object.hasOwn(providerOutcomes, outcome)) return;
        current.followupVerification = decidePhone(current, current.followupVerification, outcome);
        current.followupComplete = false;
        if (current.followupVerification.status === 'passed') {
          current.manualFollowup.finalMaskedPhone = current.followupVerification.maskedPhone;
          prepareFormalDispatch(current);
          success = '最终手机号已确认，等待正式下发结果；原任务保持未完成。';
        } else success = current.followupVerification.ignoredReason || '继续等待有效回传。';
        activeQueue = queueFor(current);
        render(page, tabs, switchScope, '[data-nt-masked-task][aria-pressed="true"]');
        return;
      }
      const driveAction = event.target.closest('[data-drive-action]');
      if (driveAction && current && !local) {
        const action = driveAction.dataset.driveAction;
        if (action === 'sync' && current.testDrive?.syncStatus === 'pending') {
          current.testDrive.syncStatus = 'synced';
          driveAction.closest('[data-drive-progress]').outerHTML = renderDriveProgress(current);
          page.querySelector('[data-drive-progress]').focus();
          return;
        }
        if (!advanceDriveRequest(current, action)) return;
        success = '';
        activeQueue = queueFor(current);
        render(page, tabs, switchScope, '[data-nt-masked-task][aria-pressed="true"]');
        return;
      }
      const handoff = event.target.closest('[data-masked-handoff-action]');
      if (handoff) {
        updateStoreHandoff(page, tabs, switchScope, current, handoff);
        return;
      }
      const predictive = event.target.closest('[data-masked-predictive]');
      if (predictive && !local) {
        const {maskedPredictive, call} = predictive.dataset;
        const message = advancePredictive(maskedPredictive, call, current);
        const panel = shell.querySelector('[data-predictive-queue]');
        panel.innerHTML = renderPredictiveQueue(current);
        const count = shell.querySelector('[data-predictive-count]');
        const activeCount = activePredictiveCount();
        count.hidden = activeCount === 0;
        count.textContent = `${activeCount} 通处理中`;
        shell.querySelector('[data-predictive-status]').textContent = message;
        const next = panel.querySelector(`[data-call="${Number(call)}"]`) || panel.querySelector('[data-masked-predictive]:enabled');
        next?.focus({preventScroll: true});
        return;
      }
      const storeTrigger = event.target.closest('[data-masked-store-picker]');
      if (storeTrigger) {
        const form = storeTrigger.form;
        const field = form.elements.storeId;
        intentCatalog.pickStore(field.value, storeTrigger, store => {
          if (!form.isConnected) return;
          field.value = store?.code || '';
          const value = storeTrigger.querySelector('.nt-select-value');
          value.textContent = store?.name || '请选择意向专营店';
          value.classList.toggle('placeholder', !store);
          delete form.dataset.submissionId;
          form.onchange?.();
        });
        return;
      }
      const outboundAction = event.target.closest('[data-nt-outbound-action], [data-nt-top-action]');
      if (outboundAction) {
        outboundToolbar.handle(page, outboundAction.dataset.ntOutboundAction || outboundAction.dataset.ntTopAction,
          redrawToolbar, dialPhone());
        return;
      }
      const toggle = event.target.closest('[data-nt-top-menu-action], [data-masked-assistant-close]');
      if (toggle) {
        const showRecords = toggle.dataset.ntTopMenuAction === 'open-records';
        if (showRecords) assistantTab = 'records';
        assistantCollapsed = showRecords ? false : toggle.hasAttribute('data-masked-assistant-close') || !assistantCollapsed;
        updateAssistant();
        const focusTarget = assistantCollapsed ? '[data-nt-top-menu-action="toggle-assistant"]' : '[data-masked-assistant-tab][aria-selected="true"]';
        page.querySelector(focusTarget)?.focus();
        return;
      }
      const tab = event.target.closest('[data-masked-assistant-tab]');
      if (tab) {
        assistantTab = tab.dataset.maskedAssistantTab;
        assistantKeyword = '';
        updateAssistant();
        page.querySelector('[data-masked-assistant-tab][aria-selected="true"]')?.focus();
        return;
      }
      const phase = event.target.closest('[data-nt-mask-phase]');
      if (phase) {
        const nextQueue = phase.dataset.ntMaskPhase === 'complete' ? 'completed' : completeView ? 'new' : activeQueue;
        if (nextQueue === activeQueue) return;
        activeQueue = nextQueue;
        selected = assistantKeyword = '';
        render(page, tabs, switchScope, '[data-nt-mask-phase][aria-pressed="true"]');
        return;
      }
      const queue = event.target.closest('[data-nt-masked-queue]');
      if (queue) {
        activeQueue = queue.dataset.ntMaskedQueue;
        assistantKeyword = '';
        selected = '';
        render(page, tabs, switchScope, '[data-nt-masked-queue][aria-pressed="true"]');
        return;
      }
      const task = event.target.closest('[data-nt-masked-task]');
      if (task) {
        selected = task.dataset.ntMaskedTask;
        assistantKeyword = '';
        render(page, tabs, switchScope, '[aria-pressed="true"][data-nt-masked-task]');
        return;
      }
    };
    page.onkeydown = event => {
      if (event.key !== 'Escape') return;
      const control = page.querySelector('.nt-outbound-modal-mask [data-nt-outbound-action]');
      if (control) outboundToolbar.handle(page, control.dataset.ntOutboundAction, redrawToolbar, dialPhone());
    };
    page.onsubmit = event => {
      if (!event.target.matches('.nt-masked-assistant-search')) return;
      event.preventDefault();
      assistantKeyword = event.target.elements.query.value.trim();
      assistantTab = 'details';
      updateAssistant();
      page.querySelector('.nt-masked-assistant-search input')?.focus();
    };
    page.querySelector('.nt-masked-search').onsubmit = event => {
      event.preventDefault();
      keyword = event.currentTarget.elements.keyword.value.trim();
      success = '';
      if (local) load(page, tabs, switchScope, '[name="keyword"]');
      else render(page, tabs, switchScope, '[name="keyword"]');
    };
    const demo = page.querySelector('.nt-masked-demo');
    demo.addEventListener('toggle', () => { if (demo.isConnected) demoOpen = demo.open; });
    demo.querySelector('form').onsubmit = event => {
      event.preventDefault();
      const nextAccount = event.currentTarget.elements.seat.value;
      if (loading || !Object.hasOwn(data.agents, nextAccount)) return;
      demoOpen = true;
      if (!local) verificationScenario = event.currentTarget.elements.numberVerification.value;
      if (nextAccount === account) {
        if (!local) {
          success = '已保存模拟核验结果。';
          render(page, tabs, switchScope, '.nt-masked-demo summary');
        }
        return;
      }
      account = nextAccount;
      selected = keyword = error = assistantKeyword = '';
      success = '已切换至 ' + data.agents[account] + '（' + account + '）。';
      activeQueue = 'new';
      token = undefined;
      rows = [];
      loaded = false;
      if (local) load(page, tabs, switchScope, '.nt-masked-demo summary');
      else render(page, tabs, switchScope, '.nt-masked-demo summary');
    };
    const form = page.querySelector('.nt-masked-submit');
    if (form) {
      const {contactStatus, result, phonePrefix: phone, nextVisitAt, doNotContact} = form.elements;
      const phoneError = form.querySelector('#ntMaskedMobileError');
      const drivePhoneHint = form.querySelector('#ntMaskedDrivePhoneHint');
      const transferAction = form.querySelector('[data-masked-visit-action="handoff_store"]');
      const reason = form.querySelector('#ntMaskedReason');
      const abnormal = form.querySelector('#ntMaskedAbnormal');
      const level = form.querySelector('#ntMasked-intentLevel');
      const arrival = form.querySelector('#ntMaskedArrival');
      const competitor = form.querySelector('#ntMaskedCompetitor');
      const store = form.querySelector('[data-masked-store-picker]');
      const series = form.elements.carSeriesId;
      const {min,max} = nurtureVisitDateBounds();
      for (const input of [nextVisitAt,arrival]) { input.min = min; input.max = max; }
      const populate = (select, options, value='') => {
        select.replaceChildren(new Option('请选择',''),...options.map(option=>new Option(option.label,option.value)));
        select.value = value;
      };
      let pasteError = '';
      const validatePhone = (showIncomplete = false) => {
        const value = phonePrefixDigits(phone.value);
        const invalid = !phone.disabled && (value ? !mobilePrefix.test(value) : phone.required && showIncomplete);
        const incomplete = /^1(?:[3-9][0-9]*)?$/.test(value) && value.length < 7;
        const show = Boolean(pasteError) || invalid && (showIncomplete || !incomplete);
        const message = pasteError || (phone.required && !value ? '请填写客户真实手机号。' : mobileError);
        phone.setCustomValidity(pasteError || (invalid && (Boolean(value) || phone.required) ? message : ''));
        if (show) phone.setAttribute('aria-invalid', 'true');
        else phone.removeAttribute('aria-invalid');
        phoneError.hidden = !show;
        phoneError.textContent = show ? message : '';
      };
      phone.closest('.nt-masked-phone-entry').addEventListener('click', event => {
        if (event.target !== phone && !phone.disabled) phone.focus();
      });
      phone.addEventListener('keydown', event => {
        // Backspace/Delete cross the display separator as part of the adjacent digit.
        if (phone.selectionStart !== phone.selectionEnd || phone.value[3] !== ' ') return;
        if (event.key === 'Backspace' && phone.selectionStart === 4) phone.setSelectionRange(2, 4);
        if (event.key === 'Delete' && phone.selectionStart === 3) phone.setSelectionRange(3, 5);
      });
      phone.addEventListener('paste', event => {
        event.preventDefault();
        const pasted = event.clipboardData.getData('text').replace(/\s/g, '');
        let prefix = pasted;
        if (/^\d{11}$/.test(pasted)) {
          if (pasted.slice(-4) !== originalPhoneTail(current)) {
            pasteError = '号码后4位与当前客户不一致，请核对。';
            validatePhone(true);
            return;
          }
          prefix = pasted.slice(0, 7);
        }
        if (!/^\d{1,7}$/.test(prefix)) {
          pasteError = '请粘贴前7位，或后4位一致的完整手机号。';
          validatePhone(true);
          return;
        }
        phone.value = formatPhonePrefix(prefix);
        phone.dispatchEvent(new Event('input', {bubbles: true}));
      });
      phone.addEventListener('input', () => {
        pasteError = '';
        const cursor = phone.selectionStart ?? phone.value.length;
        const beforeCursor = phone.value.slice(0, cursor).replace(/\D/g, '').length;
        const digits = phone.value.replace(/\D/g, '').slice(0, 7);
        phone.value = formatPhonePrefix(digits);
        const position = Math.min(beforeCursor + (beforeCursor > 3 ? 1 : 0), phone.value.length);
        phone.setSelectionRange(position, position);
        validatePhone();
        if (local) return;
        formComparisons.delete(form);
        form.querySelector('#ntMaskedPhoneComparison').textContent = '';
        form.querySelector('[data-masked-compare-retry]').hidden = true;
        compareSeatPhone(form, current);
      });
      phone.addEventListener('blur', () => {
        validatePhone(Boolean(phone.value));
        if (!local) compareSeatPhone(form, current);
      });
      if (!local) form.querySelector('[data-masked-compare-retry]').onclick = () => compareSeatPhone(form, current, true);
      phone.addEventListener('invalid', () => validatePhone(true));
      const sync = () => {
        const rules = getNurtureVisitRules(contactStatus.value,result.value);
        for (const option of rules.results) {
          const item = [...result.options].find(entry=>entry.value===option.value);
          if (item) item.disabled = option.disabled;
        }
        result.disabled = !contactStatus.value;
        syncDrive(form, current);
        const booking = result.value === 'test_drive';
        transferAction.hidden = Boolean(current.testDrive);
        transferAction.disabled = booking || transferAction.hidden || !handoffContacts.has(contactStatus.value);
        if (transferAction.disabled) delete form.dataset.visitAction;
        transferAction.setAttribute('aria-pressed', String(Boolean(form.dataset.visitAction)));
        const noAnswerDispatch = result.value === 'no_answer_dispatch';
        const canMarkRestriction = noAnswerDispatch && contactStatus.value === 'rejected';
        doNotContact.disabled = !canMarkRestriction;
        doNotContact.closest('[data-masked-return-restriction]').hidden = !canMarkRestriction;
        if (!canMarkRestriction) doNotContact.checked = false;
        const returning = doNotContact.checked;
        const transferring = !returning && (noAnswerDispatch || form.dataset.visitAction === 'handoff_store');
        result.required = !form.dataset.visitAction;
        phone.disabled = !originalPhoneTail(current) || !contactStatus.value || noAnswerDispatch;
        phone.closest('.nt-masked-phone-entry').setAttribute('aria-disabled', String(phone.disabled));
        phone.required = booking;
        const requirement = form.querySelector('#ntMaskedPhoneRequirement');
        requirement.textContent = booking ? ' *' : '（选填）';
        requirement.classList.toggle('required', booking);
        const requiresDispatchPhone = maskedPhoneDispatchResults.includes(result.value);
        drivePhoneHint.hidden = !requiresDispatchPhone;
        drivePhoneHint.textContent = booking ? '请填写客户确认的手机号，用于试驾预约联系。'
          : '手机号选填；留空提交后等待明文20分钟，未取得有效号码则恢复原坐席跟进。';
        const descriptions = ['ntMaskedPhoneEntryHint', 'ntMaskedPhoneTail', 'ntMaskedMobileError'];
        if (requiresDispatchPhone) descriptions.push('ntMaskedDrivePhoneHint');
        if (!local) {
          descriptions.push('ntMaskedPhoneComparison');
          if (phone.disabled) {
            form.querySelector('#ntMaskedPhoneComparison').textContent = '';
            form.querySelector('[data-masked-compare-retry]').hidden = true;
          }
          phone.setAttribute('pattern', mobileDisplayPattern);
        }
        phone.setAttribute('aria-describedby', descriptions.join(' '));
        nextVisitAt.required = !form.dataset.visitAction && result.value === 'next_visit';
        nextVisitAt.disabled = !nextVisitAt.required;
        nextVisitAt.closest('[data-masked-field]').hidden = nextVisitAt.disabled;
        const specialAction = returning || Boolean(form.dataset.visitAction);
        const state = [contactStatus.value,result.value].join('|');
        if (level.dataset.state !== state) {
          level.dataset.state = state;
          populate(level,rules.intentLevels.map(value=>({value,label:value})),rules.defaultLevel);
          populate(reason,rules.reasons);
          competitor.value = '';
          arrival.value = '';
        }
        if (abnormal.dataset.contact !== contactStatus.value) {
          abnormal.dataset.contact = contactStatus.value;
          populate(abnormal,rules.abnormal);
        }
        level.disabled = rules.lockLevel;
        level.required = !specialAction && rules.requireLevel;
        reason.disabled = !rules.reasons.length;
        reason.required = !specialAction && rules.reasons.length > 0;
        abnormal.closest('[data-masked-abnormal]').hidden = !rules.abnormal.length;
        abnormal.disabled = !rules.abnormal.length;
        abnormal.required = !specialAction && contactStatus.value==='rejected';
        competitor.closest('[data-masked-competitor]').hidden = result.value!=='closed_lost';
        competitor.disabled = result.value!=='closed_lost';
        competitor.required = !specialAction && !competitor.disabled;
        arrival.closest('[data-masked-arrival]').hidden = booking;
        arrival.disabled = booking || !rules.dispatch;
        store.disabled = returning || (!rules.dispatch && !transferring);
        series.required = !specialAction && rules.dispatch;
        validatePhone();
        form.elements.note.required = !specialAction || returning || transferring;
        form.querySelector('[data-nt-masked-return-note]').hidden = !returning;
        const handoffNote = form.querySelector('[data-masked-handoff-note]');
        handoffNote.hidden = !transferring;
        const chosenStore = form.elements.storeId.value;
        const destination = noAnswerDispatch ? chosenStore : handoffStore(current, chosenStore);
        if (noAnswerDispatch) handoffNote.textContent = destination
          ? `DNDC 临时池将按本次意向门店转派给「${intentCatalog.storeName(destination)}」。临时池确认收到后，总部停止跟进。`
          : '请先选择本次意向门店。DNDC 临时池会按这家门店转派。';
        else if (transferring) handoffNote.textContent = destination
          ? `DNDC临时池将把任务转给「${intentCatalog.storeName(destination)}」。请填写未取到号码的经过，提交后总部停止跟进。`
          : '请先选择承接门店并填写未取到号码的经过。';
        (form.querySelector('[type=submit]') || [...form.elements].find(control => control.matches('button[type=submit]'))).textContent = returning ? '确认退回临时池'
          : transferring ? '确认转派门店'
          : result.value === 'test_drive' ? '确认试驾排程' : '回访提交';
      };
      transferAction.onclick = () => {
        const value = transferAction.dataset.maskedVisitAction;
        if (form.dataset.visitAction === value) delete form.dataset.visitAction;
        else { form.dataset.visitAction = value; result.value = ''; }
        delete form.dataset.submissionId;
        sync();
      };
      form.onchange = event => {
        if (event?.target === contactStatus) {
          result.value = '';
          nextVisitAt.value = '';
        }
        if (event?.target === result || event?.target === contactStatus) {
          delete form.dataset.visitAction;
          nextVisitAt.value = '';
        }
        sync();
      };
      form.oninput = () => { delete form.dataset.submissionId; };
      form.onsubmit = event => {
        event.preventDefault();
        submit(page, tabs, switchScope, form, current);
      };
      sync();
    }
    if (demoFocus) page.querySelector('.nt-masked-center').scrollTop = centerScroll || 0;
    if (focus) page.querySelector(focus)?.focus({preventScroll: !demoFocus});
    updatePrivacy();
    watchVerification(page, tabs, switchScope, current);
  }

  function watchVerification(page, tabs, switchScope, current) {
    clearTimeout(verificationTimer);
    const verification = current?.followupVerification;
    if (!local || loading || !token || current?.followupComplete || (!phoneWaiting(current) && (!verification || verification.status === 'failed'))) return;
    const panel = page.querySelector('.nt-masked-workspace');
    const status = JSON.stringify([verificationLabel(verification),current.followupDispatch,current.followupComplete,current.followupPhoneWait]);
    const version = requestVersion;
    verificationTimer = setTimeout(async () => {
      if (!panel.isConnected || version !== requestVersion) return;
      try {
        const result = await data.request('tasks', undefined, token);
        if (!panel.isConnected || version !== requestVersion) return;
        rows = result.items.map(data.read);
        const updated = rows.find(row => row.id === current.id);
        if (updated?.followupComplete) success = '最终号码及正式下发结果已确认，任务已完成。';
        if (!updated || updated.followupComplete || JSON.stringify([verificationLabel(updated.followupVerification),updated.followupDispatch,updated.followupComplete,updated.followupPhoneWait]) !== status) {
          if (updated && !updated.followupComplete) activeQueue = queueFor(updated);
          render(page, tabs, switchScope);
          return;
        }
      } catch {
        // Keep the last result and check again while this task is open.
      }
      if (panel.isConnected && version === requestVersion) watchVerification(page, tabs, switchScope, current);
    }, 2500);
  }

  async function load(page, tabs, switchScope, focus) {
    const version = ++requestVersion;
    const seat = account;
    loading = true;
    error = '';
    render(page, tabs, switchScope, focus);
    try {
      const session = token || (await data.request('session', {account: seat})).token;
      const result = await data.request('tasks', undefined, session);
      if (version !== requestVersion) return;
      token = session;
      rows = result.items.map(data.read);
      loaded = true;
    } catch {
      if (version !== requestVersion) return;
      error = '暂时无法读取掩码任务，请重新查询。';
    }
    if (version !== requestVersion) return;
    loading = false;
    if (page.querySelector('.nt-masked-workspace')) render(page, tabs, switchScope, focus);
  }

  async function updateStoreHandoff(page, tabs, switchScope, row, button) {
    button.disabled = true;
    try {
      const action = button.dataset.maskedHandoffAction;
      if (local) {
        row.noPhoneReturn = await data.request('tasks/' + encodeURIComponent(row.id) + '/store-handoff/' + action, {}, token);
      } else if (action === 'reconcile') {
        row.noPhoneReturn.dispatchStatus = 'not_received';
      } else {
        Object.assign(row.noPhoneReturn, {dispatchStatus: 'accepted', storeTaskId: 'STORE-DEMO-' + row.id});
      }
      if (button.isConnected) render(page, tabs, switchScope, '[data-masked-handoff-action], [data-nt-masked-task][aria-pressed="true"]');
    } catch (error) {
      button.parentElement.querySelector('[data-masked-handoff-feedback]').textContent = error.message;
      button.disabled = false;
    }
  }

  async function submit(page, tabs, switchScope, form, row, confirmedWarning = false) {
    const button = (form.querySelector('button[type=submit]') || [...form.elements].find(control => control.matches('button[type=submit]')));
    const feedback = form.querySelector('[data-nt-masked-submit-status]');
    if (button.disabled || phoneWaiting(row) || needsSupervisor(row) || row.testDriveRequest || row.testDrive || row.followupComplete ||
        row.followupVerification && row.followupVerification.status !== 'failed') return;
    const {phonePrefix, carSeriesId, storeId, doNotContact, driveDate, drivePeriod, driveCar, ...visit} = Object.fromEntries(new FormData(form));
    const phoneTail = originalPhoneTail(row);
    const prefixDigits = phonePrefixDigits(phonePrefix);
    const phone = prefixDigits ? prefixDigits + phoneTail : '';
    if (doNotContact) visit.doNotContact = true;
    const fields = Object.fromEntries([...form.querySelectorAll('[data-visit-field]')]
      .filter(field=>field.value && (!field.disabled || field.dataset.visitField==='intentLevel') && !field.closest('[hidden]'))
      .map(field=>[field.dataset.visitField,field.value.trim()]));
    if (Object.keys(fields).length) visit.fields = fields;
    const selectedResult = visit.result;
    if (!phoneTail && (prefixDigits || selectedResult === 'test_drive')) {
      feedback.textContent = missingPhoneTail;
      return;
    }
    const useCandidate = maskedPhoneDispatchResults.includes(selectedResult) && Boolean(phone);
    const action = doNotContact ? 'return_no_phone' : form.dataset.visitAction ||
      (useCandidate && selectedResult !== 'test_drive' ? 'candidate' : '');
    if (!doNotContact && !form.dataset.visitAction && nurtureDispatchResults.includes(selectedResult) && !storeId) {
      feedback.textContent = '请选择意向门店。';
      form.querySelector('[data-masked-store-picker]').focus();
      return;
    }
    visit.result = action || (selectedResult === 'next_visit' ? 'callback' : selectedResult);
    if (action && selectedResult && !doNotContact) visit.visitResult = selectedResult;
    const originalIntent = currentIntent(row);
    const selectedIntent = {carSeriesId: carSeriesId || null, storeId: storeId || null};
    const updates = Object.entries(selectedIntent).filter(([key, value]) => value !== originalIntent[key]);
    if (updates.length) visit.intent = Object.fromEntries(updates);
    const noAnswerDispatch = visit.result === 'no_answer_dispatch';
    if (noAnswerDispatch) visit.intent = {...visit.intent, storeId};
    const savedIntent = {...row.manualFollowup?.intent, ...visit.intent};
    visit.nextVisitAt ||= '';
    const submittingNumber = visit.result === 'candidate';
    if (phone && !submittingNumber && visit.result !== 'test_drive') {
      if (!mobileNumber.test(phone)) { feedback.textContent = mobileError; return; }
      visit.submittedPhone = phone;
    }
    const returning = visit.result === 'return_no_phone';
    const transferring = noAnswerDispatch || visit.result === 'handoff_store';
    const bookingDrive = visit.result === 'test_drive';
    const destination = noAnswerDispatch ? storeId : handoffStore(row, storeId);
    if (bookingDrive) {
      if (local || !canDial(row) ||
          !schedulingContacts.includes(visit.contactStatus) || !demoNewEnergySeries.has(carSeriesId)) {
        feedback.textContent = '当前任务无法提交新的试驾排程。';
        return;
      }
      if (!mobileNumber.test(phone || '')) {
        feedback.textContent = phone ? mobileError : '请填写客户真实手机号。';
        return;
      }
      if (!validDriveCar(carSeriesId,storeId,driveDate,drivePeriod,driveCar)) {
        feedback.textContent = '请选择仍可预约的门店、日期、时间段和试驾车。';
        syncDrive(form, row);
        return;
      }
    }
    if ((returning || transferring) && !visit.note.trim()) { feedback.textContent = '请填写跟进经过或客户未提供手机号的原因。'; return; }
    const canTransfer = noAnswerDispatch
      ? getNurtureVisitRules(visit.contactStatus,visit.result).results.some(option=>option.value===visit.result && !option.disabled)
      : handoffContacts.has(visit.contactStatus);
    if (transferring && (!destination || !canTransfer || row.testDrive || row.noPhoneReturn || row.followupComplete ||
        missingVerificationResult(row) || row.followupVerification && row.followupVerification.status !== 'failed')) {
      feedback.textContent = '请核对客户是否可以继续联系、号码处理进度和承接门店。';
      return;
    }
    if (submittingNumber && !mobileNumber.test(phone || '')) { feedback.textContent = mobileError; return; }
    // An unchanged retry may retrieve a receipt for a submission accepted before expiry.
    if (submittingNumber && !canDial(row) && !(local && form.dataset.submissionId)) {
      feedback.textContent = '虚拟号当前不可拨。';
      return;
    }
    if (!local && visit.result === 'callback' && visit.nextVisitAt <= dateTime(Date.now()).replace(' ', 'T')) {
      feedback.textContent = '下次回访时间须晚于当前时间。';
      return;
    }
    if (!local && [visit.note, visit.fields?.remark].some(value=>/(?<!\d)1\d{10}(?!\d)/.test(value || ''))) {
      feedback.textContent = '请仅在手机号字段提交完整手机号。';
      return;
    }
    const comparison = !local && (submittingNumber || bookingDrive) ? compareSeatPhone(form, row) : null;
    if (!local && (submittingNumber || bookingDrive) && comparison?.status !== 'passed') {
      form.elements.phonePrefix.focus();
      return;
    }
    const prefix = 'tasks/' + encodeURIComponent(row.id) + '/';
    const previousRecords = row.manualFollowupHistory || (row.manualFollowup ? [row.manualFollowup] : []);
    if (!await confirmDormantUnreachable(visit.visitResult || visit.result, previousRecords)) return;
    const predictiveCall = !local && predictiveCalls.findLast(call => call.taskId === row.id && call.seat === account);
    if (predictiveCall && predictiveActive(predictiveCall)) {
      feedback.textContent = '请先处理该任务的预测外呼，再提交回访。';
      return;
    }
    if (predictiveCall && awaitingPredictiveVisit(predictiveCall)) {
      const allowed = predictiveVisitContacts(predictiveCall);
      if (!allowed.includes(visit.contactStatus)) {
        feedback.textContent = `请按本次预测话单选择${allowed.map(status => `「${(contacts[status] || intentCatalog.contactStatusOptions.find(item=>item.value===status)?.label || status)}」`).join('或')}，再提交回访。`;
        return;
      }
    }
    if (bookingDrive) {
      const section = form.querySelector('[data-masked-drive]');
      if (driveScenario === 'conflict' && !section.dataset.conflict) {
        section.dataset.conflict = driveResourceKey(carSeriesId, storeId, driveDate, drivePeriod, driveCar);
        syncDrive(form, row);
        feedback.textContent = '联友返回该试驾车已被占用。回访内容已保留，请重新选择时段或试驾车。';
        return;
      }
      const warning = { 'schedule-conflict': '排程冲突。', 'existing': '已存在试驾排程。' }[driveScenario] ||
        (hasCustomerConflict(row,phone,driveDate,drivePeriod) ? '这个联系电话在同一时段已有预约。'
          : !availableCars(carSeriesId,storeId,driveDate,drivePeriod).includes(driveCar) ? '所选时段或车辆已满。请确认是否继续提交。' : '');
      if (warning && !confirmedWarning) {
        showDriveWarning(form, warning, driveScenario === 'existing' ? 'driveDate' : 'drivePeriod', () => {
          if (form.isConnected && form.reportValidity()) submit(page, tabs, switchScope, form, row, true);
        });
        return;
      }
      const booking = {
        leadId: row.original, taskId: row.task || row.id,
        series: carSeriesId, seriesName: seriesLabel(carSeriesId, row),
        store: storeId, storeName: intentCatalog.storeName(storeId),
        date: driveDate, period: drivePeriod, car: driveCar,
        maskedPhone: phone.slice(0, 3) + '****' + phone.slice(-4),
        syncStatus: driveScenario === 'sync' ? 'pending' : 'synced'
      };
      const record = {...visit, ...(Object.keys(savedIntent).length ? {intent: savedIntent} : {}),
        nextVisitAt: null, visitedAt: new Date().toISOString(), submittedBy: account,
        ...(predictiveCall && awaitingPredictiveVisit(predictiveCall) ? {predictiveRecordId: predictiveCall.recordId} : {})};
      bookingContacts.set(row, phone);
      data.observePlatformPhone(row);
      row.testDriveRequest = {id: 'TD-REQ-DEMO-' + row.id, stage: 'waiting_provider', booking, visit: record,
        verification: waitingForProvider(phone, comparison.id)};
      activeQueue = queueFor(row);
      success = '试驾申请和候选号已保存，等待明文回传。';
      render(page, tabs, switchScope, '[data-nt-masked-task][aria-pressed="true"]');
      return;
    }
    button.disabled = true;
    const grid = form.querySelector('.nt-form-grid');
    grid.inert = true;
    try {
      let message = '已保存本次回访。';
      if (submittingNumber) {
        if (local) {
          form.dataset.submissionId ||= crypto.randomUUID();
          row.followupVerification = await data.request(prefix + 'candidates',
            {submissionId: form.dataset.submissionId, phone, visitNote: visit.note, contactStatus: visit.contactStatus, ...(visit.fields ? {fields: visit.fields} : {}), ...(visit.visitResult ? {visitResult: visit.visitResult} : {}), ...(visit.intent ? {intent: visit.intent} : {})}, token);
          row.followupComplete = false;
          message = '已提交号码核验，最终号码及正式下发确认后才计入已完成。';
        } else {
          data.observePlatformPhone(row);
          row.followupVerification = waitingForProvider(phone, comparison.id);
          message = '候选号已保存，等待明文回传。';
        }
        data.archivePhoneWait(row);
        row.manualFollowup = {...visit, ...(Object.keys(savedIntent).length ? {intent: savedIntent} : {}),
          visitedAt: row.followupVerification.submittedAt || new Date().toISOString(),
          submittedBy: account, submittedMaskedPhone: row.followupVerification.maskedPhone};
      } else {
        const withoutPhone = !phone && !action && ['test_drive_lead','intent_lead'].includes(selectedResult);
        if (withoutPhone && local) { form.dataset.submissionId ||= crypto.randomUUID(); visit.submissionId = form.dataset.submissionId; }
        row.manualFollowup = local ? await data.request(prefix + 'followup', visit, token) : {
          ...visit, ...(Object.keys(savedIntent).length ? {intent: savedIntent} : {}), nextVisitAt: visit.nextVisitAt ? visit.nextVisitAt + '+08:00' : null, visitedAt: new Date().toISOString(), submittedBy: account
        };
        if (!withoutPhone) data.archivePhoneWait(row);
        if (visit.result === 'callback') message = '已安排下次回访。';
        if (withoutPhone) {
          if (local) { row.followupPhoneWait = row.manualFollowup.followupPhoneWait; if (row.followupVerification?.status === 'failed') delete row.followupVerification; }
          else data.startPhoneWait(row, crypto.randomUUID());
          message = '回访已保存，等待明文手机号；20分钟内无有效回传将恢复原坐席跟进。';
        }
        if (returning || transferring) {
          row.noPhoneReturn = local ? row.manualFollowup.noPhoneReturn : transferring ?
            {kind:'store_handoff', status:'accepted', dispatchStatus:'pending_confirmation',
              handoffId:'HANDOFF-DEMO-' + row.id, storeId:destination, visitResult:visit.result} : {status:'accepted', doNotContact: Boolean(visit.doNotContact)};
          if (row.noPhoneReturn?.status !== 'accepted') throw new Error('暂未收到临时池确认，请重试。');
          row.followupComplete = true;
          message = transferring ? handoffStatus[row.noPhoneReturn.dispatchStatus] :
            local ? '临时池已接收，任务已退出待跟进。' : '演示退回临时池成功，任务已退出待跟进。';
        }
      }
      if (predictiveCall && awaitingPredictiveVisit(predictiveCall)) {
        row.manualFollowup.predictiveRecordId = predictiveCall.recordId;
        predictiveCall.linked = true;
      }
      row.manualFollowupHistory = [row.manualFollowup, ...previousRecords].slice(0, 30);
      if (form.isConnected) {
        success = message;
        if (!row.followupComplete || transferring) activeQueue = queueFor(row);
        render(page, tabs, switchScope, '[data-nt-masked-queue][aria-pressed="true"]');
      }
    } catch (err) {
      let failure = err.message || '提交失败，请重试。';
      if (local && err instanceof TypeError) {
        if (returning) failure = '暂未收到临时池退回确认，请保留原回访内容后重试。';
        if (transferring) failure = '暂未收到临时池转派确认，请保留原回访内容后重试。';
        if (submittingNumber) failure = '暂未收到临时池核验提交确认，请保留原内容后重试。';
      }
      feedback.textContent = failure.replaceAll('隐私号', '虚拟号');
      button.disabled = false;
      grid.inert = false;
    }
  }

  window.maskedSeatWorkbench = {
    renderOrdinaryDrive, bindOrdinaryDrive, bookOrdinaryDrive, confirmOrdinaryDrive,
    validDriveCar,
    driveSummary: renderDriveDetails,
    count: () => local && !loaded ? null : pendingRows().length,
    show: (page, tabs, switchScope, toolbar, catalog) => {
      outboundToolbar = toolbar;
      intentCatalog = catalog;
      if (local) return load(page, tabs, switchScope, '[data-task-scope-select]');
      return render(page, tabs, switchScope, '[data-task-scope-select]');
    }
  };
})();
