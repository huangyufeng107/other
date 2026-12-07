(() => {
  const shanghaiDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai', dateStyle: 'short' });
  const shanghaiTime = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai', dateStyle: 'short', timeStyle: 'medium' });
  const ago = minutes => shanghaiTime.format(Date.now() - minutes * 60000);
  const fromNow = minutes => new Date(Date.now() + minutes * 60000).toISOString();
  const phone = row => '*******' + String(3090 + Number(row.id)).slice(-4);
  const plannedVisit = days => ({
    contactStatus: 'no_answer', result: 'callback', note: '已安排再次联系。',
    visitedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    nextVisitAt: shanghaiDate.format(Date.now() + 86400000 * days) + 'T14:00:00+08:00'
  });
  const followupSamples = [
    { name: '陈女士（演示）', owner: 'A001', assignedAt: '2026-11-23 09:20:00', series: 'DEMO-NEV-02', intentSeriesName: '新能源车系 B（演示）',
      manualFollowup: plannedVisit(0), privacy: { status: 'timeout', reason: '取号请求超时，需核对原请求结果。' } },
    { name: '何先生（演示）', owner: 'A002', assignedAt: ago(180), series: 'DEMO-NEV-01', intentSeriesName: '新能源车系 A（演示）',
      privacy: { status: 'available', availableAt: fromNow(-180), number: '170****6099', expiresAt: '2027-02-21 08:58:02' } },
    { name: '梁女士（演示）', owner: 'A001', assignedAt: '2026-11-23 09:24:00', series: 'DEMO-NEV-02', intentSeriesName: '新能源车系 B（演示）',
      manualFollowup: plannedVisit(-1), privacy: { status: 'expired', number: '170****6100', expiresAt: '2026-11-23 12:00:00' } },
    { name: '孙女士（演示）', owner: 'A001', assignedAt: ago(45), series: 'DEMO-NEV-01', intentSeriesName: '新能源车系 A（演示）',
      privacy: { status: 'available', availableAt: fromNow(-45), number: '170****6101', expiresAt: '2027-02-21 08:56:00' } },
    { name: '赵先生（演示）', owner: 'A001', assignedAt: '2026-11-23 09:28:00', series: 'DEMO-NEV-02', intentSeriesName: '新能源车系 B（演示）',
      manualFollowup: plannedVisit(2), privacy: { status: 'available', availableAt: '2026-11-23T09:28:00+08:00', number: '170****6102',
        expiresAt: shanghaiTime.format(Date.now() + 90 * 60000), expiresAtRaw: fromNow(90) } }
  ];
  const verificationSamples = [
    ['017', '林女士（等待明文演示）', 'waiting_provider', null],
    ['018', '吴先生（号码待确认演示）', null, null],
    ['019', '郑女士（核验演示）', 'passed', 'pending_confirmation'],
    ['020', '周先生（核验演示）', 'passed', 'accepted'],
    ['021', '许女士（核验演示）', 'passed', null]
  ].map(([id, name, status, callbackStatus]) => {
    const minutes = status === 'waiting_provider' ? 5 : 25 + Number(id) - 17;
    const submittedAt = fromNow(-minutes);
    const suffix = phone({id}).slice(-4);
    const maskedPhone = '138****' + suffix;
    const fullNumber = '1380000' + suffix;
    const noticeStatus = status === 'passed' ? (id === '019' ? 'pending_confirmation' : 'accepted') : null;
    return {
      id, name, entry: 'E3 日产总部抖音号', channel: 'R4', power: '新能源车', time: '09:30:00',
      status: 'accepted', owner: 'A001', assignedAt: ago(minutes + 20), verificationDemo: true,
      captureTime: ago(minutes + 25), series: 'DEMO-NEV-01', intentSeriesName: '新能源车系 A（演示）', store: 'DEMO-STORE-B',
      privacy: {status: 'available', number: '170****61' + id.slice(-2), availableAt: fromNow(-minutes - 20),
        expiresAt: ago(-1440), expiresAtRaw: fromNow(1440)},
      manualFollowup: {contactStatus: 'connected', visitedAt: submittedAt, submittedBy: 'A001',
        intent: {carSeriesId: 'N7', storeId: 'DLR-GD-GZ-001'},
        ...(status ? {result: 'candidate', visitResult: 'intent_lead', submittedMaskedPhone: maskedPhone}
          : {result: 'recorded', note: '手机号与原线索不匹配，待向客户重新确认。'}),
        ...(status === 'passed' ? {submittedPhone: fullNumber} : {})},
      ...(status ? {followupVerification: {candidateId: 'CAND-DEMO-R4-' + id, maskedPhone,
        ...(status === 'passed' ? {fullNumber} : {demoCandidatePhone: fullNumber, deadline: fromNow(20 - minutes)}),
        submittedAt, carSeriesId: 'N7', storeId: 'DLR-GD-GZ-001', status, callbackStatus, noticeStatus,
        receipt: callbackStatus === 'accepted' ? 'ACK-DEMO-R4-' + id : null}} : {}),
      followupComplete: status === 'passed'
    };
  });
  const multiVisitIntent = {carSeriesId: 'N7', storeId: 'DLR-GD-GZ-001'};
  const multiVisitSuffix = phone({id: '023'}).slice(-4);
  const multiVisitMaskedPhone = '138****' + multiVisitSuffix;
  const multiVisitPhone = '1380000' + multiVisitSuffix;
  const multiVisitHistory = [
    {contactStatus: 'connected', result: 'candidate', visitResult: 'intent_lead', visitedAt: fromNow(-8), submittedBy: 'A001',
      submittedPhone: multiVisitPhone, submittedMaskedPhone: multiVisitMaskedPhone, intent: multiVisitIntent,
      note: '客户确认意向为 N7 和广州东风日产天河店，同意提供手机号并下发意向线索。'},
    {contactStatus: 'connected', result: 'callback', visitedAt: fromNow(-1440), nextVisitAt: fromNow(-8),
      submittedBy: 'A001', intent: multiVisitIntent, note: '客户改看 N7，希望在广州东风日产天河店了解试驾，约定下次回访。'},
    {contactStatus: 'no_answer', result: 'callback', visitedAt: fromNow(-2880), nextVisitAt: fromNow(-1440),
      submittedBy: 'A001', note: '首次外呼无人接听，安排次日再联系。'}
  ];
  const aiHandoffLead = {
    id: '022', original: 'DY-HQ-DEMO-022', name: '刘女士（AI 转人工演示）', entry: 'E3 日产总部抖音号', channel: 'R4', power: '新能源车',
    status: 'accepted', receivedAt: ago(2940), captureTime: ago(2945), series: 'DEMO-NEV-01', intentSeriesName: '新能源车系 A（演示）',
    intentionStore: 'DEMO-STORE-A', store: 'DEMO-STORE-B'
  };
  const multiVisitSample = {
    ...aiHandoffLead, id: '023', name: '刘女士（多次回访演示）', owner: 'A001',
    time: ago(2940).slice(11), assignedAt: ago(2910),
    privacy: {status: 'available', number: '170****6122', availableAt: fromNow(-2940),
      expiresAt: ago(-1440), expiresAtRaw: fromNow(1440)},
    manualFollowup: multiVisitHistory[0], manualFollowupHistory: multiVisitHistory,
    followupVerification: {candidateId: 'CAND-DEMO-R4-023', maskedPhone: multiVisitMaskedPhone, fullNumber: multiVisitPhone,
      submittedAt: multiVisitHistory[0].visitedAt, ...multiVisitIntent, status: 'passed'},
    followupComplete: true
  };
  const headquarters = [
    { id: '005', entry: 'E4 日产店端抖音号', power: '燃油车', channel: 'R10', time: '09:18:20', status: 'failed', store: 'DEMO-STORE-B',
      reason: '总部任务存储暂不可用，未创建任务。' },
    { id: '004', entry: 'E2 广告投放抖音号', power: '新能源车', channel: '', time: '09:16:10', status: 'invalid', store: 'DEMO-STORE-B',
      poolChannel: 'R6', reason: '临时池派单报文缺少渠道编码，未创建任务。' },
    { id: '003', entry: 'E7 启辰抖店官方店', power: '新能源车', channel: 'R11', time: '09:14:30', status: 'recovered',
      name: '林女士（演示）', gender: '女', type: '新车', captureTime: '2026-11-23 09:12:40', intentionStore: 'DEMO-STORE-B',
      privacy: { number: '170****6093', expiresAt: '2027-02-21 09:14:32', status: 'available' },
      series: 'DEMO-NEV-01', intentSeriesName: '新能源车系 A（演示）', store: 'DEMO-STORE-B', reason: '总部已建单，临时池核对后取得原任务编号。' },
    { id: '002', entry: 'E3 日产总部抖音号', power: '新能源车', channel: 'R4', time: '09:10:05', status: 'replayed',
      name: '许先生（演示）', gender: '男', type: '新车', captureTime: '2026-11-23 09:07:36',
      privacy: { status: 'failed', reason: '模拟取号服务明确返回失败。' },
      series: '', store: 'DEMO-STORE-B', reason: '同一入池关联标识重推，沿用原任务。' },
    { id: '001', entry: 'E8 日产新能源经销商', power: '新能源车', channel: 'R6', time: '09:06:12', status: 'accepted',
      name: '周先生（演示）', gender: '男', type: '置换', captureTime: '2026-11-23 09:02:08', intentionStore: 'DEMO-STORE-A',
      privacy: { number: '170****6091', availableAt: fromNow(-25), expiresAt: '2027-02-21 09:06:14', status: 'available' },
      series: 'DEMO-NEV-01', intentSeriesName: '新能源车系 A（演示）', store: 'DEMO-STORE-A', owner: 'A001', assignedAt: ago(25),
      manualFollowup: {contactStatus: 'connected', result: 'recorded', visitedAt: fromNow(-12),
        submittedBy: 'A001', note: '本次正常接通，客户暂未提供手机号，继续跟进。'} },
    { id: '006', entry: 'E3 日产总部抖音号', power: '新能源车', channel: 'R4', time: '08:45:05', status: 'accepted',
      privacy: { status: 'processing' }, bucket: 'old', previousAgent: 'A002', store: 'DEMO-STORE-B',
      manualFollowup: { contactStatus: 'no_answer', result: 'callback', visitedAt: '2026-11-22T15:00:00+08:00',
        nextVisitAt: '2026-11-24T10:00:00+08:00', submittedBy: 'A002' } },
    { id: '007', entry: 'E2 广告投放抖音号', power: '新能源车', channel: 'R6', time: '08:30:12', status: 'accepted',
      privacy: { status: 'expired', number: '170****6097', expiresAt: '2026-11-23 08:00:00' }, bucket: 'overdue', previousAgent: 'A001', store: 'DEMO-STORE-A' },
    ...Array.from({ length: 9 }, (_, index) => ({
      id: String(index + 8).padStart(3, '0'), entry: 'E3 日产总部抖音号', power: '新能源车',
      channel: 'R4', time: '08:' + String(59 - index).padStart(2, '0') + ':00', status: 'accepted', store: 'DEMO-STORE-B',
      ...followupSamples[index]
    })),
    ...verificationSamples,
    { id: '025', name: '杨女士（转门店演示）', entry: 'E3 日产总部抖音号', channel: 'R4', power: '新能源车',
      time: '09:10:00', status: 'accepted', owner: 'A001', assignedAt: ago(1440), captureTime: ago(1500),
      series: 'N7', intentionStore: 'DLR-GD-GZ-001', store: 'DLR-GD-GZ-001',
      demoStoreHandoff: {kind: 'store_handoff', status: 'accepted', dispatchStatus: 'pending_confirmation',
        handoffId: 'HANDOFF-DEMO-025', storeId: 'DLR-GD-GZ-001'},
      privacy: {status: 'available', number: '170****6125', availableAt: fromNow(-1440),
        expiresAt: ago(-1440), expiresAtRaw: fromNow(1440)},
      manualFollowup: {contactStatus: 'connected', result: 'recorded', visitedAt: fromNow(-30),
        note: '第二次接通，客户有意向，暂未提供手机号。', submittedBy: 'A001'},
      manualFollowupHistory: [
        {contactStatus: 'connected', result: 'recorded', visitedAt: fromNow(-30), note: '第二次接通，客户有意向，暂未提供手机号。', submittedBy: 'A001'},
        {contactStatus: 'no_answer', result: 'callback', visitedAt: fromNow(-1440), nextVisitAt: fromNow(-30),
          note: '第一次拨打无人接听，安排再次联系。', submittedBy: 'A001'}
      ] },
    multiVisitSample
  ].map(sample => ({
    ...sample, receiver: 'NEV 总部 DCC', original: 'DY-HQ-DEMO-' + (sample.verificationDemo ? 'VERIFY-' : '') + sample.id, association: 'POOL-HQ-DEMO-' + sample.id,
    dispatch: 'DISPATCH-HQ-DEMO-' + sample.id, task: ['invalid', 'failed'].includes(sample.status) ? '' : 'DCC-DY-DEMO-' + sample.id
  }));
  const demoDate = '2026-11-23';
  const smartcodes = { R4: 'DEMO-SC-0401', R6: 'DEMO-SC-0601', R10: 'DEMO-SC-E4', R11: 'DEMO-SC-1101' };

  const stores = [
    {
      id: '101', entry: 'E4 日产店端抖音号', power: '燃油车', channel: 'R10', time: '09:19:20', status: 'accepted',
      store: 'DEMO-STORE-A', intentionStore: 'DEMO-STORE-A', series: 'DEMO-ICE-01', receiver: 'COC'
    },
    {
      id: '102', entry: 'E8 日产新能源经销商', power: '新能源车', channel: 'R6', time: '09:17:10', status: 'accepted',
      store: 'DEMO-STORE-B', intentionStore: 'DEMO-STORE-B', series: 'DEMO-NEV-01', receiver: 'NEV 线索中台'
    }
  ].map(sample => ({
    ...sample, original: 'DY-STORE-DEMO-' + sample.id, association: 'POOL-STORE-DEMO-' + sample.id,
    dispatch: 'DISPATCH-STORE-DEMO-' + sample.id, task: (sample.receiver === 'COC' ? 'COC-' : 'NEV-') + 'DEMO-' + sample.id
  })).concat({
    id: '024', original: 'DY-HQ-DEMO-024', association: 'POOL-HQ-DEMO-024', dispatch: 'DISPATCH-STORE-DEMO-024',
    task: 'STORE-DY-DEMO-024', receiver: '抖音门店线索管理', name: '方先生（燃油车演示）',
    entry: 'E4 日产店端抖音号', channel: 'R10', power: '燃油车', time: '09:21:00', status: 'accepted',
    series: 'DEMO-ICE-01', intentSeriesName: '轩逸', intentionStore: 'DEMO-STORE-A', store: 'DEMO-STORE-A'
  });
  const smartcode = row => smartcodes[row.poolChannel || row.channel] || 'DEMO-SC-NEV-UNMAPPED';

  const smartCodeProfiles = new Map([
    ['DEMO-SC-0401', ['抖音（演示）', '总部账号内容运营（演示）', '新能源总部培育（演示）']],
    ['DEMO-SC-0601', ['抖音落地页（演示）', '抖音广告投放（演示）', '抖音广告线索培育（演示）']],
    ['DEMO-SC-E4', ['抖音（演示）', '店端抖音账号（演示）', '店端线索培育（演示）']],
    ['DEMO-SC-1101', ['抖音店铺（演示）', '启辰抖店（演示）', '启辰门店线索培育（演示）']]
  ]);
  const smartCodeProfile = code => smartCodeProfiles.get(code) || [];
  window.maskedLeadDemo = { headquarters, stores, aiHandoffLead, date: demoDate, phone, smartcode, smartCodeProfile };
})();
