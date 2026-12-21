import {chromium} from 'playwright';
if (!process.argv.includes('--remote')) throw new Error('Pass --remote to explicitly run against the configured Firebase project.');
import assert from 'node:assert/strict';
const browser = await chromium.launch({headless:true,channel:'chrome'});
const context = await browser.newContext();
const page = await context.newPage();
page.setDefaultTimeout(25000);
const base = process.env.CH03_TEST_URL || 'http://127.0.0.1:5173';
const results=[];
const check=async(name,fn)=>{await fn();results.push(name);console.log('PASS '+name);};
try {
  await check('anonymous startup, root redirect, four default categories', async()=>{
    await page.goto(base);
    await page.getByText('아직 할 일이 없습니다.').waitFor();
    assert.ok(page.url().endsWith('/tasks'));
    await page.getByRole('link',{name:'새 할 일',exact:true}).click();
    await page.locator('#categoryId option').nth(4).waitFor({state:'attached'});
    assert.equal(await page.locator('#categoryId option').count(),5);
  });
  await check('inline category creation, automatic selection, normalized duplicate rejection', async()=>{
    await page.getByLabel('새 분류명',{exact:true}).fill(' ＷＯＲＫ   Notes ');
    await page.getByRole('button',{name:'분류 추가',exact:true}).click();
    await page.getByRole('option',{name:'ＷＯＲＫ   Notes',exact:true}).waitFor({state:'attached'});
    assert.match(await page.locator('#categoryId').inputValue(),/^category_/);
    await page.getByLabel('새 분류명',{exact:true}).fill('work notes');
    await page.getByRole('button',{name:'분류 추가',exact:true}).click();
    await page.getByText('이미 같은 이름의 분류가 있습니다.').waitFor();
  });
  await check('create remote task, refresh persistence, detail and edit', async()=>{
    await page.getByLabel('제목 *',{exact:true}).fill('CH03 remote check');
    await page.getByLabel('마감일 *',{exact:true}).fill('2000-02-29');
    await page.getByLabel('메모',{exact:true}).fill('remote memo');
    await page.getByRole('button',{name:'저장',exact:true}).click();
    await page.getByRole('link',{name:'CH03 remote check',exact:true}).waitFor();
    await page.reload();
    await page.getByRole('link',{name:'CH03 remote check',exact:true}).click();
    await page.getByText('remote memo',{exact:true}).waitFor();
    await page.getByRole('link',{name:'수정',exact:true}).click();
    await page.getByLabel('제목 *',{exact:true}).fill('CH03 edited');
    await page.getByRole('button',{name:'저장',exact:true}).click();
    await page.getByRole('heading',{name:'CH03 edited',exact:true}).waitFor();
  });
  await check('optimistic completion persists and filter updates', async()=>{
    await page.getByRole('link',{name:'할 일 목록',exact:true}).click();
    await page.getByRole('checkbox',{name:'CH03 edited 완료'}).click();
    await page.getByRole('link',{name:'CH03 edited',exact:true}).waitFor({state:'hidden'});
    await page.getByRole('button',{name:'완료',exact:true}).click();
    const checkbox=page.getByRole('checkbox',{name:'CH03 edited 완료'});
    await checkbox.waitFor();
    await page.waitForFunction(()=>!document.querySelector('article.task input')?.disabled);
    assert.equal(await checkbox.isChecked(),true);
    await page.reload();
    await page.getByText('조건에 맞는 할 일이 없습니다.').waitFor();
    await page.getByRole('button',{name:'전체 보기',exact:true}).click();
    assert.equal(await page.getByRole('checkbox',{name:'CH03 edited 완료'}).isChecked(),true);
  });
  await check('separate browser context receives a separate anonymous data space',async()=>{
    const isolated=await browser.newContext();
    try {const other=await isolated.newPage();await other.goto(base);await other.getByText('아직 할 일이 없습니다.').waitFor();assert.equal(await other.getByText('CH03 edited',{exact:true}).count(),0);} finally{await isolated.close();}
  });
  await check('delete cancellation, delete success, empty selected group regression',async()=>{
    await page.getByRole('link',{name:'CH03 edited',exact:true}).click();
    await page.getByRole('button',{name:'삭제',exact:true}).click();
    await page.getByRole('button',{name:'취소',exact:true}).click();
    await page.getByRole('heading',{name:'CH03 edited',exact:true}).waitFor();
    await page.getByRole('button',{name:'삭제',exact:true}).click();
    await page.getByRole('button',{name:'삭제 확인',exact:true}).click();
    await page.getByText('아직 할 일이 없습니다.').waitFor();
    await page.getByRole('link',{name:'대시보드',exact:true}).click();
    await page.getByRole('link',{name:/이후/}).click();
    await page.getByText('선택한 날짜 그룹에 미완료 할 일이 없습니다.').waitFor();
    await page.getByText('아직 할 일이 없습니다.').waitFor();
  });
  await check('missing IDs and Not Found remain distinct',async()=>{
    for(const path of ['/tasks/missing','/tasks/missing/edit']){await page.goto(base+path);await page.getByRole('heading',{name:'할 일을 찾을 수 없습니다.',exact:true}).waitFor();}
    await page.goto(base+'/unknown');await page.getByRole('heading',{name:'Not Found · 페이지를 찾을 수 없습니다.',exact:true}).waitFor();
    assert.equal(await page.getByRole('link',{name:'대시보드로 돌아가기',exact:true}).count(),1);
  });
  console.log(`RESULT ${results.length} PASS`);
} catch(error) {console.error('FAIL '+error.message);process.exitCode=1;}
finally {await browser.close();}



