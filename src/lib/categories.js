import {lengthOf} from './tasks.js';

export const defaultCategoryNames = ['업무', '개인', '학습', '기타'];
export const normalizeCategoryName = name => name.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase();
export const categoryIdFor = name => `category_${encodeURIComponent(normalizeCategoryName(name))}`;
export function validateCategoryName(name) {
  const length = lengthOf(name);
  return length < 1 || length > 30 ? '분류명은 공백 제거 후 1~30자입니다.' : '';
}
