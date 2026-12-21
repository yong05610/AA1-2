import {readFile} from 'node:fs/promises';
import {after, before, test} from 'node:test';
import {initializeTestEnvironment, assertSucceeds, assertFails} from '@firebase/rules-unit-testing';
import {doc, setDoc, getDoc, updateDoc, deleteDoc} from 'firebase/firestore';
import {createRepository} from '../src/lib/repository.js';
import assert from 'node:assert/strict';
let env;
before(async () => {env = await initializeTestEnvironment({projectId: 'demo-aa1-2', firestore: {host: '127.0.0.1', port: 8080, rules: await readFile('firestore.rules','utf8')}});});
after(async () => {await env?.cleanup();});
test('owner task CRUD; unauthenticated/cross UID read and write denied', async () => {
  const owner = env.authenticatedContext('owner').firestore();
  const other = env.authenticatedContext('other').firestore();
  const guest = env.unauthenticatedContext().firestore();
  const path = 'users/owner/tasks/item';
  await assertSucceeds(setDoc(doc(owner,path), {title:'test'}));
  await assertSucceeds(getDoc(doc(owner,path)));
  await assertSucceeds(updateDoc(doc(owner,path), {title:'updated'}));
  for (const db of [other,guest]) {
    await assertFails(getDoc(doc(db,path)));
    await assertFails(setDoc(doc(db,'users/owner/tasks/new'), {title:'denied'}));
    await assertFails(updateDoc(doc(db,path), {title:'denied'}));
    await assertFails(deleteDoc(doc(db,path)));
  }
  await assertSucceeds(deleteDoc(doc(owner,path)));
});
test('categories allow owner read/create only; unspecified paths denied', async () => {
  const owner = env.authenticatedContext('owner').firestore();
  const other = env.authenticatedContext('other').firestore();
  const guest = env.unauthenticatedContext().firestore();
  const path = 'users/owner/categories/category';
  await assertSucceeds(setDoc(doc(owner,path), {name:'test'}));
  await assertSucceeds(getDoc(doc(owner,path)));
  await assertFails(updateDoc(doc(owner,path), {name:'changed'}));
  await assertFails(deleteDoc(doc(owner,path)));
  for (const db of [other,guest]) {
    await assertFails(getDoc(doc(db,path)));
    await assertFails(setDoc(doc(db,'users/owner/categories/another'), {name:'denied'}));
  }
  await assertFails(getDoc(doc(owner,'users/owner')));
  await assertFails(setDoc(doc(owner,'unexpected/item'), {value:true}));
});
test('repository default categories are idempotent and concurrent normalized additions create once', async () => {
  const db = env.authenticatedContext('repository').firestore();
  const repo = createRepository(db,'repository');
  await Promise.all([repo.initializeCategories(), repo.initializeCategories()]);
  assert.equal((await repo.listCategories()).length,4);
  const outcomes = await Promise.allSettled([repo.addCategory(' ＷＯＲＫ  Notes '),repo.addCategory('work notes')]);
  assert.equal(outcomes.filter(result=>result.status==='fulfilled').length,1);
  assert.equal((await repo.listCategories()).length,5);
  await assert.rejects(repo.addCategory(' 업무 '),/duplicate-category/);
  const category = (await repo.listCategories())[0];
  const id = await repo.save({title:'past date',dueDate:'2000-02-29',categoryId:category.id,description:'memo'});
  assert.equal((await repo.getTask(id)).isCompleted,false);
  await repo.toggle(id,true);
  assert.equal((await repo.getTask(id)).isCompleted,true);
  await repo.save({title:'updated',dueDate:'2000-02-29',categoryId:category.id,description:''},id);
  assert.equal((await repo.getTask(id)).title,'updated');
  await repo.remove(id);
  assert.equal(await repo.getTask(id),null);
  await assert.rejects(repo.save({title:'missing',dueDate:'2000-02-29',categoryId:category.id,description:''},id),/task-not-found/);
});
