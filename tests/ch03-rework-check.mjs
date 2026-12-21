import {chromium} from 'playwright';
import assert from 'node:assert/strict';
if (!process.argv.includes('--remote')) throw new Error('Pass --remote to use the configured Firebase project.');
const browser = await chromium.launch({headless: true, channel: 'chrome'});
const context = await browser.newContext();
const page = await context.newPage();
page.setDefaultTimeout(25000);
const base = process.env.CH03_TEST_URL || 'http://127.0.0.1:5173';
// Only the read immediately after an actual category commit is failed.
const fixture = `import {createRepository as real} from '/src/lib/repository.js?rework-original';
window.__categoryStats = {attempts: 0, commits: 0, failedReads: 0, remoteCounts: []};
let failNextRead = false;
let committedId;
export function createRepository(...args) {
 const repo = real(...args);
 return {...repo,
  addCategory: async name => {
   window.__categoryStats.attempts++;
   await new Promise(resolve => setTimeout(resolve, 800));
   const id = await repo.addCategory(name);
   window.__categoryStats.commits++;
   committedId = id;
   failNextRead = name.includes('복구');
   return id;
  },
  listCategories: async () => {
   if (failNextRead) {
    failNextRead = false;
    const persisted = await repo.listCategories();
    window.__categoryStats.remoteCounts.push(persisted.filter(category => category.id === committedId).length);
    window.__categoryStats.failedReads++;
    throw Error('controlled read failure after category commit');
   }
   return repo.listCategories();
  }
 };
}`;
await context.route(url => url.pathname === '/src/lib/repository.js' && !url.search,
  route => route.fulfill({contentType: 'text/javascript', body: fixture}));
const field = label => page.getByLabel(label, {exact: true});
const button = name => page.getByRole('button', {name, exact: true});
const notice = '선택한 날짜 그룹에 미완료 할 일이 없습니다.';
let taskPath;
try {
  await page.goto(base + '/tasks/new');
  await page.locator('#categoryId option').nth(4).waitFor({state: 'attached'});
  await field('제목 *').fill('CH03 rework task');
  await field('마감일 *').fill('2000-01-01');
  await field('메모').fill('form input survives category recovery');
  const recoverCategory = async name => {
    const before = await page.evaluate(() => ({...window.__categoryStats}));
    await field('새 분류명').fill(name);
    await button('분류 추가').click();
    assert.equal(await button('분류 추가').isDisabled(), true);
    // A second programmatic click while disabled must not add another write.
    await button('분류 추가').evaluate(element => element.click());
    await page.getByText('분류는 저장됐습니다. 목록 갱신에 실패했지만 새 분류를 선택해 사용할 수 있습니다.').waitFor();
    await page.waitForFunction(() => document.querySelector('#categoryName').value === '' && !document.querySelector('fieldset').disabled);
    assert.equal(await page.locator('#categoryId option:checked').textContent(), name);
    const stats = await page.evaluate(() => window.__categoryStats);
    assert.equal(stats.attempts, before.attempts + 1);
    assert.equal(stats.commits, before.commits + 1);
    assert.equal(stats.failedReads, before.failedReads + 1);
    assert.equal(stats.remoteCounts.at(-1), 1);
    assert.equal(await field('제목 *').inputValue(), 'CH03 rework task');
    assert.equal(await field('메모').inputValue(), 'form input survives category recovery');
    assert.equal(await field('마감일 *').inputValue(), '2000-01-01');
  };
  await recoverCategory('등록 복구 분류');
  await button('저장').click();
  await page.getByRole('link', {name: 'CH03 rework task', exact: true}).click();
  taskPath = new URL(page.url()).pathname;
  await page.getByText('분류　등록 복구 분류', {exact: true}).waitFor();
  console.log('PASS BUG-CH03-01 registration: committed category selected, input preserved, remote count 1, no duplicate submission');
  await page.getByRole('link', {name: '수정', exact: true}).click();
  await field('제목 *').waitFor();
  await recoverCategory('수정 복구 분류');
  console.log('PASS BUG-CH03-01 edit: same form recovers after post-commit read failure');
  await field('새 분류명').fill(' ＷＯＲＫ   Notes ');
  await button('분류 추가').click();
  await page.waitForFunction(() => document.querySelector('#categoryName').value === '' && !document.querySelector('fieldset').disabled);
  assert.equal(await page.locator('#categoryId option:checked').textContent(), 'ＷＯＲＫ   Notes');
  const committed = await page.evaluate(() => window.__categoryStats.commits);
  await field('새 분류명').fill('work notes');
  await button('분류 추가').click();
  await page.getByText('이미 같은 이름의 분류가 있습니다.').waitFor();
  assert.equal(await page.evaluate(() => window.__categoryStats.commits), committed);
  await button('저장').click();
  await page.getByText('분류　ＷＯＲＫ   Notes', {exact: true}).waitFor();
  console.log('PASS normal category addition/auto-selection and real normalized duplicate rejection');
  await page.getByRole('link', {name: '대시보드', exact: true}).click();
  await page.getByRole('link', {name: /기한 지남/}).click();
  await page.getByRole('link', {name: 'CH03 rework task', exact: true}).waitFor();
  await button('완료').click();
  await page.getByText('조건에 맞는 할 일이 없습니다.').waitFor();
  assert.equal(await page.getByText(notice, {exact: true}).count(), 0);
  await button('전체 보기').click();
  await page.getByRole('link', {name: 'CH03 rework task', exact: true}).waitFor();
  assert.equal(await page.getByText(notice, {exact: true}).count(), 0);
  console.log('PASS BUG-CH03-02 completed filter is empty but selected group still has incomplete tasks; show all restores item');
  await page.getByRole('link', {name: '대시보드', exact: true}).click();
  await page.getByRole('link', {name: /이후/}).click();
  await page.getByText(notice, {exact: true}).waitFor();
  console.log('PASS truly empty selected group shows incomplete-group notice');
  await page.getByRole('button', {name: '전체', exact: true}).click();
  await page.getByRole('checkbox', {name: 'CH03 rework task 완료', exact: true}).click();
  await page.waitForFunction(() => !document.querySelector('article.task input')?.disabled);
  await page.getByRole('link', {name: '대시보드', exact: true}).click();
  await page.getByRole('link', {name: /기한 지남/}).click();
  await page.getByText(notice, {exact: true}).waitFor();
  await button('완료').click();
  await page.getByRole('link', {name: 'CH03 rework task', exact: true}).waitFor();
  await page.getByText(notice, {exact: true}).waitFor();
  console.log('PASS completed-only selected group retains incomplete-group notice while completed item is visible');
  await page.getByRole('link', {name: 'CH03 rework task', exact: true}).click();
  await button('삭제').click();
  await button('삭제 확인').click();
  await page.getByText('아직 할 일이 없습니다.').waitFor();
  taskPath = null;
  await page.getByRole('link', {name: '대시보드', exact: true}).click();
  await page.getByRole('link', {name: /기한 지남/}).click();
  await page.getByText(notice, {exact: true}).waitFor();
  await page.getByText('아직 할 일이 없습니다.').waitFor();
  console.log('PASS CH02 regression: zero total tasks retains group notice and general empty state');
  console.log('RESULT 7 PASS');
} catch (error) {
  console.error('FAIL ' + error.message);
  process.exitCode = 1;
} finally {
  if (taskPath) {
    try {
      await page.goto(base + taskPath);
      await button('삭제').click();
      await button('삭제 확인').click();
      await page.getByText('아직 할 일이 없습니다.').waitFor();
    } catch {console.error('Test task cleanup could not be confirmed.');}
  }
  await browser.close();
}
