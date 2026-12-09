/* 版本日志的行内入口仅定位当前原型页面，不代表历史版本快照。 */
(() => {
  const page = new URLSearchParams(location.search).get('prototypePage');
  if (!page) return;
  const strategy = (name) => switchStrategyNav(document.querySelector(`.strategy-nav-item[data-page="${name}"]`));
  const manual = (tab) => { strategy('manual-ai-config'); switchManualAiConfigTab(tab); };
  const ai = (tab) => { strategy('strategy-config'); switchStrategyConfigTab(tab); };
  const open = {
    workbench: () => strategy('ai-strategy-workbench'),
    'workbench-review': () => { strategy('ai-strategy-workbench'); aiStrategyState.tab = 'drafts'; renderAiStrategyWorkbench(); },
    'workbench-versions': () => { strategy('ai-strategy-workbench'); aiStrategyState.tab = 'versions'; renderAiStrategyWorkbench(); },
    assignment: () => strategy('lead-assignment'),
    'nev-seat-direct': () => { strategy('lead-assignment'); switchLeadAssignmentDimension('seat-direct'); },
    seats: () => showSchedulingPage('seat-management'),
    'sms-templates': () => showSchedulingPage('sms-template'),
    scheduling: () => showSchedulingPage('schedule-management'),
    alicti: () => manual('alicti-predict-precall-config'),
    'manual-config': () => manual('frequent-intent-policy'),
    'caller-number-sync': () => manual('caller-number-sync'),
    'tianwang-manual': () => manual('tianwang-manual-dispatch'),
    'tianwang-ai': () => ai('tianwang-ai-dispatch'),
    'blacklist-policy': () => showBlacklistPolicyPage(),
    'dealer-blacklist': () => { showBlacklistPolicyPage(); switchBlacklistTab('blacklist-dealer-list'); },
    whitelist: () => { showBlacklistPolicyPage(); switchBlacklistTab('dealer-whitelist-list'); },
    tasks: () => showNurtureTaskPage(),
    'masked-seat-workbench': () => {
      showNurtureTaskPage();
      window.__switchNurtureMainTab('my_task');
      window.openMaskedSeatWorkbench();
    },
    'masked-lead-intake': () => { showNurtureTaskPage(); window.__switchNurtureAssignmentSource('masked'); },
    'test-drive': () => showTestDriveSchedulingPage(),
    'test-drive-t3': () => {
      showNurtureTaskPage();
      window.__switchNurtureMainTab('my_task');
      window.openT3TestDriveWorkbench();
    },
    'test-drive-workorders': () => openManualTestDriveAppointmentLeadPage(),
    'test-drive-report': () => showReportsPage('AI试驾排程效能看板'),
    'nev-daily': () => showReportsPage('总部NEV日报'),
    'nurture-report': () => showReportsPage('总部培育报表'),
    'masked-manual-report': () => { showReportsPage('总部培育报表'); switchOpsHqNurtureTab('callTaskDetail'); switchOpsManualSource('masked'); },
    'masked-ai-quality': () => showReportsPage('AI渠道质量日报'),
    'masked-ai-report': () => { showReportsPage('总部培育报表'); switchOpsHqNurtureTab('aiCallTaskDetail'); switchOpsAiMaskedSource('masked'); },
    'sms-records': () => { showReportsPage('总部培育报表'); switchOpsHqNurtureTab('messageRecord'); },
    'batch-dispatch': () => showReportsPage('批量下发'),
    'call-status': () => ai('call-status-policy'),
    'sms-dispatch': () => ai('sms-dispatch'),
    'lead-intent-dictionary': () => { showSystemSettingsPage('dictionary'); selectDictionaryType('LEAD_INTENT_LEVEL'); },
    'conversion-rules': () => strategy('lead-state-conversion'),
    'return-visit-config': () => manual('return-visit-order-config'),
    'conversion-records': () => showReportsPage('预评分转换记录'),
    workorders: () => showReportsPage('人工坐席工单'),
    'employee-report': () => showReportsPage('坐席业绩看板'),
    'employee-dimension': () => { showReportsPage('坐席业绩看板'); switchSdBusinessTab('employee'); },
    leads: () => showLeadsPage('培育线索')
  };
  if (!Object.hasOwn(open, page)) return;
  const navigate = () => {
    try { document.body.classList.remove('login-active'); open[page](); }
    catch (error) { console.warn('版本日志原型入口定位失败', page, error); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', navigate, {once:true});
  else navigate();
})();
