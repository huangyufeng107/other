// ===== NEV培育 - 培育任务（电销员工作台） - 复刻现网三栏布局 =====
(function() {
'use strict';

// ==================== 数据定义 ====================
const nurtureTaskQueues = [
  { id: 'new', name: '新任务', count: 0, group: 'normal' },
  { id: 'today', name: '当日跟进', count: 2, group: 'normal' },
  { id: 'overdue', name: '逾期任务', count: 5, group: 'normal' },
  { id: 'future', name: '未来任务', count: 0, group: 'normal' },
  { id: 'drive_new', name: '新任务', count: 1, group: 'drive' },
  { id: 'drive_today', name: '当日跟进', count: 0, group: 'drive' },
  { id: 'drive_overdue', name: '逾期任务', count: 0, group: 'drive' },
  { id: 'drive_future', name: '未来任务', count: 0, group: 'drive' }
];

const contactStatusOptions = [
  { value: 'connected', label: '正常接通' },
  { value: 'rejected', label: '客户拒绝' },
  { value: 'no_answer', label: '无人接听' },
  { value: 'busy', label: '忙音/秘书台' },
  { value: 'shutdown', label: '关机' },
  { value: 'out_of_service', label: '停机' },
  { value: 'invalid', label: '空号' },
  { value: 'wechat_follow_up', label: '企微跟进' }
];

const visitResultMap = {
  connected: [
    { value: 'next_visit', label: '下次回访', needFollowTime: true },
    { value: 'intentional', label: '有意向', needFollowTime: true },
    { value: 'considering', label: '待考虑', needFollowTime: true },
    { value: 'appointment', label: '已邀约到店', needFollowTime: true, needStoreVisit: true },
    { value: 'test_drive', label: '已预约试驾', needFollowTime: true, needStoreVisit: true },
    { value: 'ordered', label: '已下订', needFollowTime: false },
    { value: 'purchased', label: '已成交', needFollowTime: false },
    { value: 'invalid', label: '无效线索', needFollowTime: false },
    { value: 'no_intent', label: '无意向', needFollowTime: false }
  ],
  rejected: [
    { value: 'reject_call', label: '拒接', needFollowTime: true },
    { value: 'do_not_disturb', label: '请勿打扰', needFollowTime: false },
    { value: 'complaint', label: '投诉', needFollowTime: false }
  ],
  no_answer: [
    { value: 'callback', label: '稍后回拨', needFollowTime: true },
    { value: 'sms_followup', label: '短信跟进', needFollowTime: true }
  ],
  busy: [{ value: 'callback', label: '稍后回拨', needFollowTime: true }],
  shutdown: [{ value: 'callback', label: '稍后回拨', needFollowTime: true }],
  out_of_service: [{ value: 'invalid_number', label: '号码失效', needFollowTime: false }],
  invalid: [{ value: 'invalid_number', label: '空号无效', needFollowTime: false }],
  wrong_number: [{ value: 'wrong_number_result', label: '错号', needFollowTime: false }]
};

const intentLevelOptions = DccLeadIntent.options('task');

const resultReasonMap = {
  next_visit: ['客户忙，改期联系', '需家人商议', '需要再了解', '其他'],
  intentional: ['价格商谈中', '已邀约到店', '确认车型配置', '金融方案沟通中', '其他'],
  considering: ['对比竞品中', '价格待考虑', '需实地看车', '其他'],
  appointment: ['已确定到店时间', '需提前确认接待', '其他'],
  test_drive: ['已预约试驾时间', '指定试驾车型', '其他'],
  ordered: ['线上已付订金', '到店签约中', '其他'],
  purchased: ['全款购车', '贷款已批', '置换完成', '其他'],
  invalid: ['非本人', '无购车需求', '重复线索', '其他'],
  no_intent: ['已购其他品牌', '暂无购车计划', '预算不符', '对品牌无兴趣', '其他'],
  reject_call: ['明确拒接', '态度恶劣', '其他'],
  do_not_disturb: ['要求勿扰', '已拉黑', '其他'],
  complaint: ['服务投诉', '产品投诉', '其他'],
  callback: ['短时占线', '未接听', '其他'],
  sms_followup: ['未接通发短信', '客户要求短信', '其他'],
  invalid_number: ['停机', '空号', '其他'],
  wrong_number_result: ['错号', '其他']
};

const purchaseTypeOptions = ['全款', '贷款/分期', '置换', '以租代购'];
// The low-score rule evaluates the visit result, independently of contact status.
Object.values(visitResultMap).forEach(options => {
  options.push({ value: 'no_answer_dispatch', label: '无人接听下发', needFollowTime: false });
  options.push({ value: 'dormant_unreachable', label: '休眠失联', needFollowTime: false });
});
resultReasonMap.no_answer_dispatch = ['手机响铃无人接听', '忙音/秘书台', '其他'];
resultReasonMap.dormant_unreachable = ['三天四次无法接通', '用户要求不联系', '其他'];
resultReasonMap.intent_lead = resultReasonMap.intentional;
resultReasonMap.closed_invalid = resultReasonMap.invalid;

const planBuyTimeOptions = ['7天内', '15天内', '1个月内', '3个月内', '半年内', '1年内', '暂无计划'];
const addWecomOptions = ['已添加', '未添加', '客户拒绝', '无需添加'];
const genderOptions = ['男', '女', '未知'];
const carSeriesOptions = ['N6', 'N7', 'NX8', '轩逸', '天籁', '逍客', '奇骏', 'ARIYA艾睿雅', '探陆'];

const intentStoreOptions = [
  { code: 'DLR-BJ-CY-002', name: '北京东风日产朝阳店', region: '北京 朝阳区' },
  { code: 'DLR-BJ-LZ-001', name: '北京东风南方丽泽（过渡）', region: '北京 丰台区' },
  { code: 'DLR-GD-GZ-001', name: '广州东风日产天河店', region: '广东省 广州市 天河区' },
  { code: 'DLR-GD-SZ-002', name: '深圳东风日产南山店', region: '广东省 深圳市 南山区' },
  { code: 'DLR-SH-PD-004', name: '上海东风日产浦东店', region: '上海 浦东新区' },
  { code: 'DLR-ZJ-HZ-003', name: '杭州东风日产西湖店', region: '浙江省 杭州市 西湖区' },
  { code: 'DLR-SC-CD-005', name: '成都东风日产高新店', region: '四川省 成都市 高新区' }
];

// 意向门店选择弹窗的示例数据：保留现网常用筛选维度和可追踪的门店属性。
const intentStorePickerRows = [
  { code: 'B0139', name: '北京东风南方丽泽', series: 'N7', province: '北京市', city: '北京市', district: '丰台区', network: '零售交付中心', status: '启用', phone: '010-63855871', address: '北京市丰台区丰管路16号11号楼', tianwang: true },
  { code: 'J0413', name: '重庆东风南方西南汽贸城', series: 'N7', province: '重庆市', city: '重庆市', district: '渝北区', network: '零售交付中心', status: '启用', phone: '023-67806677', address: '重庆市渝北区宝圣湖街道两港南路104号', tianwang: true },
  { code: 'G2973', name: '佛山吉泰', series: 'N7', province: '广东省', city: '佛山市', district: '禅城区', network: '零售交付中心', status: '启用', phone: '0757-85396990', address: '佛山市禅城区南庄樵乐路吉利工业区自编001号（住所申报）', tianwang: false },
  { code: 'B0138', name: '北京福源易众', series: 'N7', province: '北京市', city: '北京市', district: '昌平区', network: '零售交付中心', status: '启用', phone: '010-61752966', address: '北京市昌平区北七家镇东三旗村村北辰亚运村汽车交易市场内3-7', tianwang: true },
  { code: 'J1852', name: '成都东风南方青羊苏坡', series: 'N7', province: '四川省', city: '成都市', district: '青羊区', network: '零售交付中心', status: '启用', phone: '028-86230888', address: '四川省成都市青羊区西三环路四段65号', tianwang: true },
  { code: 'G3008', name: '南宁恒信东顺', series: 'N7', province: '广西壮族自治区', city: '南宁市', district: '高新区', network: '零售交付中心', status: '启用', phone: '0771-8078255', address: '南宁市高新技术开发区罗文大道与大学西路交汇处恒信汽车城', tianwang: false },
  { code: 'A0937', name: '沈阳东风南方辽沈', series: 'N7', province: '辽宁省', city: '沈阳市', district: '浑南区', network: '零售交付中心', status: '启用', phone: '024-25817333', address: '辽宁省沈阳市经济技术开发区沈辽西路118号', tianwang: true },
  { code: 'DLR-GD-GZ-001', name: '广州东风日产天河店', series: 'N6,N7', province: '广东省', city: '广州市', district: '天河区', network: '零售交付中心', status: '启用', phone: '020-85551234', address: '广州市天河区黄埔大道西', tianwang: false },
  // 分页演示沿用赛马门店字典中的门店编码。未提供的地址和电话留空。
  { code: 'A0906', name: '沈阳汇丰沈大', series: 'N7', province: '辽宁省', city: '沈阳市', district: '和平区', network: '零售交付中心', status: '启用', phone: '', address: '', tianwang: false },
  { code: 'A0910', name: '沈阳中晨诚隆', series: 'N7', province: '辽宁省', city: '沈阳市', district: '铁西区', network: '零售交付中心', status: '启用', phone: '', address: '', tianwang: false },
  { code: 'A0902', name: '沈阳新世纪', series: 'N7', province: '辽宁省', city: '沈阳市', district: '沈河区', network: '零售交付中心', status: '启用', phone: '', address: '', tianwang: false },
  { code: 'A0909', name: '沈阳新世纪浑南', series: 'N7', province: '辽宁省', city: '沈阳市', district: '浑南区', network: '零售交付中心', status: '启用', phone: '', address: '', tianwang: false },
  { code: 'B0104', name: '北京东风南方亮马', series: 'N7', province: '北京市', city: '北京市', district: '朝阳区', network: '零售交付中心', status: '启用', phone: '', address: '', tianwang: false }
];

function getIntentStoreName(code) {
  return intentStorePickerRows.find(store => store.code === code)?.name
    || intentStoreOptions.find(store => store.code === code)?.name
    || code;
}

window.getNurtureIntentStoreName = getIntentStoreName;

const maskedIntentCatalog = {
  series: carSeriesOptions,
  storeName: getIntentStoreName,
  pickStore: openMaskedIntentStorePicker,
  contactStatusOptions, genderOptions, intentLevelOptions, purchaseTypeOptions, planBuyTimeOptions, addWecomOptions
};

let storePickerState = null;

function makeLeadInfo(overrides) {
  return Object.assign({
    phone: '-', ipLocation: '-', leadType: '-', leadSource: '-', firstLeadStatus: '-',
    firstIntentLevel: '-', initScore: '-', intentCar: '-', latestIntentSeries: '-', followCount: '-',
    createTime: '-', leadStatus: '-', leadDesc: '', intentStore: '-', buyTime: '-',
    carModel: '-', purchaseStore: '-', vin: '-', leadRemark: '', leadCode: '-',
    taskCode: '-', channelName: '-', mediaName: '-', projectName: '-', aiCalled: '否'
  }, overrides || {});
}

const nurtureTaskItems = [
  {
    id: 'NT-T1', queue: 'today', name: '吴女士', phone: '11700000007', level: 'C',
    assignedAt: '2026-05-18 16:45', receivedAt: '2026-05-18 16:50',
    dueLabel: '今日 16:50', tag: '回访提交', isDriveTask: false,
    leadInfo: makeLeadInfo({
      phone: '11700000007', leadSource: 'id: 1-DNDC-车巴巴', firstLeadStatus: '培育中',
      firstIntentLevel: 'C', initScore: '45分', intentCar: '456 ( L343 )', createTime: '2026-05-18 16:50:55',
      leadStatus: '培育中', intentStore: '北京东风南方丽泽（过渡）',
      leadCode: '1846296533270691', taskCode: '2026051816500000017'
    }),
    formData: { contactStatus: 'rejected', gender: '', visitResult: 'next_visit', intentLevel: 'E', altPhone: '', lastVisitTime: '-', nextVisitTime: '', intentCar: '天籁·鸿蒙座舱', intentStore: '', purchaseType: '', planBuyTime: '', wecomStatus: '', expectStoreTime: '', resultReason: '', visitDesc: '', remark: '' },
    timelineEvents: [], visitRecords: [],
    customerProfile: { ownerTags: {}, buyIntent: { awareness: '', planTime: '未知', ownBrand: '-', competitors: '-', focus: ['未知'] } },
    wishlist: []
  },
  {
    id: 'NT-T2', queue: 'today', name: '林先生', phone: '11400000018', level: 'C',
    assignedAt: '2026-05-18 14:30', receivedAt: '2026-05-18 14:37',
    dueLabel: '今日 14:37', tag: '回访提交', isDriveTask: false,
    leadInfo: makeLeadInfo({
      phone: '11400000018', ipLocation: '-', leadType: '线索状态分配--休眠未购',
      leadSource: 'AI智能外呼', firstLeadStatus: '休眠未购', firstIntentLevel: 'C', initScore: '82分',
      intentCar: 'N6', latestIntentSeries: 'N6', followCount: '5次',
      createTime: '2026-05-15 10:20:00', leadStatus: '培育中', leadDesc: '关注N6智驾版，询问置换补贴',
      intentStore: '广州东风日产天河店', buyTime: '1个月内', carModel: 'N6 2026款 智驾版',
      purchaseStore: '广州东风日产天河店', leadRemark: '客户周末方便接听',
      leadCode: '1846296533270692', taskCode: '2026051814370000018',
      channelName: 'R3-天网行动', mediaName: '百度有驾', projectName: 'N6新品推广', aiCalled: '是'
    }),
    formData: { contactStatus: 'connected', gender: '男', visitResult: 'next_visit', intentLevel: 'H', altPhone: '', lastVisitTime: '2026-05-17 15:00', nextVisitTime: '', intentCar: 'N6', intentStore: 'DLR-GD-GZ-001', purchaseType: '置换', planBuyTime: '1个月内', wecomStatus: '已添加', expectStoreTime: '', resultReason: '客户忙，改期联系', visitDesc: '客户今天在开会，约定明天上午10点再次联系，重点介绍置换补贴政策。', remark: '高意向客户，优先跟进' },
    timelineEvents: [
      { type: 'lead', title: '线索入库', time: '2026-05-15 10:20', desc: '百度有驾留资，关注N6智驾版' },
      { type: 'call', title: '首次外呼-已接通', time: '2026-05-16 14:30', desc: '客户表示感兴趣，需了解置换政策', agent: '张敏' },
      { type: 'sms', title: '短信发送', time: '2026-05-16 14:35', desc: '已发送N6产品手册与置换补贴说明' },
      { type: 'wecom', title: '企微添加', time: '2026-05-17 09:00', desc: '客户通过企微好友申请' },
      { type: 'call', title: '二次回访-下次回访', time: '2026-05-17 15:00', desc: '详细沟通置换方案，约定周末到店', agent: '张敏' }
    ],
    visitRecords: [
      {
        result: '无人接听下发', status: '无人接听', agent: '张敏', time: '2026-07-29 09:30',
        desc: '拨打电话3次均未接通，系统根据预设规则自动触发无人接听下发动作。',
        remark: '已自动转投下发队列，等待下一轮多渠道自动触达。',
        dispatchSummary: '经AI多维度评估，外呼未接通但意向分达57，系统已将线索由C级提权至B级。建议采用“痛点直击”话术策略，优先致电跟进。'
      },
      {
        result: '下次回访', status: '正常接通', agent: '张敏', time: '2026-07-28 15:30',
        desc: '客户关注续航里程与置换补贴政策，约定本周末到店体验 N6 智驾版。',
        remark: '需提前一日电话回访确认到店行程与试驾专员安排。'
      },
      {
        result: '下次回访', status: '企微跟进', agent: '李雷', time: '2026-07-25 10:20',
        desc: '已通过微信发送 N6 官方选配手册与 2000 元购车膨胀券。',
        remark: '客户微信已查收，表示优先考虑置换方案。'
      }
    ],
    customerProfile: {
      ownerTags: { keepCarModel: '轩逸·纯电', useYears: '5年', mileage: '8万公里', lastReturnStore: '2026-03-15 广州天河店' },
      buyIntent: { awareness: '日产粉丝', planTime: '1个月内', ownBrand: '日产', competitors: '比亚迪宋PLUS', focus: ['智驾', '三电', '空间'] },
      habits: { dailyCommute: '通勤30km', chargingCond: '有', parkingCond: '有' },
      lifestyle: { familySize: '3口之家', hobby: '自驾游' }
    },
    aiInsight: {
      levelText: '高', score: 82, levelColor: '#dc2626',
      summary: '当前评为<strong>高等级</strong>：计划<strong>1个月内</strong>换购<strong>N6</strong>，<strong>需置换</strong>；已添加企微、到店1次，试驾意愿强烈。建议推介2年0息+置换补贴方案。',
      tags: {
        basic: [['年龄段', '35-45岁'], ['职业', 'IT工程师'], ['城市', '广州']],
        intent: [['购车预算', '16-20万'], ['付款方式', '置换'], ['关注点', '智驾/三电/续航'], ['竞品', '比亚迪宋PLUS']],
        behavior: [['近三月访问', '28次'], ['有效留资', '3次'], ['到店', '1次']]
      }
    },
    wishlist: [{ car: 'N6 智驾版', config: '极光蓝+棕内饰', note: '优先选高阶智驾包', addTime: '2026-05-16' }]
  },
  {
    id: 'NT-DR1', queue: 'drive_new', name: '张先生', phone: '13800008888', level: 'H',
    assignedAt: '2026-09-10 15:05', receivedAt: '2026-09-10 15:10', plannedVisitAt: '2026-09-28 10:00',
    dueLabel: '今日 14:00', tag: '逾期未到店', isDriveTask: true,
    driveInfo: {
      bookingCode: 'YYTJ2026090800125', scheduleCode: 'NEVSP202609080045',
      driveType: '到店试驾', driveVehicle: '粤AC6666（N7·曜石黑）',
      driveSeries: 'N7（AE01）— 高级灰', driveTimeSlot: '14:00–14:30',
      appointmentDate: '2026-09-10', driveStatus: '逾期未到店',
      cancelTag: '系统取消', dccInitialStatus: '待挽回'
    },
    leadInfo: makeLeadInfo({
      phone: '13800008888', ipLocation: '广东广州', leadType: '试驾预约线索',
      leadSource: 'AI外呼排程', firstLeadStatus: '已预约试驾', firstIntentLevel: 'H', initScore: '88分',
      intentCar: 'N7', latestIntentSeries: 'N7', followCount: '2次',
      createTime: '2026-09-08 09:00:00', leadStatus: '逾期未到店',
      leadDesc: '客户原预约今日 14:00 试驾 N7，专营店核销为逾期未到店。需坐席开展流失访谈并争取二次激活重新排程。',
      intentStore: '广州东风日产天河店', buyTime: '1个月内', carModel: 'N7 2026款 四驱版',
      leadRemark: '专营店反馈：客户超时1小时未到店，电话未接通，转入总部坐席开展流失排查与二次邀约。',
      leadCode: '1846296533270700', taskCode: '202609091400000001D',
      channelName: 'AI外呼排程', projectName: 'N7试驾招募'
    }),
    formData: {
      contactStatus: 'CONNECTED',
      unfulfilledReason: '暂存点单',
      visitResult: 'dispatch_store',
      intentLevel: 'H',
      intentStore: 'DLR-GD-GZ-001',
      leadType: '试驾留资线索',
      nextVisitTime: '',
      visitDesc: '客户表示今日因公司临时召开紧急会议未能如约到店，对N7四驱版仍然保持浓厚兴趣。已协助重新预约本周六下午14:00到广州天河店试驾，客户已确认同意赴约。'
    },
    timelineEvents: [
      { type: 'lead', title: 'AI外呼建单成功', time: '2026-09-08 09:00', desc: 'AI外呼确认试驾四要素，生成预约单号 YYTJ2026090800125' },
      { type: 'call', title: '中台回执确立', time: '2026-09-08 09:02', desc: 'NEV中台落库成功，生成排程编码 NEVSP202609080045 并直派广州天河店' },
      { type: 'lead', title: '专营店核销未到店', time: '2026-09-10 15:00', desc: '超过预约时段，专营店在系统核销为【逾期未到店】，触发总部试驾挽回工单' }
    ],
    visitRecords: [
      {
        round: 2,
        isLatest: true,
        contactStatus: '正常接通',
        visitResult: '下次回访',
        unfulfilledReason: '暂存点单',
        intentLevel: 'A',
        leadType: '高意向定单线索',
        intentStore: '成都东风日产高新店',
        nextVisitTime: '2026-09-28 10:00',
        followStatus: '跟进中',
        agent: 'seat_sz_05',
        time: '2026-09-24 14:30',
        desc: '客户已于昨日完成深度试驾，对NX8底盘舒适性及隔音表现高度认可，正在对比竞品，已向客户提供置换补贴政策，推进国庆前下订。'
      },
      {
        round: 1,
        isLatest: false,
        contactStatus: '企微跟进',
        visitResult: '下发门店',
        intentLevel: 'B',
        leadType: '到店意向线索',
        intentStore: '成都东风日产高新店',
        nextVisitTime: '2026-09-24 14:00',
        followStatus: '跟进中',
        agent: 'seat_sz_05',
        time: '2026-09-16 15:50',
        desc: '客户工作繁忙，已确认工作日下午到店试驾。'
      }
    ],
    customerProfile: { ownerTags: {}, buyIntent: { awareness: '基本了解', planTime: '1个月内', ownBrand: '-', competitors: '特斯拉Model Y', focus: ['动力', '智驾', '外观'] } },
    wishlist: [{ car: 'N7 四驱版', config: '曜石黑+黑内饰', note: '关注四驱性能', addTime: '2026-09-08' }]
  }
];

// 试驾排程补充示例：覆盖阶段五真实断点（逾期未到店、临时取消）
function makeDriveScheduleTask(data) {
  const initScoreVal = data.initScore != null ? (typeof data.initScore === 'number' ? `${data.initScore}分` : data.initScore) : (data.level === 'H' ? '88分' : (data.level === 'A' ? '76分' : (data.level === 'B' ? '65分' : '45分')));
  return {
    isDriveTask: true,
    tag: data.tag || '逾期未到店',
    level: data.level || 'B',
    initScore: initScoreVal,
    driveInfo: {
      bookingCode: data.bookingCode,
      scheduleCode: data.scheduleCode,
      driveType: '到店试驾',
      driveVehicle: data.driveVehicle,
      driveSeries: data.driveSeries,
      driveTimeSlot: data.driveTimeSlot,
      appointmentDate: data.appointmentDate,
      driveStatus: data.driveStatus || '逾期未到店',
      cancelTag: data.cancelTag || '-',
      dccInitialStatus: '待挽回'
    },
    leadInfo: makeLeadInfo({
      phone: data.phone, ipLocation: data.ipLocation, leadType: '试驾预约线索',
      leadSource: data.leadSource || 'AI外呼排程', firstLeadStatus: '已预约试驾', firstIntentLevel: data.level,
      initScore: initScoreVal,
      intentCar: data.series, latestIntentSeries: data.series, followCount: data.followCount,
      createTime: data.createTime, leadStatus: data.driveStatus || '逾期未到店', leadDesc: data.leadDesc,
      intentStore: data.store, buyTime: data.buyTime, carModel: data.carModel,
      leadRemark: data.leadRemark, leadCode: data.leadCode, taskCode: data.taskCode,
      channelName: data.leadSource || 'AI外呼排程', projectName: '试驾流失挽回'
    }),
    formData: {
      contactStatus: data.contactStatus || 'CONNECTED',
      unfulfilledReason: data.unfulfilledReason || '暂存点单',
      visitResult: data.visitResult || 'dispatch_store',
      intentLevel: data.level || 'B',
      intentStore: data.storeCode || 'DLR-GD-GZ-001',
      leadType: '试驾留资线索',
      nextVisitTime: '',
      visitDesc: data.visitDesc || '客户反馈因行程安排冲突未能到店，经坐席电话沟通，已协调顺延排期。'
    },
    timelineEvents: [{ type: 'lead', title: '试驾断点触发', time: data.createTime.slice(0, 16), desc: data.leadDesc }],
    visitRecords: [],
    customerProfile: { ownerTags: {}, buyIntent: { awareness: '基本了解', planTime: data.buyTime, ownBrand: '-', competitors: '-', focus: ['试驾体验', '金融方案'] } },
    wishlist: [],
    ...data
  };
}

const t3OriginalStore = 'DLR-GD-GZ-001';
const t3DemoResponses = [
  {orderNo: 'TD-T3-DEMO-001', matched: true, name: '林女士（演示）', tail: '3101', series: 'N6', followupTime: '14:00', note: '客户仍选原店，希望改到其他时段。'},
  {orderNo: 'TD-T3-DEMO-002', matched: true, name: '许先生（演示）', tail: '3102', series: 'N7', followupTime: '15:30', note: '客户希望换到佛山吉泰。'},
  {orderNo: 'TD-T3-DEMO-003', matched: true, name: '周女士（演示）', tail: '3103', series: 'N7', followupTime: '16:30', note: '演示回访期间原门店已重排。坐席可以照常提交。', storeRescheduled: true},
  {orderNo: 'TD-T3-DEMO-001', matched: true},
  {orderNo: 'TD-T3-DEMO-004', matched: false}
];
const t3DemoTasks = new Map();
for (const response of t3DemoResponses) {
  if (!response.matched || t3DemoTasks.has(response.orderNo)) continue;
  const task = makeDriveScheduleTask({
    id: response.orderNo, queue: 'drive_today', name: response.name, phone: '1380000' + response.tail,
    tag: 'T+3 未重排', dueLabel: '今日 ' + response.followupTime, level: 'B', assignedAt: '2026-12-08 09:00',
    plannedVisitAt: '2026-12-08 ' + response.followupTime,
    receivedAt: '2026-12-08 09:00', createTime: '2026-12-08 09:00:00',
    bookingCode: 'YY-' + response.orderNo, scheduleCode: response.orderNo,
    driveSeries: response.series, driveTimeSlot: '10:00–11:00', appointmentDate: '2026-12-04',
    driveStatus: '逾期未到店', ipLocation: '广东广州', leadSource: '人工坐席回访建单',
    series: response.series, followCount: '0次', leadDesc: '原试驾工单命中 T+3 未重排，待总部回访。',
    store: getIntentStoreName(t3OriginalStore), storeCode: t3OriginalStore,
    leadCode: 'LEAD-' + response.orderNo, taskCode: 'HF-' + response.orderNo,
    t3Demo: response
  });
  Object.assign(task.formData, {visitResult: '', visitDesc: '', unfulfilledReason: '', intentCar: response.series});
  t3DemoTasks.set(response.orderNo, task);
}
nurtureTaskItems.unshift(...t3DemoTasks.values());
window.t3TestDriveDemo = {
  tasks: () => [...t3DemoTasks.values()],
  find: orderNo => t3DemoTasks.get(orderNo)
};

nurtureTaskItems.push(
  makeDriveScheduleTask({
    id: 'NT-DR2', queue: 'drive_today', name: '李女士', phone: '13600005268', level: 'A', initScore: '76分', dueLabel: '今日 17:30', tag: '用户取消',
    assignedAt: '2026-09-10 15:20', receivedAt: '2026-09-10 15:25',
    bookingCode: 'YYTJ2026090900181', scheduleCode: 'NEVSP202609090050', driveVehicle: '粤AD9888（N6·珠光白）', driveSeries: 'N6（E03）— 智享版', driveTimeSlot: '17:30–18:00', appointmentDate: '2026-09-10', driveStatus: '已取消', cancelTag: '用户取消',
    ipLocation: '广东广州', leadSource: '人工坐席回访建单', series: 'N6', followCount: '1次', createTime: '2026-09-09 11:15:00', leadDesc: '客户临时因出差电话告知取消试驾，需回访排查顾虑并协助顺延改期。', store: '广州东风日产天河店', storeCode: 'DLR-GD-GZ-001', buyTime: '1个月内', carModel: 'N6 2026款 智享版', leadRemark: '客户表示对N6外观与空间很喜欢，希望能周末重新约试驾。', leadCode: '1846296533270721', taskCode: '2026090917300000031', gender: '女',
    visitRecords: []
  }),
  makeDriveScheduleTask({
    id: 'NT-DR3', queue: 'drive_overdue', name: '陈先生', phone: '13900003176', level: 'B', initScore: '65分', dueLabel: '逾期 2 h', tag: '门店取消',
    assignedAt: '2026-09-09 10:30', receivedAt: '2026-09-09 10:35',
    bookingCode: 'YYTJ2026090800156', scheduleCode: 'NEVSP202609080048', driveVehicle: '粤AE3108（天籁·曜石黑）', driveSeries: '天籁（L34）— 智驾版', driveTimeSlot: '10:00–10:30', appointmentDate: '2026-09-09', driveStatus: '已取消', cancelTag: '门店取消',
    ipLocation: '广东佛山', leadSource: 'AI外呼排程', series: '天籁', followCount: '2次', createTime: '2026-09-08 15:40:00', leadDesc: '专营店因试驾车辆调配冲突取消，需总部坐席致电安抚并协助更换门店或改期。', store: '广州东风日产天河店', storeCode: 'DLR-GD-GZ-001', buyTime: '3个月内', carModel: '天籁 2.0T 智驾版', leadRemark: '已取消，坐席需致电致歉并协助改约就近门店。', leadCode: '1846296533270722', taskCode: '2026090910000000032', gender: '男',
    visitRecords: []
  }),
  makeDriveScheduleTask({
    id: 'NT-DR4', queue: 'drive_future', name: '王女士', phone: '13500008602', level: 'B', initScore: '62分', dueLabel: '3d后 09:30', tag: '门店取消',
    assignedAt: '2026-09-10 09:15', receivedAt: '2026-09-10 09:20', plannedVisitAt: '2026-09-12 09:30',
    bookingCode: 'YYTJ2026091000203', scheduleCode: 'NEVSP202609100054', driveVehicle: '粤AB5201（探陆·砂岩棕）', driveSeries: '探陆（T33）— 四驱版', driveTimeSlot: '09:30–10:00', appointmentDate: '2026-09-12', driveStatus: '已取消', cancelTag: '门店取消',
    ipLocation: '广东深圳', leadSource: '人工坐席回访建单', series: '探陆', followCount: '1次', createTime: '2026-09-10 09:05:00', leadDesc: '门店因试驾车辆调配取消，T+1 未回访，坐席已约客户再次联系。', store: '深圳东风日产南山店', storeCode: 'DLR-GD-SZ-002', buyTime: '1个月内', carModel: '探陆 380VC-TURBO 四驱版', leadRemark: '计划再次电话核实客户意向。', leadCode: '1846296533270723', taskCode: '2026091209300000033', gender: '女',
    visitRecords: []
  })
);

// 新任务、未来任务模拟数据：用于验证队列切换后的待办线索列表。
nurtureTaskItems.push(
  {
    id: 'NT-N1', queue: 'new', name: '周先生', phone: '137****6880', level: 'C',
    assignedAt: '2026-09-09 09:20', receivedAt: '2026-09-09 09:22',
    dueLabel: '今日 16:00', tag: '待首次跟进', isDriveTask: false,
    leadInfo: makeLeadInfo({
      phone: '137****6880', ipLocation: '广东深圳', leadType: '官网留资', leadSource: '官网车型页',
      firstLeadStatus: '待培育', firstIntentLevel: 'C', initScore: '48分', intentCar: '天籁', latestIntentSeries: '天籁',
      followCount: '0次', createTime: '2026-09-09 09:18:00', leadStatus: '待首次跟进',
      leadDesc: '浏览天籁配置页后提交留资，关注舒适性与金融方案。', intentStore: '深圳东风日产南山店',
      buyTime: '3个月内', carModel: '天籁 2.0T XL', leadRemark: '首次联系确认购车计划与到店意向。',
      leadCode: '1846296533270711', taskCode: '2026090916000000021', channelName: '官网', mediaName: '车型配置页', projectName: '天籁金秋焕新', aiCalled: '否'
    }),
    formData: { contactStatus: '', gender: '男', visitResult: '', intentLevel: 'C', altPhone: '', lastVisitTime: '-', nextVisitTime: '', intentCar: '天籁', intentStore: '', purchaseType: '', planBuyTime: '3个月内', wecomStatus: '未添加', expectStoreTime: '', resultReason: '', visitDesc: '', remark: '' },
    timelineEvents: [{ type: 'lead', title: '线索入库', time: '2026-09-09 09:18', desc: '官网车型页提交天籁留资' }], visitRecords: [],
    customerProfile: { ownerTags: {}, buyIntent: { awareness: '初步了解', planTime: '3个月内', ownBrand: '-', competitors: '雅阁', focus: ['舒适性', '金融方案'] } }, wishlist: []
  },
  {
    id: 'NT-F1', queue: 'future', name: '刘女士', phone: '136****2658', level: 'B',
    assignedAt: '2026-09-03 14:30', receivedAt: '2026-09-03 14:35', plannedVisitAt: '2026-09-10 10:00',
    dueLabel: '3d后 10:00', tag: '关键提醒', isDriveTask: false,
    criticalReminder: {
      reasons: ['同店2次留资（上海浦东店）', '私域高频互动（近3天）'],
      message: '客户近期在本店重复留资，并持续关注车型内容，建议本次回访优先确认购车计划与到店意向。'
    },
    leadInfo: makeLeadInfo({
      phone: '136****2658', ipLocation: '上海浦东', leadType: '媒体留资', leadSource: '懂车帝',
      firstLeadStatus: '培育中', firstIntentLevel: 'B', initScore: '68分', intentCar: 'N7', latestIntentSeries: 'N7',
      followCount: '2次', createTime: '2026-09-03 14:20:00', leadStatus: '待回访',
      leadDesc: '客户正在比较N7与同级纯电车型，约定明日上午回访。', intentStore: '上海东风日产浦东店',
      buyTime: '1个月内', carModel: 'N7 长续航版', leadRemark: '重点跟进续航与置换补贴。',
      leadCode: '1846296533270712', taskCode: '2026091010000000022', channelName: 'R3-天网行动', mediaName: '懂车帝', projectName: 'N7纯电焕新', aiCalled: '是'
    }),
    formData: { contactStatus: 'connected', gender: '女', visitResult: 'next_visit', intentLevel: 'B', altPhone: '', lastVisitTime: '2026-09-08 15:30', nextVisitTime: '2026-09-10 10:00', intentCar: 'N7', intentStore: 'DLR-SH-PD-002', purchaseType: '置换', planBuyTime: '1个月内', wecomStatus: '已添加', expectStoreTime: '', resultReason: '客户忙，改期联系', visitDesc: '客户约定明日上午回访，继续沟通N7续航与置换补贴。', remark: '' },
    timelineEvents: [{ type: 'lead', title: '线索入库', time: '2026-09-03 14:20', desc: '懂车帝留资关注N7' }, { type: 'call', title: '回访预约', time: '2026-09-08 15:30', desc: '客户约定9月10日上午回访', agent: '张敏' }], visitRecords: [],
    customerProfile: { ownerTags: {}, buyIntent: { awareness: '对比中', planTime: '1个月内', ownBrand: '日产', competitors: '小鹏P7', focus: ['续航', '置换补贴'] } }, wishlist: []
  },
  {
    id: 'NT-F2', queue: 'future', name: '黄先生', phone: '185****9026', level: 'A',
    assignedAt: '2026-09-01 11:35', receivedAt: '2026-09-01 11:40', plannedVisitAt: '2026-09-11 15:30',
    dueLabel: '5d后 15:00', tag: '', isDriveTask: false,
    leadInfo: makeLeadInfo({
      phone: '185****9026', ipLocation: '广东佛山', leadType: '门店转介', leadSource: '线下活动',
      firstLeadStatus: '培育中', firstIntentLevel: 'A', initScore: '79分', intentCar: '探陆', latestIntentSeries: '探陆',
      followCount: '3次', createTime: '2026-09-01 11:30:00', leadStatus: '待到店确认',
      leadDesc: '家庭用车客户，已预约周末到店体验探陆。', intentStore: '佛山东风日产禅城店',
      buyTime: '1个月内', carModel: '探陆 380VC-TURBO', leadRemark: '到店前一天确认同行人数与车辆准备。',
      leadCode: '1846296533270713', taskCode: '2026091115300000023', channelName: '门店活动', mediaName: '商超车展', projectName: '探陆家庭出行季', aiCalled: '否'
    }),
    formData: { contactStatus: 'connected', gender: '男', visitResult: 'appointment', intentLevel: 'A', altPhone: '', lastVisitTime: '2026-09-08 17:00', nextVisitTime: '2026-09-11 15:30', intentCar: '探陆', intentStore: 'DLR-GD-FS-006', purchaseType: '贷款/分期', planBuyTime: '1个月内', wecomStatus: '已添加', expectStoreTime: '2026-09-12 14:00', resultReason: '已确定到店时间', visitDesc: '已预约周末到店，待回访确认试驾车辆。', remark: '高意向家庭客户。' },
    timelineEvents: [{ type: 'lead', title: '活动留资', time: '2026-09-01 11:30', desc: '商超车展留资，关注探陆空间' }, { type: 'call', title: '到店邀约', time: '2026-09-08 17:00', desc: '预约9月12日到店体验', agent: '李主管' }], visitRecords: [],
    customerProfile: { ownerTags: {}, buyIntent: { awareness: '深入了解', planTime: '1个月内', ownBrand: '本田', competitors: '汉兰达', focus: ['空间', '家庭出行', '金融方案'] } }, wishlist: []
  }
);

// 添加逾期任务模拟数据
const overdueNames = ['陈先生', '王女士', '李总', '周小姐', '赵哥'];
const overduePhones = ['139****1001', '139****1002', '139****1003', '139****1004', '139****1005'];
const overdueLevels = ['H', 'A', 'B', 'C', 'A'];
const overdueScores = ['86分', '78分', '65分', '46分', '75分'];
const overdueSources = ['车巴巴', '官网', 'AI外呼', '门店', '百度有驾'];
const overdueReminderReasons = {
  0: ['同店2次留资（北京朝阳店）'],
  1: ['私域高频互动（近3天）'],
  2: ['同店2次留资（广州天河店）', '私域高频互动（近3天）'],
  3: ['同店3次留资（深圳南山店）']
};
for (let i = 0; i < 5; i++) {
  const reminderReasons = overdueReminderReasons[i] || null;
  nurtureTaskItems.push({
    id: `NT-OV${i+1}`, queue: 'overdue', name: overdueNames[i], phone: overduePhones[i],
    assignedAt: `2026-08-${20+i} 10:10`, receivedAt: `2026-08-${20+i} 10:15`, plannedVisitAt: `2026-08-${25+i} 10:00`,
    level: overdueLevels[i], initScore: overdueScores[i], dueLabel: i === 0 ? '逾期 1 d' : `逾期 ${i + 1} h`, tag: reminderReasons ? '关键提醒' : '', isDriveTask: false,
    criticalReminder: reminderReasons ? { reasons: reminderReasons } : null,
    leadInfo: makeLeadInfo({
      phone: overduePhones[i], ipLocation: '广东广州', leadType: '一般留资',
      leadSource: overdueSources[i], firstLeadStatus: '培育中', firstIntentLevel: overdueLevels[i], initScore: overdueScores[i],
      intentCar: carSeriesOptions[i % carSeriesOptions.length], latestIntentSeries: carSeriesOptions[i % carSeriesOptions.length],
      followCount: `${i+1}次`, createTime: `2026-08-${20+i} 10:00:00`, leadStatus: '培育中',
      intentStore: intentStoreOptions[i % intentStoreOptions.length].name,
      leadCode: `18462965${1001+i}`, taskCode: `202608${20+i}100000${i+1}`
    }),
    formData: { contactStatus: '', gender: '', visitResult: '', intentLevel: overdueLevels[i], altPhone: '', lastVisitTime: '-', nextVisitTime: '', intentCar: '', intentStore: '', purchaseType: '', planBuyTime: '', wecomStatus: '', expectStoreTime: '', resultReason: '', visitDesc: '', remark: '' },
    timelineEvents: [], visitRecords: [],
    customerProfile: { ownerTags: {}, buyIntent: { awareness: '', planTime: '未知', ownBrand: '-', competitors: '-', focus: ['未知'] } },
    wishlist: []
  });
}

// ==================== 状态 ====================
let activeNurtureTaskQueue = 'today';
let activeNurtureTaskId = 'NT-T2';
let activeNurtureTaskScope = 'nurture';
let maskedSeatOpen = false;
let activeRightTab = 'rating';
let activeProfileSubTab = 'buyIntent';
let collapsedQueues = { new: false, today: false, overdue: false, future: true, drive_new: false, drive_today: true, drive_overdue: true, drive_future: true };
let criticalReminderCountdownTimer = null;
let criticalReminderHideTimer = null;
let activeCriticalReminderTaskId = null;
let criticalReminderVisit = 0;
const hiddenCriticalReminderVisits = new Set();
let collapsedSections = { leadInfo: false, timeline: true };
let nurtureSearchKeyword = '';
const nurtureFilterDates = [
  { key: 'assignedAt', label: '分配时间' },
  { key: 'receivedAt', label: '接收时间' },
  { key: 'plannedVisitAt', label: '计划回访时间' }
];
const defaultNurtureTaskSort = 'receivedAt:desc';
let nurtureTaskFilters = { phone: '', sort: defaultNurtureTaskSort };
let moreActionsOpen = false;
let visitFormActive = false;
let visitScoreSession = null;
let visitRuleDialog = null;
let visitSubmitBusy = false;
let visitSubmitError = '';
let visitDemoOpen = false;
let rightTabMoreOpen = false;
let editingCustomerNameTaskId = null;
let isNurtureAssistantCollapsed = false;
// 外呼工具示例：同一时间只允许一个 SDK 处于激活状态。
let activeOutboundProvider = 'vcp';
let outboundLoggedIn = true;
let outboundWorkMode = 'preview'; // Current manual-selection demo starts in preview mode.
let outboundMenuOpen = false;
let outboundLoginModalOpen = false;
let outboundDialModalOpen = false;
let outboundCallState = 'idle';
let outboundConnectionState = 'ready';
const nurtureCompletedToday = 8;

// ==================== 页面入口 ====================
window.showNurtureTaskPage = function() {
  hideLeadPages();
  setStrategyConfigTabsVisible(false);
  setManualAiConfigTabsVisible(false);
  setExcellentConfigManageTabsVisible(false);
  document.querySelector('nav[aria-label="培育策略三级菜单"]')?.classList.add('hidden');
  document.querySelector('.leads-nav')?.classList.remove('show');
  document.querySelector('.reports-nav')?.classList.remove('show');
  document.querySelector('.ops-nav')?.classList.remove('show');
  setSidebarActiveByName('培育任务');
  setPolicyContentVisible(false);
  setPageName('NEV培育 / 培育任务');
  document.getElementById('designStage')?.classList.remove('show');
  document.getElementById('nurtureTaskPage')?.classList.add('show');
  activeCriticalReminderTaskId = null;
  if (typeof window.__renderSupervisorNurturePage === 'function') {
    window.__renderSupervisorNurturePage();
  } else {
    renderNurtureTaskPage();
  }
};

function getActiveTask() {
  return nurtureTaskItems.find(t => t.id === activeNurtureTaskId) || nurtureTaskItems[0];
}

function commitCustomerName(page) {
  const input = page?.querySelector('[data-customer-name-input]');
  const value = input?.value.trim() || '';
  if (!value) {
    showToast?.('客户姓名不能为空', false);
    input?.focus();
    return;
  }
  if (value.length > 20) {
    showToast?.('客户姓名最多输入20个字符', false);
    input?.focus();
    return;
  }
  const task = nurtureTaskItems.find(item=>item.id===editingCustomerNameTaskId);
  if (!task) return;
  task.name = value;
  editingCustomerNameTaskId = null;
  renderNurtureTaskPage();
  showToast?.('客户姓名已更新', true);
}

function esc(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function renderNurtureTaskTopbar({masked = false, assistantCollapsed = isNurtureAssistantCollapsed, dialPhone} = {}) {
  const dialDisabled = masked && !dialPhone ? 'disabled' : '';
  const outboundIsVcp = activeOutboundProvider === 'vcp';
  const providerName = outboundIsVcp ? '联友 VCP' : '天润外呼';
  const providerHint = outboundIsVcp ? '完整座席工具栏' : '当前仅支持登录';
  const tianrunDisconnected = !outboundIsVcp && outboundLoggedIn && outboundConnectionState === 'disconnected';
  const outboundControls = tianrunDisconnected ? `
      <span class="nt-outbound-status is-offline"><i class="nt-outbound-dot"></i>软电话已断开</span>
      <button type="button" class="nt-outbound-control" disabled>置忙</button>
      <select class="nt-outbound-mode" aria-label="工作模式" disabled><option>预览与预测同时</option></select>
      <button type="button" class="nt-outbound-control" data-nt-outbound-action="logout">座席退出</button>` : outboundLoggedIn && outboundIsVcp ? `
      <span class="nt-outbound-status"><i class="nt-outbound-dot"></i>已登录</span>
      <button type="button" class="nt-outbound-control" data-nt-outbound-action="open-login-modal">重新登录</button>
      <button type="button" class="nt-outbound-control" data-nt-outbound-action="pause">暂停</button>
      <button type="button" class="nt-outbound-control" data-nt-outbound-action="dial" ${dialDisabled}>外拨</button>
      <button type="button" class="nt-outbound-control" data-nt-outbound-action="answer">接听</button>
      <button type="button" class="nt-outbound-control" data-nt-outbound-action="hangup">挂机</button>` : outboundLoggedIn ? `
      <span class="nt-outbound-status ${outboundCallState === 'calling' ? 'is-calling' : ''}"><i class="nt-outbound-dot"></i>${outboundCallState === 'calling' ? '通话中' : '已登录'}</span>
      ${outboundCallState === 'calling' ? '<button type="button" class="nt-outbound-control danger" data-nt-outbound-action="hangup">挂机</button>' : `<button type="button" class="nt-outbound-control primary" data-nt-outbound-action="open-dial-modal" ${dialDisabled}>外拨</button>`}
      <button type="button" class="nt-outbound-control" data-nt-outbound-action="logout">退出登录</button>` : `
      <span class="nt-outbound-status is-offline"><i class="nt-outbound-dot"></i>未登录</span>
      <button type="button" class="nt-outbound-control primary" data-nt-outbound-action="open-login-modal">登录${outboundIsVcp ? '联友 VCP' : '天润外呼'}</button>`;
  return `<header class="nt-page-topbar">
    <div class="nt-page-heading">
      <h2>培育任务</h2>
      <p>按优先级处理待跟进线索，在同一工作台完成沟通、回访和客户信息查看。</p>
    </div>
    <div class="nt-page-actions">
      <button type="button" class="nt-page-action nt-page-action-timeline" data-nt-top-menu-action="${masked ? 'open-records' : 'open-timeline'}">${masked ? '查看回访记录' : '查看客户时光轴'}</button>
      <button type="button" class="nt-page-action" data-nt-top-menu-action="toggle-assistant">${assistantCollapsed ? '展开辅助信息' : '收起辅助信息'}</button>
    </div>
  </header>
      <div class="nt-outbound-wrap">
        <div class="nt-outbound-bar ${outboundIsVcp ? 'is-vcp' : 'is-tianrun'}" aria-label="当前外呼工具">
          <span class="nt-outbound-phone-mark" aria-hidden="true">☎</span>
          <span class="nt-outbound-provider">${providerName}</span><span class="nt-outbound-hint">${providerHint}</span>
          ${outboundControls}
          <button type="button" class="nt-outbound-switch" data-nt-top-action="toggle-outbound-menu" aria-expanded="${outboundMenuOpen ? 'true' : 'false'}">切换</button>
        </div>
        ${tianrunDisconnected ? '<div class="nt-outbound-alert"><span>观察会话已失效，请重新登录电话</span><button type="button" data-nt-outbound-action="open-login-modal">重新连接</button></div>' : ''}
        ${outboundMenuOpen ? `<div class="nt-outbound-menu">
          <div class="nt-outbound-menu-title">选择外呼工具</div>
          <p>切换前将退出当前工具；若存在通话，可能会中断当前通话。</p>
          <button type="button" class="nt-outbound-option ${outboundIsVcp ? 'active' : ''}" data-nt-outbound-action="switch-vcp"><span><b>联友 VCP</b><small>支持完整座席工具栏</small></span><em>${outboundIsVcp ? '当前使用' : '切换'}</em></button>
          <button type="button" class="nt-outbound-option ${!outboundIsVcp ? 'active' : ''}" data-nt-outbound-action="switch-tianrun"><span><b>天润外呼</b><small>当前原型仅展示登录状态</small></span><em>${!outboundIsVcp ? '当前使用' : '切换'}</em></button>
        </div>` : ''}
      </div>`;
}

function handleNurtureOutboundAction(page, action, redraw, dialPhone) {
  if (['dial', 'open-dial-modal', 'submit-dial'].includes(action) && dialPhone === null) {
    outboundDialModalOpen = false;
    showToast?.('当前任务的虚拟号不可拨', false);
    redraw();
    return;
  }
  if (action === 'toggle-outbound-menu') {
    outboundMenuOpen = !outboundMenuOpen;
    redraw();
    return;
  }
  if (action === 'switch-vcp' || action === 'switch-tianrun') {
    const nextProvider = action === 'switch-vcp' ? 'vcp' : 'tianrun';
    if (nextProvider !== activeOutboundProvider) {
      activeOutboundProvider = nextProvider;
      outboundLoggedIn = true;
      outboundConnectionState = nextProvider === 'tianrun' ? 'disconnected' : 'ready';
      showToast?.(`${nextProvider === 'vcp' ? '联友 VCP' : '天润外呼'}已登录，已退出其他外呼工具`, true);
    }
    outboundMenuOpen = false;
    redraw();
    return;
  }
  if (action === 'open-login-modal') {
    outboundLoginModalOpen = true;
    outboundMenuOpen = false;
    redraw();
    return;
  }
  if (action === 'close-login-modal') {
    outboundLoginModalOpen = false;
    redraw();
    return;
  }
  if (action === 'submit-login') {
    const workMode = page.querySelector('#ntOutboundWorkMode')?.value || '';
    if (!workMode) {
      showToast?.('请选择工作模式', false);
      return;
    }
    outboundWorkMode = workMode;
    outboundLoggedIn = true;
    outboundConnectionState = 'ready';
    outboundLoginModalOpen = false;
    showToast?.(`${activeOutboundProvider === 'vcp' ? '联友 VCP' : '天润外呼'}登录成功`, true);
    redraw();
    return;
  }
  if (action === 'open-dial-modal') {
    outboundDialModalOpen = true;
    redraw();
    return;
  }
  if (action === 'close-dial-modal') {
    outboundDialModalOpen = false;
    redraw();
    return;
  }
  if (action === 'submit-dial') {
    outboundDialModalOpen = false;
    outboundCallState = 'calling';
    showToast?.(dialPhone === undefined ? `正在拨打 ${getActiveTask()?.phone || '当前任务号码'}` : '已模拟发起虚拟号外拨', true);
    redraw();
    return;
  }
  if (action === 'logout') {
    outboundLoggedIn = false;
    outboundCallState = 'idle';
    showToast?.('天润外呼已退出登录', true);
    outboundMenuOpen = false;
    redraw();
    return;
  }
  if (action === 'hangup') {
    outboundCallState = 'idle';
    showToast?.('通话已结束', true);
    redraw();
    return;
  }
  const labels = { pause: '联友 VCP 已暂停', dial: dialPhone === undefined ? '已模拟发起外拨' : '已模拟发起虚拟号外拨', answer: '已模拟接听' };
  if (labels[action]) { showToast?.(labels[action], true); return; }
}

const maskedOutboundToolbar = {
  render: renderNurtureTaskTopbar,
  dialogs: dialPhone => (outboundLoginModalOpen ? renderOutboundLoginModal() : '')
    + (outboundDialModalOpen && dialPhone ? renderOutboundDialModal(dialPhone) : ''),
  handle: handleNurtureOutboundAction
};

function renderOutboundLoginModal() {
  const providerName = activeOutboundProvider === 'vcp' ? '联友 VCP' : '天润外呼';
  return `<div class="nt-outbound-modal-mask" role="presentation">
    <section class="nt-outbound-login-modal" role="dialog" aria-modal="true" aria-labelledby="ntOutboundLoginTitle">
      <button type="button" class="nt-outbound-modal-close" aria-label="关闭" data-nt-outbound-action="close-login-modal">×</button>
      <h3 id="ntOutboundLoginTitle">座席登录</h3>
      <p class="nt-outbound-login-meta">外呼工具：<strong>${providerName}</strong> · 由租户管理员配置</p>
      <label class="nt-outbound-login-label" for="ntOutboundLoginStatus"><span>*</span> 登录状态</label>
      <select id="ntOutboundLoginStatus" class="nt-outbound-login-select"><option value="idle">置闲</option><option value="busy">置忙</option></select>
      <label class="nt-outbound-login-label" for="ntOutboundWorkMode"><span>*</span> 工作模式</label>
      <select id="ntOutboundWorkMode" class="nt-outbound-login-select"><option value="">请选择工作模式</option><option value="preview">预览外呼</option><option value="predictive">预测外呼</option></select>
      <div class="nt-outbound-login-actions"><button type="button" class="nt-page-action" data-nt-outbound-action="close-login-modal">关闭</button><button type="button" class="nt-page-action nt-outbound-login-submit" data-nt-outbound-action="submit-login">登录</button></div>
    </section>
  </div>`;
}

function renderOutboundDialModal(maskedPhone) {
  const task = maskedPhone === undefined ? getActiveTask() : null;
  const phone = maskedPhone || task?.phone || task?.leadInfo?.phone || '-';
  return `<div class="nt-outbound-modal-mask" role="presentation">
    <section class="nt-outbound-login-modal nt-outbound-dial-modal" role="dialog" aria-modal="true" aria-labelledby="ntOutboundDialTitle">
      <button type="button" class="nt-outbound-modal-close" aria-label="关闭" data-nt-outbound-action="close-dial-modal">×</button>
      <h3 id="ntOutboundDialTitle">天润外呼</h3>
      <p class="nt-outbound-login-meta">外拨前请确认当前任务联系人和号码。</p>
      <label class="nt-outbound-login-label" for="ntOutboundDialPhone">外拨号码</label>
      <input id="ntOutboundDialPhone" class="nt-outbound-dial-input" type="text" value="${esc(phone)}" readonly aria-readonly="true" />
      <div class="nt-outbound-dial-note"${maskedPhone === undefined ? '' : ' data-masked-dial-status role="status"'}><i class="nt-outbound-dot"></i>天润软电话已连接，可发起外拨</div>
      <div class="nt-outbound-login-actions"><button type="button" class="nt-page-action" data-nt-outbound-action="close-dial-modal">取消</button><button type="button" class="nt-page-action nt-outbound-login-submit" data-nt-outbound-action="submit-dial">拨打电话</button></div>
    </section>
  </div>`;
}

// ==================== 左栏渲染 ====================
// 试驾排程场景：提取“取消发起方”标准标签与优先级视觉配色（异常取消线索 100% 具备）
function getDriveCancelPartyBadge(item) {
  if (item.t3Demo) return {text: item.tag, style: 'background:#fff7ed; color:#9a3412; border:1px solid #fed7aa;'};
  const cancelTag = item.driveInfo?.cancelTag || item.cancelTag;
  if (cancelTag === '门店取消' || cancelTag === '专营店取消') {
    return {
      text: '门店取消',
      style: 'background:#fff7ed; color:#c2410c; border:1px solid #fed7aa;'
    };
  }
  if (cancelTag === '用户取消') {
    return {
      text: '用户取消',
      style: 'background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe;'
    };
  }
  if (cancelTag === '系统取消') {
    return {
      text: '系统取消',
      style: 'background:#f1f5f9; color:#475569; border:1px solid #cbd5e1;'
    };
  }
  const fallback = (cancelTag && cancelTag !== '-') ? cancelTag : '系统取消';
  return {
    text: fallback,
    style: 'background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5;'
  };
}

function getNurtureLeadStatusBadge(status) {
  const s = (status && status !== '-') ? status : '培育中';
  if (s.includes('待首次') || s.includes('新任务')) {
    return {
      text: s,
      style: 'background:#ecfdf5; color:#059669; border:1px solid #a7f3d0;'
    };
  }
  if (s.includes('逾期') || s.includes('关键提醒') || s.includes('紧急')) {
    return {
      text: s,
      style: 'background:#fef2f2; color:#dc2626; border:1px solid #fecaca;'
    };
  }
  if (s.includes('回访') || s.includes('提交') || s.includes('已完成')) {
    return {
      text: s,
      style: 'background:#f8fafc; color:#475569; border:1px solid #cbd5e1;'
    };
  }
  return {
    text: s,
    style: 'background:#eff6ff; color:#2563eb; border:1px solid #bfdbfe;'
  };
}

function renderTaskCard(item) {
  const isActive = item.id === activeNurtureTaskId;
  const levelTone = item.level === 'H'
    ? { background: '#fff7db', color: '#b45309', border: '#f4c44e' }
    : { background: '#f8fafc', color: '#64748b', border: '#cbd5e1' };
  const isCritical = item.tag === '关键提醒' || (item.isDriveTask && item.queue === 'drive_overdue');
  const intentSeries = item.leadInfo?.latestIntentSeries || item.leadInfo?.intentCar || '—';
  const driveBadge = item.isDriveTask ? getDriveCancelPartyBadge(item) : null;
  return `<button type="button" class="nt-task-card ${isActive?'active':''} ${isCritical?'critical':''}" data-task-id="${item.id}" data-queue="${item.queue}" aria-pressed="${isActive}">
    <div class="nt-task-card-top">
      <span class="nt-task-name" title="${esc(item.name)}">${esc(item.name)}</span>
      <span class="nt-task-time">${esc(item.dueLabel)}</span>
    </div>
    <div class="nt-task-card-bottom">
      <span class="nt-task-phone">${esc(item.phone)}</span>
      <span class="nt-task-separator">·</span>
      <span class="nt-task-series" title="${esc(intentSeries)}">${esc(intentSeries)}</span>
      ${item.isDriveTask ? '' : `<span class="nt-task-level" style="background:${levelTone.background};color:${levelTone.color};border-color:${levelTone.border}">${item.level}级</span>`}
      ${isCritical && !item.isDriveTask ? '<span class="nt-task-tag">关键提醒</span>' : ''}
      ${driveBadge ? `<span class="nt-task-tag" style="${driveBadge.style}">${esc(driveBadge.text)}</span>` : ''}
    </div>
  </button>`;
}

function renderQueueBlock(q) {
  const realCount = nurtureTaskItems.filter(it => it.queue === q.id).length;
  return `<div class="nt-queue-block" data-queue="${q.id}">
    <button type="button" class="nt-queue-header ${activeNurtureTaskQueue===q.id?'active':''}" data-queue-toggle="${q.id}">
      <span class="nt-queue-name">${esc(q.name)}</span>
      <span class="nt-queue-count">${realCount}</span>
    </button>
  </div>`;
}

function getFilteredNurtureTasks(queue) {
  const [sortField, sortDirection] = nurtureTaskFilters.sort.split(':');
  const { followCount, followCountOperator } = nurtureTaskFilters;
  return nurtureTaskItems.filter(item => {
    if (item.queue !== queue) return false;
    if (nurtureSearchKeyword && !item.phone.includes(nurtureSearchKeyword) && !item.name.includes(nurtureSearchKeyword)) return false;
    if (nurtureTaskFilters.phone && !item.phone.includes(nurtureTaskFilters.phone)) return false;
    if (!item.isDriveTask && followCount) {
      const rawCount = String(item.leadInfo?.followCount ?? '').trim();
      const match = /^(\d+)\s*次?$/.exec(rawCount);
      if (!match) return false;
      const count = Number(match[1]);
      const threshold = Number(followCount);
      if (followCountOperator === 'eq' ? count !== threshold : count < threshold) return false;
    }
    return nurtureFilterDates.every(({ key }) => {
      const start = nurtureTaskFilters[`${key}Start`];
      const end = nurtureTaskFilters[`${key}End`];
      if (!start && !end) return true;
      const day = item[key]?.slice(0, 10);
      return day && (!start || day >= start) && (!end || day <= end);
    });
  }).sort((a, b) => {
    const first = a[sortField];
    const second = b[sortField];
    if (!first || !second) return Number(!first) - Number(!second);
    return sortDirection === 'asc' ? first.localeCompare(second) : second.localeCompare(first);
  });
}

function hasNurtureTaskFilters() {
  return Boolean(nurtureTaskFilters.phone || nurtureTaskFilters.sort !== defaultNurtureTaskSort
    || (activeNurtureTaskScope === 'nurture' && nurtureTaskFilters.followCount)
    || nurtureFilterDates.some(({ key }) => nurtureTaskFilters[`${key}Start`] || nurtureTaskFilters[`${key}End`]));
}

function isValidNurtureFollowCount(value) {
  return value === '' || (/^[0-9]+$/.test(value) && Number.isSafeInteger(Number(value)));
}

function renderNurtureFilterDialog() {
  return `<dialog class="nt-filter-dialog" id="ntFilterDialog" aria-labelledby="ntFilterTitle">
    <form class="nt-filter-form">
      <header class="nt-visit-dialog-head">
        <h2 id="ntFilterTitle" tabindex="-1" autofocus>更多筛选</h2>
        <button type="button" class="nt-visit-close nt-filter-close" aria-label="关闭">×</button>
      </header>
      <div class="nt-filter-body">
        <div class="nt-filter-row">
          <label class="nt-filter-label" for="ntFilterPhone">手机号：</label>
          <input class="form-input nt-filter-phone" id="ntFilterPhone" name="phone" type="text" inputmode="tel" placeholder="请输入手机号码">
        </div>
        ${nurtureFilterDates.map(({ key, label }) => `<div class="nt-filter-row">
          <span class="nt-filter-label">${label}：</span>
          <div class="nt-filter-date-fields">
            <div class="nt-filter-range" role="group" aria-label="${label}">
              <span class="nt-filter-date is-empty" data-placeholder="开始日期"><input type="date" name="${key}Start" aria-label="${label}开始日期"></span>
              <span aria-hidden="true">→</span>
              <span class="nt-filter-date is-empty" data-placeholder="结束日期"><input type="date" name="${key}End" aria-label="${label}结束日期"></span>
            </div>
            <div class="nt-filter-order" role="group" aria-label="${label}排序">
              <label><input type="radio" name="sort" value="${key}:desc" aria-label="${label}最新排序" ${`${key}:desc` === defaultNurtureTaskSort ? 'checked' : ''}><span>最新排序</span></label>
              <label><input type="radio" name="sort" value="${key}:asc" aria-label="${label}最旧排序"><span>最旧排序</span></label>
            </div>
          </div>
        </div>`).join('')}
        ${activeNurtureTaskScope === 'nurture' ? `<div class="nt-filter-row">
          <label class="nt-filter-label" for="ntFilterFollowCount">跟进次数：</label>
          <div class="count-compare-control nt-filter-count">
            <select class="form-input" name="followCountOperator" aria-label="跟进次数匹配方式">
              <option value="gte">大于等于</option>
              <option value="eq">等于</option>
            </select>
            <div class="count-compare-input">
              <input class="form-input" id="ntFilterFollowCount" name="followCount" type="text" inputmode="numeric" placeholder="请输入次数">
              <span class="count-compare-suffix" aria-hidden="true">次</span>
            </div>
          </div>
        </div>` : ''}
        <p class="nt-filter-error" role="alert" hidden></p>
      </div>
      <footer class="nt-visit-dialog-footer nt-filter-actions">
        <button type="reset" class="btn-secondary">重置</button>
        <button type="submit" class="btn-primary">确定</button>
      </footer>
    </form>
  </dialog>`;
}

function renderNurtureScopeSelector() {
  const maskedCount = window.maskedSeatWorkbench.count();
  const tabs = [
    ['nurture', '培育任务', nurtureTaskItems.filter(item => !item.isDriveTask).length],
    ['drive', '试驾排程', nurtureTaskItems.filter(item => item.isDriveTask).length],
    ['masked', '抖音掩码留资', maskedCount]
  ];
  const activeScope = maskedSeatOpen ? 'masked' : activeNurtureTaskScope;
  return `<div class="nt-task-scope-control">
    <select class="nt-task-scope-select" data-task-scope-select aria-label="任务类型">
      ${tabs.map(([scope, label, count]) => `<option value="${scope}" ${activeScope === scope ? 'selected' : ''}>
        ${label}${count == null ? '' : ` · ${count} 条`}</option>`).join('')}
    </select>
  </div>`;
}

function switchNurtureTaskScope(nextScope) {
  maskedSeatOpen = nextScope === 'masked';
  if (!maskedSeatOpen && nextScope !== activeNurtureTaskScope) {
    activeNurtureTaskScope = nextScope;
    const nextTask = nurtureTaskItems.find(task => Boolean(task.isDriveTask) === (nextScope === 'drive'));
    if (nextTask) {
      activeNurtureTaskId = nextTask.id;
      activeNurtureTaskQueue = nextTask.queue;
      collapsedQueues[nextTask.queue] = false;
    }
    if (nextScope === 'drive' && !['details', 'records', 'timeline'].includes(activeRightTab)) activeRightTab = 'details';
  }
  renderNurtureTaskPage();
  if (!maskedSeatOpen) document.querySelector('[data-task-scope-select]')?.focus({preventScroll: true});
}

window.openMaskedSeatWorkbench = () => switchNurtureTaskScope('masked');
window.openT3TestDriveWorkbench = () => switchNurtureTaskScope('drive');
window.getDemoSeatDriveTasks = () => nurtureTaskItems.filter(task => task.isDriveTask);
window.getDemoOrdinaryDriveTasks = () => nurtureTaskItems.filter(task => task.testDriveBooking && task.lastVisitSaved);
window.openSeatDriveTask = function (id) {
  const task = nurtureTaskItems.find(row => row.id === id && (row.isDriveTask || row.testDriveBooking));
  if (!task) return;
  showNurtureTaskPage();
  window.__switchNurtureMainTab('my_task');
  maskedSeatOpen = false;
  activeNurtureTaskScope = task.isDriveTask ? 'drive' : 'nurture';
  activeNurtureTaskId = task.id;
  activeNurtureTaskQueue = task.queue;
  collapsedQueues[task.queue] = false;
  activeRightTab = 'details';
  renderNurtureTaskPage();
};

function renderLeftPanel() {
  const isDriveScope = activeNurtureTaskScope === 'drive';
  const scopeQueues = nurtureTaskQueues.filter(q => q.group === (isDriveScope ? 'drive' : 'normal'));
  const activeQueueTasks = getFilteredNurtureTasks(activeNurtureTaskQueue);
  const filtersActive = hasNurtureTaskFilters();
  const emptyText = nurtureSearchKeyword || filtersActive ? '暂无符合筛选条件的任务' : '当前队列暂无任务';
  return `<aside class="nt-left-panel">
    <div class="nt-panel-head">
      <span class="nt-panel-title">外呼列表</span>
      ${renderNurtureScopeSelector()}
      <div class="nt-search-box">
        <input type="text" class="nt-search-input" placeholder="手机号搜索" id="nurtureSearchInput" value="${esc(nurtureSearchKeyword)}"/>
        <button type="button" class="nt-search-icon-btn" id="nurtureSearchBtn" aria-label="查询">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        </button>
        <button type="button" class="nt-filter-icon-btn${filtersActive ? ' is-active' : ''}" title="${filtersActive ? '更多筛选（已启用）' : '更多筛选'}" aria-label="${filtersActive ? '更多筛选（已启用）' : '更多筛选'}" aria-haspopup="dialog" aria-controls="ntFilterDialog">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
        </button>
      </div>
    </div>
    <div class="nt-queue-list" id="nurtureQueueList">
      <div class="nt-queue-group ${isDriveScope ? 'nt-group-drive' : 'nt-group-normal'}">
        ${scopeQueues.map(renderQueueBlock).join('')}
      </div>
      <div class="nt-queue-items nt-active-queue-items" aria-live="polite">
        ${activeQueueTasks.length ? activeQueueTasks.map(renderTaskCard).join('') : `<div class="nt-queue-empty"><div class="nt-empty-icon">💬</div><div>${emptyText}</div></div>`}
      </div>
    </div>
  </aside>`;
}

// ==================== 线索信息渲染 ====================
function formatInitScore(val) {
  if (val == null || val === '' || val === '-' || val === '—') return '-';
  const num = String(val).replace(/分$/, '').trim();
  return !isNaN(Number(num)) ? `${num}分` : String(val);
}

function renderLeadInfoSection(task) {
  const info = task.leadInfo || {};
  const isDrive = task.isDriveTask;
  let groups;
  if (isDrive) {
    const drive = task.driveInfo || {};
    const seriesName = drive.driveSeries ? drive.driveSeries.split('—')[0].trim() : (info.latestIntentSeries || info.intentCar || '—');
    const vehicleConfig = info.carModel || drive.driveVehicle || '—';
    const storeName = info.intentStore || task.store || '广州东风日产天河店';
    const cancelReasonText = drive.cancelReason || task.cancelReason || (drive.cancelTag && drive.cancelTag !== '-' ? (drive.cancelTag === '系统取消' ? '系统取消（逾期未到店核销）' : drive.cancelTag) : '逾期未到店核销');
    const cancelParty = (drive.cancelTag && drive.cancelTag !== '-') ? drive.cancelTag : '系统取消';

    groups = [
      { title: '试驾信息', summary: [drive.driveStatus, drive.appointmentDate, drive.driveTimeSlot].filter(value=>value&&value!=='-').join(' · '), fields: [
        ['试驾来源渠道', info.leadSource || task.leadSource || 'AI外呼排程', false],
        ['预约单号', drive.bookingCode || '-', true],
        ['试驾排程编码', drive.scheduleCode || '-', true],
        ['试驾类型', drive.driveType || '到店试驾', false],
        ['预约车系', seriesName, false],
        ['预约车型配置', vehicleConfig, false],
        ['预约专营店', storeName, false],
        ['预约试驾日期', drive.appointmentDate || '-', false],
        ['预约试驾时段', drive.driveTimeSlot || '-', false],
        ['试驾履约状态', drive.driveStatus || task.tag || '-', false],
        ['取消发起方', cancelParty, false],
        ['取消原因说明', cancelReasonText, false]
      ]},
      { title: '线索与意向信息', summary: [seriesName, info.firstIntentLevel&&info.firstIntentLevel!=='-'?`${info.firstIntentLevel}级`:'', storeName].filter(value=>value&&value!=='-').join(' · '), fields: [
        ['联系电话', info.phone, true],
        ['线索类型', info.leadType || '试驾预约线索', false],
        ['首次线索状态', info.firstLeadStatus || '已预约试驾', false],
        ['累计跟进次数', info.followCount || '1次', false],
        ['当前线索状态', info.leadStatus || drive.driveStatus || '已取消', false],
        ['预约专营店', storeName, false],
        ['最新意向车型', info.carModel || vehicleConfig, false],
        ['VIN码', info.vin || '-', false],
        ['IP归属地', info.ipLocation || '-', false],
        ['线索来源', info.leadSource || 'AI外呼排程', false],
        ['首次意向级别', info.firstIntentLevel ? `${info.firstIntentLevel}级` : '-', false],
        ['初始预评分', formatInitScore(info.initScore || task.initScore), false],
        ['原始意向车辆', info.intentCar || seriesName, false],
        ['最新意向车系', info.latestIntentSeries || seriesName, false],
        ['首次留资时间', info.createTime || '-', true],
        ['预计购车时间', info.buyTime || '-', false],
        ['购车门店', info.purchaseStore || '-', false],
        ['线索备注', info.leadRemark || '-', true],
        ['线索描述', info.leadDesc || '-', true]
      ]},
      { title: '业务标识信息', summary: drive.bookingCode&&drive.scheduleCode?'预约单号、排程编码已关联':'查看业务编码与渠道信息', fields: [
        ['培育线索编码', info.leadCode || '-', true],
        ['回访工单编码', info.taskCode || '-', true],
        ['渠道名称', info.channelName || info.leadSource || 'AI外呼排程', false],
        ['媒体名称', info.mediaName || '-', false],
        ['大项目名', info.projectName || '试驾流失挽回', false],
        ['是否经过AI外呼', info.aiCalled || (info.leadSource && info.leadSource.includes('AI') ? '是' : '否'), false]
      ]}
    ];
  } else {
    groups = [
      { title: '基础信息', summary: [info.leadStatus, info.followCount&&info.followCount!=='-'?`累计跟进 ${info.followCount}`:''].filter(value=>value&&value!=='-').join(' · '), fields: [
        ['客户联系电话', info.phone, true], ['线索类型', info.leadType, false],
        ['首次线索状态', info.firstLeadStatus, false], ['累计跟进次数', info.followCount, false],
        ['当前线索状态', info.leadStatus, false], ['意向门店', info.intentStore, false],
        ['最新意向车型', info.carModel, false], ['VIN码', info.vin, false]
      ]},
      { title: '来源与意向信息', summary: [info.leadSource, info.latestIntentSeries, info.firstIntentLevel&&info.firstIntentLevel!=='-'?`${info.firstIntentLevel}级`:''].filter(value=>value&&value!=='-').join(' · '), fields: [
        ['IP归属地', info.ipLocation, false], ['线索来源', info.leadSource, false],
        ['首次意向级别', info.firstIntentLevel, false],
        ['初始预评分', formatInitScore(info.initScore || task.initScore), false],
        ['原始意向车辆', info.intentCar, false],
        ['最新意向车系', info.latestIntentSeries, false], ['首次留资时间', info.createTime, true],
        ['预计购车时间', info.buyTime, false], ['购车门店', info.purchaseStore, false],
        ['线索备注', info.leadRemark, true], ['线索描述', info.leadDesc, true]
      ]},
      { title: '业务标识信息', summary: info.leadCode&&info.taskCode?'线索编码、任务编码已关联':'查看业务编码与渠道信息', fields: [
        ['线索编码', info.leadCode, true], ['任务编码', info.taskCode, true],
        ['渠道名称', info.channelName, false], ['媒体名称', info.mediaName, false],
        ['大项目名', info.projectName, false], ['是否经过AI外呼', info.aiCalled, false]
      ]}
    ];
  }
  const copyIcon = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
  const renderField = ([label,val,copyable]) => {
    const isEmpty = val==='-'||val===''||val==null;
    const isInitialScore = !isDrive && label === '初始预评分';
    const displayLabel = isInitialScore ? '初始预评分' : label;
    const scoreHelp = isInitialScore ? '<span class="nt-score-help"><button type="button" class="nt-score-help-trigger" data-score-help title="任务创建时保存的评分" aria-label="初始预评分说明" aria-expanded="false" aria-controls="ntInitialScoreHelp">ⓘ</button><span id="ntInitialScoreHelp" class="nt-score-help-tip" role="tooltip">任务创建时保存的评分</span></span>' : '';
    const isScore = (label === '初始化评分' || label === '初始预评分') && !isEmpty;
    const valHtml = isScore ? `<span style="color:#2563eb;font-weight:700;">${esc(val)}</span>` : (isEmpty?'-':esc(val));
    return `<div class="nt-lead-detail-row"><span class="nt-lead-detail-label">${esc(displayLabel)}${scoreHelp}</span><span class="nt-lead-detail-value ${isEmpty?'empty':''}" title="${esc(val)}">${valHtml}</span>${copyable&&!isEmpty?`<button type="button" class="nt-lead-detail-copy" title="复制" data-copy="${esc(val)}">${copyIcon}</button>`:''}</div>`;
  };
  return renderNurtureLeadDisclosures(groups, isDrive ? 0 : 1, renderField,
    isDrive ? 'nt-drive-lead-details' : 'nt-nurture-lead-details');
}

function renderNurtureLeadDisclosures(groups, openIndex, renderField, className, name = '') {
  const renderDisclosure = (group,index) => `<details class="nt-lead-detail-group nt-lead-detail-disclosure" ${name ? `name="${esc(name)}"` : ''} ${index === openIndex ? 'open' : ''}>
    <summary>
      <span class="nt-disclosure-main"><b>${esc(group.title)}</b><small>${esc(group.summary||'点击查看详细字段')}</small></span>
      <span class="nt-disclosure-meta"><em>${group.fields.length}项</em><span class="nt-disclosure-state"><span class="when-closed">展开</span><span class="when-open">收起</span></span></span>
    </summary>
    <div class="nt-lead-detail-list">${group.fields.map(renderField).join('')}</div>
  </details>`;
  return `<div class="nt-lead-details-view ${esc(className)}">${groups.map(renderDisclosure).join('')}</div>`;
}
window.renderNurtureLeadDisclosures = renderNurtureLeadDisclosures;

function renderTimelineEntry(task) {
  const collapsed = collapsedSections.timeline;
  return `<section class="nt-section nt-timeline-entry ${collapsed?'collapsed':''}" id="ntTimelineEntry">
    <button type="button" class="nt-section-header nt-section-header-link" data-section-toggle="timeline" data-open-tab="timeline">
      <span class="nt-section-title">时光轴</span>
      <span class="nt-section-arrow-r">›</span>
    </button>
  </section>`;
}

// ==================== 试驾排程【回访提交】专属枚举与联动配置 ====================
// 1:1 引用系统数据字典 CONTACT_STATUS（未接通激活配置“接触状态”选项共用）
const driveContactStatusOptions = [
  { value: 'CONNECTED', label: '正常接通' },
  { value: 'NO_ANSWER', label: '无人接听' },
  { value: 'WECHAT_FOLLOW_UP', label: '企微跟进' },
  { value: 'CUSTOMER_REJECTED', label: '客户拒绝' },
  { value: 'BUSY_SECRETARY', label: '忙音/秘书台' },
  { value: 'EMPTY_NUMBER', label: '空号' },
  { value: 'SUSPENDED', label: '停机' },
  { value: 'POWERED_OFF', label: '关机' }
];

const unfulfilledReasonOptions = [
  { value: '薅羊毛客户（如抽奖领礼品）', label: '薅羊毛客户（如抽奖领礼品）' },
  { value: '通话秒挂/不说话', label: '通话秒挂/不说话' },
  { value: '非客户主动留资（扫共享授权/误点留资）', label: '非客户主动留资（扫共享授权/误点留资）' },
  { value: '异常客群无意向（老人小孩/语言不通/投诉/骂人）', label: '异常客群无意向（老人小孩/语言不通/投诉/骂人）' },
  { value: '无意向（表示不关注/不考虑/无需求/无购车意向）', label: '无意向（表示不关注/不考虑/无需求/无购车意向）' },
  { value: '异常线索（高度配合/声音一致/主动告知假线索）', label: '异常线索（高度配合/声音一致/主动告知假线索）' },
  { value: '暂存点单', label: '暂存点单' },
  { value: '特殊报备', label: '特殊报备' },
  { value: '当天内回流', label: '当天内回流' }
];

const driveLeadTypeOptions = [
  { value: '试驾留资线索', label: '试驾留资线索' },
  { value: '一般留资线索', label: '一般留资线索' }
];

// 1:1 引用系统试驾排程【回访结果】下拉枚举（依据现网实际选项：下次回访、回访完成、下发门店）
const driveVisitResultOptions = [
  { value: '', label: '请选择' },
  { value: 'next_visit', label: '下次回访' },
  { value: 'visit_completed', label: '回访完成' },
  { value: 'dispatch_store', label: '下发门店' }
];

// ==================== 阶段五：试驾排程专属【回访提交】表单 ====================
function renderDriveRecoveryForm(task) {
  const f = task.formData || {};
  const cs = f.contactStatus || 'CONNECTED';
  const unfulfilledDisabled = !['CONNECTED', 'connected', 'CUSTOMER_REJECTED', 'rejected'].includes(cs);
  const vr = f.visitResult !== undefined ? f.visitResult : (['CONNECTED', 'connected'].includes(cs) ? 'dispatch_store' : '');
  const isNextVisit = vr === 'next_visit' || vr === '下次回访';
  const isT3Reschedule = task.t3Demo && vr === 'test_drive';
  const visitOptions = task.t3Demo ? [...driveVisitResultOptions, {value: 'test_drive', label: '试驾排程下发'}] : driveVisitResultOptions;
  const lc = intentLevelOptions.find(l => l.value === (f.intentLevel || task.level)) || {};

  const selectHtml = (field, label, options, currentVal, placeholder, disabled, isNav, isReq) => {
    const hasVal = !!currentVal;
    return `<div class="nt-form-item ${disabled ? 'nt-form-item-disabled' : ''}" data-field="${field}">
      <label>${isReq ? '<span class="req" style="color:#ef4444;margin-right:2px;">*</span>' : ''}${esc(label)}</label>
      ${isNav ?
        `<button type="button" class="nt-form-ctl nt-select-nav" ${disabled ? 'disabled' : ''} data-action="open-store-picker">
          <span class="nt-select-value ${!hasVal ? 'placeholder' : ''}">${esc(hasVal ? getIntentStoreName(currentVal) : placeholder)}</span>
          <span class="nt-select-arrow-r">›</span>
        </button>`
        :
        `<div class="nt-custom-select" data-select="${field}" ${disabled ? 'data-disabled="1"' : ''}>
          <button type="button" class="nt-select-trigger" ${disabled ? 'disabled' : ''}>
            <span class="nt-select-value ${!hasVal ? 'placeholder' : ''}" ${hasVal && field === 'intentLevel' ? `style="color:${lc.color}"` : ''}>${hasVal ? esc(options.find(o => o.value === currentVal || o.label === currentVal || (o.value && currentVal && o.value.toLowerCase() === String(currentVal).toLowerCase()))?.label || currentVal) : esc(placeholder)}</span>
            ${hasVal && !disabled ? `<span class="nt-select-clear" data-clear="${field}">×</span>` : ''}
            <span class="nt-select-arrow">⌄</span>
          </button>
          <div class="nt-select-dropdown">
            ${options.map(o => `<div class="nt-select-option ${currentVal === o.value || (o.value && currentVal === o.label) || (o.value && currentVal && o.value.toLowerCase() === String(currentVal).toLowerCase()) ? 'selected' : ''}" data-option="${esc(o.value)}">${field === 'intentLevel' ? `<span style="color:${o.color}">${esc(o.label)}</span>` : esc(o.label)}</div>`).join('')}
          </div>
        </div>`
      }
    </div>`;
  };

  return `<section class="nt-section nt-visit-form-section" id="ntVisitForm">
    <div class="nt-section-header static">
      <span class="nt-section-title">回访提交</span>
    </div>
    <div class="nt-section-body">
      <div class="nt-form-grid">
        <!-- 1、接触状态 -->
        ${selectHtml('contactStatus', '接触状态', driveContactStatusOptions, cs, '请选择接触状态', false, false, true)}

        <!-- 2、未履约原因（与接触状态联动：当接触状态=正常接听、客户拒绝时才解锁填写） -->
        ${selectHtml('unfulfilledReason', '未履约原因', unfulfilledReasonOptions, unfulfilledDisabled ? '' : f.unfulfilledReason, unfulfilledDisabled ? '需接听或拒绝后解锁' : '请选择未履约原因', unfulfilledDisabled, false, false)}

        <!-- 3、回访结果（4项枚举：请选择、下次回访、回访完成、下发门店） -->
        ${selectHtml('visitResult', '回访结果', visitOptions, vr, '请选择', false, false, true)}

        <!-- 4、下次回访时间（回访结果=下次回访时激活并标为必填） -->
        <div class="nt-form-item ${!isNextVisit ? 'nt-form-item-disabled' : ''}" data-field="nextVisitTime">
          <label>${isNextVisit ? '<span class="req" style="color:#ef4444;margin-right:2px;">*</span>' : ''}下次回访时间</label>
          <input type="text" class="nt-form-ctl nt-input nt-date-input" data-date="nextVisitTime" placeholder="${isNextVisit ? '请选择回访日期' : '回访结果为下次回访时填写'}" readonly ${!isNextVisit ? 'disabled' : ''} value="${esc(isNextVisit ? (f.nextVisitTime || '') : '')}"/>
        </div>

        <!-- 5、意向级别 -->
        ${selectHtml('intentLevel', '意向级别', intentLevelOptions, f.intentLevel || task.level, '请选择意向级别', false, false, true)}

        <!-- 6、线索类型 -->
        ${selectHtml('leadType', '线索类型', driveLeadTypeOptions, f.leadType || '试驾留资线索', '请选择线索类型', false, false, true)}

        <!-- 7、意向门店 -->
        ${selectHtml('intentStore', '意向门店', intentStoreOptions, f.intentStore || 'DLR-GD-GZ-001', '请选择意向专营店', false, true, true)}
        ${isT3Reschedule ? selectHtml('intentCar', '预约车系', carSeriesOptions.map(value => ({value, label: value})), f.intentCar, '请选择预约车系', false, false, true) : ''}
        ${isT3Reschedule && !task.t3Submission ? maskedSeatWorkbench.renderOrdinaryDrive(task, {...f, contactStatus: cs.toLowerCase()}) : ''}
        ${task.t3Submission ? `<p class="nt-form-item-wide nt-masked-feedback" role="status">${esc(task.t3Submission.route)} · ${esc(task.t3Submission.result)}</p>` : ''}
        <div class="nt-form-item-wide"><button type="button" class="nt-btn nt-btn-default" data-action="drive-workorder">查看原试驾工单</button></div>

        <!-- 8、回访描述（整宽多行文本域） -->
        <div class="nt-form-item nt-form-item-wide" data-field="visitDesc">
          <label><span class="req" style="color:#ef4444;margin-right:2px;">*</span>回访描述</label>
          <textarea class="nt-form-ctl nt-textarea" data-input="visitDesc" maxlength="100" rows="3" placeholder="请输入本次试驾后回访详细纪要（沟通内容、未履约原因分析、后续跟进结论等）">${esc(f.visitDesc || '')}</textarea>
        </div>
      </div>

      <div class="nt-form-actions">
        <button type="button" class="nt-btn nt-btn-disabled" disabled>智能体填单</button>
        <button type="button" class="nt-btn nt-btn-default" data-action="drive-pause">暂存</button>
        <button type="button" class="nt-btn nt-btn-primary" data-action="drive-submit" ${isT3Reschedule && task.t3Submission ? 'disabled' : ''}>提交回访记录</button>
        <div class="nt-more-wrap">
          <button type="button" class="nt-btn nt-btn-ghost" data-action="toggle-more"><span class="nt-more-dots">⋯</span></button>
          <div class="nt-more-menu ${moreActionsOpen ? 'show' : ''}">
            <button type="button" data-action="sms">下发关怀短信</button>
            <button type="button" data-action="store-query">专营店车辆库存</button>
            <button type="button" data-action="drive-record">历史试驾记录</button>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

// ==================== 回访表单 ====================
function beginVisitScoreSession(task, force = false) {
  if (!visitFormActive || task.isDriveTask || !window.DccLowScoreVisit) return;
  if (!force && visitScoreSession?.taskId === task.id && !visitScoreSession.disposed) return;
  visitScoreSession?.close();
  visitRuleDialog = null;
  const session = DccLowScoreVisit.createSession(task, {
    isCurrent: () => visitFormActive && visitScoreSession === session && getActiveTask()?.id === task.id && document.getElementById('nurtureTaskPage')?.classList.contains('show') && Boolean(document.getElementById('ntVisitForm')),
    onChange: () => {
      syncLiveVisitScore(task);
    },
    onHit: decision => {
      Promise.resolve().then(() => {
        if (!session.current() || visitSubmitBusy || session.pendingConfirmation || outboundLoginModalOpen || outboundDialModalOpen || task.formData?.visitResult !== DccLowScoreVisit.NO_ANSWER) return;
        visitRuleDialog = { type: 'hint', ...decision };
        renderNurtureTaskPage();
      });
    }
  });
  session.originMode = task.outboundMode || 'preview';
  visitScoreSession = session;
  session.start();
}

function getLiveVisitRating(task, fallback) {
  const session = visitScoreSession;
  if (task.isDriveTask || session?.taskId !== task.id) return fallback;
  if (session.status === 'loading' || session.status === 'idle') return { text: '查询中', score: null, color: '#64748b' };
  if (session.score == null) return { text: '暂无评分', score: null, color: '#64748b' };
  const low = Boolean(DccLowScoreVisit.matchRule(session.score));
  return { score: session.score, text: low ? '低分' : (session.score === fallback.score ? fallback.text : '预评'), color: low ? '#2563eb' : (session.score === fallback.score ? fallback.color : '#475569') };
}

function liveVisitSummary(task, rating, summary) {
  if (task.isDriveTask || visitScoreSession?.taskId !== task.id) return summary;
  const details = summary.replace(/^当前评为[^：:]*[：:]\s*/, '');
  if (rating.score == null) return `${visitScoreSession.status === 'loading' ? '本次预评分查询中，可继续填写和拨号。' : '暂无可用预评分，本次不按低分规则转换。'}${details}`;
  if (rating.text === '预评' || rating.text === '低分') return `本次预评分为<strong>${esc(rating.score)} 分</strong>${rating.text === '低分' ? '，命中已配置低分区间' : ''}。${details}`;
  return summary;
}

function syncLiveVisitScore(task) {
  const page = document.getElementById('nurtureTaskPage');
  if (!page?.querySelector) return;
  const fragment = document.createElement('div');
  fragment.innerHTML = renderTaskOverview(task) + renderSmartRating(task);
  ['.nt-overview-score', '.nt-overview-summary', '.rating-score-strip', '.rating-summary-copy'].forEach(selector => {
    const target = page.querySelector(selector), source = fragment.querySelector(selector);
    if (target && source) target.innerHTML = source.innerHTML;
  });
}

function renderVisitDemoControls() {
  const demo = DccLowScoreVisit.getDemo();
  const scenarios = [['actual','当前客户评分'],['low','已出低分（20 分）'],['pass','未命中（80 分）'],['none','无评分'],['late','打开无分，提交时出低分'],['score-error','评分读取失败'],['save-failure','工单保存失败']];
  return `<details class="nt-visit-demo" ${visitDemoOpen ? 'open' : ''}><summary>原型演示设置</summary><p>仅模拟评分和保存结果；分数区间在「培育策略 → 预评分转换规则」统一维护，当前${demo.rules.length ? `为 ${demo.rules.map(rule=>`${rule.range.min}–${rule.range.max}`).join('、')} 分` : '未配置'}。</p><p>${demo.rules.length ? '体验覆盖确认：选择“已出低分（20分）”或“打开无分，提交时出低分”，点击应用；回访结果保留“无人接听下发”后提交。20分须落入任一已保存区间。' : '当前未配置分数区间，所有模拟场景均不会触发覆盖确认。请先在“培育策略 → 预评分转换规则”设置区间（如0–30分）并确认保存，再应用演示场景。'}</p><div class="nt-visit-demo-row"><label>模拟场景<select data-visit-demo="scenario">${scenarios.map(([value,label])=>`<option value="${value}" ${demo.scenario === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label><div class="nt-visit-demo-actions"><button type="button" class="nt-btn nt-btn-default" data-action="visit-demo-apply">应用演示设置</button></div></div></details>`;
}

function renderVisitRuleDialog(task) {
  if (!visitRuleDialog) return '';
  const dialog = visitRuleDialog;
  const confirm = dialog.type === 'confirm';
  const actions = dialog.actions || DccLowScoreVisit.getDemo().actions;
  const fields = [['线索状态', task.leadInfo?.leadStatus, actions.leadStatus],['回访结果', '无人接听下发', DccLowScoreVisit.visitResultLabel(actions.visitResult)],['异常原因', dialog.original?.resultReason, actions.resultReason],['回访描述', dialog.original?.visitDesc, actions.visitDesc],['意向级别', dialog.original?.intentLevel || task.level, actions.intentLevel]];
  return `<div class="nt-visit-rule-mask"><section class="nt-visit-rule-dialog" role="alertdialog" aria-modal="true" aria-labelledby="ntVisitRuleTitle" aria-describedby="ntVisitRuleDescription"><header class="nt-visit-dialog-head"><h2 id="ntVisitRuleTitle">${confirm ? '确认按系统规则处理' : '回访结果提示'}</h2><button type="button" class="nt-visit-close" data-action="visit-rule-back" aria-label="返回修改">×</button></header><div class="nt-visit-rule-body"><p id="ntVisitRuleDescription">该线索评分为 <strong>${esc(dialog.score)} 分</strong>，命中低分区间 ${esc(dialog.range.min)}–${esc(dialog.range.max)} 分，不能直接按「无人接听下发」提交。</p>${confirm ? `<p>你可以返回修改，或按系统规则处理并提交。继续后将覆盖以下字段：</p><div class="nt-visit-diff-wrap"><table><thead><tr><th>字段</th><th>当前填写／状态</th><th>系统处理后</th></tr></thead><tbody>${fields.map(([label,before,after])=>`<tr><th>${esc(label)}</th><td>${esc(before || '未填写')}</td><td>${esc(after)}</td></tr>`).join('')}</tbody></table></div>` : '<p>关闭提示后保留当前选项及全部填写内容，不自动覆盖。你可以改选其他回访结果；如果仍保留「无人接听下发」并提交，将再次校验评分。</p>'}</div><footer class="nt-visit-dialog-footer"><button type="button" class="nt-btn nt-btn-default" data-action="visit-rule-back">返回修改</button>${confirm ? '<button type="button" class="nt-btn nt-btn-primary" data-action="visit-rule-confirm">按系统规则处理并提交</button>' : ''}</footer></section></div>`;
}

async function submitManualVisit() {
  const task = getActiveTask();
  if (!task || task.isDriveTask || visitSubmitBusy) return;
  const original = { ...task.formData };
  if (!original.contactStatus || !original.visitResult) { showToast?.('请选择接触状态和回访结果', false); return; }
  const rules = getNurtureVisitRules(original.contactStatus, original.visitResult);
  const option = rules.results.find(item=>item.value===original.visitResult);
  const invalid = option?.disabled ? '当前接触状态不能选择这项回访结果。'
    : option && rules.requireLevel && !(original.intentLevel || rules.defaultLevel) ? '请选择意向级别。'
    : rules.dispatch && !original.intentCar ? '请选择意向车辆。'
    : rules.dispatch && !original.intentStore ? '请选择意向门店。'
    : original.contactStatus === 'rejected' && !original.abnormalReason ? '请选择异常原因。'
    : rules.reasons.length && !original.resultReason ? '请选择结果原因。'
    : original.visitResult==='closed_lost' && !original.competitorCar?.trim() ? '请填写战败车型。' : '';
  if (invalid) { visitSubmitError = invalid; renderNurtureTaskPage(); return; }
  const invalidDate = document.querySelector('#ntVisitForm input[type="datetime-local"]:invalid');
  if (invalidDate) { invalidDate.reportValidity(); return; }
  if (!await confirmDormantUnreachable(original.visitResult, task.visitRecords)) return;
  const session = visitScoreSession;
  if (!session) return;
  visitSubmitBusy = true; visitSubmitError = ''; visitRuleDialog = null;
  renderNurtureTaskPage();
  const decision = await session.validate(original.visitResult);
  if (decision.stale || !session.current()) { visitSubmitBusy = false; return; }
  if (JSON.stringify(task.formData) !== JSON.stringify(original)) {
    session.release(); visitSubmitBusy = false; showToast?.('填写内容已变化，请核对后重新提交', false); renderNurtureTaskPage(); return;
  }
  if (decision.hit) {
    visitSubmitBusy = false; session.submitting = false; session.pendingConfirmation = true;
    visitRuleDialog = { type: 'confirm', ...decision, original, taskId: task.id };
    renderNurtureTaskPage(); return;
  }
  await saveManualVisit(task, original, false, session, decision);
}

async function saveManualVisit(task, original, converted, session, decision, allowFullDrive = false) {
  const candidate = converted ? DccLowScoreVisit.conversion(original, decision.actions) : { ...original };
  if (!candidate.visitDesc?.trim()) {
    visitSubmitBusy = false; session.release(); visitRuleDialog = null;
    visitSubmitError = '请填写回访描述后重新提交。'; renderNurtureTaskPage(); return;
  }
  const requiresFollowUp = ['next_visit','intentional','considering','appointment','callback','sms_followup','reject_call'].includes(candidate.visitResult);
  if (requiresFollowUp && !candidate.nextVisitTime) {
    visitSubmitBusy = false; session.release(); visitRuleDialog = null;
    visitSubmitError = converted ? '转换后的回访结果需要填写下次回访时间；请补充后重新提交。' : '当前回访结果需要填写下次回访时间。'; renderNurtureTaskPage(); return;
  }
  if (candidate.visitResult === 'test_drive' && !allowFullDrive && window.maskedSeatWorkbench.confirmOrdinaryDrive(
    task, candidate, () => saveManualVisit(task, original, converted, session, decision, true),
    () => { visitSubmitBusy = false; session.release(); renderNurtureTaskPage(); }
  )) return;
  visitSubmitBusy = true; visitRuleDialog = null; renderNurtureTaskPage();
  try {
    const saved = await DccLowScoreVisit.save(candidate);
    if (saved.visitResult === 'test_drive' && session.current()) {
      saved.testDriveBooking = window.maskedSeatWorkbench.bookOrdinaryDrive(task, saved, allowFullDrive);
    }
    if (!session.current()) { visitSubmitBusy = false; return; }
    if (JSON.stringify(task.formData) !== JSON.stringify(original)) throw new Error('填写内容已变化，请核对后重新提交。');
    const originalLeadStatus = task.leadInfo?.leadStatus;
    task.formData = saved;
    task.plannedVisitAt = requiresFollowUp ? saved.nextVisitTime : '';
    task.level = saved.intentLevel || task.level;
    if (converted) task.leadInfo.leadStatus = saved.leadStatus;
    else if (saved.visitResult === DccLowScoreVisit.DORMANT) task.leadInfo.leadStatus = '休眠失联';
    const resultLabel = [...getReturnVisitResultOptions(),...Object.values(visitResultMap).flat()].find(item=>item.value === saved.visitResult)?.label || DccLowScoreVisit.visitResultLabel(saved.visitResult);
    const contactLabel = contactStatusOptions.find(item=>item.value === saved.contactStatus)?.label || saved.contactStatus;
    const time = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Shanghai' }).slice(0,16);
    task.formData.lastVisitTime = time;
    task.visitRecords = [{ round: (task.visitRecords || []).length + 1, result: resultLabel, visitResult: resultLabel, status: contactLabel, contactStatus: contactLabel, intentLevel: saved.intentLevel, time, agent: '当前坐席', desc: saved.visitDesc, resultReason: saved.resultReason, remark: saved.testDriveBooking ? window.maskedSeatWorkbench.driveSummary(saved.testDriveBooking) : converted ? '低分规则转换（原型模拟）' : saved.remark }, ...(task.visitRecords || [])];
    task.visitRuleAudit = [...(task.visitRuleAudit || []), { time, original: { ...original, leadStatus: originalLeadStatus }, final: { ...saved, leadStatus: task.leadInfo?.leadStatus }, converted, score: decision.score, range: decision.range ? { ...decision.range } : null, source: 'manual-prototype' }];
    window.DccLowScoreDispatch?.recordManual(task, original, saved, decision, converted, '', originalLeadStatus, session.originMode);
    task.lastVisitSaved = { time, result: resultLabel, converted };
    visitSubmitBusy = false; session.release(); visitSubmitError = ''; visitFormActive = true;
    session.result = saved.visitResult;
    if (decision.checked) {
      session.score = decision.score; session.range = decision.range;
      session.status = decision.score == null ? 'none' : 'ready';
    }
    renderNurtureTaskPage();
    showToast?.(saved.testDriveBooking ? '试驾排程已下发（原型演示）' : converted ? `已按系统规则保存为${resultLabel}（原型演示）` : '回访工单已保存（原型演示）', true);
  } catch (error) {
    window.DccLowScoreDispatch?.recordManual(task, original, original, decision, converted, error.message, task.leadInfo?.leadStatus, session.originMode);
    visitSubmitBusy = false; session.release(); visitSubmitError = error.message;
    renderNurtureTaskPage();
  }
}

function renderVisitForm(task) {
  if (task.isDriveTask) return renderDriveRecoveryForm(task);
  const f = task.formData || {};
  const cs = f.contactStatus || '';
  const vr = f.visitResult || '';
  const rules = getNurtureVisitRules(cs, vr);
  if (rules.defaultLevel && (rules.lockLevel || !rules.intentLevels.includes(f.intentLevel))) f.intentLevel = rules.defaultLevel;
  const visitDates = nurtureVisitDateBounds();
  const visitDate = (field,show) => `<input type="datetime-local" class="nt-form-ctl nt-input" data-input="${field}"
    min="${visitDates.min}" max="${visitDates.max}" ${show ? '' : 'disabled'}
    value="${esc(show ? (f[field] || '').replace(' ','T').slice(0,16) : '')}">`;
  const resultOptions = rules.results;
  if (vr && !resultOptions.some(option=>option.value===vr)) {
    const historical = Object.values(visitResultMap).flat().find(option=>option.value===vr);
    if (historical) resultOptions.push({...historical, historical:true});
  }
  if (cs && task.lastVisitSaved?.converted && vr && !resultOptions.some(option=>option.value===vr)) resultOptions.push({value:vr,label:DccLowScoreVisit.visitResultLabel(vr),historical:true});
  const reasonOptions = rules.reasons.slice();
  if (f.resultReason && !reasonOptions.some(option=>option.value===f.resultReason)) {
    reasonOptions.push({value:f.resultReason,label:f.resultReason,historical:true});
  }
  const levelOptions = rules.intentLevels.map(value=>({value,label:value,color:intentLevelOptions.find(item=>item.value===value)?.color || '#64748b'}));
  const showFollow = rules.next;
  const showStore = rules.dispatch && vr !== 'test_drive';
  const lc = intentLevelOptions.find(l => l.value === (f.intentLevel || task.level)) || {};

  const selectHtml = (field, label, options, currentVal, placeholder, disabled, isNav) => {
    const hasVal = !!currentVal;
    return `<div class="nt-form-item ${disabled?'nt-form-item-disabled':''}" data-field="${field}">
      <label>${esc(label)}</label>
      ${isNav?
        `<button type="button" class="nt-form-ctl nt-select-nav" ${disabled?'disabled':''} data-action="open-store-picker">
          <span class="nt-select-value ${!hasVal?'placeholder':''}">${esc(hasVal ? getIntentStoreName(currentVal) : placeholder)}</span>
          <span class="nt-select-arrow-r">›</span>
        </button>`
        :
        `<div class="nt-custom-select" data-select="${field}" ${disabled?'data-disabled="1"':''}>
          <button type="button" class="nt-select-trigger" ${disabled?'disabled':''}>
            <span class="nt-select-value ${!hasVal?'placeholder':''}" ${hasVal&&field==='intentLevel'?`style="color:${lc.color}"`:''}>${hasVal?esc(options.find(o=>o.value===currentVal)?.label||currentVal):esc(placeholder)}</span>
            ${hasVal?`<span class="nt-select-clear" data-clear="${field}">×</span>`:''}
            <span class="nt-select-arrow">⌄</span>
          </button>
          <div class="nt-select-dropdown">
            ${options.filter(o=>!o.historical).map(o=>`<div class="nt-select-option ${currentVal===o.value?'selected':''}" data-option="${esc(o.value)}" ${o.disabled ? 'aria-disabled="true"' : ''}>${field==='intentLevel'?`<span style="color:${o.color}">${esc(o.label)}</span>`:esc(o.label)}</div>`).join('')}
          </div>
        </div>`
      }
    </div>`;
  };

  return `<section class="nt-section nt-visit-form-section" id="ntVisitForm">
    <div class="nt-section-header static"><span class="nt-section-title">回访提交</span></div>
    <div class="nt-section-body">
      ${task.lastVisitSaved ? `<div class="nt-visit-saved" role="status">最近保存：${esc(task.lastVisitSaved.result)} · ${esc(task.lastVisitSaved.time)} · 线索状态：${esc(task.leadInfo?.leadStatus || '—')} · 意向级别：${esc(task.level)}</div>` : ''}
      ${task.testDriveBooking ? `<button type="button" class="nt-btn nt-btn-default" data-action="drive-workorder">查看试驾排程工单</button>` : ''}

      ${visitSubmitError ? `<div class="nt-visit-save-error" role="alert">${esc(visitSubmitError)}</div>` : ''}
      <div class="nt-form-grid" ${visitSubmitBusy ? 'inert' : ''}>
        ${selectHtml('contactStatus', '接触状态', contactStatusOptions, cs, '请选择', false, false)}
        ${selectHtml('gender', '性别', genderOptions.map(g=>({value:g,label:g})), f.gender, '请选择', false, false)}
        ${selectHtml('visitResult', '回访结果', resultOptions, vr, cs?'请选择':'请先选择接触状态', !cs, false)}
        ${selectHtml('intentLevel', '意向级别', levelOptions, f.intentLevel || '', '请选择', rules.lockLevel, false)}
        <div class="nt-form-item"><label>备用电话</label><input type="text" class="nt-form-ctl nt-input" data-input="altPhone" placeholder="请输入" maxlength="11" value="${esc(f.altPhone||'')}"/></div>
        <div class="nt-form-item nt-form-item-plain"><label>上次回访时间</label><div class="nt-form-ctl nt-plain">${esc(f.lastVisitTime||'-')}</div></div>
        <div class="nt-form-item" data-field="nextVisitTime"><label>下次回访时间</label>${visitDate('nextVisitTime',showFollow)}</div>
        ${selectHtml('intentCar', '意向车辆', carSeriesOptions.map(c=>({value:c,label:c})), f.intentCar, '请选择', false, false)}
        ${selectHtml('intentStore', '意向门店', intentStoreOptions, f.intentStore, '请选择', !rules.dispatch, true)}
        ${selectHtml('purchaseType', '购车方式', purchaseTypeOptions.map(p=>({value:p,label:p})), f.purchaseType, '请选择', false, false)}
        ${selectHtml('planBuyTime', '计划购买时间', planBuyTimeOptions.map(p=>({value:p,label:p})), f.planBuyTime, '请选择', false, false)}
        ${selectHtml('wecomStatus', '添加企微', addWecomOptions.map(w=>({value:w,label:w})), f.wecomStatus, '请选择', false, false)}
        <div class="nt-form-item ${vr === 'test_drive' ? 'nt-hidden' : ''}" data-field="expectStoreTime"><label>预计到店时间</label>${visitDate('expectStoreTime',showStore)}</div>
        ${selectHtml('resultReason', '结果原因', reasonOptions, rules.reasons.length ? f.resultReason : '', '请选择', !rules.reasons.length, false)}
        ${rules.abnormal.length ? selectHtml('abnormalReason', '异常原因', rules.abnormal, f.abnormalReason, '请选择', false, false) : ''}
        ${vr==='closed_lost' ? `<div class="nt-form-item"><label>战败车型</label><input class="nt-form-ctl nt-input" data-input="competitorCar" value="${esc(f.competitorCar || '')}" placeholder="请输入竞品品牌和车型"></div>` : ''}
        <div class="nt-form-item nt-form-item-wide"><label>回访描述</label><textarea class="nt-form-ctl nt-textarea" data-input="visitDesc" rows="3" placeholder="请输入本次沟通内容、客户异议与已确认结论">${esc(f.visitDesc||'')}</textarea></div>
        <div class="nt-form-item nt-form-item-wide"><label>备注信息</label><textarea class="nt-form-ctl nt-textarea" data-input="remark" maxlength="100" rows="2" placeholder="补充需要协同或特别关注的事项">${esc(f.remark||'')}</textarea></div>
        ${vr === 'test_drive' ? window.maskedSeatWorkbench.renderOrdinaryDrive(task, f) : ''}
      </div>
      <div class="nt-form-actions">
        <button type="button" class="nt-btn nt-btn-disabled" disabled>智能体填单</button>
        <button type="button" class="nt-btn nt-btn-default" data-action="pause" ${visitSubmitBusy ? 'disabled' : ''}>回访暂存</button>
        <button type="button" class="nt-btn nt-btn-primary" data-action="submit" ${visitSubmitBusy ? 'disabled' : ''}>${visitSubmitBusy ? '正在校验并保存…' : '回访提交'}</button>
        <div class="nt-more-wrap">
          <button type="button" class="nt-btn nt-btn-ghost" data-action="toggle-more"><span class="nt-more-dots">⋯</span></button>
          <div class="nt-more-menu ${moreActionsOpen?'show':''}">
            <button type="button" data-action="sms">下发短信</button>
            <button type="button" data-action="store-query">门店查询</button>
            <button type="button" data-action="drive-record">试驾记录</button>
          </div>
        </div>
      </div>
      ${renderVisitDemoControls()}
    </div>
  </section>`;
}

// ==================== 右栏 ====================
function renderSmartRating(task) {
  const info = task.leadInfo || {};
  const form = task.formData || {};
  const profile = task.customerProfile || {};
  const buyIntent = profile.buyIntent || {};
  const configured = task.aiInsight || {};
  const ratingByLevel = {
    H: { text: '高', score: 80, color: '#be123c' },
    A: { text: '中', score: 68, color: '#d97706' },
    B: { text: '中', score: 65, color: '#d97706' },
    C: { text: '低', score: 45, color: '#2563eb' }
  };
  const rating = getLiveVisitRating(task, configured.score != null ? {
    text: configured.levelText || ratingByLevel[task.level]?.text || '中',
    score: configured.score,
    color: configured.levelColor || ratingByLevel[task.level]?.color || '#d97706'
  } : (ratingByLevel[task.level] || ratingByLevel.B));
  const firstValue = (values, fallback = '-') => values.find(value => value && value !== '-') || fallback;
  const basicSource = configured.tags?.basic || [];
  const basicMap = Object.fromEntries(basicSource);
  const cityText = firstValue([basicMap['城市'], info.ipLocation], '未知');
  const provinceText = cityText.includes('广州') || cityText.includes('深圳') || cityText.includes('佛山') ? '广东省'
    : cityText.includes('上海') ? '上海市' : cityText.includes('北京') ? '北京市' : cityText.includes('成都') ? '四川省' : '未知';
  const planTime = firstValue([form.planBuyTime, info.buyTime, buyIntent.planTime], '未知');
  const intentSeries = firstValue([info.latestIntentSeries, form.intentCar, info.intentCar], '未知');
  const budget = firstValue([configured.tags?.intent?.find(([label])=>label==='购车预算')?.[1]], '10-13万');
  const payment = firstValue([form.purchaseType, configured.tags?.intent?.find(([label])=>label==='付款方式')?.[1]], '低首付贷款');
  const followCount = String(info.followCount || '0').replace(/次$/, '') || '0';
  const visitCount = task.isDriveTask ? '1次' : (task.visitRecords?.length ? '1次' : '0次');
  const platformVisits = configured.tags?.behavior?.find(([label])=>label.includes('访问'))?.[1] || '8次';
  const focus = (buyIntent.focus || []).filter(value=>value&&value!=='未知').join('、') || '车型配置';
  const basicTags = [
    ['年龄段', basicMap['年龄段'] || '25-30岁'],
    ['省份组合', provinceText],
    ['城市组合', cityText]
  ];
  const groups = [
    ['基础画像', basicTags],
    ['互动表现', [['最近一次留资距今天数', '2天'], ['到店次数', visitCount]]],
    ['兴趣偏好', [['近三月平台访问次数', platformVisits], ['关注方向', focus]]],
    ['购车需求', [['预计用车时间', planTime], ['购车预算', budget], ['付款方式', payment], ['意向车系', intentSeries]]]
  ];
  const renderGroup = ([title, values]) => `<section class="rating-feature-group"><div class="rating-feature-heading"><h6>${esc(title)}</h6></div><div class="rating-feature-tags">${values.map(([label,value])=>`<span><em>${esc(label)}</em><strong>${esc(value)}</strong></span>`).join('')}</div></section>`;
  const originalSummary = configured.summary || `当前评为<strong>${esc(rating.text)}等级</strong>：计划<strong>${esc(planTime)}</strong>购车，核心询问<strong>${esc(intentSeries)}</strong>相关方案；已产生<strong>${esc(followCount)}次</strong>跟进。建议结合客户关注点持续推进。`;
  const summary = liveVisitSummary(task, rating, originalSummary);
  return `<div class="nurture-rating-panel nt-smart-rating-panel">
    <div class="rating-score-strip">
      ${!task.isDriveTask ? '<span class="nt-current-score-label">当前预评分</span>' : ''}
      <strong class="rating-level" style="color:${rating.color}">${esc(rating.text)}</strong>
      <strong class="rating-score">${rating.score ?? '—'}<small>分</small></strong>
      <div class="rating-progress"><i style="width:${Math.max(0,Math.min(100,rating.score))}%;background:${rating.color}"></i></div>
      <span class="rating-percent">${rating.score == null ? '—' : rating.score + '%'}</span>
    </div>
    <section class="rating-summary-block"><div class="rating-summary-copy">${summary}</div></section>
    <section class="rating-features-block">
      <h5>客户特征</h5>
      <div class="tag-summary-block"><h6>画像小结</h6><p>${esc(basicTags[0][1])}、${esc(cityText)}；计划${esc(planTime)}购车，预算${esc(budget)}；倾向${esc(payment)}，近三月访问${esc(platformVisits)}。</p></div>
      ${groups.map(renderGroup).join('')}
    </section>
  </div>`;
}

function renderVisitRecords(task) {
  const records = task.visitRecords || [];
  if (!records.length) return `<div class="nt-records-view"><h3 class="nt-records-title">回访记录</h3><div class="nt-empty"><div>暂无数据</div></div></div>`;

  if (task.isDriveTask) {
    if (!records.length) {
      return `<div class="nt-records-view">
        <div class="nt-records-header">
          <h3 class="nt-records-title">回访记录</h3>
          <span class="nt-records-count-badge">累计回访 0 次</span>
        </div>
        <div class="nt-empty" style="padding:32px 0;"><div>暂无回访记录</div></div>
      </div>`;
    }

    const countBadge = `<span class="nt-records-count-badge">累计回访 ${records.length} 次</span>`;

    return `<div class="nt-records-view">
      <div class="nt-records-header">
        <h3 class="nt-records-title">回访记录</h3>
        ${countBadge}
      </div>
      <div class="nurture-timeline nt-drive-timeline">${records.map((r, idx) => {
        // 坐席人工回访记录（四层紧凑卡片流）
        const isLatest = idx === 0;
        const roundNum = r.round || (records.length - idx);

        // 接触状态标签颜色映射
        const cs = r.contactStatus || r.status || '正常接通';
        let csClass = 'gray';
        if (cs === '正常接通' || cs === '正常接听') csClass = 'green';
        else if (cs === '企微跟进') csClass = 'blue';
        else if (cs === '客户拒绝') csClass = 'red';

        // 回访结果标签颜色映射
        const vr = r.visitResult || r.result || '下次回访';
        let vrClass = 'blue';
        if (vr === '回访完成' || vr.includes('完成') || vr.includes('提升') || vr.includes('订金')) vrClass = 'green';
        else if (vr === '下发门店' || vr.includes('下发')) vrClass = 'cyan';
        else if (vr === '下次回访') vrClass = 'blue';

        const level = r.intentLevel || '';
        const store = r.intentStore || '—';
        const leadType = r.leadType || '试驾留资线索';
        const reason = r.unfulfilledReason || '';
        const nextTime = r.nextVisitTime || '';
        const desc = r.desc || r.visitDesc || '—';

        return `
          <article class="nurture-timeline-item nt-drive-rec-item ${isLatest ? 'is-latest' : ''}">
            <span class="nurture-timeline-dot ${isLatest ? 'dot-latest' : 'dot-history'}" aria-hidden="true"></span>
            
            <!-- 第1层：轮次标题与坐席/时间 -->
            <div class="nt-rec-header">
              <div class="nt-rec-round-title">
                <strong>第 ${roundNum} 次回访</strong>
                ${isLatest ? '<span class="nt-tag-chip blue">最新记录</span>' : '<span class="nt-tag-chip gray">历史记录</span>'}
              </div>
              <div class="nt-rec-meta-info">
                <span class="agent">@${esc(r.agent || '坐席')}</span>
                <time class="time">${esc(r.time || '')}</time>
              </div>
            </div>

            <!-- 第2~4层：结构化卡片主体 -->
            <div class="nt-rec-body-card ${isLatest ? 'latest-card' : ''}">
              <!-- 第2层：核心状态徽章行 -->
              <div class="nt-rec-badge-row">
                <span class="nt-badge ${csClass}">${esc(cs)}</span>
                <span class="nt-badge ${vrClass}">${esc(vr)}</span>
                ${level ? `<span class="nt-badge level">${esc(level)}级意向</span>` : ''}
              </div>

              <!-- 第3层：核心属性网格 -->
              <div class="nt-rec-grid">
                <div class="nt-rec-grid-item">
                  <span class="grid-label">意向门店</span>
                  <span class="grid-val font-semibold" title="${esc(store)}">${esc(store)}</span>
                </div>
                <div class="nt-rec-grid-item">
                  <span class="grid-label">线索类型</span>
                  <span class="grid-val" title="${esc(leadType)}">${esc(leadType)}</span>
                </div>
              </div>

              <!-- 未履约原因预警行（若存在） -->
              ${reason ? `
                <div class="nt-rec-alert-row">
                  <span class="alert-label">未到店原因:</span>
                  <span class="alert-text">${esc(reason)}</span>
                </div>
              ` : ''}

              <!-- 下次回访时间（若存在） -->
              ${nextTime && nextTime !== '-' ? `
                <div class="nt-rec-next-row">
                  <span class="next-label">下次回访:</span>
                  <span class="next-time font-mono">${esc(nextTime)}</span>
                </div>
              ` : ''}

              <!-- 第4层：回访详细纪要长文本气泡 -->
              <div class="nt-rec-desc-box">
                <div class="desc-box-label">回访详细纪要</div>
                <p class="desc-box-content">${esc(desc)}</p>
              </div>
            </div>
          </article>
        `;
      }).join('')}</div>
    </div>`;
  }

  // 常规培育任务：100% 保持原有原样渲染
  return `<div class="nt-records-view">
    <h3 class="nt-records-title">回访记录</h3>
    <div class="nurture-timeline">${records.map(r=>`
      <article class="nurture-timeline-item">
        <span class="nurture-timeline-dot" aria-hidden="true"></span>
        <div class="nurture-timeline-head">
          <span class="nurture-timeline-result">${esc(r.result)}</span>
          <span class="nurture-timeline-status-tag">${esc(r.status)}</span>
        </div>
        <div class="nurture-timeline-meta"><span class="agent">@${esc(r.agent)}</span><time>${esc(r.time)}</time></div>
        <div class="nurture-timeline-block">
          <label>回访描述</label>
          <p>${esc(r.desc)}</p>
        </div>
        ${r.remark?`<div class="nurture-timeline-block"><label>备注信息</label><p>${esc(r.remark)}</p></div>`:''}
        ${r.dispatchSummary?`<div class="nurture-dispatch-summary-box"><div class="summary-title">下发原因小结</div><div class="summary-desc">${esc(r.dispatchSummary)}</div></div>`:''}
      </article>`).join('')}</div>
  </div>`;
}

function renderCustomerProfile(task) {
  const p = task.customerProfile || {};
  const o = p.ownerTags || {};
  const bi = p.buyIntent || {};
  const h = p.habits || {};
  const ls = p.lifestyle || {};
  const awOpts = ['完全不了解','知道但不太了解','基本了解','日产粉丝'];
  const tmOpts = ['计划7天内买车','计划一个月内买车','计划三个月内买车','计划三个月后买车','未知'];
  const fcOpts = ['空间','动力','外观','智能化','智驾','三电','舒适性','内饰','未知'];
  const tag = (t,a)=>`<span class="nt-p-tag ${a?'active':''}">${esc(t)}</span>`;
  const sub = (k,n)=>`<button class="nt-p-subtab ${activeProfileSubTab===k?'active':''}" data-psub="${k}">${n}</button>`;
  return `<div class="nt-profile">
    <div class="nt-p-subtabs">${sub('ownerTags','保客标签')}${sub('buyIntent','购车意向')}${sub('habits','用车习惯')}${sub('lifestyle','生活方式')}</div>
    ${activeProfileSubTab==='ownerTags'?`<div class="nt-p-body">
      <h5>保客标签</h5>
      <div class="nt-p-row"><label>保客车型：</label><span>${esc(o.keepCarModel||'-')}</span></div>
      <div class="nt-p-row"><label>使用年限：</label><span>${o.useYears?esc(o.useYears)+' 年':'-'}</span></div>
      <div class="nt-p-row"><label>用车里程：</label><span>${o.mileage?esc(o.mileage)+' 公里':'-'}</span></div>
      <div class="nt-p-row"><label>上次回厂门店：</label><span>${esc(o.lastReturnStore||'-')}</span></div>
    </div>`:''}
    ${activeProfileSubTab==='buyIntent'?`<div class="nt-p-body">
      <h5>购车意向</h5>
      <div class="nt-p-group"><label>品牌认知</label><div class="nt-p-tags">${awOpts.map(a=>tag(a,bi.awareness===a)).join('')}</div></div>
      <div class="nt-p-group"><label>预计购车时间</label><div class="nt-p-tags">${tmOpts.map(t=>tag(t,bi.planTime===t)).join('')}</div></div>
      <div class="nt-p-row"><label>已有车辆品牌</label><span>${esc(bi.ownBrand||'-')}</span><button class="nt-p-more">更多›</button></div>
      <div class="nt-p-row"><label>关注竞品</label><span>${esc(bi.competitors||'-')}</span><button class="nt-p-more">更多›</button></div>
      <div class="nt-p-group"><label>购车关注点</label><div class="nt-p-tags">${fcOpts.map(f=>tag(f,(bi.focus||[]).includes(f))).join('')}</div></div>
      <button class="nt-btn nt-btn-primary nt-p-update">更新客户档案</button>
    </div>`:''}
    ${activeProfileSubTab==='habits'?`<div class="nt-p-body">
      <h5>用车习惯</h5>
      <div class="nt-p-row"><label>日常通勤：</label><span>${esc(h.dailyCommute||'-')}</span></div>
      <div class="nt-p-row"><label>充电条件：</label><span>${esc(h.chargingCond||'-')}</span></div>
      <div class="nt-p-row"><label>停车条件：</label><span>${esc(h.parkingCond||'-')}</span></div>
    </div>`:''}
    ${activeProfileSubTab==='lifestyle'?`<div class="nt-p-body">
      <h5>生活方式</h5>
      <div class="nt-p-row"><label>家庭构成：</label><span>${esc(ls.familySize||'-')}</span></div>
      <div class="nt-p-row"><label>兴趣爱好：</label><span>${esc(ls.hobby||'-')}</span></div>
    </div>`:''}
  </div>`;
}

function renderAIPortrait(task) {
  const ai = task.aiInsight;
  if (!ai) return `<div class="nt-empty"><div class="nt-empty-big">🤖</div><div>暂无AI画像数据</div></div>`;
  const sections = [
    { title:'客户基本信息', tags: ai.tags?.basic },
    { title:'客户意向信息', tags: ai.tags?.intent },
    { title:'客户行动与状态', tags: ai.tags?.behavior },
    { title:'客户关注点', tags: null },
    { title:'话术提醒', tags: null }
  ];
  return `<div class="nt-ai">
    <div class="nt-ai-subtabs"><button class="active">常见问题话术</button><button>智推问题话术</button></div>
    <div class="nt-ai-score"><span class="nt-ai-lv" style="color:${ai.levelColor}">${esc(ai.levelText)}</span><span class="nt-ai-sc">${ai.score}<small>分</small></span></div>
    <div class="nt-ai-sum"><h6>客户小结</h6><p>${ai.summary}</p></div>
    ${sections.map(s=>`<div class="nt-ai-sec"><h6>${s.title}</h6>${s.tags&&s.tags.length?`<div class="nt-ai-tags">${s.tags.map(([l,v])=>`<span class="nt-ai-tag"><em>${esc(l)}</em><strong>${esc(v)}</strong></span>`).join('')}</div>`:'<p class="nt-ai-empty">-</p>'}</div>`).join('')}
    <div class="nt-ai-note"><span class="nt-star">*</span> 为自动建档标签信息 <a>全部/</a><a>提及标签/</a><a>自定义标签</a></div>
  </div>`;
}

function renderRightTimeline(task) {
  const evs = task.timelineEvents || [];
  if (!evs.length) return `<div class="nt-empty"><div>暂无时光轴数据</div></div>`;
  const ico = {lead:'📋',call:'📞',sms:'💬',wecom:'💚',visit:'🏪',drive:'🚗'};
  return `<div class="nt-rtl">${evs.map((e,i)=>`
    <div class="nt-rtl-i">
      <div class="nt-rtl-dot">${ico[e.type]||'●'}</div>
      <div class="nt-rtl-c">
        <div class="nt-rtl-t">${esc(e.title)}</div>
        <div class="nt-rtl-m">${esc(e.time)}${e.agent?` · @${esc(e.agent)}`:''}</div>
        ${e.desc?`<div class="nt-rtl-d">${esc(e.desc)}</div>`:''}
      </div>
      ${i<evs.length-1?'<div class="nt-rtl-line"></div>':''}
    </div>`).join('')}</div>`;
}

function renderWishlist(task) {
  const wl = task.wishlist || [];
  if (!wl.length) return `<div class="nt-empty"><div class="nt-empty-big">❤️</div><div>暂无心愿单数据</div></div>`;
  return `<div class="nt-wish">${wl.map(w=>`
    <div class="nt-wish-i">
      <div class="nt-wish-car">${esc(w.car)}</div>
      <div class="nt-wish-cfg">配置：${esc(w.config||'-')}</div>
      ${w.note?`<div class="nt-wish-note">备注：${esc(w.note)}</div>`:''}
      <div class="nt-wish-t">添加时间：${esc(w.addTime||'-')}</div>
    </div>`).join('')}</div>`;
}

function renderCriticalReminder(task) {
  const reminderVisitKey = task.id + '@' + criticalReminderVisit;
  if (hiddenCriticalReminderVisits.has(reminderVisitKey)) return '';

  if (task.isDriveTask) {
    const info = task.leadInfo || {};
    const leadSource = info.leadSource || task.leadSource || '';
    if (leadSource !== 'AI外呼排程' && !leadSource.includes('AI外呼')) return '';

    return `<section class="nt-critical-reminder nt-drive-ai-reminder" data-critical-reminder data-reminder-visit="${esc(reminderVisitKey)}" aria-label="试驾来源渠道">
    <div class="nt-critical-reminder-icon" aria-hidden="true">!</div>
    <div class="nt-critical-reminder-body">
      <div class="nt-critical-reminder-title">
        <strong>试驾来源渠道</strong>
        <span class="nt-critical-reminder-tags">
          <span class="nt-critical-reminder-tag primary">AI外呼排程</span>
        </span>
      </div>
    </div>
    <button type="button" class="nt-critical-reminder-action" data-critical-reminder-toggle>10 秒后自动隐藏</button>
  </section>`;
  }

  if (task.tag !== '关键提醒') return '';
  const reminder = task.criticalReminder || {};
  const reasons = Array.isArray(reminder.reasons) && reminder.reasons.length ? reminder.reasons : ['关键行为命中'];
  return `<section class="nt-critical-reminder" data-critical-reminder data-reminder-visit="${esc(reminderVisitKey)}" aria-label="关键行为强提醒">
    <div class="nt-critical-reminder-icon" aria-hidden="true">!</div>
    <div class="nt-critical-reminder-body">
      <div class="nt-critical-reminder-title"><strong>关键行为强提醒</strong><span class="nt-critical-reminder-tags">${reasons.map((reason) => `<span class="nt-critical-reminder-tag ${String(reason).includes('私域高频互动') ? 'secondary' : 'primary'}">${esc(reason)}</span>`).join('')}</span></div>
    </div>
    <button type="button" class="nt-critical-reminder-action" data-critical-reminder-toggle>10 秒后自动隐藏</button>
  </section>`;
}

function bindCriticalReminderCountdown(page) {
  if (criticalReminderCountdownTimer) {
    window.clearInterval(criticalReminderCountdownTimer);
    criticalReminderCountdownTimer = null;
  }
  if (criticalReminderHideTimer) {
    window.clearTimeout(criticalReminderHideTimer);
    criticalReminderHideTimer = null;
  }
  const reminder = page.querySelector('[data-critical-reminder]');
  if (!reminder) return;

  const action = reminder.querySelector('[data-critical-reminder-toggle]');
  let seconds = 10;
  const hideReminder = function() {
    if (criticalReminderCountdownTimer) window.clearInterval(criticalReminderCountdownTimer);
    criticalReminderCountdownTimer = null;
    if (criticalReminderHideTimer) window.clearTimeout(criticalReminderHideTimer);
    criticalReminderHideTimer = null;
    hiddenCriticalReminderVisits.add(reminder.dataset.reminderVisit);
    reminder.remove();
  };
  criticalReminderCountdownTimer = window.setInterval(function() {
    seconds -= 1;
    if (seconds <= 0) { hideReminder(); return; }
    action.textContent = seconds + ' 秒后自动隐藏';
  }, 1000);
  criticalReminderHideTimer = window.setTimeout(hideReminder, 10000);
  action.addEventListener('click', function() {
    hideReminder();
  });
}

function renderTaskOverview(task) {
  const isDrive = Boolean(task.isDriveTask);
  const info = task.leadInfo || {};
  const configured = task.aiInsight || {};
  const hasCommunicationInsight = !isDrive && (configured.score != null || !!configured.summary);
  const ratingByLevel = {
    H: { text:'高', score:80, color:'#be123c' },
    A: { text:'中', score:68, color:'#d97706' },
    B: { text:'中', score:65, color:'#d97706' },
    C: { text:'低', score:45, color:'#2563eb' }
  };
  const level = task.formData?.intentLevel || task.level || '-';
  const fallbackRating = ratingByLevel[level] || ratingByLevel.B;
  const rating = getLiveVisitRating(task, configured.score != null ? {
    text: configured.levelText || fallbackRating.text,
    score: configured.score,
    color: configured.levelColor || fallbackRating.color
  } : fallbackRating);
  const levelColor = intentLevelOptions.find(item=>item.value===level)?.color || '#d97706';
  const currentLeadStatus = info.leadStatus || task.tag || '培育中';
  const overdueMatch = String(task.dueLabel || '').match(/^逾期\s*(\d+)\s*d$/i);
  const dueText = overdueMatch ? `已逾期 ${overdueMatch[1]} 天` : (task.dueLabel || '待处理');
  const isOverdueTask = task.queue === 'drive_overdue' || task.queue === 'normal_overdue' || String(task.dueLabel || '').includes('逾期');
  const dueHtml = isOverdueTask ? `<strong class="nt-overview-overdue">${esc(dueText)}</strong>` : esc(dueText);
  const planTime = task.formData?.planBuyTime || info.buyTime || '待确认';
  const intentSeries = info.latestIntentSeries || task.formData?.intentCar || info.intentCar || '意向车型';
  const followCount = String(info.followCount || '0次').replace(/次$/, '');
  const isEditingName = editingCustomerNameTaskId === task.id;
  const driveInfo = task.driveInfo || {};
  const driveSummary = isDrive ? `客户原预约试驾<strong>${esc(driveInfo.appointmentDate || '')} ${esc(driveInfo.driveTimeSlot || '')}</strong>核销为<strong>${esc(task.tag || '逾期未到店')}</strong>。建议重点排查未到店真实顾虑，打消客户抗拒，核心争取<strong>【二次激活，重新预约排程】</strong>。` : '';
  const originalSummary = configured.summary || (isDrive ? driveSummary : `当前评为<strong>${esc(rating.text)}等级</strong>：计划<strong>${esc(planTime)}</strong>购车，关注<strong>${esc(intentSeries)}</strong>；已产生<strong>${esc(followCount)}次</strong>跟进。建议结合客户关注点持续推进，优先确认购车计划与到店意向。`);
  const summary = liveVisitSummary(task, rating, originalSummary);
  return `<section class="nt-task-overview ${hasCommunicationInsight ? 'has-communication-insight' : 'no-communication-insight'}">
    <header class="nt-overview-head">
      <div class="nt-overview-customer">
        <div class="nt-overview-title-row">
          ${isEditingName?`<div class="nt-name-editor"><input type="text" value="${esc(task.name)}" maxlength="20" data-customer-name-input aria-label="客户姓名"><button type="button" class="nt-name-save" data-name-save>保存</button><button type="button" class="nt-name-cancel" data-name-cancel>取消</button></div>`:`<strong>${esc(task.name)}</strong>`}
          <span>${esc(task.phone)}</span>
          ${isEditingName?'':`<button type="button" class="nt-edit-icon" data-name-edit title="编辑客户姓名" aria-label="编辑客户姓名"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>`}
        </div>
        <div class="nt-overview-meta">${isDrive ? (() => {
          const badge = getDriveCancelPartyBadge(task);
          return `任务编号 ${esc(task.id)} · ${esc(badge.text)} · ${dueHtml}`;
        })() : (() => {
          const badge = getNurtureLeadStatusBadge(currentLeadStatus);
          return `任务编号 ${esc(task.id)} · ${esc(badge.text)} · ${dueHtml}`;
        })()}</div>
      </div>
      <div class="nt-overview-owner"><span class="nt-overview-level" style="background:${levelColor}12;color:${levelColor}">意向 ${esc(level)}</span><span title="当前处理人：张敏">当前处理人：张敏</span></div>
    </header>
    ${renderCriticalReminder(task)}
    ${hasCommunicationInsight ? `<div class="nt-overview-insight">
      <h3>沟通提示</h3>
      <div class="nt-overview-score">${!isDrive ? '<span class="nt-current-score-label">当前预评分</span>' : ''}<strong style="color:${rating.color}">${esc(rating.text)}</strong><b>${rating.score ?? '—'}<small>分</small></b></div>
      <div class="nt-overview-summary">${summary}</div>
      <button type="button" class="nurture-rating-result-link" data-rtab="rating">查看预评结果与客户特征</button>
    </div>` : ''}
  </section>`;
}

function renderRightPanel(task) {
  const isDrive = Boolean(task.isDriveTask);

  // 试驾排程任务专属：辅助信息栏移除红框入口（搜索框、智能预评、客户档案、更多），纯粹聚焦【线索详情】与【回访记录】
  if (isDrive) {
    if (activeRightTab !== 'details' && activeRightTab !== 'records' && activeRightTab !== 'timeline') {
      activeRightTab = 'details';
    }
    const driveTabs = [
      { k:'details', n:'线索详情' },
      { k:'records', n:'回访记录', c:(task.visitRecords||[]).length }
    ];
    if (activeRightTab === 'timeline') {
      driveTabs.push({ k:'timeline', n:'时光轴' });
    }
    return `<aside class="nt-right-panel nt-right-panel-drive">
      <div class="nt-assistant-header">
        <h3>客户辅助信息</h3>
        <button type="button" class="nt-assistant-close" data-nt-assistant-close aria-label="关闭客户辅助信息" title="关闭客户辅助信息">×</button>
      </div>
      <div class="nt-right-tabs">
        ${driveTabs.map(t=>`<button type="button" class="nt-rt-tab ${activeRightTab===t.k?'active':''}" data-rtab="${t.k}">${esc(t.n)}${t.c!=null?`<span class="nt-rt-count">${t.c}</span>`:''}</button>`).join('')}
      </div>
      <div class="nt-right-body">
        ${activeRightTab==='details'?renderLeadInfoSection(task):''}
        ${activeRightTab==='records'?renderVisitRecords(task):''}
        ${activeRightTab==='timeline'?renderRightTimeline(task):''}
      </div>
    </aside>`;
  }

  const primaryTabs = [
    { k:'details', n:'线索详情' },
    { k:'records', n:'回访记录', c:(task.visitRecords||[]).length },
    { k:'rating', n:'智能预评' },
    { k:'profile', n:'客户档案' }
  ];
  const moreTabs = [
    { k:'ai', n:'AI画像' },
    { k:'timeline', n:'时光轴' },
    { k:'wishlist', n:'心愿单' }
  ];
  const moreTabActive = moreTabs.some(tab=>tab.k===activeRightTab);
  return `<aside class="nt-right-panel">
    <div class="nt-assistant-header">
      <h3>客户辅助信息</h3>
      <button type="button" class="nt-assistant-close" data-nt-assistant-close aria-label="关闭客户辅助信息" title="关闭客户辅助信息">×</button>
    </div>
    <div class="nt-search-ai">
      <input type="text" class="nt-search-ai-input" placeholder="请输入问题"/>
      <button type="button" class="nt-search-ai-btn">搜 索</button>
    </div>
    <div class="nt-right-tabs">
      ${primaryTabs.map(t=>`<button type="button" class="nt-rt-tab ${activeRightTab===t.k?'active':''}" data-rtab="${t.k}">${esc(t.n)}${t.c!=null?`<span class="nt-rt-count">${t.c}</span>`:''}</button>`).join('')}
      <div class="nt-right-tab-more-wrap">
        <button type="button" class="nt-rt-more ${moreTabActive?'active':''}" data-rt-more aria-expanded="${rightTabMoreOpen?'true':'false'}">更多</button>
        <div class="nt-rt-more-menu ${rightTabMoreOpen?'show':''}">
          ${moreTabs.map(t=>`<button type="button" class="${activeRightTab===t.k?'active':''}" data-rtab="${t.k}">${esc(t.n)}</button>`).join('')}
        </div>
      </div>
    </div>
    <div class="nt-right-body">
      ${activeRightTab==='rating'?renderSmartRating(task):''}
      ${activeRightTab==='details'?renderLeadInfoSection(task):''}
      ${activeRightTab==='records'?renderVisitRecords(task):''}
      ${activeRightTab==='profile'?renderCustomerProfile(task):''}
      ${activeRightTab==='ai'?renderAIPortrait(task):''}
      ${activeRightTab==='timeline'?renderRightTimeline(task):''}
      ${activeRightTab==='wishlist'?renderWishlist(task):''}
    </div>
  </aside>`;
}

// ==================== 主渲染 ====================
window.renderNurtureTaskPage = function() {
  const page = document.getElementById('nurtureMyTaskWorkspace') || document.getElementById('nurtureTaskPage');
  if (!page) return;
  if (maskedSeatOpen) {
    window.clearInterval(criticalReminderCountdownTimer);
    window.clearTimeout(criticalReminderHideTimer);
    visitScoreSession?.close();
    visitScoreSession = null;
    visitFormActive = false;
    window.maskedSeatWorkbench.show(page, renderNurtureScopeSelector, switchNurtureTaskScope, maskedOutboundToolbar, maskedIntentCatalog);
    return;
  }
  const task = getActiveTask();
  visitFormActive = !task.isDriveTask;
  if (task.isDriveTask) { visitScoreSession?.close(); visitScoreSession = null; visitRuleDialog = null; }
  beginVisitScoreSession(task, !document.getElementById('ntVisitForm'));
  if (task.id !== activeCriticalReminderTaskId) {
    activeCriticalReminderTaskId = task.id;
    criticalReminderVisit += 1;
  }
  nurtureTaskQueues.forEach(q => { q.count = nurtureTaskItems.filter(it => it.queue === q.id).length; });

  page.innerHTML = `<div class="nt-page-shell">
    ${renderNurtureTaskTopbar()}
    <div class="nt-workspace ${isNurtureAssistantCollapsed ? 'assistant-collapsed' : ''}" ${visitRuleDialog ? 'inert' : ''}>
      ${renderLeftPanel()}
      <main class="nt-center-panel">
        ${renderTaskOverview(task)}
        <div class="nt-center-scroll-body">${renderVisitForm(task)}</div>
      </main>
      ${renderRightPanel(task)}
    </div>
    ${renderNurtureFilterDialog()}
    ${outboundLoginModalOpen ? renderOutboundLoginModal() : ''}
    ${outboundDialModalOpen ? renderOutboundDialModal() : ''}
    ${renderVisitRuleDialog(task)}
  </div>`;

  bindEvents();
  if (visitRuleDialog) page.querySelector('[data-action="visit-rule-back"]')?.focus();
};

// ==================== 事件绑定 ====================
function bindEvents() {
  const driveForm = document.querySelector('[data-ordinary-drive]');
  if (driveForm) window.maskedSeatWorkbench.bindOrdinaryDrive(driveForm, getActiveTask(), maskedIntentCatalog);
  const page = document.getElementById('nurtureMyTaskWorkspace') || document.getElementById('nurtureTaskPage');
  if (!page) return;
  bindCriticalReminderCountdown(page);
  const scopeSelector = page.querySelector('[data-task-scope-select]');
  scopeSelector.addEventListener('change', () => switchNurtureTaskScope(scopeSelector.value));
  page.onclick = function(e) {
    const scoreHelpTrigger = e.target.closest('[data-score-help]');
    page.querySelectorAll('.nt-score-help').forEach(help => {
      const trigger = help.querySelector('[data-score-help]');
      const open = trigger === scoreHelpTrigger && !help.classList.contains('open');
      help.classList.toggle('open', open);
      trigger.setAttribute('aria-expanded', String(open));
    });
    if (scoreHelpTrigger) return;
    // 点击外部关闭下拉
    if (!e.target.closest('.nt-custom-select') && !e.target.closest('.nt-more-wrap')) {
      page.querySelectorAll('.nt-custom-select.open').forEach(s=>s.classList.remove('open'));
      page.querySelectorAll('.nt-more-menu.show').forEach(m=>m.classList.remove('show'));
    }
    if (!e.target.closest('.nt-right-tab-more-wrap')) {
      rightTabMoreOpen = false;
      page.querySelector('.nt-rt-more-menu.show')?.classList.remove('show');
    }

    const topAction = e.target.closest('[data-nt-top-action], [data-nt-top-menu-action]');
    if (topAction) {
      const action = topAction.dataset.ntTopAction || topAction.dataset.ntTopMenuAction;
      if (action === 'toggle-outbound-menu') {
        outboundMenuOpen = !outboundMenuOpen;
        renderNurtureTaskPage();
        return;
      }
      if (action === 'open-timeline') {
        isNurtureAssistantCollapsed = false;
        activeRightTab = 'timeline';
        renderNurtureTaskPage();
        return;
      }
      if (action === 'toggle-assistant') {
        isNurtureAssistantCollapsed = !isNurtureAssistantCollapsed;
        renderNurtureTaskPage();
        return;
      }
    }

    const outboundAction = e.target.closest('[data-nt-outbound-action]');
    if (outboundAction) {
      const action = outboundAction.dataset.ntOutboundAction;
      handleNurtureOutboundAction(page, action, renderNurtureTaskPage);
      return;
    }

    const assistantClose = e.target.closest('[data-nt-assistant-close]');
    if (assistantClose) {
      isNurtureAssistantCollapsed = true;
      rightTabMoreOpen = false;
      renderNurtureTaskPage();
      return;
    }

    const nameEdit = e.target.closest('[data-name-edit]');
    if (nameEdit) {
      editingCustomerNameTaskId = activeNurtureTaskId;
      renderNurtureTaskPage();
      const input = document.querySelector('#nurtureTaskPage [data-customer-name-input]');
      input?.focus();
      input?.select();
      return;
    }
    if (e.target.closest('[data-name-save]')) {
      commitCustomerName(page);
      return;
    }
    if (e.target.closest('[data-name-cancel]')) {
      editingCustomerNameTaskId = null;
      renderNurtureTaskPage();
      return;
    }

    const summaryAction = e.target.closest('[data-nt-summary]');
    if (summaryAction) {
      if (summaryAction.dataset.ntSummary === 'overdue') {
        activeNurtureTaskScope = 'nurture';
        activeNurtureTaskQueue = 'overdue';
        const firstOverdue = nurtureTaskItems.find(item => item.queue === 'overdue');
        if (firstOverdue) activeNurtureTaskId = firstOverdue.id;
      }
      renderNurtureTaskPage();
      return;
    }

    // 切换任务队列：下方任务列表同步切换为当前队列对应的培育线索。
    const qt = e.target.closest('[data-queue-toggle]');
    if (qt) {
      editingCustomerNameTaskId = null;
      activeNurtureTaskQueue = qt.dataset.queueToggle;
      const firstTask = nurtureTaskItems.find(task => task.queue === activeNurtureTaskQueue);
      if (firstTask) activeNurtureTaskId = firstTask.id;
      moreActionsOpen = false;
      renderNurtureTaskPage(); return;
    }

    // 任务卡片
    const tc = e.target.closest('.nt-task-card');
    if (tc) {
      editingCustomerNameTaskId = null;
      activeNurtureTaskId = tc.dataset.taskId;
      const t = nurtureTaskItems.find(x=>x.id===activeNurtureTaskId);
      visitScoreSession?.close(); visitScoreSession = null; visitRuleDialog = null;
      visitFormActive = Boolean(t && !t.isDriveTask); visitSubmitError = ''; visitSubmitBusy = false;
      if (t && t.queue !== activeNurtureTaskQueue) { activeNurtureTaskQueue = t.queue; collapsedQueues[t.queue] = false; }
      if (t) {
        activeNurtureTaskScope = t.isDriveTask ? 'drive' : 'nurture';
        if (t.isDriveTask) {
          if (activeRightTab !== 'details' && activeRightTab !== 'records' && activeRightTab !== 'timeline') {
            activeRightTab = 'details';
          }
        }
      }
      moreActionsOpen = false;
      renderNurtureTaskPage(); return;
    }

    // section折叠
    const st = e.target.closest('[data-section-toggle]');
    if (st) {
      const sec = st.dataset.sectionToggle;
      collapsedSections[sec] = !collapsedSections[sec];
      if (st.dataset.openTab && !collapsedSections[sec]) { activeRightTab = st.dataset.openTab; }
      renderNurtureTaskPage(); return;
    }

    // 复制按钮
    const cp = e.target.closest('[data-copy]');
    if (cp) { const t=cp.dataset.copy; navigator.clipboard?.writeText(t); showToast?.('已复制', true); return; }

    // select清除按钮
    const clr = e.target.closest('[data-clear]');
    if (clr) {
      e.stopPropagation();
      setFormField(clr.dataset.clear, '');
      renderNurtureTaskPage();
      return;
    }

    // select下拉选项选择
    const opt = e.target.closest('.nt-select-option');
    if (opt) {
      e.stopPropagation();
      if (opt.getAttribute('aria-disabled') === 'true') return;
      const sel = opt.closest('.nt-custom-select');
      if (sel) {
        const field = sel.dataset.select;
        const val = opt.dataset.option;
        setFormField(field, val);
        sel.classList.remove('open');
        renderNurtureTaskPage();
      }
      return;
    }

    // select展开/收起 (仅当点击触发按钮 .nt-select-trigger 时响应)
    const trigger = e.target.closest('.nt-select-trigger');
    if (trigger) {
      const sel = trigger.closest('.nt-custom-select');
      if (sel && !sel.dataset.disabled) {
        const wasOpen = sel.classList.contains('open');
        page.querySelectorAll('.nt-custom-select.open').forEach(s => s.classList.remove('open'));
        sel.classList.toggle('open', !wasOpen);
        e.stopPropagation();
        return;
      }
    }

    // 右栏更多菜单
    const rightMore = e.target.closest('[data-rt-more]');
    if (rightMore) {
      rightTabMoreOpen = !rightTabMoreOpen;
      renderNurtureTaskPage(); return;
    }

    // 右栏tab
    const rt = e.target.closest('[data-rtab]');
    if (rt) {
      activeRightTab = rt.dataset.rtab;
      rightTabMoreOpen = false;
      if (rt.classList.contains('nurture-rating-result-link') || rt.classList.contains('nt-timeline-edge-tab')) isNurtureAssistantCollapsed = false;
      renderNurtureTaskPage(); return;
    }

    // 客户档案子tab
    const ps = e.target.closest('[data-psub]');
    if (ps) { activeProfileSubTab = ps.dataset.psub; renderNurtureTaskPage(); return; }

    // 表单操作
    const act = e.target.closest('[data-action]');
    if (act) {
      const a = act.dataset.action;
      if (a === 'visit-rule-back') {
        visitRuleDialog = null; visitScoreSession?.release(); renderNurtureTaskPage();
        page.querySelector('[data-select="visitResult"] .nt-select-trigger')?.focus(); return;
      }
      if (a === 'visit-rule-confirm') {
        if (visitSubmitBusy || visitRuleDialog?.type !== 'confirm') return;
        const decision = visitRuleDialog, task = getActiveTask();
        if (task.id !== decision.taskId || JSON.stringify(task.formData) !== JSON.stringify(decision.original)) {
          visitRuleDialog = null; visitScoreSession?.release(); showToast?.('工单已变化，请核对后重新提交', false); renderNurtureTaskPage(); return;
        }
        saveManualVisit(task, decision.original, true, visitScoreSession, decision); return;
      }
      if (a.startsWith('visit-demo-')) {
        if (visitSubmitBusy) return;
        try {
          DccLowScoreVisit.setScenario(page.querySelector('[data-visit-demo="scenario"]').value);
          visitDemoOpen = true; beginVisitScoreSession(getActiveTask(), true); renderNurtureTaskPage();
          showToast?.('演示设置已应用，已重新读取评分', true);
        } catch (error) { showToast?.(error.message, false); }
        return;
      }
      if (a==='toggle-more') { moreActionsOpen = !moreActionsOpen; const mm = page.querySelector('.nt-more-menu'); mm&&mm.classList.toggle('show', moreActionsOpen); e.stopPropagation(); return; }
      if (a==='pause') { showToast?.('回访任务已暂存', true); return; }
      if (a==='submit') { submitManualVisit(); return; }
      if (a==='drive-pause') { showToast?.('试驾回访记录已暂存', true); return; }
      if (a==='drive-workorder') {
        const task = getActiveTask();
        openManualTestDriveAppointmentLeadPage();
        openOpsTestDriveDetailPage(task.testDriveBooking?.id || task.id, 'seat', task.id);
        return;
      }
      if (a==='drive-submit') {
        const t = getActiveTask();
        if (!t) return;
        const f = t.formData || {};
        if (!f.contactStatus) {
          showToast?.('请选择接触状态', false);
          return;
        }
        if (!f.visitResult) {
          showToast?.('请选择回访结果', false);
          return;
        }
        if (f.visitResult === 'next_visit' && !f.nextVisitTime) {
          showToast?.('回访结果为下次回访时，必须选择下次回访时间', false);
          return;
        }
        if (!f.visitDesc || !f.visitDesc.trim()) {
          showToast?.('请填写回访描述', false);
          return;
        }
        const isT3Reschedule = t.t3Demo && f.visitResult === 'test_drive';
        if (isT3Reschedule) {
          if (t.t3Submission) return;
          if (!['CONNECTED', 'WECHAT_FOLLOW_UP'].includes(f.contactStatus) ||
              !maskedSeatWorkbench.validDriveCar(f.intentCar, f.intentStore, f.driveDate, f.drivePeriod, f.driveCar)) {
            showToast?.('请确认接触状态，并选择有效的车系、门店、日期、时段和试驾车', false);
            return;
          }
          const sameStore = f.intentStore === t.storeCode;
          t.t3Submission = {
            sameStore,
            route: sameStore ? '同店改约 · 联友试驾排程接口' : '换店重排 · 留资未满试驾排程申请',
            result: t.t3Demo.storeRescheduled ? '联友已兼容门店重排，本次提交成功（模拟）'
              : sameStore ? '改约成功（模拟）' : '申请已提交（模拟）',
            series: f.intentCar, store: getIntentStoreName(f.intentStore),
            date: f.driveDate, period: f.drivePeriod, car: f.driveCar
          };
        }

        const csItem = driveContactStatusOptions.find(o => o.value === f.contactStatus || (o.value && f.contactStatus && o.value.toLowerCase() === String(f.contactStatus).toLowerCase()));
        const vrItem = driveVisitResultOptions.find(o => o.value === f.visitResult || o.label === f.visitResult);
        const csLabel = csItem ? csItem.label : f.contactStatus;
        const vrLabel = vrItem && vrItem.value ? vrItem.label : f.visitResult;

        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const hh = String(now.getHours()).padStart(2, '0');
        const min = String(now.getMinutes()).padStart(2, '0');
        const timeStr = `${yyyy}-${mm}-${dd} ${hh}:${min}`;

        const storeName = getIntentStoreName(f.intentStore) || '成都东风日产高新店';
        const ltObj = driveLeadTypeOptions.find(o => o.value === f.leadType || o.label === f.leadType);
        const leadTypeName = ltObj ? ltObj.label : (f.leadType || '试驾留资线索');

        // 计算新轮次序号
        const nextRound = (t.visitRecords || []).length + 1;

        const newRecord = {
          round: nextRound,
          isLatest: true,
          result: vrLabel,
          status: csLabel,
          agent: '张敏',
          time: timeStr,
          desc: f.visitDesc.trim(),
          remark: f.unfulfilledReason ? `未履约原因：${f.unfulfilledReason}` : '',
          contactStatus: csLabel,
          unfulfilledReason: f.unfulfilledReason || '',
          visitResult: vrLabel,
          intentLevel: f.intentLevel || t.level || 'B',
          intentStore: storeName,
          leadType: leadTypeName,
          nextVisitTime: f.nextVisitTime || '',
          followStatus: isT3Reschedule ? '已提交' : (f.visitResult === 'next_visit' || vrLabel === '下次回访') ? '跟进中' : ((f.visitResult === 'dispatch_store' || vrLabel === '下发门店') ? '已下发' : '已办结')
        };
        if (!t.visitRecords) t.visitRecords = [];
        t.visitRecords.forEach(r => { r.isLatest = false; });
        t.visitRecords.unshift(newRecord);
        t.plannedVisitAt = f.visitResult === 'next_visit' || vrLabel === '下次回访' ? newRecord.nextVisitTime : '';
        if (t.t3Demo && t.plannedVisitAt) t.dueLabel = t.plannedVisitAt;
        activeRightTab = 'records';

        if (isT3Reschedule) {
          showToast?.(t.t3Submission.result, true);
        } else if (f.visitResult === 'next_visit' || f.visitResult === '下次回访') {
          showToast?.('回访记录提交成功！已生成下次回访任务并同步更新', true);
        } else if (f.visitResult === 'dispatch_store' || f.visitResult === '下发门店') {
          showToast?.('回访记录提交成功！试驾任务已下发至对应意向专营店', true);
        } else {
          showToast?.('回访记录提交成功！该试驾流失回访任务已归档闭环', true);
        }
        renderNurtureTaskPage();
        return;
      }
      if (a==='sms') { showToast?.('短信关怀模板已发送至客户手机', true); return; }
      if (a==='store-query') { showToast?.('已调取意向门店地图与试驾车辆库存', true); return; }
      if (a==='drive-record') { showToast?.('已检索客户历史试驾预约记录', true); return; }
      if (a==='open-store-picker') { openStorePicker(); return; }
    }
  };

  // 搜索框
  const si = document.getElementById('nurtureSearchInput');
  if (si) {
    si.addEventListener('input', function() { nurtureSearchKeyword = this.value.trim(); });
    si.addEventListener('keydown', function(e) { if(e.key==='Enter') renderNurtureTaskPage(); });
  }
  const sb = document.getElementById('nurtureSearchBtn');
  if (sb) sb.onclick = function(){ renderNurtureTaskPage(); };

  const filterTrigger = page.querySelector('.nt-filter-icon-btn');
  const filterDialog = page.querySelector('#ntFilterDialog');
  const filterForm = filterDialog.querySelector('form');
  const filterError = filterDialog.querySelector('.nt-filter-error');
  const dateInputs = filterForm.querySelectorAll('input[type="date"]');
  const followCountInput = filterForm.elements.namedItem('followCount');
  const followCountError = '跟进次数请输入 0 或正整数。';
  let lastValidFollowCount = '';
  filterTrigger.onclick = () => {
    filterForm.reset();
    for (const [name, value] of Object.entries(nurtureTaskFilters)) {
      const field = filterForm.elements.namedItem(name);
      if (field) field.value = value;
    }
    lastValidFollowCount = followCountInput?.value ?? '';
    dateInputs.forEach(input => input.parentElement.classList.toggle('is-empty', !input.value));
    filterDialog.showModal();
  };
  filterDialog.querySelector('.nt-filter-close').onclick = () => filterDialog.close();
  filterForm.onreset = () => {
    filterError.hidden = true;
    lastValidFollowCount = '';
    dateInputs.forEach(input => input.parentElement.classList.add('is-empty'));
  };
  filterForm.oninput = ({ target }) => {
    filterError.hidden = true;
    if (target.type === 'date') target.parentElement.classList.toggle('is-empty', !target.value);
    if (target === followCountInput) {
      if (!isValidNurtureFollowCount(target.value)) {
        target.value = lastValidFollowCount;
        filterError.textContent = followCountError;
        filterError.hidden = false;
        return;
      }
      lastValidFollowCount = target.value;
    }
  };
  filterForm.onsubmit = event => {
    event.preventDefault();
    const filters = Object.fromEntries(new FormData(filterForm));
    const invalidRange = nurtureFilterDates.find(({ key }) => {
      const start = filters[`${key}Start`];
      const end = filters[`${key}End`];
      return start && end && start > end;
    });
    if (invalidRange) {
      filterError.textContent = `${invalidRange.label}的结束日期不能早于开始日期。`;
      filterError.hidden = false;
      filterForm.elements.namedItem(`${invalidRange.key}End`).focus();
      return;
    }
    if (!isValidNurtureFollowCount(filters.followCount ?? '')) {
      filterError.textContent = followCountError;
      filterError.hidden = false;
      followCountInput?.focus();
      return;
    }
    filters.phone = filters.phone.trim();
    nurtureTaskFilters = { ...nurtureTaskFilters, ...filters };
    filterDialog.close();
    renderNurtureTaskPage();
    page.querySelector('.nt-filter-icon-btn')?.focus();
  };

  const customerNameInput = page.querySelector('[data-customer-name-input]');
  if (customerNameInput) {
    customerNameInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitCustomerName(page);
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        editingCustomerNameTaskId = null;
        renderNurtureTaskPage();
      }
    });
  }

  // 表单输入
  page.querySelector('.nt-visit-demo')?.addEventListener('toggle', event => { visitDemoOpen = event.target.open; });
  page.onkeydown = event => {
    if (event.key === 'Escape') {
      page.querySelectorAll('.nt-score-help.open').forEach(help => {
        help.classList.remove('open');
        help.querySelector('[data-score-help]').setAttribute('aria-expanded', 'false');
      });
    }
    if (event.key === 'Tab' && (visitRuleDialog || outboundLoginModalOpen || outboundDialModalOpen)) {
      const dialog = page.querySelector('.nt-visit-rule-dialog') || page.querySelector('.nt-outbound-login-modal');
      const controls = Array.from(dialog?.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, a[href]') || []).filter(node => node.getClientRects().length && !node.closest('[inert]'));
      const first = controls[0], last = controls[controls.length - 1];
      if (controls.length && (!dialog.contains(document.activeElement) || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last))) {
        event.preventDefault(); (event.shiftKey ? last : first).focus();
      }
      return;
    }
    if (event.key !== 'Escape' || visitSubmitBusy) return;
    if (outboundLoginModalOpen || outboundDialModalOpen) return;
    const openSelect = page.querySelector('.nt-custom-select.open');
    if (openSelect && !visitRuleDialog) { openSelect.classList.remove('open'); event.preventDefault(); return; }
    if (visitRuleDialog) { visitRuleDialog = null; visitScoreSession?.release(); renderNurtureTaskPage(); event.preventDefault(); }
  };
  page.querySelectorAll('[data-input]').forEach(inp=>{
    inp.addEventListener('input', function(){ setFormField(this.dataset.input, this.value); });
  });

  // 日期input点击（模拟简易日期选择）
  page.querySelectorAll('[data-date]').forEach(inp=>{
    inp.addEventListener('click', function(){
      if (this.disabled) return;
      const today = new Date();
      const d = new Date(today.getTime()+86400000);
      const str = d.toISOString().slice(0,10);
      setFormField(this.dataset.date, str);
      renderNurtureTaskPage();
    });
  });

  // 信息组采用单开手风琴，避免多个长字段区同时展开。
  page.querySelectorAll('.nt-lead-detail-disclosure').forEach(disclosure=>{
    disclosure.addEventListener('toggle', function(){
      if (!this.open) return;
      const container = this.closest('.nt-lead-details-view');
      container?.querySelectorAll('.nt-lead-detail-disclosure[open]').forEach(item=>{
        if (item !== this) item.open = false;
      });
    });
  });
}

function setFormField(field, value) {
  const task = getActiveTask();
  if (!task.formData) task.formData = {};
  if ((!task.isDriveTask || task.t3Demo) && ['intentCar','intentStore'].includes(field) && task.formData[field] !== value) {
    for (const key of ['driveDate','drivePeriod','driveCar']) delete task.formData[key];
  }
  task.formData[field] = value;
  // 联动：切换接触状态
  if (field === 'contactStatus') {
    if (!task.isDriveTask) {
      for (const key of ['visitResult','intentLevel','abnormalReason','resultReason','nextVisitTime','expectStoreTime','driveDate','drivePeriod','driveCar']) {
        task.formData[key] = '';
      }
    } else {
      if (!['CONNECTED', 'connected', 'CUSTOMER_REJECTED', 'rejected'].includes(value)) {
        task.formData.unfulfilledReason = '';
      }
    }
  }
  // 联动：切换回访结果清空原因与试驾下次回访时间联动
  if (field === 'visitResult') {
    // A low-score warning must not erase the operator's previously entered reason.
    if (task.isDriveTask || value !== 'no_answer_dispatch') task.formData.resultReason = '';
    if (!task.isDriveTask) {
      for (const key of ['nextVisitTime','expectStoreTime','driveDate','drivePeriod','driveCar','competitorCar']) task.formData[key] = '';
      task.formData.intentLevel = getNurtureVisitRules(task.formData.contactStatus,value).defaultLevel;
    }
    if (!task.isDriveTask && visitScoreSession) {
      visitRuleDialog = null;
      visitScoreSession.select(value);
    }
    if (task.isDriveTask) {
      if (value !== 'next_visit' && value !== '下次回访') {
        task.formData.nextVisitTime = '';
      }
    }
  }
  moreActionsOpen = false;
}

function openStorePicker() {
  const task = getActiveTask();
  if (!task) return;
  startStorePicker({
    rows: intentStorePickerRows,
    current: task.formData?.intentStore || '',
    series: task.t3Demo ? task.formData.intentCar : 'N7',
    trigger: document.activeElement,
    onSelect: store => {
      setFormField('intentStore', store.code);
      renderNurtureTaskPage();
      showToast?.('已选择：' + store.name, true);
    }
  });
}

function openMaskedIntentStorePicker(current, trigger, onSelect) {
  const rows = intentStorePickerRows.filter(row => row.status === '启用');
  for (const store of intentStoreOptions) {
    if (rows.some(row => row.code === store.code)) continue;
    rows.push({...store, series: '', province: '', city: '', district: '', network: '', status: '启用'});
  }
  startStorePicker({rows, current, trigger, onSelect, allowClear: true});
}

function startStorePicker({rows, current, series = '', trigger, onSelect, allowClear = false}) {
  const currentRow = rows.find(row => row.code === current || row.name === current);
  storePickerState = {
    rows, trigger, onSelect, allowClear,
    selectedCode: currentRow?.code || current,
    searchDraft: { code: '', name: '' },
    code: '', name: '', series, province: '', city: '', district: '', raceGroup: '', network: '', status: '',
    page: 1, collapsed: true
  };
  renderStorePickerModal();
  document.querySelector('#intentStorePickerModal [data-picker-filter="name"]')?.focus({preventScroll: true});
}

function storePickerEsc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

function renderStorePickerModal(preserveScroll = false) {
  if (!storePickerState) return;
  let overlay = document.getElementById('intentStorePickerModal');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'intentStorePickerModal';
    overlay.className = 'intent-store-picker-overlay';
    document.body.appendChild(overlay);
  }
  const scrollPositions = preserveScroll
    ? ['.intent-store-picker-body', '.intent-store-picker-table-wrap'].map(selector => {
      const { scrollTop, scrollLeft } = overlay.querySelector(selector);
      return { selector, scrollTop, scrollLeft };
    })
    : [];
  const s = storePickerState;
  const raceConfigByStoreCode = new Map((DICTIONARY_ITEMS.NEV_TEST_DRIVE_DEALER || []).map(item => [item.code, item]));
  const storeRows = s.rows.map(row => {
    const raceConfig = raceConfigByStoreCode.get(row.code);
    return {
      ...row,
      raceGroup: raceConfig?.relatedGroup?.trim() || '',
      raceScore: String(raceConfig?.scheduleScore ?? '').trim()
    };
  });
  const storesInRegion = storeRows.filter(row =>
    (!s.province || row.province === s.province) && (!s.city || row.city === s.city)
  );
  const raceGroups = [...new Set(storesInRegion.map(row => row.raceGroup).filter(Boolean))];
  if (s.raceGroup && !raceGroups.includes(s.raceGroup)) s.raceGroup = '';

  const codeQuery = s.code.toLowerCase();
  const filtered = storesInRegion.filter(row =>
    (!codeQuery || row.code.toLowerCase().includes(codeQuery)) &&
    (!s.name || row.name.includes(s.name)) &&
    (!s.series || row.series.split(',').includes(s.series)) &&
    (!s.district || row.district === s.district) &&
    (!s.raceGroup || row.raceGroup === s.raceGroup) &&
    (!s.network || row.network === s.network) &&
    (!s.status || row.status === s.status)
  );
  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  s.page = Math.min(s.page, pageCount);
  const firstRow = (s.page - 1) * pageSize;
  const pageRows = filtered.slice(firstRow, firstRow + pageSize);
  const activeExtraFilters = [s.province, s.city, s.district, s.raceGroup, s.network, s.status].filter(Boolean).length;
  const provinces = [...new Set(s.rows.map(row => row.province).filter(Boolean))];
  const cities = [...new Set(s.rows.filter(row => !s.province || row.province === s.province).map(row => row.city).filter(Boolean))];
  const districts = [...new Set(storesInRegion.map(row => row.district).filter(Boolean))];
  const raceGroupPlaceholder = raceGroups.length ? '不限赛马小组' : '当前地区暂无赛马小组';
  const option = (value, label, selected) => `<option value="${storePickerEsc(value)}"${selected ? ' selected' : ''}>${storePickerEsc(label)}</option>`;
  const select = (label, key, values, placeholder) => `<label class="isp-filter-field"><span>${label}</span><select class="filter-select" data-picker-filter="${key}"${values.length ? '' : ' disabled'}>${option('', placeholder, !s[key])}${values.map(value => option(value, value, s[key] === value)).join('')}</select></label>`;
  overlay.innerHTML = `<div class="intent-store-picker-dialog" role="dialog" aria-modal="true" aria-labelledby="intentStorePickerTitle">
    <div class="intent-store-picker-header"><div><h2 id="intentStorePickerTitle">门店选择</h2><p>筛选并选择一家门店作为客户的意向门店。</p></div><button type="button" class="intent-store-picker-close" data-picker-action="close" aria-label="关闭">×</button></div>
    <div class="intent-store-picker-body">
      <div class="intent-store-picker-filter-box">
        <div class="intent-store-picker-filters" role="group" aria-label="常用筛选">
          <label class="isp-filter-field"><span>门店名称</span><input data-picker-filter="name" value="${storePickerEsc(s.searchDraft.name)}" placeholder="请输入门店名称" /></label>
          <label class="isp-filter-field"><span>门店编码</span><input data-picker-filter="code" value="${storePickerEsc(s.searchDraft.code)}" placeholder="请输入门店编码" /></label>
          ${select('意向车辆', 'series', carSeriesOptions, '请选择意向车辆')}
        </div>
        <div class="intent-store-picker-filters" id="intentStorePickerExtraFilters" role="group" aria-label="更多筛选"${s.collapsed ? ' hidden' : ''}>
          ${select('省份', 'province', provinces, '请选择省份')}${select('城市', 'city', cities, '请选择城市')}${select('区县', 'district', districts, '请选择区县')}${select('赛马小组', 'raceGroup', raceGroups, raceGroupPlaceholder)}
          ${select('门店业务类型', 'network', ['零售交付中心', '售后服务中心'], '请选择')}${select('启用状态', 'status', ['启用', '停用'], '请选择')}
        </div>
      </div>
      <div class="intent-store-picker-toolbar">
        <h3 class="intent-store-picker-table-title" id="intentStorePickerListTitle">门店列表 <span>共 ${filtered.length} 家</span></h3>
        <div class="intent-store-picker-filter-actions">
          <button type="button" class="btn-secondary" data-picker-action="reset">重置</button>
          <button type="button" class="btn-primary" data-picker-action="query">查询</button>
          <button type="button" class="btn-link" data-picker-action="collapse" aria-controls="intentStorePickerExtraFilters" aria-expanded="${!s.collapsed}">${s.collapsed ? `更多筛选${activeExtraFilters ? `（${activeExtraFilters} 项生效）` : ''}` : '收起更多筛选'}</button>
        </div>
      </div>
      <div class="intent-store-picker-table-wrap" tabindex="0" role="region" aria-labelledby="intentStorePickerListTitle">
        <table class="intent-store-picker-table">
          <thead>
            <tr>
              <th class="radio-col" aria-label="选择门店"></th>
              <th>序号</th>
              <th>门店名称 <span class="isp-column-caption">门店编码</span></th>
              <th>天网标识</th>
              <th>意向车辆</th>
              <th>门店地址 <span class="isp-column-caption">省份 / 城市 / 区县</span></th>
              <th>赛马小组 <span class="isp-column-caption">排程分数</span></th>
              <th>门店业务类型</th>
              <th>启用状态</th>
              <th>门店售前电话</th>
            </tr>
          </thead>
          <tbody>${pageRows.length ? pageRows.map((row, index) => `<tr class="${s.selectedCode === row.code ? 'selected' : ''}">
            <td class="radio-col"><input type="radio" name="intentStorePicker" aria-label="选择${storePickerEsc(row.name)}" value="${storePickerEsc(row.code)}" ${s.selectedCode === row.code ? 'checked' : ''} data-picker-select /></td>
            <td>${firstRow + index + 1}</td>
            <td class="isp-store-info" title="${storePickerEsc(row.name)} · ${storePickerEsc(row.code)}"><strong>${storePickerEsc(row.name)}</strong><span>${storePickerEsc(row.code)}</span></td>
            <td>${row.tianwang ? '<span class="isp-tianwang">天网</span>' : '—'}</td>
            <td>${storePickerEsc(row.series.split(',').join(' / '))}</td>
            <td class="store-address-cell" title="${storePickerEsc(row.address)}">
              <span class="isp-address-detail">${storePickerEsc(row.address || '—')}</span>
              <span class="isp-address-region">${storePickerEsc([...new Set([row.province, row.city, row.district])].join(' / '))}</span>
            </td>
            <td class="isp-race-info">${row.raceGroup ? `<span class="isp-race-group">${storePickerEsc(row.raceGroup)}</span><span class="isp-race-score">排程分数 <strong>${row.raceScore ? `${storePickerEsc(row.raceScore)} 分` : '—'}</strong></span>` : '—'}</td>
            <td>${storePickerEsc(row.network)}</td>
            <td><span class="${row.status === '启用' ? 'isp-status-on' : 'isp-status-off'}">${storePickerEsc(row.status)}</span></td>
            <td>${storePickerEsc(row.phone || '—')}</td>
          </tr>`).join('') : '<tr><td colspan="10" class="isp-empty">暂无符合条件的门店</td></tr>'}</tbody>
        </table>
      </div>
      ${pageCount > 1 ? `<nav class="intent-store-picker-pager" aria-label="门店列表分页">
        <span aria-live="polite">每页 ${pageSize} 家 · 第 ${s.page} / ${pageCount} 页</span>
        <div>
          <button type="button" class="btn-secondary" data-picker-action="prev" ${s.page === 1 ? 'disabled' : ''}>上一页</button>
          <button type="button" class="btn-secondary" data-picker-action="next" ${s.page === pageCount ? 'disabled' : ''}>下一页</button>
        </div>
      </nav>` : ''}
    </div><div class="intent-store-picker-footer"><span>${s.selectedCode ? `已选择：${storePickerEsc(s.rows.find(row => row.code === s.selectedCode)?.name || s.selectedCode)}` : '请选择 1 家门店'}</span><div>
      ${s.allowClear && s.selectedCode ? '<button type="button" class="btn-secondary" data-picker-action="clear">设为暂未确认</button>' : ''}
      <button type="button" class="btn-secondary" data-picker-action="close">取消</button>
      <button type="button" class="btn-primary" data-picker-action="confirm" ${s.rows.some(row => row.code === s.selectedCode) ? '' : 'disabled'}>确认</button>
    </div></div>
  </div>`;
  overlay.querySelectorAll('select[data-picker-filter]').forEach(input => input.addEventListener('change', () => {
    const key = input.dataset.pickerFilter;
    storePickerState[key] = input.value;
    if (key === 'province') storePickerState.city = '';
    if (key === 'province' || key === 'city') storePickerState.district = '';
    storePickerState.page = 1;
    renderStorePickerModal();
  }));
  overlay.querySelectorAll('input[data-picker-filter]').forEach(input => input.addEventListener('input', () => { storePickerState.searchDraft[input.dataset.pickerFilter] = input.value; }));
  overlay.querySelectorAll('[data-picker-select]').forEach(input => input.addEventListener('change', () => {
    storePickerState.selectedCode = input.value;
    renderStorePickerModal(true);
    overlay.querySelector('[data-picker-select]:checked')?.focus({ preventScroll: true });
  }));
  const close = () => {
    overlay.remove();
    storePickerState = null;
    s.trigger?.focus({preventScroll: true});
  };
  overlay.onkeydown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  };
  overlay.querySelectorAll('[data-picker-action]').forEach(button => button.addEventListener('click', () => {
    const action = button.dataset.pickerAction;
    if (action === 'close') { close(); return; }
    if (action === 'clear') { close(); s.onSelect(null); return; }
    if (action === 'reset') {
      Object.assign(s, { searchDraft: { code: '', name: '' }, code:'', name:'', series:'', province:'', city:'', district:'', raceGroup:'', network:'', status:'', page:1 });
      renderStorePickerModal();
      return;
    }
    if (action === 'query') {
      s.code = s.searchDraft.code.trim();
      s.name = s.searchDraft.name.trim();
      s.page = 1;
      renderStorePickerModal();
      return;
    }
    if (action === 'collapse') {
      s.collapsed = !s.collapsed;
      renderStorePickerModal();
      overlay.querySelector('[data-picker-action="collapse"]')?.focus({ preventScroll: true });
      return;
    }
    if (action === 'prev' || action === 'next') {
      const nextPage = s.page + (action === 'prev' ? -1 : 1);
      if (nextPage < 1 || nextPage > pageCount) return;
      s.page = nextPage;
      renderStorePickerModal(true);
      const tableRegion = overlay.querySelector('.intent-store-picker-table-wrap');
      tableRegion.scrollTop = 0;
      const pageButton = overlay.querySelector(`[data-picker-action="${action}"]:not(:disabled)`);
      (pageButton || tableRegion).focus({ preventScroll: true });
      return;
    }
    if (action === 'confirm') {
      const selected = s.rows.find(row => row.code === s.selectedCode);
      if (!selected) return;
      close();
      s.onSelect(selected);
    }
  }));
  overlay.onclick = event => { if (event.target === overlay) close(); };
  scrollPositions.forEach(({ selector, scrollTop, scrollLeft }) => {
    const region = overlay.querySelector(selector);
    region.scrollTop = scrollTop;
    region.scrollLeft = scrollLeft;
  });
}

})();
