import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validDate,lengthOf,validate,dateAfter,groupOf} from './tasks.js';
test('calendar validity and past dates',()=>{for(const d of ['2024-02-29','2000-01-01'])assert.equal(validDate(d),true);for(const d of ['2026-02-30','2025-02-29','2026-13-01','2026-00-01','','0000-01-01'])assert.equal(validDate(d),false);});
test('trimmed Unicode limits, required fields, and non-destructive overflow',()=>{const v={title:' 😀 '.trim().repeat(100),dueDate:'2000-01-01',categoryId:'work',description:'😀'.repeat(1000)};assert.equal(lengthOf(v.title),100);assert.ok(Object.values(validate(v)).every(e=>!e));assert.ok(validate({...v,title:'😀'.repeat(101)}).title);assert.ok(validate({...v,description:'😀'.repeat(1001)}).description);assert.ok(validate({...v,title:'  ',categoryId:''}).categoryId);assert.ok(validate({...v,title:'  '}).title);});
test('date group boundaries',()=>{for(const [day,group] of [[-1,0],[0,1],[1,2],[30,2],[31,3]])assert.equal(groupOf(dateAfter(day)),group);});
