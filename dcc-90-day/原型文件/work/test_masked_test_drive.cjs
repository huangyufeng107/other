const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.DCC_PLAYWRIGHT_MODULE || 'playwright');

async function verifyMaskedTestDrive() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const url = pathToFileURL(path.join(__dirname, '..', 'DccLead.html'));
    url.searchParams.set('prototypePage', 'tasks');
    await page.goto(url.href);
    const ordinary = page.locator('#ntVisitForm');
    const ordinaryResults = ordinary.locator('[data-select="visitResult"]');
    await ordinaryResults.locator('button').click();
    const resultLabels = await ordinaryResults.locator('[data-option]').allTextContents();
    assert.equal(await ordinaryResults.locator('[data-option="no_answer_dispatch"]').getAttribute('aria-disabled'),'true');
    const dormant = await page.evaluate(() => {
      const native = window.confirm;
      let warning = '';
      window.confirm = message => { warning = message; return false; };
      try {
        const records = Array.from({length:5},()=>({contactStatus:'no_answer'}));
        const atSix = confirmDormantUnreachable('dormant_unreachable',[...records,{contactStatus:'wechat_follow_up'}]);
        const atSeven = confirmDormantUnreachable('dormant_unreachable',[...records,{contactStatus:'no_answer'}]);
        return {atSix,atSeven,warning};
      } finally {window.confirm = native;}
    });
    assert.equal(dormant.atSix,true);
    assert.equal(dormant.atSeven,false);
    assert.match(dormant.warning,/超过 6 次/);
    assert.equal(resultLabels.length, 9);
    await ordinaryResults.locator('[data-option="test_drive"]').click();
    const ordinaryDrive = ordinary.locator('[data-ordinary-drive]');
    await ordinaryDrive.getByLabel('预约日期').selectOption({index:2});
    await ordinaryDrive.getByLabel('排程时间段').selectOption({index:1});
    await ordinaryDrive.getByLabel('试驾车').selectOption({index:1});
    await ordinary.locator('[data-action="submit"]').click();
    await page.getByRole('dialog',{name:'试驾记录'}).getByRole('button',{name:'继续提交'}).click();
    await ordinary.getByText(/试驾排程已下发/).first().waitFor();
    assert.equal(await ordinary.getByLabel('客户提供的手机号').count(), 0);
    await ordinary.getByRole('button', { name:'查看试驾排程工单', exact:true }).click();
    const ordinaryOrder = page.locator('#opsTestDriveDetailPage');
    await ordinaryOrder.getByText(/^TD-DEMO-NT-/).first().waitFor();
    await ordinaryOrder.getByRole('button', { name:'打开坐席回访', exact:true }).click();
    await ordinary.getByRole('button', { name:'查看试驾排程工单', exact:true }).waitFor();
    url.searchParams.set('prototypePage', 'masked-seat-workbench');
    await page.goto(url.href);

    const workbench = page.getByRole('region', { name: '抖音掩码人工外呼' });
    const contact = workbench.getByLabel('接触状态');
    const result = workbench.getByLabel('回访结果');
    assert.deepEqual((await result.locator('option').allTextContents()).slice(1), resultLabels);
    const series = workbench.getByLabel('意向车辆');
    const driveOption = result.locator('option[value="test_drive"]');
    const drive = workbench.locator('[data-masked-drive]');
    const date = drive.getByLabel('预约日期');
    const period = drive.getByLabel('排程时间段');
    const car = drive.getByLabel('试驾车');

    await page.evaluate(() => {
      const row = window.dccMaskedWorklist.demoRows('A001').find(item => item.id === '011');
      row.power = '燃油车';
      row.series = row.intentSeriesName = '轩逸';
    });
    await workbench.getByRole('button', { name: /^孙女士/ }).click();
    await contact.selectOption('connected');
    assert.equal(await series.inputValue(), '轩逸');
    assert.equal(await driveOption.isDisabled(), true);
    assert.equal(await drive.isVisible(), false);
    await result.selectOption('next_visit');
    assert.equal(await workbench.getByLabel(/下次回访时间|重新安排回访时间/).isVisible(), true);
    assert.equal(await workbench.getByLabel(/^客户提供的手机号/).getAttribute('required'), null);

    await page.goto(url.href);
    await workbench.getByRole('button', { name: /^新任务/ }).click();
    await workbench.getByRole('button', { name: /^孙女士/ }).click();
    assert.equal(await driveOption.isDisabled(), true);
    await contact.selectOption('no_answer');
    assert.equal(await driveOption.isDisabled(),true);
    await contact.selectOption('wechat_follow_up');
    assert.equal(await driveOption.isEnabled(),true);
    await result.selectOption('test_drive');
    assert.equal(await workbench.getByLabel('意向级别').inputValue(),'H');
    await drive.getByText('请先选择当前意向专营店。').waitFor();

    const chooseStore = async label => {
      await workbench.getByRole('button', { name: '意向门店' }).click();
      const dialog = page.getByRole('dialog', { name: '门店选择' });
      await dialog.getByRole('radio', { name: label, exact: true }).check();
      await dialog.getByRole('button', { name: '确认', exact: true }).click();
    };
    await chooseStore('选择北京东风南方丽泽');
    const warning = workbench.getByRole('dialog', { name: '温馨提示' });
    await warning.getByText('专营店暂无可预约试驾车辆。', { exact: true }).waitFor();
    assert.ok(await warning.evaluate(el => {
      const bounds = el.getBoundingClientRect();
      return Math.abs(bounds.left + bounds.width / 2 - innerWidth / 2) < 2;
    }));
    assert.equal(await warning.getByRole('button', { name: '继续提交' }).count(), 0);
    await warning.getByRole('button', { name: '去修改' }).click();
    assert.equal(await workbench.getByRole('button', { name: '意向门店' }).evaluate(el => el === document.activeElement), true);
    await drive.getByText(/暂无该车系的试驾排程/).waitFor();
    await chooseStore('选择广州东风日产天河店');
    await date.selectOption({ index: 2 });
    await drive.getByText(/当天已约满，仍可选择时段/).waitFor();
    assert.equal(await period.locator('option[disabled]').count(), 1);
    await period.selectOption({index:2});
    await car.selectOption('02');
    await workbench.getByLabel('客户提供的手机号').fill('1380000');
    await workbench.getByLabel('回访描述').fill('企微确认试驾。');
    await workbench.getByRole('button',{name:'确认试驾排程'}).click();
    await warning.getByText(/所选时段或车辆已满/).waitFor();
    await warning.getByRole('button',{name:'去修改'}).click();
    await date.selectOption({ index: 1 });
    await drive.getByRole('button', { name: '查看试驾记录' }).click();
    const schedule = workbench.getByRole('dialog', { name: '试驾记录' });
    await schedule.getByText('已逾期', { exact: true }).waitFor();
    assert.equal(await schedule.getByText('待试驾', { exact: true }).count(), 2);
    await schedule.getByLabel('试驾车辆').selectOption('02');
    assert.equal(await schedule.getByText('待试驾', { exact: true }).count(), 1);
    await schedule.getByRole('button', { name: '关闭记录' }).click();
    await period.selectOption({ index: 1 });
    await car.selectOption('01');

    await series.selectOption('轩逸');
    assert.equal(await result.inputValue(), '');
    assert.equal(await drive.isVisible(), false);
    await series.selectOption('DEMO-NEV-01');
    await result.selectOption('test_drive');
    assert.equal(await date.inputValue(), '');
    await date.selectOption({ index: 1 });
    await period.selectOption({ index: 1 });
    await car.selectOption('01');
    await period.selectOption({ index: 2 });
    assert.equal(await car.inputValue(), '');
    const submit = workbench.getByRole('button', { name: '确认试驾排程' });
    const phone = workbench.getByLabel(/^客户提供的手机号/);
    assert.equal(await phone.isVisible(), true);
    assert.equal(await phone.getAttribute('maxlength'), '8');
    await workbench.getByLabel('固定后4位 3101', {exact:true}).waitFor();
    assert.equal(await phone.getAttribute('required'), '');
    await workbench.getByLabel('回访描述').fill('企微确认到店试驾。');
    await phone.fill('170*000');
    await submit.click();
    assert.equal(await phone.getAttribute('aria-invalid'), 'true');
    await phone.fill('1380000');
    await submit.click();
    assert.equal(await car.evaluate(input => input.validity.valueMissing), true);
    assert.equal(await workbench.getByText('已预约试驾（演示）').count(), 0);
    await car.selectOption('02');
    await phone.fill('');
    await submit.click();
    await workbench.getByText('请填写客户真实手机号。', { exact: true }).waitFor();

    await drive.scrollIntoViewIfNeeded();
    if (process.env.DCC_DRIVE_SCREENSHOT) await page.screenshot({ path: process.env.DCC_DRIVE_SCREENSHOT });
    const driveWidth = () => drive.evaluate(element => ({
      client: element.clientWidth, scroll: element.scrollWidth
    }));
    let width = await driveWidth();
    assert.ok(width.scroll <= width.client + 1);
    await page.setViewportSize({ width: 960, height: 900 });
    width = await driveWidth();
    assert.ok(width.scroll <= width.client + 1);

    await phone.fill('1380000');
    await submit.click();
    const readDrive = () => page.evaluate(() => window.dccMaskedWorklist.demoRows('A001').find(row => row.id === '011'));
    const assertFrozen = async () => {
      assert.equal(await workbench.locator('.nt-masked-submit').count(), 0);
      const dial = page.getByLabel('当前外呼工具').getByRole('button', { name:'外拨', exact:true });
      assert.equal(await dial.isDisabled(), true);
    };
    const verifyAndDispatch = async () => {
      await workbench.getByText('原工单已冻结', {exact:true}).waitFor();
      await workbench.getByText('试驾申请已保存 · 等待明文回传', {exact:true}).waitFor();
      await assertFrozen();
      assert.equal(await workbench.getByRole('button', {name:'模拟接入平台下发'}).count(), 0);
      const pending = await readDrive();
      assert.equal(pending.testDrive, undefined);
      assert.equal(pending.testDriveRequest.formalLeadId, undefined);
      assert.equal(pending.testDriveRequest.booking.id, undefined);
      assert.equal(JSON.stringify(pending).includes('13800003101'), false);
      await workbench.getByRole('button', {name:'模拟 20 分钟到期无有效回传'}).click();
      await workbench.getByText('手机号已核验，待正式下发', {exact:true}).waitFor();
      await assertFrozen();
      assert.equal((await readDrive()).testDrive, undefined);
      await workbench.getByRole('button', {name:'模拟接入平台下发'}).click();
    };
    await verifyAndDispatch();
    await workbench.getByText('已预约试驾（演示）').waitFor();
    await assertFrozen();
    await page.getByRole('button', { name: '查看回访记录', exact: true }).click();
    const records = workbench.getByRole('complementary', { name: '客户辅助信息' });
    await records.getByText(/试驾安排 · TD-DEMO-011.*天河店.*试驾车 02.*138\*\*\*\*3101/).waitFor();
    assert.equal(await records.getByText(/13800003101/).count(), 0);
    const saved = await page.evaluate(() => window.dccMaskedWorklist.demoRows('A001').find(row => row.id === '011'));
    assert.equal(saved.testDrive.leadId, 'DY-HQ-DEMO-011');
    assert.equal(saved.testDrive.taskId, 'DCC-DY-DEMO-011');
    assert.equal(saved.testDrive.maskedPhone, '138****3101');
    assert.equal(JSON.stringify(saved).includes('13800003101'), false);
    assert.equal(saved.manualFollowupHistory.filter(record => record.result === 'test_drive').length, 1);
    assert.ok(saved.followupComplete);
    assert.equal(saved.testDrive.formalLeadId, 'LEAD-DRIVE-DEMO-011');

    for (const value of ['test_drive_lead','intent_lead']) {
      await page.goto(url.href);
      await workbench.getByRole('button',{name:/^孙女士/}).click();
      assert.equal(await workbench.getByRole('button',{name:'提交客户手机号核验',exact:true}).count(),0);
      await contact.selectOption('wechat_follow_up');
      await result.selectOption(value);
      await chooseStore('选择广州东风日产天河店');
      await workbench.getByLabel('回访描述').fill('企微确认意向并提供手机号。');
      assert.equal(await phone.getAttribute('required'),null);
      await phone.fill('1380000');
      await workbench.getByRole('button',{name:'回访提交',exact:true}).click();
      const draft = await page.evaluate(()=>window.dccMaskedWorklist.demoRows('A001').find(row=>row.id==='011'));
      assert.equal(draft.manualFollowup.visitResult,value);
      assert.equal(draft.manualFollowup.dispatchReceipt,undefined);
      assert.ok(!draft.followupComplete);
      await workbench.getByRole('button',{name:'模拟回传 · 与坐席号码一致',exact:true}).click();
      await workbench.getByText('最终号码已确认，待正式下发',{exact:true}).waitFor();
      await workbench.getByRole('button',{name:'模拟正式下发成功',exact:true}).click();
      const verified = await page.evaluate(()=>window.dccMaskedWorklist.demoRows('A001').find(row=>row.id==='011'));
      assert.equal(verified.followupComplete,true);
      assert.equal(verified.manualFollowup.dispatchReceipt,verified.followupDispatch.id);
      assert.equal(verified.followupDispatch.status,'confirmed');
    }
    await page.goto(url.href);
    await page.locator('[data-task-scope-select]').selectOption('drive');
    const recovery = page.locator('[data-select="visitResult"] [data-option]');
    assert.deepEqual((await recovery.allTextContents()).map(label=>label.trim()).filter(label=>label!=='请选择'),
      ['下次回访','回访完成','下发门店','试驾排程下发']);

    const plan = pathToFileURL(path.resolve(__dirname, '../../产品方案/抖音掩码系统改造执行方案/90天临时方案.html'));
    plan.hash = 'masked-test-drive';
    for (const [scenario, link] of [
      ['conflict', '提交时车辆被占'], ['schedule-conflict', '排程冲突提示'], ['existing', '已有试驾排程提示'],
      ['timeout', '预约回执超时'], ['sync', '预约成功但同步失败'], ['verification-failed', '手机号与原线索不匹配']
    ]) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.goto(plan.href);
      await page.locator('#masked-test-drive').getByRole('link', { name: link, exact: true }).click();
      assert.equal(new URL(page.url()).searchParams.get('maskedDriveScenario'), scenario);
      await workbench.getByRole('button', { name: /^孙女士/ }).click();
      await contact.selectOption('connected');
      await result.selectOption('test_drive');
      await chooseStore('选择广州东风日产天河店');
      await date.selectOption({ index: 1 });
      await period.selectOption({ index: 2 });
      await car.selectOption('02');
      const note = workbench.getByLabel('回访描述');
      await note.fill('客户同意在天河店试驾。');
      await phone.fill('1380000');
      await submit.click();
      if (scenario === 'conflict') {
        await workbench.getByText(/联友返回该试驾车已被占用/).waitFor();
        assert.equal(await note.inputValue(), '客户同意在天河店试驾。');
        assert.equal(await car.inputValue(), '');
        assert.equal(await car.locator('option[value="02"]').count(), 0);
        await car.selectOption('01');
        await submit.click();
      } else if (scenario === 'schedule-conflict' || scenario === 'existing') {
        await warning.getByText(scenario === 'existing' ? '已存在试驾排程。' : '排程冲突。', { exact: true }).waitFor();
        await warning.getByRole('button', { name: '去修改' }).click();
        assert.equal(await note.inputValue(), '客户同意在天河店试驾。');
        assert.equal(await workbench.getByText('已预约试驾（演示）').count(), 0);
        await submit.click();
        if (process.env.DCC_DRIVE_EXCEPTION_SCREENSHOT) await page.screenshot({path: process.env.DCC_DRIVE_EXCEPTION_SCREENSHOT});
        await warning.getByRole('button', { name: '继续提交' }).click();
      }
      if (scenario === 'verification-failed') {
        await workbench.getByText('手机号与原线索不匹配，请向客户确认前 7 位。', {exact:true}).waitFor();
        assert.equal(await note.inputValue(), '客户同意在天河店试驾。');
        assert.equal((await readDrive()).testDriveRequest, undefined);
        assert.equal(await contact.isEnabled(), true);
        await phone.fill('1380001');
        await submit.click();
      }
      await verifyAndDispatch();
      if (scenario === 'timeout') {
        await workbench.getByText('正式线索已下发，试驾回执待核对', {exact:true}).waitFor();
        await assertFrozen();
        assert.equal((await readDrive()).testDriveRequest.formalLeadId, 'LEAD-DRIVE-DEMO-011');
        assert.equal((await readDrive()).testDrive, undefined);
        await workbench.getByRole('button', { name: '核对预约结果' }).click();
      } else if (scenario === 'sync') {
        await workbench.getByText('联友已建单，回访同步待处理。').waitFor();
        await assertFrozen();
        await workbench.getByRole('button', { name: '重试回访同步' }).click();
      }
      await assertFrozen();
      await workbench.getByText('回访已同步（演示）。').waitFor();
      const recovered = await page.evaluate(() => window.dccMaskedWorklist.demoRows('A001').find(row => row.id === '011'));
      assert.equal(recovered.testDrive.id, 'TD-DEMO-011');
      assert.equal(recovered.manualFollowup.note, '客户同意在天河店试驾。');
      assert.equal(recovered.manualFollowupHistory.filter(record => record.result === 'test_drive').length, 1);
      assert.equal(JSON.stringify(recovered).includes('13800003101'), false);
      if (scenario === 'sync' && process.env.DCC_DRIVE_RECOVERY_SCREENSHOT) {
        await workbench.getByText('回访已同步（演示）。').scrollIntoViewIfNeeded();
        await page.screenshot({ path: process.env.DCC_DRIVE_RECOVERY_SCREENSHOT });
      }
    }
    assert.deepEqual(errors, []);
    console.log('PASS masked test-drive eligibility, availability, conflict recovery, timeout recovery, and same-booking sync');
  } finally {
    await browser.close();
  }
}

verifyMaskedTestDrive().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
