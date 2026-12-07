const PoolWorkspace = (() => {
  const enabled = location.protocol === 'http:' && new URLSearchParams(location.search).get('mode') === 'local';
  const clock = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai', dateStyle:'short', timeStyle:'medium'});
  const time = iso => iso ? clock.format(new Date(iso)) : '—';
  const state = (type,label,note='') => ({type,label,note});
  const none = () => state('none','尚未开始');
  const taskStates = {
    pending_assignment:state('wait','待分派'),
    accepted:state('ok','已接单'), rejected:state('error','接单失败'),
    pending_confirmation:state('wait','接单待核对'), not_received:state('error','已确认未接单')
  };
  const verificationStates = {
    pending:state('wait','核验中','DNDC临时池已接收候选号码，等待核验结果。'),
    timed_out:state('wait','核验超时待核对','请核对本次候选号码的原核验结果。'),
    passed:state('ok','核验通过','当前候选号码已通过DNDC临时池核验。'),
    failed:state('error','核验未通过','当前候选号码核验未通过，未发起合格结果回传。')
  };
  const dispatchState = (status, reason) => ({...(taskStates[status] || none()), note:reason || ''});
  const handoffState = receipt => ({
    accepted:state('ok','门店已接单','抖音门店线索管理继续跟进，门店任务 ' + receipt.storeTaskId),
    pending_confirmation:state('wait','门店接单待核对','总部已停止跟进，待核对原转派单。'),
    not_received:state('error','门店确认未接单','可补发原转派单。'),
    rejected:state('error','门店接单失败','处理失败原因后补发原转派单。')
  })[receipt.dispatchStatus];
  const noAnswerStoreAccepted = receipt => receipt?.visitResult === 'no_answer_dispatch' && receipt.dispatchStatus === 'accepted';
  const verificationState = (candidateStatus, dispatchStatus, returned) => returned ? none() :
    verificationStates[candidateStatus] || (dispatchStatus === 'accepted' ? state('wait','待提交号码','已接单，等待跟进方提交候选号码。') : none());

  async function request(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error('本地服务返回 HTTP ' + response.status);
    return response.json();
  }

  function rejectionLog(row) {
    return {
      stage:'pool', title:'DNDC临时池拒收入池', from:'DNDC 车巴巴', to:'DNDC临时池',
      sent:time(row.at), received:time(row.at), requestId:row.originalPushId || '无原推送 ID',
      attempt:1, type:'error', result:'入池拒收', reason:row.message,
      request:{接收入口:row.entry, 原推送ID:row.originalPushId}, response:{错误编码:row.error, 原因:row.message}
    };
  }

  function plainState(row) {
    if (row.noPhoneReturned && row.noPhoneReturn?.kind !== 'store_handoff') return row.noPhoneReturn?.doNotContact
      ? state('ok','已退回，禁止后续联系','DNDC临时池已接收退回，并保留客户明确拒绝联系的标记。')
      : state('ok','未取得手机号，已回流DNDC临时池','已接收，后续处置待确认。');
    if (['rejected', 'not_received'].includes(row.qualifiedStatus)) {
      return state('error', '合格回传未成功', '查看合格结果发往车巴巴的回执。');
    }
    if (row.qualifiedStatus === 'pending_confirmation') return state('wait', '合格回传待核对', '已发起合格结果回传，等待核对车巴巴的接收回执。');
    if (row.qualifiedStatus === 'accepted') {
      return state('ok','合格结果已回传','模拟车巴巴已接收，回执可在交接时间线查看。');
    }
    if (row.candidateStatus === 'passed') return state('wait', '合格结果待回传', '候选号码已通过核验，尚未发起合格结果回传。');
    return none();
  }

  function verificationNotice(status) {
    if (status === 'pending_confirmation') return 'DCC 核验通知待核对';
    if (['rejected', 'not_received'].includes(status)) return 'DCC 核验通知未送达';
    return '';
  }

  function noticeState(status) {
    return {
      accepted:state('ok','已确认接收'), pending_confirmation:state('wait','通知回执待核对'),
      rejected:state('error','通知未送达'), not_received:state('error','已确认未接收')
    }[status] || null;
  }

  async function list() {
    const [leads, rejections] = await Promise.all([
      request('/pool/leads'), request('/pool/intake-rejections')
    ]);
    const byOriginal = new Map();
    const rows = leads.items.map(item=>{
      const handoff = item.noPhoneReturn?.kind === 'store_handoff' ? item.noPhoneReturn : null;
      const row = {
        rowKey:item.leadId, id:item.originalPushId, assoc:item.associationId, entry:item.entry,
        receiver:noAnswerStoreAccepted(handoff) ? '抖音门店线索管理' : item.receiver,
        taskId:item.taskId, followupStoreId:item.followupStoreId, mergedFrom:item.mergedFrom,
        car:item.powerType, store:item.originalIntentionStoreId || '无店',
        received:time(item.receivedAt), updated:time(item.updatedAt),
        qualification:state('ok','入池校验通过'), pool:state('ok','已入池'),
        dispatch:handoff ? handoffState(handoff) : dispatchState(item.dispatchStatus, item.dispatchReason),
        verification:verificationState(item.candidateStatus, handoff?.dispatchStatus || item.dispatchStatus,
          handoff ? handoff.dispatchStatus !== 'accepted' || (noAnswerStoreAccepted(handoff) && !item.candidateStatus) : item.noPhoneReturned),
        plain:plainState(item), verificationNotice:verificationNotice(item.noticeStatus), formal:none(), sync:none(), formalId:'', centerId:'',
        note:'本地DNDC临时池记录。', rejected:[], fields:[], local:true
      };
      row.date = row.received.slice(0,10);
      byOriginal.set(item.entry + '/' + item.originalPushId, row);
      return row;
    });
    for (const item of rejections.items) {
      const originalKey = item.entry + '/' + item.originalPushId;
      let row = byOriginal.get(originalKey);
      if (!row) {
        const at = time(item.at);
        row = {
          rowKey:'rejected-' + rows.length, id:item.originalPushId || '无原推送 ID', assoc:'—',
          entry:item.entry || '', car:'—', store:'无店', received:at, updated:at, date:at.slice(0,10),
          qualification:none(), pool:state('error','入池拒收',item.message), dispatch:none(), verification:none(),
          plain:none(), formal:none(), sync:none(), formalId:'', centerId:'',
          note:item.message, rejected:[], fields:[], local:true, localRejected:true
        };
        rows.push(row);
        if (item.originalPushId) byOriginal.set(originalKey,row);
      }
      row.rejected.push(rejectionLog(item));
      if (time(item.at)>row.updated) row.updated = time(item.at);
    }
    return rows.sort((a,b)=>b.received.localeCompare(a.received));
  }

  const eventTitles = {
    intake_accepted:['pool','接收入池'], duplicate_intake:['pool','重复推送'],
    merged_into_task:['dispatch','新留资并入原任务'],
    assignment_pending:['dispatch','待分派'], first_assignment:['dispatch','命中首次分派规则'], dispatch_sent:['dispatch','派单发送'],
    dcc_task_created:['dispatch','总部 DCC 建单'],
    acceptance_returned:['dispatch','收到接单结果'], acceptance_checked:['dispatch','核对接单结果'],
    verification_requested:['verification','提交候选号码'], candidate_superseded:['verification','替换候选号码'],
    verification_result:['verification','收到核验结果'], superseded_verification_result:['verification','旧候选核验结果晚到'],
    dcc_no_phone_returned:['plain','未取得手机号，已回流DNDC临时池'],
    store_handoff:['dispatch','总部退回转门店'],
    callback_sent:['plain','发送回传'], callback_response:['plain','收到回传结果'], callback_checked:['plain','核对回传结果']
  };
  const results = {
    pending_assignment:state('wait','待分派'),
    accepted:state('ok','已确认接收'), rejected:state('error','接收失败'),
    not_received:state('error','已确认未接收'), pending_confirmation:state('wait','回执待核对'),
    passed:state('ok','核验通过'), failed:state('wait','核验未通过'), timeout:state('wait','核验超时')
  };

  function eventLog(event, index, dispatch, candidate) {
    const {kind,at,...body} = event;
    const [defaultStage,title] = eventTitles[kind] || ['receive',kind];
    const isNotice = event.deliveryKind==='verification_notice';
    const stage = isNotice ? 'notice' : defaultStage;
    const result = results[event.outcome || event.status] || state('info','已记录');
    const isLate = kind==='superseded_verification_result';
    const awaitingReply=event.status==='pending_confirmation' || (event.outcome==='timeout' && !isLate);
    const merge = kind==='merged_into_task';
    const from = stage==='pool' ? 'DNDC 车巴巴' : kind==='verification_result' || isLate ? '模拟核验供应商' :
      ['verification_requested','dcc_no_phone_returned'].includes(kind) ? dispatch.receiver : 'DNDC临时池';
    const target = merge ? 'DNDC临时池' : event.target || event.receiver || (stage==='dispatch' ? dispatch.receiver : 'DNDC临时池');
    const to = ['联友临时池', '临时池（我方）', '临时池', 'DNDC 临时池'].includes(target) ? 'DNDC临时池' : target;
    const noticeTitles = {callback_sent:'发送核验通知',
      callback_response:awaitingReply ? '核验通知回执待核对' : '收到核验通知回执',
      callback_checked:'核对核验通知回执'};
    const displayTitle = kind==='store_handoff' && event.visitResult==='no_answer_dispatch' ? '无人接听下发 · 转派意向门店' : isNotice ? (noticeTitles[kind] || title) :
      event.deliveryKind==='qualified_lead' ? title+' · 合格结果至车巴巴' : title;
    return {
      stage,title:displayTitle,from,to,sent:time(at),received:awaitingReply?'未取得有效回执':time(at),
      requestId:event.handoffId || event.deliveryId || event.eventId || event.candidateId || event.taskId || ('本地事件 '+(index+1)),
      attempt:event.attempt || event.attempts || 1, type:result.type, result:isLate ? '旧候选 · '+result.label : result.label,
      reason:merge ? '沿用原任务 '+event.originalPushId+'，本次留资没有再次派单。' :
        event.sourceOriginalPushId ? '来自原线索 '+event.sourceOriginalPushId+'。'+(event.reason || '') :
        isLate?'结果保留在历史候选记录，当前候选继续按本次核验结果处理。':(event.reason || ''),
      request:candidate?{...body, 候选号码:candidate.maskedPhone}:body,
      response:awaitingReply?null:{处理结果:result.label,回执:event.receipt || event.receiverTaskId || '—'}
    };
  }

  async function detail(row) {
    if (row.localRejected) return {...row, events:row.rejected};
    const snapshot = await request('/pool/leads/'+encodeURIComponent(row.rowKey));
    const {lead,dispatch,verification} = snapshot;
    const candidates = new Map(verification.candidates.map(item=>[item.candidateId,item]));
    const current = verification.candidates.find(item=>!item.superseded);
    const qualified = verification.deliveries.find(item=>item.candidateId===current?.candidateId && item.kind==='qualified_lead');
    const notice = verification.deliveries.find(item=>item.candidateId===current?.candidateId && item.kind==='verification_notice');
    const latestResult = [...snapshot.events].reverse().find(event=>event.kind==='verification_result' &&
      event.candidateId===current?.candidateId && event.outcome===current?.status);
    const returned = snapshot.events.find(event=>event.kind==='dcc_no_phone_returned');
    const handoff = snapshot.noPhoneReturn?.kind === 'store_handoff' ? snapshot.noPhoneReturn : null;
    const fields = [
      ['车系 ID', lead.carSeriesId],['油电类型',lead.powerType],['原报文有效意向门店 ID',lead.originalIntentionStoreId],
      ['最终门店 ID',lead.storeId],['最终 SC',lead.smartcode],['R 渠道',lead.rChannel]
    ].map(([label,final])=>({label,raw:'',final,basis:'DNDC临时池收到的车巴巴报文'}));
    return {
      ...row, fields, mergedFrom:snapshot.mergedFrom, updated:snapshot.events.length ? time(snapshot.events.at(-1).at) : row.updated,
      dispatch:handoff ? handoffState(handoff) : dispatchState(dispatch.status, dispatch.reason),
      verification:verificationState(current?.status, handoff?.dispatchStatus || dispatch.status,
        Boolean(returned || handoff && (handoff.dispatchStatus !== 'accepted' || (noAnswerStoreAccepted(handoff) && !current)))),
      plain:plainState({qualifiedStatus:qualified?.status, candidateStatus:current?.status, noPhoneReturned:Boolean(returned), noPhoneReturn:returned}),
      verificationNotice:verificationNotice(notice?.status),
      noticeState:noticeState(notice?.status), noticeReceipt:notice?.receipt,
      candidate:current ? {id:current.candidateId, phone:current.maskedPhone, submittedAt:time(current.submittedAt),
        reason:current.status==='failed' ? latestResult?.reason : '', carSeriesId:current.carSeriesId, storeId:current.storeId} : null,
      qualifiedReceipt:qualified?.receipt,
      masked:lead.maskedPhone,encrypted:lead.encryptedIdPresent?'已保存':'未提供',
      verifiedPhone:current?.status==='passed'?current.maskedPhone:'',
      receiver:noAnswerStoreAccepted(handoff) ? '抖音门店线索管理' : dispatch.receiver,
      taskId:dispatch.taskId, followupStoreId:handoff?.storeId || dispatch.storeId,
      receiverTaskId:noAnswerStoreAccepted(handoff) ? handoff.storeTaskId : dispatch.receiverTaskId,
      ...(handoff?.visitResult === 'no_answer_dispatch' ? {noAnswerHandoff:handoff.handoffId, originalTask:dispatch.receiverTaskId} : {}),
      rule:dispatch.rule.id, version:dispatch.configurationVersion,
      events:[...snapshot.events.map((event,index)=>eventLog(event,index,dispatch,candidates.get(event.candidateId))), ...row.rejected]
        .sort((a,b)=>a.sent.localeCompare(b.sent))
    };
  }

  return {enabled, list, detail, verificationStates, plainState, noticeState};
})();
