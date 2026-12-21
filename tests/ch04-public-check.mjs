import {chromium} from 'playwright';
import assert from 'node:assert/strict';
if (!process.argv.includes('--remote') || !process.env.CH04_TEST_URL) throw Error('Set CH04_TEST_URL and pass --remote.');
const base = new URL(process.env.CH04_TEST_URL).origin;
if (!base.startsWith('https://')) throw Error('Public HTTPS URL required.');
const browser = await chromium.launch({headless: true, channel: 'chrome'});
const context = await browser.newContext();
const page = await context.newPage();
page.setDefaultTimeout(30000);
let taskPath;
let passes = 0;
const check = async (name, action) => {await action(); console.log('PASS ' + name); passes++;};
const link = name => page.getByRole('link', {name, exact: true});
const button = name => page.getByRole('button', {name, exact: true});
try {
 await check('public root: no Vercel sign-in, anonymous initialization and default incomplete list', async () => {
  const response = await page.goto(base);
  assert.equal(response.status(), 200);
  await page.getByText('아직 할 일이 없습니다.', {exact: true}).waitFor();
  assert.equal(new URL(page.url()).pathname, '/tasks');
  assert.equal(await button('미완료').getAttribute('aria-pressed'), 'true');
  await page.getByText('익명 데이터는 다른 브라우저·시크릿 창·기기에 공유되지 않습니다.', {exact: false}).waitFor();
 });
 await check('production Firebase category creation and task registration', async () => {
  await link('새 할 일').click();
  await page.getByLabel('새 분류명', {exact: true}).fill('CH04 공개 검증');
  await button('분류 추가').click();
  await page.waitForFunction(() => document.querySelector('#categoryId option:checked')?.textContent === 'CH04 공개 검증' && !document.querySelector('fieldset').disabled);
  await page.getByLabel('제목 *', {exact: true}).fill('CH04 public task');
  await page.getByLabel('마감일 *', {exact: true}).fill('2000-02-29');
  await page.getByLabel('메모', {exact: true}).fill('Public deployment smoke test');
  await button('저장').click();
  await link('CH04 public task').click();
  await page.getByRole('heading', {name: 'CH04 public task', exact: true}).waitFor();
  taskPath = new URL(page.url()).pathname;
 });
 for (const [path, heading] of [['/dashboard', '대시보드'], ['/tasks', '할 일 목록'], ['/tasks/new', '새 할 일'], [taskPath, 'CH04 public task'], [taskPath+'/edit', '할 일 수정']]) {
  await check('direct access and refresh '+path, async () => {
   const response = await page.goto(base+path);
   assert.equal(response.status(),200);
   await page.getByRole('heading', {name: heading, exact: true}).waitFor();
   await page.reload();
   await page.getByRole('heading', {name: heading, exact: true}).waitFor();
   for(const name of ['대시보드','할 일 목록','새 할 일']) assert.equal(await link(name).count(),1);
  });
 }
 await check('production remote edit and completion persistence', async () => {
  await page.getByLabel('제목 *', {exact: true}).fill('CH04 public edited');
  await button('저장').click();
  await page.getByRole('heading', {name: 'CH04 public edited', exact: true}).waitFor();
  await link('할 일 목록').click();
  await page.getByRole('checkbox',{name:'CH04 public edited 완료'}).click();
  await link('CH04 public edited').waitFor({state:'hidden'});
  await button('완료').click();
  await page.getByRole('checkbox',{name:'CH04 public edited 완료'}).waitFor();
  await page.waitForFunction(()=>!document.querySelector('article.task input')?.disabled);
  await page.reload();
  await page.getByText('조건에 맞는 할 일이 없습니다.').waitFor();
  await button('전체 보기').click();
  assert.equal(await page.getByRole('checkbox',{name:'CH04 public edited 완료'}).isChecked(),true);
 });
 await check('public anonymous data separation', async () => {
  const isolated=await browser.newContext();
  try {const second=await isolated.newPage();await second.goto(base);await second.getByText('아직 할 일이 없습니다.').waitFor();assert.equal(await second.getByText('CH04 public edited',{exact:true}).count(),0);} finally {await isolated.close();}
 });
 await check('production delete and selected zero-count group regression', async () => {
  await link('CH04 public edited').click();await button('삭제').click();await button('삭제 확인').click();
  await page.getByText('아직 할 일이 없습니다.').waitFor();taskPath=null;
  await link('대시보드').click();await page.getByRole('link',{name:/기한 지남/}).click();
  await page.getByText('선택한 날짜 그룹에 미완료 할 일이 없습니다.').waitFor();
  await page.getByText('아직 할 일이 없습니다.').waitFor();
 });
 await check('public Not Found with both recovery links and missing IDs', async () => {
  for(const path of ['/tasks/no-such-task','/tasks/no-such-task/edit']) {await page.goto(base+path);await page.getByRole('heading',{name:'할 일을 찾을 수 없습니다.',exact:true}).waitFor();}
  for(const [name,path] of [['대시보드로 돌아가기','/dashboard'],['목록으로 돌아가기','/tasks']]) {
   await page.goto(base+'/not-a-route');
   await page.getByRole('heading',{name:'Not Found · 페이지를 찾을 수 없습니다.',exact:true}).waitFor();
   await link(name).click();
   assert.equal(new URL(page.url()).pathname,path);
  }
 });
 console.log('RESULT '+passes+' PASS');
} catch (error) {console.error('FAIL '+error.message);process.exitCode=1;}
finally {
 if(taskPath) {try {await page.goto(base+taskPath);await button('삭제').click();await button('삭제 확인').click();await page.getByText('아직 할 일이 없습니다.').waitFor();} catch {console.error('Test task cleanup unconfirmed.');}}
 await browser.close();
}
