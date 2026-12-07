// ===== Topbar Interactions =====
function toggleTopbarPopover(id) {
  document.querySelectorAll('.topbar-popover').forEach(popover => {
    if (popover.id !== id) popover.classList.remove('show');
  });
  document.getElementById(id).classList.toggle('show');
}

document.addEventListener('click', (event) => {
  if (!event.target.closest('.topbar-action-wrap')) {
    document.querySelectorAll('.topbar-popover').forEach(popover => popover.classList.remove('show'));
  }
  if (!event.target.closest('.field-picker')) {
    document.getElementById('leadFieldPicker')?.classList.remove('show');
    document.getElementById('resourceFieldPicker')?.classList.remove('show');
    const tdPicker = document.getElementById('testDriveFieldPicker');
    if (tdPicker) tdPicker.style.display = 'none';
  }
  if (!event.target.closest('.dealer-filter')) {
    document.getElementById('dealerPickerPanel')?.classList.remove('show');
    document.getElementById('resourceDealerPickerPanel')?.classList.remove('show');
  }
  if (!event.target.closest('.account-picker')) {
    document.getElementById('formReviewUserPanel')?.classList.remove('show');
    document.getElementById('formMessageUserPanel')?.classList.remove('show');
  }
  if (!event.target.closest('.tag-picker')) {
    document.querySelectorAll('.tag-picker-panel').forEach(panel => panel.classList.remove('show'));
  }
  if (!event.target.closest('.allocation-channel-picker')) {
    document.querySelectorAll('.allocation-channel-picker.open').forEach(picker => picker.classList.remove('open'));
  }
});

// ===== Sidebar Navigation =====
function setSidebarActive(el) {
  document.querySelectorAll('.sidebar .sidebar-item').forEach(item => item.classList.remove('active'));
  el.classList.add('active');
}

function setReportsNavActive(name) {
  document.querySelectorAll('.reports-nav .strategy-nav-item').forEach(item => {
    item.classList.toggle('active', item.textContent.trim() === name);
  });
}

function showReportsPage(defaultName = '人工坐席工单') {
  if (defaultName === '批量下发' && typeof window.openLeadDistribution === 'function') { window.openLeadDistribution(typeof opsBatchActiveTab !== 'undefined' && opsBatchActiveTab === '2' ? '2' : '1'); return; }
  if (defaultName === '线索状态转换记录') defaultName = '预评分转换记录';
  document.getElementById('opsHqNurtureReportPage')?.removeAttribute('data-appointment-source-entry');
  setStrategyConfigTabsVisible(false);
  setManualAiConfigTabsVisible(false);
  setExcellentConfigManageTabsVisible(false);
  document.querySelector('nav[aria-label="培育策略三级菜单"]')?.classList.add('hidden');
  document.querySelector('.leads-nav')?.classList.remove('show');
  document.querySelector('.test-drive-nav')?.classList.remove('show');
  document.querySelector('.reports-nav')?.classList.add('show');
  document.querySelector('.ops-nav')?.classList.remove('show');
  setReportsNavActive(defaultName);
  setSidebarActiveByName('统计报表');
  hideLeadPages();
  setPolicyContentVisible(false);
  document.getElementById('designStage')?.classList.remove('show');
  setPageName(`业务模块 / 统计报表 / ${defaultName}`);

  const pageMap = {
    '人工坐席工单': { id: 'manualAgentWorkordersPage', fn: 'renderManualAgentWorkordersPage' },
    '坐席业绩看板': { id: 'seatPerformanceDashboardPage', fn: 'renderSeatPerformanceDashboard' },
    '坐席业务看板': { id: 'seatPerformanceDashboardPage', fn: 'renderSeatPerformanceDashboard' },
    '总部培育报表': { id: 'opsHqNurtureReportPage', fn: 'renderOpsHqNurtureReportPage' },
    '录音列表': { id: 'opsRecordingListPage', fn: 'renderOpsRecordingListPage' },
    '批量下发': { id: 'opsBatchDispatchPage', fn: 'renderOpsBatchDispatchPage' },
    '预评分转换记录': { id: 'opsConversionRecordsPage', fn: 'renderOpsConversionRecordsPage' },
    '总部NEV日报': { id: 'opsHqNevDailyPage', fn: 'renderOpsHqNevDailyPage' },
    'AI渠道质量日报': { id: 'opsAiChannelQualityDailyPage', fn: 'renderOpsAiChannelQualityDailyPage' },
    'AI试驾排程效能看板': { id: 'opsAiTestDriveEfficiencyPage', fn: 'renderOpsAiTestDriveEfficiencyPage' },
    '下载列表': { id: 'opsDownloadListPage', fn: 'renderOpsDownloadListPage' }
  };

  const target = pageMap[defaultName];
  if (target) {
    document.getElementById(target.id)?.classList.add('show');
    if (typeof window[target.fn] === 'function') window[target.fn]();
    if (target.id === 'seatPerformanceDashboardPage') {
      // 页面切换后再等两帧，确保 canvas 取得真实布局尺寸而非隐藏态的 0 × 0。
      requestAnimationFrame(() => requestAnimationFrame(() => window.refreshSeatPerformanceCharts?.()));
    }
  } else {
    document.getElementById('designStage')?.classList.add('show');
    document.getElementById('designStageDesc').textContent = '该报表正在产品设计阶段，后续将补充完整的页面内容。';
  }
}

window.showOpsReportPage = function(name) {
  showReportsPage(name);
};

function showSystemMonitorPage(defaultName = '预外呼监控') {
  setStrategyConfigTabsVisible(false);
  setManualAiConfigTabsVisible(false);
  setExcellentConfigManageTabsVisible(false);
  document.querySelector('nav[aria-label="培育策略三级菜单"]').classList.add('hidden');
  document.querySelector('.leads-nav').classList.remove('show');
  document.querySelector('.reports-nav').classList.remove('show');
  document.querySelector('.ops-nav').classList.add('show');
  setOpsNavActive(defaultName);
  setSidebarActiveByName('系统监控');
  hideLeadPages();
  setPolicyContentVisible(false);
  document.getElementById('designStage').classList.remove('show');
  setPageName(`系统运维 / 系统监控 / ${defaultName}`);
  if (defaultName === '预外呼监控') {
    document.getElementById('preCallReportPage').classList.add('show');
    renderPreCallReportPage();
  } else if (defaultName === '其他监控') {
    document.getElementById('designStage').classList.add('show');
    document.getElementById('designStageDesc').textContent = '其他监控正在产品设计阶段，后续将补充完整的页面内容。';
  }
}

function setOpsNavActive(name) {
  document.querySelectorAll('.ops-nav .strategy-nav-item').forEach(item => {
    item.classList.toggle('active', item.textContent.trim() === name);
  });
}

function switchOpsNav(el) {
  showSystemMonitorPage(el.textContent.trim());
}

function setPageName(name) {
  document.querySelector('.topbar-left .page-name').textContent = name;
}

function setPolicyContentVisible(visible) {
  document.querySelectorAll('.policy-content').forEach(section => {
    section.style.display = visible ? '' : 'none';
  });
}

function hideLeadPages() {
  document.getElementById('maskedIntakeNavigation').hidden = true;
  // 看板会在 body 下创建指标说明浮层，切换页面时一并清理，避免浮层或看板残留。
  window.closeAiEfficiencyMetricInfo?.();
  document.getElementById('dealerWhitelistListPage')?.classList.remove('show');
  document.getElementById('aiStrategyWorkbenchPage')?.classList.remove('show');
  ['frequentIntentPolicyPage', 'nurtureLeadPage', 'resourceLeadPage', 'resourceUnfilledPage', 'worryFreePage', 'leadDetailPage', 'worryFreeBatchDetailPage', 'resourceUnfilledBatchDetailPage', 'aiTestDriveSchedulePage', 'aiTestDriveScheduleDetailPage', 'policyDetailPage', 'userBlacklistPage', 'blacklistUserListPage', 'blacklistDealerListPage', 'leadAssignmentConfigPage', 'nurtureTaskPage', 'callStatusPolicyPage', 'aiRedialPolicyPage', 'leadDispatchConfigPage', 'smsDispatchPolicyPage', 'coldLeadDefinitionPage', 'outboundLabelMappingPage', 'retentionDataConfigPage', 'tianwangAiDispatchConfigPage', 'followCountConfigPage', 'manualUnconnectedConfigPage', 'manualUnconvertedConfigPage', 'precallTaskConfigPage', 'callerNumberSyncPage', 'aliCtiPredictPrecallConfigPage', 'nextVisitPrecallConfigPage', 'returnVisitOrderConfigPage', 'amapMapConfigPage', 'tianwangManualDispatchConfigPage', 'excellentProjectConfigPage', 'excellentChannelConfigPage', 'excellentScConfigPage', 'preCallReportPage', 'manualAgentWorkordersPage', 'seatPerformanceDashboardPage', 'manualAgentWorkorderDetailPage', 'systemSettingsPage', 'leadDispatchAuditPage', 'batchDispatchAiPage', 'batchDispatchManualPage', 'seatManagementPage', 'smsTemplatePage', 'allocationRulesPage', 'scheduleManagementPage', 'qualityReportOldPage', 'qualityReportPage', 'qualityAppealPage', 'qualityCheckDetailsPage', 'leadImportPage', 'supervisorNurtureTaskPage', 'opsHqNurtureReportPage', 'opsRecordingListPage', 'opsBatchDispatchPage', 'opsConversionRecordsPage', 'leadStateConversionPage', 'opsHqNevDailyPage', 'opsAiChannelQualityDailyPage', 'opsAiTestDriveEfficiencyPage', 'opsManualWorkordersPage', 'opsSeatDashboardPage', 'opsDownloadListPage', 'opsManualWorkorderDetailPage', 'opsAiCallWorkorderDetailPage', 'opsTestDriveDetailPage'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (id === 'systemSettingsPage') { el.style.display = 'none'; } else { el.classList.remove('show'); }
    }
  });
  if (typeof setBlacklistPolicyTabsVisible === 'function') setBlacklistPolicyTabsVisible(false);
  if (typeof setLeadDispatchAuditTabsVisible === 'function') setLeadDispatchAuditTabsVisible(false);
  // Always hide settings nav when navigating away via hideLeadPages
  document.querySelector('.settings-nav')?.classList.remove('show');
  document.querySelector('.scheduling-nav')?.classList.remove('show');
  document.querySelector('.quality-nav')?.classList.remove('show');
  // Restore the main .content wrapper (hidden when settings page was active)
  const contentEl = document.querySelector('.main > .content');
  if (contentEl) contentEl.style.display = '';
}

function renderPreCallReportPage() {
  const page = document.getElementById('preCallReportPage');
  if (!page) return;
  renderPreDialerReportPage(page);
}
