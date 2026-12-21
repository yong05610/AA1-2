import {chromium} from 'playwright';
if (!process.argv.includes('--remote')) throw new Error('Pass --remote to explicitly run against the configured Firebase project.');
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,channel:'chrome'});
const context=await browser.newContext();
let writes=0;
let failToggle=true;
let failRead=false;
let failSave=false;
let failRemove=false;
let failGet=false;
const fixture=`import {createRepository as real} from '/src/lib/repository.js?original';
export function createRepository(...args){const repo=real(...args);return {...repo,
 getTask:async(...values)=>{if(await fetch('/__ch03_get').then(r=>r.text())==='fail')throw Error('test');return repo.getTask(...values);},
 listTasks:async()=>{if(await fetch('/__ch03_read').then(r=>r.text())==='fail')throw Error('test');return repo.listTasks();},
 save:async(...values)=>{if(await fetch('/__ch03_save').then(r=>r.text())==='fail')throw Error('test');return repo.save(...values);},
 remove:async(...values)=>{if(await fetch('/__ch03_remove').then(r=>r.text())==='fail')throw Error('test');return repo.remove(...values);},
 toggle:async(...values)=>{const response=await fetch('/__ch03_toggle');if(await response.text()==='fail')throw Error('test');return repo.toggle(...values);}
};}`;
await context.route(url=>url.pathname==='/src/lib/repository.js'&&!url.search,route=>route.fulfill({contentType:'text/javascript',body:fixture}));
await context.route('**/__ch03_*',async route=>{
 const path=new URL(route.request().url()).pathname;
 if(path.endsWith('toggle')){writes++;await new Promise(resolve=>setTimeout(resolve,800));}
 if(path.endsWith('save')) await new Promise(resolve=>setTimeout(resolve,500));
 const fail=path.endsWith('toggle')?failToggle:path.endsWith('read')?failRead:path.endsWith('save')?failSave:path.endsWith('get')?failGet:failRemove;
 await route.fulfill({body:fail?'fail':'ok'});
});
const page=await context.newPage();page.setDefaultTimeout(25000);
const base='http://127.0.0.1:5173';
try{
 await page.goto(base+'/tasks/new');
 await page.locator('#categoryId option').nth(4).waitFor({state:'attached'});
 await page.getByLabel('제목 *',{exact:true}).fill('CH03 failure check');
 await page.getByLabel('마감일 *',{exact:true}).fill('2000-01-01');
 await page.locator('#categoryId').selectOption({index:1});
 failSave=true;
 await page.getByRole('button',{name:'저장',exact:true}).click();
 await page.getByRole('button',{name:'저장 중…',exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'저장 중…',exact:true}).isDisabled(),true);
 await page.getByRole('alert').waitFor();
 assert.ok(page.url().endsWith('/tasks/new'));
 assert.equal(await page.getByLabel('제목 *',{exact:true}).inputValue(),'CH03 failure check');
 failSave=false;
 await page.getByRole('button',{name:'저장',exact:true}).click();
 await page.getByRole('link',{name:'CH03 failure check',exact:true}).waitFor();
 console.log('PASS save failure retains inputs and route; retry succeeds');
 await page.getByRole('button',{name:'전체',exact:true}).click();
 const checkbox=page.getByRole('checkbox',{name:'CH03 failure check 완료'});
 await checkbox.click();
 await page.getByRole('button',{name:'완료',exact:true}).click();
 await checkbox.waitFor();
 assert.equal(await checkbox.isDisabled(),true);
 await page.getByRole('button',{name:'전체',exact:true}).click();
 await page.getByText('완료 상태를 저장하지 못했습니다. 이전 상태로 복원했습니다. 다시 체크해 주세요.').waitFor();
 assert.equal(await checkbox.isChecked(),false);assert.equal(writes,1);
 failToggle=false;
 await checkbox.click();
 await page.waitForFunction(()=>!document.querySelector('article.task input')?.disabled);
 assert.equal(await checkbox.isChecked(),true);assert.equal(writes,2);
 console.log('PASS completion pending survives filter change; failure rolls back; retry persists');
 failGet=true;
 await checkbox.click();
 await page.getByText('완료 상태는 저장됐지만 최신 정보를 다시 불러오지 못했습니다. 목록에 다시 접속해 주세요.').waitFor();
 assert.equal(await checkbox.isChecked(),false);
 failGet=false;
 console.log('PASS successful completion write followed by read failure does not roll back saved value');
 await page.getByRole('link',{name:'CH03 failure check',exact:true}).click();
 failRemove=true;
 await page.getByRole('button',{name:'삭제',exact:true}).click();
 await page.getByRole('button',{name:'삭제 확인',exact:true}).click();
 await page.getByRole('alert').waitFor();
 await page.getByRole('heading',{name:'CH03 failure check',exact:true}).waitFor();
 failRemove=false;
 await page.getByRole('button',{name:'삭제',exact:true}).click();
 await page.getByRole('button',{name:'삭제 확인',exact:true}).click();
 await page.getByText('아직 할 일이 없습니다.').waitFor();
 console.log('PASS delete failure retains detail and retry succeeds');
 failRead=true;
 await page.getByRole('link',{name:'대시보드',exact:true}).click();
 await page.getByRole('heading',{name:'데이터를 불러오지 못했습니다. 연결을 확인하고 다시 시도하세요.',exact:true}).waitFor();
 failRead=false;
 await page.getByRole('button',{name:'다시 시도',exact:true}).click();
 await page.getByRole('heading',{name:'대시보드',exact:true}).waitFor();
 console.log('PASS read error and retry');
 console.log('RESULT 5 PASS (controlled repository failure; successful operations use real Firebase)');
}catch(error){console.error('FAIL '+error.message);process.exitCode=1;}finally{await browser.close();}

