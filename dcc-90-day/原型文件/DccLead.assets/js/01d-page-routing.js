function setLeadNavActive(name) {
  document.querySelectorAll('.leads-nav .strategy-nav-item').forEach(item => {
    item.classList.toggle('active', item.textContent.trim() === name);
  });
}

function setSidebarActiveByName(name) {
  const sidebarItem = [...document.querySelectorAll('.sidebar .sidebar-item')].find(item => item.textContent.trim() === name);
  if (sidebarItem) setSidebarActive(sidebarItem);
}

function setStrategyConfigTabsVisible(visible) {
  document.getElementById('strategyConfigTabs')?.classList.toggle('show', visible);
}

function setBlacklistPolicyTabsVisible(visible) {
  document.getElementById('blacklistPolicyTabs')?.classList.toggle('show', visible);
}

function setLeadDispatchAuditTabsVisible(visible) {
  document.getElementById('leadDispatchAuditTabs')?.classList.toggle('show', visible);
}

function setManualAiConfigTabsVisible(visible) {
  document.getElementById('manualAiConfigTabs')?.classList.toggle('show', visible);
}

function setStrategyConfigTabActive(tab) {
  document.querySelectorAll('#strategyConfigTabs .strategy-config-tab').forEach(item => {
    item.classList.toggle('active', item.dataset.tab === tab);
  });
}

function setManualAiConfigTabActive(tab) {
  document.querySelectorAll('#manualAiConfigTabs .strategy-config-tab').forEach(item => {
    item.classList.toggle('active', item.dataset.tab === tab);
  });
}

function setExcellentConfigManageTabsVisible(visible) {
  document.getElementById('excellentConfigManageTabs')?.classList.toggle('show', visible);
  const hero = document.getElementById('excellentConfigManageHero');
  if (hero) {
    hero.style.setProperty('display', visible ? 'flex' : 'none', 'important');
  }
}

function setExcellentConfigManageTabActive(tab) {
  document.querySelectorAll('#excellentConfigManageTabs .strategy-config-tab').forEach(item => {
    item.classList.toggle('active', item.dataset.tab === tab);
  });
}

function switchExcellentConfigManageTab(tab) {
  const labels = {
    'excellent-project-config': '大项目名',
    'excellent-channel-config': '渠道编码',
    'excellent-sc-config': 'SmartCode'
  };
  const configuratorKey = strategyConfiguratorPageMap[tab];
  setStrategyConfigTabsVisible(false);
  setManualAiConfigTabsVisible(false);
  setExcellentConfigManageTabsVisible(true);
  setExcellentConfigManageTabActive(tab);
  setPageName(`培育策略 / 优秀配置管理 / ${labels[tab] || 'SmartCode'}`);
  document.getElementById('designStage').classList.remove('show');
  hideLeadPages();
  setPolicyContentVisible(false);
  if (configuratorKey) renderStrategyConfiguratorPage(configuratorKey);
}

function showPolicyPage() {
  showBlacklistPolicyPage();
}

function showBlacklistPolicyPage() {
  document.querySelector('nav[aria-label="培育策略三级菜单"]').classList.remove('hidden');
  document.querySelector('.leads-nav').classList.remove('show');
  document.querySelector('.reports-nav').classList.remove('show');
  document.querySelector('.ops-nav').classList.remove('show');
  document.querySelectorAll('nav[aria-label="培育策略三级菜单"] .strategy-nav-item').forEach(item => item.classList.remove('active'));
  document.querySelector('.strategy-nav-item[data-page="blacklist-policy"]')?.classList.add('active');
  setSidebarActiveByName('培育策略');
  setStrategyConfigTabsVisible(false);
  setManualAiConfigTabsVisible(false);
  setExcellentConfigManageTabsVisible(false);
  document.getElementById('designStage').classList.remove('show');
  hideLeadPages();
  switchBlacklistTab('blacklist-policy-rules');
}

function switchBlacklistTab(tab = 'blacklist-policy-rules') {
  document.getElementById('addBlacklistUserModal')?.classList.remove('show');
  document.getElementById('blacklistUserDetailModal')?.classList.remove('show');
  document.getElementById('addBlacklistDealerModal')?.classList.remove('show');
  setBlacklistPolicyTabsVisible(true);
  document.querySelectorAll('#blacklistPolicyTabs .strategy-config-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  
  const rulesPageElements = document.querySelectorAll('.policy-content');
  const userListPage = document.getElementById('blacklistUserListPage');
  const dealerListPage = document.getElementById('blacklistDealerListPage');
  const dealerWhitelistPage = document.getElementById('dealerWhitelistListPage');
  
  if (tab === 'blacklist-policy-rules') {
    setPageName('培育策略 / 黑名单配置 / 黑名单策略');
    if (userListPage) userListPage.classList.remove('show');
    if (dealerListPage) dealerListPage.classList.remove('show');
    if (dealerWhitelistPage) dealerWhitelistPage.classList.remove('show');
    rulesPageElements.forEach(el => el.style.display = '');
    schedulePolicyRuleNoteAutoHide('blacklistPolicyRuleNote');
  } else if (tab === 'blacklist-user-list') {
    setPageName('培育策略 / 黑名单配置 / 用户黑名单');
    rulesPageElements.forEach(el => el.style.display = 'none');
    if (dealerListPage) dealerListPage.classList.remove('show');
    if (userListPage) userListPage.classList.add('show');
    if (typeof renderBlacklistUserListPage === 'function') renderBlacklistUserListPage();
  } else if (tab === 'blacklist-dealer-list') {
    setPageName('培育策略 / 黑名单配置 / 经销商黑名单');
    rulesPageElements.forEach(el => el.style.display = 'none');
    if (userListPage) userListPage.classList.remove('show');
    if (dealerListPage) dealerListPage.classList.add('show');
    if (dealerWhitelistPage) dealerWhitelistPage.classList.remove('show');
    if (typeof renderBlacklistDealerListPage === 'function') renderBlacklistDealerListPage();
  } else if (tab === 'dealer-whitelist-list') {
    setPageName('培育策略 / 黑名单配置 / 经销商白名单');
    rulesPageElements.forEach(el => el.style.display = 'none');
    if (userListPage) userListPage.classList.remove('show');
    if (dealerListPage) dealerListPage.classList.remove('show');
    if (dealerWhitelistPage) {
      dealerWhitelistPage.classList.add('show');
      if (typeof window.renderDealerWhitelistPage === 'function') window.renderDealerWhitelistPage();
    }
  }
}

function switchStrategyConfigTab(tab) {
  const labels = {
    policy: '黑名单策略',
    'call-status-policy': '通话状态配置',
    'ai-redial-policy': '外呼重推配置',
    'lead-dispatch': '线索下发配置',
    'sms-dispatch': '短信下发配置',
    'cold-lead-definition': '门店冷线索配置',
    'allocation-policy': '分配比例配置',
    'outbound-label-mapping': '外呼标签映射',
    'retention-data-config': '滞留数据配置',
    'tianwang-ai-dispatch': '天网付费自动下发'
  };
  setStrategyConfigTabsVisible(true);
  setManualAiConfigTabsVisible(false);
  setExcellentConfigManageTabsVisible(false);
  setStrategyConfigTabActive(tab);
  setPageName(`培育策略 / AI外呼配置 / ${labels[tab] || '黑名单策略'}`);
  document.getElementById('designStage').classList.remove('show');
  hideLeadPages();
  setPolicyContentVisible(tab === 'policy');
  if (tab === 'policy') {
    schedulePolicyRuleNoteAutoHide('blacklistPolicyRuleNote');
  }
  if (tab === 'call-status-policy') {
    document.getElementById('callStatusPolicyPage').classList.add('show');
    renderCallStatusPolicyPage();
  } else if (tab === 'ai-redial-policy') {
    document.getElementById('aiRedialPolicyPage').classList.add('show');
    renderAiRedialPolicyPage();
  } else if (tab === 'lead-dispatch') {
    document.getElementById('leadDispatchConfigPage').classList.add('show');
    renderLeadDispatchConfigPage();
    schedulePolicyRuleNoteAutoHide('leadDispatchRuleNote');
  } else if (tab === 'sms-dispatch') {
    document.getElementById('smsDispatchPolicyPage').classList.add('show');
    renderSmsDispatchPolicyPage();
    schedulePolicyRuleNoteAutoHide('smsDispatchRuleNote');
  } else if (tab === 'cold-lead-definition') {
    document.getElementById('coldLeadDefinitionPage').classList.add('show');
    renderColdLeadDefinitionPage();
  } else if (tab === 'allocation-policy') {
    activeLeadAssignmentDimension = 'allocation-policy';
    document.getElementById('leadAssignmentConfigPage').classList.add('show');
    renderLeadAssignmentConfigPage();
  } else if (tab === 'outbound-label-mapping') {
    document.getElementById('outboundLabelMappingPage').classList.add('show');
    renderOutboundLabelMappingPage();
  } else if (tab === 'retention-data-config') {
    document.getElementById('retentionDataConfigPage').classList.add('show');
    renderRetentionDataConfigPage();
  } else if (tab === 'tianwang-ai-dispatch') {
    document.getElementById('tianwangAiDispatchConfigPage').classList.add('show');
    renderTianwangPaidDispatchConfig('ai');
  }
}

function switchManualAiConfigTab(tab) {
  const labels = {
    'manual-unconnected-config': '未接通激活配置',
    'manual-unconverted-config': '总部冷线索配置',
    'follow-count-config': '跟进次数配置',
    'precall-task-config': '推送预外呼配置',
    'caller-number-sync': '主叫号码同步',
    'alicti-predict-precall-config': 'AliCti预测外呼配置',
    'next-visit-precall-config': '回访预外呼配置',
    'return-visit-order-config': '回访工单配置',
    'amap-map-config': '高德地图配置',
    'frequent-intent-policy': '关键行为提醒',
    'tianwang-manual-dispatch': '天网付费自动下发'
  };
  const configuratorKey = strategyConfiguratorPageMap[tab];
  setStrategyConfigTabsVisible(false);
  setManualAiConfigTabsVisible(true);
  setExcellentConfigManageTabsVisible(false);
  setManualAiConfigTabActive(tab);
  setPageName(`培育策略 / 人工外呼配置 / ${labels[tab] || '未接通激活配置'}`);
  document.getElementById('designStage').classList.remove('show');
  hideLeadPages();
  setPolicyContentVisible(false);
  if (tab === 'frequent-intent-policy') {
    document.getElementById('frequentIntentPolicyPage').classList.add('show');
  } else if (tab === 'caller-number-sync') {
    document.getElementById('callerNumberSyncPage').classList.add('show');
    renderCallerNumberSyncPage();
  } else if (tab === 'tianwang-manual-dispatch') {
    document.getElementById('tianwangManualDispatchConfigPage').classList.add('show');
    renderTianwangPaidDispatchConfig('manual');
  } else if (configuratorKey) {
    renderStrategyConfiguratorPage(configuratorKey);
  }
}

function showDesignStage(name) {
  setStrategyConfigTabsVisible(false);
  setManualAiConfigTabsVisible(false);
  setExcellentConfigManageTabsVisible(false);
  document.querySelector('nav[aria-label="培育策略三级菜单"]').classList.add('hidden');
  document.querySelector('.leads-nav').classList.remove('show');
  document.querySelector('.reports-nav').classList.remove('show');
  document.querySelector('.ops-nav').classList.remove('show');
  hideLeadPages();
  setPageName(name);
  setPolicyContentVisible(false);
  const designStage = document.getElementById('designStage');
  designStage.classList.add('show');
  document.getElementById('designStageDesc').textContent = `${name}正在产品设计阶段，后续将补充完整的页面内容。`;
}

function showHomePage() {
  showDesignStage('首页');
  setSidebarActiveByName('首页');
}

function showLeadImportPage() {
  hideLeadPages();
  setStrategyConfigTabsVisible(false);
  setManualAiConfigTabsVisible(false);
  setExcellentConfigManageTabsVisible(false);
  document.querySelector('nav[aria-label="培育策略三级菜单"]')?.classList.add('hidden');
  document.querySelector('.leads-nav')?.classList.remove('show');
  document.querySelector('.reports-nav')?.classList.remove('show');
  document.querySelector('.ops-nav')?.classList.remove('show');
  document.querySelector('.settings-nav')?.classList.remove('show');
  document.querySelector('.scheduling-nav')?.classList.remove('show');
  setSidebarActiveByName('线索导入');
  setPolicyContentVisible(false);
  document.getElementById('designStage')?.classList.remove('show');
  setPageName('NEV培育 / 线索导入');
  document.getElementById('leadImportPage')?.classList.add('show');
  if (typeof renderLeadImportPage === 'function') renderLeadImportPage();
}

document.querySelectorAll('.sidebar .sidebar-item').forEach(item => {
  item.addEventListener('click', () => {
    const name = item.textContent.trim();
    setSidebarActive(item);
    document.querySelector('.test-drive-nav')?.classList.remove('show');
    if (name === '培育策略') {
      showPolicyPage();
    } else if (name === '线索管理') {
      showLeadsPage();
    } else if (name === '试驾排程') {
      showTestDriveSchedulingPage();
    } else if (name === '线索导入') {
      showLeadImportPage();
    } else if (name === '培育任务') {
      showNurtureTaskPage();
    } else if (name === '统计报表') {
      showReportsPage();
    } else if (name === '系统监控') {
      showSystemMonitorPage();
    } else if (name === '任务排班') {
      showSchedulingPage();
    } else if (name === '质检管理') {
      showQualityReportPage();
    } else if (name === '基础设置') {
      showSystemSettingsPage('profile');
    } else if (name === '首页') {
      showHomePage();
    } else {
      showDesignStage(name);
    }
  });
});

function showLeadsPage(defaultName = '留资线索') {
  hideLeadPages();
  setStrategyConfigTabsVisible(false);
  setManualAiConfigTabsVisible(false);
  setExcellentConfigManageTabsVisible(false);
  setLeadDispatchAuditTabsVisible(defaultName === '线索分发审核');
  document.querySelector('nav[aria-label="培育策略三级菜单"]').classList.add('hidden');
  document.querySelector('.leads-nav').classList.add('show');
  document.querySelector('.test-drive-nav')?.classList.remove('show');
  document.querySelector('.reports-nav').classList.remove('show');
  document.querySelector('.ops-nav').classList.remove('show');
  setLeadNavActive(defaultName);
  setPageName(`线索管理 / ${defaultName}`);
  setPolicyContentVisible(false);
  const designStage = document.getElementById('designStage');

  if (defaultName === '留资线索') {
    designStage.classList.remove('show');
    const page = document.getElementById('resourceLeadPage');
    page.classList.add('show');
    initResourceLeadPage();
  } else if (defaultName === '培育线索') {
    designStage.classList.remove('show');
    const leadPage = document.getElementById('nurtureLeadPage');
    leadPage.classList.add('show');
    initNurtureLeadPage();
  } else if (defaultName === '留资未满') {
    designStage.classList.remove('show');
    const unfilledPage = document.getElementById('resourceUnfilledPage');
    unfilledPage.classList.add('show');
    initResourceUnfilledPage();
  } else if (defaultName === '三无忧') {
    designStage.classList.remove('show');
    const worryFreePage = document.getElementById('worryFreePage');
    worryFreePage.classList.add('show');
    renderWorryFreeBatchTable();
  } else if (defaultName === '线索分发审核') {
    designStage.classList.remove('show');
    if (typeof switchLeadDispatchAuditTab === 'function') {
      switchLeadDispatchAuditTab('lead-dispatch-audit-ai-cold');
    } else {
      const auditPage = document.getElementById('leadDispatchAuditPage');
      if (auditPage) auditPage.classList.add('show');
    }
  } else {
    designStage.classList.add('show');
    document.getElementById('designStageDesc').textContent = `${defaultName}正在产品设计阶段，后续将补充完整的页面内容。`;
  }
}

function showTestDriveSchedulingPage() {
  hideLeadPages();
  setStrategyConfigTabsVisible(false);
  setManualAiConfigTabsVisible(false);
  setExcellentConfigManageTabsVisible(false);
  setLeadDispatchAuditTabsVisible(false);
  document.querySelector('nav[aria-label="培育策略三级菜单"]')?.classList.add('hidden');
  document.querySelector('.leads-nav')?.classList.remove('show');
  document.querySelector('.test-drive-nav')?.classList.add('show');
  document.querySelector('.reports-nav')?.classList.remove('show');
  document.querySelector('.ops-nav')?.classList.remove('show');
  document.querySelector('.settings-nav')?.classList.remove('show');
  document.querySelector('.scheduling-nav')?.classList.remove('show');
  setSidebarActiveByName('试驾排程');
  setTestDriveNavActive('ai');
  setPolicyContentVisible(false);
  document.getElementById('designStage')?.classList.remove('show');
  setPageName('NEV培育 / 试驾排程 / 中台推送监控');
  document.getElementById('aiTestDriveSchedulePage')?.classList.add('show');
  if (typeof renderAiTestDriveSchedulePage === 'function') renderAiTestDriveSchedulePage();
}

function setTestDriveNavActive(source) {
  document.querySelectorAll('.test-drive-nav .strategy-nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.source === source);
  });
}

function switchTestDriveSource(source) {
  if (source === 'manual') {
    if (typeof openManualTestDriveAppointmentLeadPage === 'function') openManualTestDriveAppointmentLeadPage();
    return;
  }
  showTestDriveSchedulingPage();
}

function switchLeadsNav(el) {
  document.querySelectorAll('.leads-nav .strategy-nav-item').forEach(item => item.classList.remove('active'));
  el.classList.add('active');
  showLeadsPage(el.textContent.trim());
}

function switchReportsNav(el) {
  document.querySelectorAll('.reports-nav .strategy-nav-item').forEach(item => item.classList.remove('active'));
  el.classList.add('active');
  showReportsPage(el.textContent.trim());
}

// Static top-level navigation is routed through the same declarative action
// bridge as dynamic controls; callbacks resolve only to these named handlers.
registerUiActionCallback('strategy-nav-switch', el => switchStrategyNav(el));
registerUiActionCallback('leads-nav-switch', el => switchLeadsNav(el));
registerUiActionCallback('test-drive-source-switch', source => switchTestDriveSource(source));
registerUiActionCallback('reports-nav-switch', el => switchReportsNav(el));
registerUiActionCallback('ops-nav-switch', el => switchOpsNav(el));
registerUiActionCallback('settings-subpage-switch', sub => switchSettingsSubPage(sub));
registerUiActionCallback('strategy-config-tab-switch', tab => switchStrategyConfigTab(tab));
registerUiActionCallback('manual-config-tab-switch', tab => switchManualAiConfigTab(tab));
registerUiActionCallback('excellent-config-tab-switch', tab => switchExcellentConfigManageTab(tab));
registerUiActionCallback('blacklist-tab-switch', tab => switchBlacklistTab(tab));


function showQualityReportPage(defaultTab) {
  defaultTab = defaultTab || 'quality-report-old';
  hideLeadPages();
  setStrategyConfigTabsVisible(false);
  setManualAiConfigTabsVisible(false);
  setExcellentConfigManageTabsVisible(false);
  document.querySelector('nav[aria-label="培育策略三级菜单"]')?.classList.add('hidden');
  document.querySelector('.leads-nav')?.classList.remove('show');
  document.querySelector('.reports-nav')?.classList.remove('show');
  document.querySelector('.ops-nav')?.classList.remove('show');
  document.querySelector('.settings-nav')?.classList.remove('show');
  document.querySelector('.scheduling-nav')?.classList.remove('show');
  document.querySelector('.quality-nav')?.classList.add('show');
  document.querySelectorAll('.quality-nav .strategy-nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.tab === defaultTab);
  });
  setSidebarActiveByName('质检管理');
  setPolicyContentVisible(false);
  document.getElementById('designStage')?.classList.remove('show');
  const labels = {
    'quality-report-old': '旧质检看板',
    'quality-report': '质检看板',
    'quality-appeal': '质检申诉',
    'quality-detail': '质检明细'
  };
  setPageName('质检管理 / ' + (labels[defaultTab] || '旧质检看板'));
  if (defaultTab === 'quality-report-old') {
    document.getElementById('qualityReportOldPage')?.classList.add('show');
    if (typeof renderQualityReportOldPage === 'function') renderQualityReportOldPage();
  } else if (defaultTab === 'quality-report') {
    document.getElementById('qualityReportPage')?.classList.add('show');
    if (typeof renderQualityReportPage === 'function') renderQualityReportPage();
  } else if (defaultTab === 'quality-appeal') {
    document.getElementById('qualityAppealPage')?.classList.add('show');
    if (typeof renderQualityAppealPage === 'function') renderQualityAppealPage();
  } else if (defaultTab === 'quality-detail') {
    document.getElementById('qualityCheckDetailsPage')?.classList.add('show');
    if (typeof renderQualityCheckDetailsPage === 'function') renderQualityCheckDetailsPage();
  } else {
    showDesignStage('质检管理 / ' + (labels[defaultTab] || defaultTab));
    setSidebarActiveByName('质检管理');
  }
}

registerUiActionCallback('quality-nav-switch', function(tab) {
  showQualityReportPage(tab);
});
