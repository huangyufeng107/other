const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.DCC_PLAYWRIGHT_MODULE || 'playwright');

async function verifyT3TestDrive() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const url = pathToFileURL(path.join(__dirname, '..', 'DccLead.html'));
    url.searchParams.set('prototypePage', 'test-drive-t3');
    await page.goto(url.href);
    const form = page.locator('#ntVisitForm');
    await form.getByText('回访提交', { exact: true }).waitFor();
    assert.equal(await form.getByText('客户仍选原店，希望改到其他时段。').count(), 0);
    const taskCards = page.locator('[data-task-id^="TD-T3-DEMO-"]');
    assert.equal(await taskCards.count(), 3);
    const driveCards = page.locator('.nt-active-queue-items .nt-task-card');
    assert.equal(await driveCards.locator('.nt-task-level').count(), 0);
    assert.ok((await driveCards.locator('.nt-task-phone').allTextContents()).every(phone => /^1\d{10}$/.test(phone)));
    await form.getByText('意向级别', { exact: false }).first().waitFor();
    assert.deepEqual(await taskCards.locator('.nt-task-time').allTextContents(),
      ['今日 14:00', '今日 15:30', '今日 16:30']);
    await form.locator('[data-select="visitResult"] button').click();
    await form.locator('[data-option="test_drive"]').click();
    const fields = form.locator('[data-masked-drive]');
    await fields.waitFor();
    const chooseFirst = async (name) => {
      const select = fields.locator(`select[name="${name}"]`);
      const option = await select.locator('option:not([disabled])').nth(1).getAttribute('value');
      await select.selectOption(option);
    };
    const cases = [
      ['001', '同店改约 · 联友试驾排程接口', '改约成功（模拟）'],
      ['002', '换店重排 · 留资未满试驾排程申请', '申请已提交（模拟）'],
      ['003', '同店改约 · 联友试驾排程接口', '联友已兼容门店重排，本次提交成功（模拟）']
    ];
    for (const [suffix, route, result] of cases) {
      if (suffix !== '001') {
        await page.locator('[data-task-id="TD-T3-DEMO-' + suffix + '"]').click();
        await form.locator('[data-select="visitResult"] button').click();
        await form.locator('[data-option="test_drive"]').click();
      }
      const time = await page.locator('.nt-task-card.active .nt-task-time').innerText();
      assert.equal(await page.locator('.nt-overview-meta:visible').innerText(),
        `任务编号 TD-T3-DEMO-${suffix} · T+3 未重排 · ${time}`);
      await chooseFirst('driveDate');
      await chooseFirst('drivePeriod');
      await chooseFirst('driveCar');
      if (suffix === '002') {
        await form.getByRole('button', { name: /广州东风日产天河店/ }).click();
        await page.getByRole('radio', { name: '选择佛山吉泰' }).check();
        await page.locator('[data-picker-action="confirm"]').click();
        assert.equal(await fields.locator('[name=driveDate]').inputValue(), '');
        await chooseFirst('driveDate');
        await chooseFirst('drivePeriod');
        await chooseFirst('driveCar');
      }
      await form.locator('[data-input="visitDesc"]').fill('已联系客户并确认本次试驾时间。');
      if (process.env.DCC_T3_SCREENSHOT && suffix === '002') await form.screenshot({ path: process.env.DCC_T3_SCREENSHOT });
      await form.getByRole('button', { name: '提交回访记录' }).click();
      await form.getByRole('status').getByText(result, { exact: false }).waitFor();
      assert.match(await page.locator('.nt-task-card.active .nt-task-time').innerText(), /^今日 \d{2}:\d{2}$/);
      assert.equal(await form.getByRole('button', { name: '提交回访记录' }).isDisabled(), true);
      assert.match(await form.getByRole('status').innerText(), /接口|申请/);
      if (suffix === '003') {
        await form.getByRole('button', { name: '查看原试驾工单' }).click();
        const detail = page.locator('#opsTestDriveDetailPage');
        await detail.getByText(route + ' · ' + result, { exact: true }).waitFor();
        const demoNote = detail.getByText('本条使用模拟的联友 T+3 标识。', { exact: false });
        assert.equal(await demoNote.isVisible(), false);
        await detail.getByText('原型演示说明（仅供验收）', { exact: true }).click();
        await demoNote.waitFor();
        await detail.getByText('累计回访 1 次', { exact: true }).waitFor();
        await detail.getByRole('button', { name: '返回列表' }).click();
      }
    }
    await page.locator('[data-task-id="TD-T3-DEMO-002"]').click();
    await form.getByRole('button', { name: '查看原试驾工单' }).click();
    await page.locator('#opsTestDriveDetailPage').getByRole('button', { name: '打开坐席回访' }).click();
    await page.locator('[data-task-id="TD-T3-DEMO-002"].active').waitFor();
    await page.getByRole('button', {name:'查看原试驾工单'}).click();
    await page.locator('#opsTestDriveDetailPage').getByText('换店重排 · 留资未满试驾排程申请 · 申请已提交（模拟）', { exact: true }).waitFor();
    await page.evaluate(() => window.openManualTestDriveAppointmentLeadPage());
    const workorders = page.locator('#opsHqNurtureReportPage');
    const rows = workorders.locator('#testDriveCoreTableWrap tr').filter({ has: page.locator('.td-booking-demo') });
    assert.equal(await rows.count(), 3);
    await rows.filter({ hasText: 'TD-T3-DEMO-002' }).getByRole('button', { name: '查看', exact: true }).click();
    await page.locator('#opsTestDriveDetailPage').getByText('换店重排 · 留资未满试驾排程申请 · 申请已提交（模拟）', { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log('PASS T+3 命中去重、同店改约、换店联动及门店已重排后提交、工单关联');
  } finally {
    await browser.close();
  }
}
verifyT3TestDrive().catch(error => { console.error(error); process.exitCode = 1; });
