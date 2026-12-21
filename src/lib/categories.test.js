import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCategoryName,categoryIdFor,validateCategoryName,defaultCategoryNames} from './categories.js';

test('category identity normalizes compatibility, case, and repeated whitespace', () => {
  assert.equal(normalizeCategoryName('  ＷＯＲＫ\t Notes  '), 'work notes');
  assert.equal(categoryIdFor('  ＷＯＲＫ\t Notes  '), categoryIdFor('work notes'));
  assert.equal(categoryIdFor('개인/학습'), 'category_' + encodeURIComponent('개인/학습'));
  assert.equal(new Set(defaultCategoryNames.map(categoryIdFor)).size, 4);
});

test('category name limits count trimmed Unicode code points', () => {
  assert.ok(validateCategoryName(' \t '));
  assert.equal(validateCategoryName(' 😀 '), '');
  assert.equal(validateCategoryName('😀'.repeat(30)), '');
  assert.ok(validateCategoryName('😀'.repeat(31)));
});
