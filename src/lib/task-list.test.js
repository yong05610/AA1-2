import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import {createServer} from 'vite';
import {dateAfter} from './tasks.js';

test('BUG-CH02-01: selected empty group remains visible with an empty task collection', async () => {
  const server = await createServer({server: {middlewareMode: true}, appType: 'custom', optimizeDeps: {noDiscovery: true, include: []}});
  try {
    const {TaskListView} = await server.ssrLoadModule('/src/pages/Pages.jsx');
    const render = (tasks, path) => renderToStaticMarkup(
      React.createElement(MemoryRouter, {initialEntries: [path]},
        React.createElement(TaskListView, {tasks, categories: [], toggle: () => {}})));
    const notice = '선택한 날짜 그룹에 미완료 할 일이 없습니다.';
    const empty = render([], '/tasks?group=3#group-3');
    assert.ok(empty.includes(notice), 'all tasks deleted: selected-group notice');
    assert.ok(empty.includes('아직 할 일이 없습니다.'), 'all tasks deleted: general empty state');
    assert.ok(empty.includes('첫 할 일 등록'), 'all tasks deleted: recovery link');
    const tasks = [{id: 'remaining', title: '남은 할 일', dueDate: dateAfter(),
      isCompleted: false, createdAt: '2026-12-01', description: ''}];
    const partial = render(tasks, '/tasks?group=3#group-3');
    assert.ok(partial.includes(notice), 'only selected group empty: notice');
    assert.ok(partial.includes('남은 할 일'), 'other groups remain visible');
    assert.ok(!partial.includes('아직 할 일이 없습니다.'));
    assert.ok(!render([], '/tasks').includes(notice), 'no group selected: no group notice');
    assert.ok(!render(tasks, '/tasks?group=1#group-1').includes(notice), 'nonempty selected group: no notice');
  } finally {
    await server.close();
  }
});
