const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.DCC_PLAYWRIGHT_MODULE || 'playwright');

async function verifyTestDriveDemoJourney() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, acceptDownloads:true });
    page.setDefaultTimeout(6500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const url = pathToFileURL(path.resolve(__dirname, '../DccLead.html'));
    url.searchParams.set('prototypePage', 'test-drive-report');
    await page.goto(url.href);
    const dashboard = page.locator('#opsAiTestDriveEfficiencyPage');
    await dashboard.getByText('近 7 天固定示例', { exact:true }).waitFor();
    if (process.env.DCC_DRIVE_DEMO_SCREENSHOTS) await page.screenshot({path:'/tmp/dcc-drive-demo-dashboard.png'});
    const [download] = await Promise.all([
      page.waitForEvent('download'), dashboard.getByRole('button', {name:'导出示例数据'}).click()
    ]);
    assert.match(await fs.readFile(await download.path(), 'utf8'), /近 7 天固定示例.*四项信息采全率.*88\.5%/);
    await dashboard.getByRole('button', {name:'系统取消 · 无需回访'}).click();
    const detail = page.locator('#opsTestDriveDetailPage');
    await detail.getByText('YY-DEMO-INVALID', {exact:true}).first().waitFor();
    assert.equal(await detail.getByRole('button', {name:'打开坐席回访'}).count(), 0);
    await detail.getByRole('button', {name:'返回列表'}).click();

    await dashboard.getByRole('button', {name:'推送超时与重试'}).click();
    const push = page.locator('#aiTestDriveScheduleDetailPage');
    await push.getByText('推送超时', {exact:true}).waitFor();
    assert.equal(await push.getByRole('button', {name:'查看试驾排程工单'}).count(), 0);
    const ledger = page.locator('#opsHqNurtureReportPage');
    const list = ledger.locator('#testDriveCoreTableWrap tbody');
    const query = async (booking) => {
      await ledger.getByRole('textbox', {name:'预约单号'}).fill(booking);
      await ledger.getByRole('button', {name:'查询',exact:true}).click();
    };
    await page.getByRole('button', {name:'试驾排程工单',exact:true}).click();
    const tabs = ledger.getByRole('tablist');
    const total = Number((await tabs.getByRole('tab', {name:/全部工单/}).innerText()).match(/\d+/)[0]);
    assert.equal(await list.locator('tr').count(), 10);
    await ledger.getByRole('button', {name:'下一页'}).click();
    assert.equal(await list.locator('tr').count(), total - 10);
    if (process.env.DCC_DRIVE_DEMO_SCREENSHOTS) {
      await ledger.getByRole('button', {name:'上一页'}).click();
      await page.screenshot({path:'/tmp/dcc-drive-demo-ledger.png'});
    }
    await query('YYTJ202609080023');
    await list.getByText('没有符合条件的试驾工单').waitFor();
    await page.getByRole('button', {name:'中台推送监控',exact:true}).click();
    const monitor = page.locator('#aiTestDriveSchedulePage');
    await monitor.getByRole('button', {name:/推送异常/}).click();
    const timeout = monitor.getByRole('row').filter({hasText:'陆先生'});
    await timeout.getByRole('button', {name:'查看',exact:true}).click();
    await push.getByRole('button', {name:'重试推送 NEV'}).click();
    await push.getByText('NEVSP202609080023',{exact:true}).waitFor();
    assert.equal(await push.getByRole('button', {name:'重试推送 NEV'}).count(), 0);
    await push.getByRole('button', {name:'查看试驾排程工单'}).click();
    await detail.getByText('YYTJ202609080023', {exact:true}).first().waitFor();
    await detail.getByText('陆先生', {exact:true}).first().waitFor();
    await detail.getByText('待履约', {exact:true}).first().waitFor();
    await detail.getByRole('button', {name:'返回列表'}).click();
    await push.getByText('NEVSP202609080023',{exact:true}).waitFor();
    await page.getByRole('button', {name:'试驾排程工单',exact:true}).click();
    await query('YYTJ202609080023');
    assert.equal(await list.locator('tr').count(), 1);
    await list.getByRole('button', {name:'分配',exact:true}).click();
    const modal = page.locator('#testDriveBatchAssignModal');
    await modal.locator('.test-drive-seat-check:not(:disabled)').first().check();
    await modal.getByRole('button', {name:'确定',exact:true}).click();
    await list.getByText('已分配', {exact:true}).waitFor();
    assert.equal(await list.getByRole('button', {name:'分配',exact:true}).count(), 0);

    await ledger.getByRole('button', {name:'重置',exact:true}).click();
    await ledger.getByText('更多筛选', {exact:true}).click();
    await ledger.getByLabel('取消发起方', {exact:true}).waitFor();
    await ledger.getByLabel('取消发起方').selectOption('用户取消');
    await ledger.getByRole('button', {name:'查询',exact:true}).click();
    const cancelled = list.getByRole('row').filter({hasText:'YYTJ2026090900181'});
    await cancelled.getByRole('button',{name:'查看',exact:true}).click();
    await detail.getByRole('button', {name:'打开坐席回访'}).click();
    await page.locator('[data-task-id="NT-DR2"].active').waitFor();
    await page.getByRole('button', {name:'查看原试驾工单'}).click();
    await detail.getByText('YYTJ2026090900181', {exact:true}).first().waitFor();
    assert.deepEqual(errors, []);
    console.log('PASS 试驾看板导出、无效线索结案、共享工单分页、超时补推、主管指派、取消筛选及坐席追溯');
  } finally {
    await browser.close();
  }
}
verifyTestDriveDemoJourney().catch(error => { console.error(error); process.exitCode = 1; });
