const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.DCC_PLAYWRIGHT_MODULE || 'playwright');

const prototype = pathToFileURL(path.resolve(__dirname, '../DccLead.html'));
const handoff = pathToFileURL(path.resolve(__dirname, '../DccLead.assets/docs/专题资料/DNDC线索中心_抖音接口交接查询.html'));
const cases = [
  ['034', '已退回，禁止后续联系', '已退回临时池', '已退回临时池'],
  ['HANDOFF-026', '门店已接单', '门店已接单', '已转门店'],
  ['DRIVE-027', 'TD-DEMO-027', '回访已同步（演示）', '已完成'],
  ['DRIVE-033', '回访待补同步', '联友已建单，回访同步待处理。', '已完成，回访待补同步']
];

async function verifyClosure() {
  const browser = await chromium.launch({channel: 'chrome', headless: true, chromiumSandbox: true});
  try {
    const page = await browser.newPage({viewport: {width: 1500, height: 1000}, timezoneId: 'Asia/Shanghai'});
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const [suffix, poolStatus, seatStatus, reportStatus] of cases) {
      const original = 'DY-HQ-DEMO-' + suffix;
      const task = 'DCC-DY-DEMO-' + suffix;
      handoff.searchParams.set('keyword', original);
      await page.goto(handoff.href);
      await page.getByRole('button', {name: original, exact: true}).click();
      const drawer = page.getByRole('dialog');
      await drawer.getByText(poolStatus, {exact: false}).first().waitFor();
      const link = new URL(await drawer.getByRole('link', {name: '打开对应工作台演示'}).getAttribute('href'), page.url());
      assert.equal(link.searchParams.get('maskedTask'), task);
      assert.equal(link.searchParams.get('maskedSeat'), 'A002');
      await page.goto(link.href);
      const bench = page.getByRole('region', {name: '抖音掩码人工外呼'});
      await bench.locator('.nt-overview-meta').getByText(task, {exact: false}).waitFor();
      await bench.getByText(seatStatus, {exact: false}).first().waitFor();
      const poolLink = new URL(await bench.getByRole('link', {name:'查看接口交接'}).getAttribute('href'), page.url());
      assert.equal(poolLink.searchParams.get('keyword'), original);
      assert.equal(await bench.locator('[data-nt-mask-phase="complete"]').getAttribute('aria-pressed'), 'true');

      prototype.searchParams.set('prototypePage', 'nurture-report');
      await page.goto(prototype.href);
      const report = page.locator('#opsHqNurtureReportPage');
      await report.getByRole('combobox', {name: /业务来源/}).selectOption('masked');
      await report.locator('#hqFilterTaskCode').fill(task);
      await report.getByRole('button', {name:'查询', exact:true}).click();
      const row = report.locator('#opsMaskedReportResults tbody tr').filter({hasText:task});
      await row.getByText(reportStatus,{exact:true}).waitFor();
      await row.getByRole('button',{name:task,exact:true}).click();
      const detail = page.locator('#opsManualWorkorderDetailPage');
      const reportLink = new URL(await detail.getByRole('link',{name:'查看接口交接'}).getAttribute('href'), page.url());
      assert.equal(reportLink.searchParams.get('keyword'), original);
      const reportSeat = new URL(await detail.getByRole('link',{name:'打开坐席任务'}).getAttribute('href'), page.url());
      assert.equal(reportSeat.searchParams.get('maskedTask'), task);
      if (suffix === 'DRIVE-033') await detail.getByRole('heading',{name:'试驾已确认，回访待补同步',exact:true}).waitFor();
      if (suffix === 'DRIVE-033' && process.env.DCC_CLOSURE_SCREENSHOT) {
        await page.screenshot({path:process.env.DCC_CLOSURE_SCREENSHOT});
      }

      prototype.searchParams.set('prototypePage','masked-lead-intake');
      prototype.searchParams.set('maskedLead',original);
      await page.goto(prototype.href);
      const intakeDetail = page.locator('.masked-intake-detail');
      await intakeDetail.getByText(task,{exact:true}).first().waitFor();
      const intakeLink = new URL(await intakeDetail.getByRole('link',{name:'查看接口交接'}).getAttribute('href'),page.url());
      assert.equal(intakeLink.searchParams.get('keyword'),original);
      const intakeSeat = new URL(await intakeDetail.getByRole('link',{name:'打开坐席任务'}).getAttribute('href'),page.url());
      assert.equal(intakeSeat.searchParams.get('maskedTask'), task);
      prototype.searchParams.delete('maskedLead');
    }
    prototype.searchParams.set('prototypePage','nurture-report');
    await page.goto(prototype.href);
    const report = page.locator('#opsHqNurtureReportPage');
    await report.getByRole('combobox',{name:/业务来源/}).selectOption('masked');
    for (const [suffix, status] of [['038','已暂停跟进'],['039','待继续跟进'],['040','待组长处理']]) {
      await report.locator('#hqFilterTaskCode').fill('DCC-DY-DEMO-'+suffix);
      await report.getByRole('button',{name:'查询',exact:true}).click();
      await report.locator('#opsMaskedReportResults').getByText(status,{exact:true}).waitFor();
    }
    await report.getByRole('button',{name:'试驾排程工单',exact:true}).click();
    await report.getByRole('row').filter({hasText:'TD-DEMO-033'}).first()
      .getByRole('button',{name:'查看',exact:true}).click();
    const driveDetail = page.locator('#opsTestDriveDetailPage');
    await driveDetail.getByText('总部 DCC 工单 DCC-DY-DEMO-DRIVE-033 · 回访待补同步',{exact:true}).waitFor();
    const drivePool = new URL(await driveDetail.getByRole('link',{name:'查看接口交接'}).getAttribute('href'),page.url());
    assert.equal(drivePool.searchParams.get('keyword'),'DY-HQ-DEMO-DRIVE-033');
    await driveDetail.getByRole('button',{name:'返回列表',exact:true}).click();
    await page.goto(prototype.href);
    await report.getByRole('button',{name:'AI外呼任务明细',exact:true}).click();
    await report.locator('#hqFilterAiSource').selectOption('masked');
    await report.locator('#hqFilterTaskCode').fill('DCC-DY-AI-022');
    await report.getByRole('button',{name:'查询',exact:true}).click();
    await report.getByRole('button',{name:'DCC-DY-AI-022',exact:true}).click();
    await page.locator('[data-ai-disclosure="workflow"] > summary').click();
    const flow = page.getByRole('region',{name:'AI 任务联调演示'});
    const action = flow.getByLabel('演示操作',{exact:true});
    async function step(name, time, result) {
      await action.selectOption(name);
      await flow.getByLabel('演示操作时间',{exact:true}).fill(time);
      if (result) await flow.getByLabel('模拟结果',{exact:true}).selectOption(result);
      await flow.getByRole('button',{name:'执行演示操作',exact:true}).click();
    }
    await step('dispatch','13:30');
    await step('receipt','13:31','accepted');
    await step('call','13:32','candidate');
    await step('verify','13:33','failed');
    if (await action.locator('option[value="stop"]').count()) await step('stop','13:34');
    await step('finish','13:35','需人工跟进');
    await flow.getByText('DCC-DY-DEMO-022',{exact:true}).waitFor();
    await page.evaluate(() => {
      window.showNurtureTaskPage();
      window.__switchNurtureMainTab('masked_intake');
    });
    const manual = page.locator('.masked-intake-table tbody tr').filter({hasText:'DCC-DY-DEMO-022'});
    await manual.getByRole('button',{name:'分配',exact:true}).waitFor();
    assert.match(await manual.innerText(), /DY-HQ-DEMO-022/);
    await page.getByRole('button', {name:'人工任务统计', exact:true}).click();
    const statistics = page.getByRole('region', {name:'抖音掩码留资人工任务统计'});
    await statistics.getByText('其中退回临时池 1 条', {exact:true}).waitFor();
    assert.deepEqual(errors, []);
    console.log('PASS 退回限制、门店接单、试驾完成和回访待补同步均可跨页按原推送／任务编号追溯');
  } finally {
    await browser.close();
  }
}

verifyClosure().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
