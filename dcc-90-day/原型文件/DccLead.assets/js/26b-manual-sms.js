/* 人工批量短信原型：复用模板与短信记录，仅模拟发送，不调用真实通道。 */
(() => {
  let state = null, lastFocus = null, sequence = 0;
  const esc = value => escapeHtml(String(value ?? ''));
  const templates = () => typeof smsTemplateData === 'undefined' ? [] : smsTemplateData.filter(t => t.status === '启用' && !/\{[^{}]+\}/.test(t.content));
  const selected = () => templates().find(t => String(t.id) === state.templateId);
  const variables = t => [...new Set([...(t?.content || '').matchAll(/\{([^{}]+)\}/g)].map(m => m[1]))];
  const stamp = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',dateStyle:'short',timeStyle:'medium'}).format(new Date());
  const mask = phone => phone.slice(0,3)+'****'+phone.slice(-4);
  function parsed() {
    const tokens = state.phones.split(/[\s,，;；]+/).filter(Boolean), seen = new Set(), valid = [], invalid = [], repeated = [];
    for (let phone of tokens) {
      phone = phone.replace(/^(?:\+86|0086)/,'');
      if (!/^1[3-9]\d{9}$/.test(phone)) { invalid.push(phone); continue; }
      if (seen.has(phone)) repeated.push(phone); else { seen.add(phone); valid.push(phone); }
    }
    return { valid, invalid, repeated };
  }
  function content() { return (selected()?.content || '').replace(/\{([^{}]+)\}/g,(_,v)=>state.params[v]?.trim() || `{${v}}`); }
  function recent(phone) {
    return opsMessageRecordMockData.some(r => r.recipientPhone === phone && r.templateId === state.templateId && r.sendStatus !== '发送失败' && Date.now()-r.submittedAt < 86400000);
  }
  function targets() { return parsed().valid.filter(p => state.resend || !recent(p)); }
  function sync() {
    const input = document.getElementById('manualSmsPhones'); if (input) state.phones = input.value;
    document.querySelectorAll('#manualSmsModal [data-sms-variable]').forEach(i=>state.params[i.dataset.smsVariable]=i.value);
  }
  function update() {
    sync(); const p = parsed(), duplicate = p.valid.filter(recent);
    document.getElementById('manualSmsCounts').innerHTML = `<span>有效号码 <b>${p.valid.length}</b></span><span>格式错误 <b>${p.invalid.length}</b></span><span>重复粘贴 <b>${p.repeated.length}</b></span>`;
    document.getElementById('manualSmsIssues').innerHTML = p.invalid.length ? `<div class="manual-sms-warning">以下 ${p.invalid.length} 项不会发送：${p.invalid.slice(0,12).map(esc).join('、')}${p.invalid.length>12?'…':''}</div>` : '';
    document.getElementById('manualSmsRecent').innerHTML = duplicate.length ? `<div class="manual-sms-warning">${duplicate.length} 个号码近24小时已提交过相同模板，默认跳过。<label><input type="checkbox" ${state.resend?'checked':''} onchange="manualSmsAllowRepeat(this.checked)"> 我已核对，仍需再次发送</label></div>` : '';
    document.getElementById('manualSmsPreview').textContent = selected() ? content() : '选择短信模板后，在这里核对最终发送内容。';
    document.getElementById('manualSmsNext').disabled = !targets().length || !selected() || variables(selected()).some(v=>!state.params[v]?.trim());
    document.getElementById('manualSmsSendCount').textContent = targets().length;
  }
  function editBody() {
    const t=selected();
    return `<div class="manual-sms-edit-grid"><div><label class="manual-sms-label" for="manualSmsPhones">客户手机号 <span>*</span></label><textarea id="manualSmsPhones" class="form-textarea" rows="7" placeholder="粘贴手机号，支持换行、逗号或分号分隔" oninput="updateManualSmsDraft()">${esc(state.phones)}</textarea><div id="manualSmsCounts" class="manual-sms-counts" aria-live="polite"></div><div id="manualSmsIssues"></div>
      <label class="manual-sms-label" for="manualSmsTemplate">短信模板 <span>*</span></label><select class="form-input" id="manualSmsTemplate" onchange="selectManualSmsTemplate(this.value)"><option value="">请选择可直接发送的模板</option>${templates().map(t=>`<option value="${t.id}" ${String(t.id)===state.templateId?'selected':''}>${esc(t.name)}</option>`).join('')}</select>
      ${templates().length?'':'<p class="manual-sms-warning">暂无可直接发送的启用模板，请先在短信模板页维护完整正文。</p>'}

      </div><aside><h4>短信预览</h4><div id="manualSmsPreview" class="manual-sms-preview" aria-live="polite"></div><p class="manual-sms-muted">同批使用一个模板，直接使用模板完整正文，无需补填时间或地址。发送不依赖 AI 标签。</p><div id="manualSmsRecent"></div><details class="manual-sms-demo"><summary>原型演示</summary><p>仅模拟发送，刷新后恢复示例记录。未连接真实短信通道、任务关联或生产停发名单。</p><label for="manualSmsScenario">结果场景</label><select class="form-input" id="manualSmsScenario" onchange="setManualSmsScenario(this.value)">${[['success','全部成功'],['partial','部分失败'],['pending','结果待核对'],['blocked','部分号码停发拦截']].map(([v,n])=>`<option value="${v}" ${state.scenario===v?'selected':''}>${n}</option>`).join('')}</select><button class="btn-secondary" type="button" onclick="fillManualSmsExample()">填入批量示例</button></details></aside></div>`;
  }
  function confirmBody() {
    const p=parsed(), sending=state.phase==='sending';
    return `<div class="manual-sms-confirm-summary"><strong>${sending?'正在提交，请勿重复操作':'请核对后确认发送'}</strong><p>本批 ${state.snapshot.phones.length} 个号码 · ${esc(state.snapshot.templateName)}</p></div><div class="manual-sms-preview">${esc(state.snapshot.content)}</div><p class="manual-sms-muted">已排除 ${p.invalid.length} 项格式错误、${p.repeated.length} 项重复粘贴${!state.resend?`、${p.valid.filter(recent).length} 项近期重复触达`:''}。有效号码仍会经过发送限制检查。</p><div class="manual-sms-recipients">${state.snapshot.phones.map(phone=>`<span>${esc(phone)}</span>`).join('')}</div>${state.resend?'<p class="manual-sms-warning">本批包含你已确认再次发送的近期重复号码。</p>':''}<p class="manual-sms-muted">任务关联与发送权限由正式接口接入；演示记录未关联任务时显示“—”。</p>`;
  }
  function resultBody() {
    const rows=state.results, count=s=>rows.filter(r=>r.sendStatus===s).length;
    return `<div class="manual-sms-result-summary"><h4>本批共 ${rows.length} 个号码</h4><p>成功 ${count('发送成功')} · 失败 ${count('发送失败')} · 待核对 ${count('结果待核对')} · 已拦截 ${count('发送拦截')}</p></div>${count('结果待核对')?'<p class="manual-sms-warning">部分号码尚未取得明确结果，请先核对回执；暂不提供重试，避免重复发送。</p>':''}<div class="manual-sms-result-scroll"><table><thead><tr><th>接收号码</th><th>发送状态</th><th>说明</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.phone)}</td><td><span class="sms-records-status is-${r.sendStatus==='发送成功'?'success':r.sendStatus==='发送失败'?'failed':'pending'}">${esc(r.sendStatus)}</span></td><td>${esc(r.failureReason || '已取得模拟发送成功结果')}</td></tr>`).join('')}</tbody></table></div>${state.copyFallback?`<label class="manual-sms-label" for="manualSmsFailedCopy">请手动复制失败号码</label><textarea id="manualSmsFailedCopy" class="form-textarea" rows="3" readonly>${esc(rows.filter(r=>r.sendStatus==='发送失败').map(r=>r.recipientPhone).join('\n'))}</textarea>`:''}<p class="manual-sms-muted">每个号码已单独写入短信记录，发送方式为“人工发送”。</p>`;
  }
  function draw() {
    let el=document.getElementById('manualSmsModal'); if(!el){el=document.createElement('div');el.id='manualSmsModal';el.className='manual-sms-overlay';document.body.append(el);}
    const editing=state.phase==='edit',result=state.phase==='result',busy=state.phase==='sending';
    el.innerHTML=`<section class="manual-sms-dialog" role="dialog" aria-modal="true" aria-labelledby="manualSmsTitle"><header><div><h3 id="manualSmsTitle">${result?'批量发送结果':editing?'人工批量发送短信':'确认批量发送'}</h3><p>${result?'按号码核对本次结果':'粘贴号码、选择模板，集中完成短信触达。'}</p></div><button class="modal-close" type="button" aria-label="关闭人工短信" ${busy?'disabled':''} onclick="closeManualSms()">×</button></header><div class="manual-sms-body">${state.discard?'<div class="manual-sms-warning">内容尚未提交，确认放弃本次填写？<button class="btn-secondary" onclick="continueManualSms()">继续填写</button><button class="btn-secondary" onclick="discardManualSms()">放弃并关闭</button></div>':''}${editing?editBody():result?resultBody():confirmBody()}</div><footer>${editing?`<span class="manual-sms-muted">预计提交 <b id="manualSmsSendCount">0</b> 个号码</span><div><button class="btn-secondary" onclick="closeManualSms()">取消</button><button id="manualSmsNext" class="btn-primary" onclick="previewManualSms()">下一步：核对发送</button></div>`:result?`<div><button class="btn-secondary" ${state.results.some(r=>r.sendStatus==='发送失败')?'':'disabled'} onclick="copyManualSmsFailures()">复制失败号码</button><button class="btn-secondary" ${state.results.some(r=>r.sendStatus==='发送失败')?'':'disabled'} onclick="retryManualSmsFailures()">仅重试失败项</button></div><button class="btn-primary" onclick="viewManualSmsRecords()">查看短信记录</button>`:`<span class="manual-sms-muted">本批使用同一条短信正文</span><div><button class="btn-secondary" ${busy?'disabled':''} onclick="backManualSms()">返回修改</button><button class="btn-primary" ${busy?'disabled':''} onclick="submitManualSms()">${busy?'提交中…':`确认发送（${state.snapshot.phones.length}）`}</button></div>`}</footer></section>`;
    if(editing)update();
  }
  function open() { lastFocus=document.activeElement;state={phase:'edit',phones:'',templateId:'',params:{},resend:false,scenario:'success',results:[],discard:false};draw();document.getElementById('manualSmsPhones').focus(); }
  function close() { if(state?.phase==='sending')return;if(state?.phase==='edit'||state?.phase==='confirm'){sync();if(state.phones.trim()||state.templateId){state.discard=true;draw();return;}}discard(); }
  function discard(){document.getElementById('manualSmsModal')?.remove();state=null;lastFocus?.focus();}
  function preview(){sync();if(!targets().length||!selected()||variables(selected()).some(v=>!state.params[v]?.trim())){showToast('请填写有效号码并选择可直接发送的模板');return;}state.snapshot={phones:[...targets()],templateId:state.templateId,templateName:selected().name,content:content()};state.phase='confirm';state.discard=false;draw();}
  function submit(retry=false){if(!state||state.phase==='sending')return; if(!retry&&state.phase!=='confirm')return;
    if(!templates().some(t=>String(t.id)===state.snapshot.templateId)){showToast('模板已停用或删除，请重新选择');state.phase='edit';draw();return;}
    const items=retry?state.results.filter(r=>r.sendStatus==='发送失败'):state.snapshot.phones;state.phase='sending';draw();
    setTimeout(()=>{if(!state)return;const now=stamp();if(retry){items.forEach(r=>{r.sendStatus='发送成功';r.failureReason='';r.sendTime=now;r.attemptCount=(r.attemptCount||1)+1;});}else{state.results=items.map((phone,i)=>{const last=i===items.length-1;const status=last&&state.scenario==='partial'?'发送失败':last&&state.scenario==='pending'?'结果待核对':last&&state.scenario==='blocked'?'发送拦截':'发送成功';const row={msgId:`MANUAL${Date.now()}${++sequence}`,phone:mask(phone),recipientPhone:phone,taskCode:'—',templateId:state.snapshot.templateId,templateName:state.snapshot.templateName,content:state.snapshot.content,sendMethod:'人工发送',sendStatus:status,createTime:now,sendTime:status==='发送成功'||status==='发送失败'?now:'',agentAccount:'管理员',submittedAt:Date.now(),attemptCount:1,failureReason:status==='发送失败'?'模拟通道繁忙，可重试':status==='结果待核对'?'提交已受理，发送结果尚未确认':status==='发送拦截'?'命中模拟停发限制，未调用发送':''};opsMessageRecordMockData.unshift(row);return row;});}state.phase='result';draw();},650);
  }
  function viewRecords(){delete opsHqNurtureDraftFilters.messageRecord;opsSmsSortField='createTime';opsSmsSortDirection='desc';renderOpsHqNurtureReportPage();discard();}
  document.addEventListener('keydown',e=>{const el=document.getElementById('manualSmsModal');if(!el)return;if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const nodes=[...el.querySelectorAll('button:not(:disabled),input,textarea,select,a[href]')].filter(x=>x.getClientRects().length);const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}});
  Object.assign(window,{openManualSms:open,closeManualSms:close,discardManualSms:discard,continueManualSms:()=>{state.discard=false;draw();},updateManualSmsDraft:update,selectManualSmsTemplate:id=>{sync();state.templateId=id;state.params={};state.resend=false;draw();},manualSmsAllowRepeat:checked=>{state.resend=checked;update();},setManualSmsScenario:v=>state.scenario=v,fillManualSmsExample:()=>{state.phones='13800138000\n13900139000\n13800138000\n手机号错误';draw();},previewManualSms:preview,backManualSms:()=>{state.phase='edit';draw();},submitManualSms:()=>submit(false),retryManualSmsFailures:()=>{if(state?.phase==='result'&&state.results.some(r=>r.sendStatus==='发送失败'))submit(true);},copyManualSmsFailures:async()=>{const text=state.results.filter(r=>r.sendStatus==='发送失败').map(r=>r.recipientPhone).join('\n');try{await navigator.clipboard.writeText(text);showToast('已复制失败号码',true);}catch{state.copyFallback=true;draw();showToast('自动复制不可用，请手动复制失败号码');}},viewManualSmsRecords:viewRecords});
})();
