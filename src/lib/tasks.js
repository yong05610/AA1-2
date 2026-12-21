export const groups = ['기한 지남', '오늘', '예정', '이후'];
export function dateAfter(days = 0) { const d = new Date(); d.setDate(d.getDate()+days); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
export const groupOf = date => date < dateAfter() ? 0 : date === dateAfter() ? 1 : date <= dateAfter(30) ? 2 : 3;
export const lengthOf = value => [...value.trim()].length;
export function validDate(value) { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const [y,m,d] = value.split('-').map(Number); const date = new Date(0); date.setFullYear(y,m-1,d); return y > 0 && date.getFullYear() === y && date.getMonth() === m-1 && date.getDate() === d; }
export function validate(values) { return {title: !lengthOf(values.title) || lengthOf(values.title)>100 ? '제목은 공백 제거 후 1~100자입니다.' : '', dueDate: validDate(values.dueDate) ? '' : '실제 달력 날짜를 YYYY-MM-DD로 입력하세요.', categoryId: values.categoryId ? '' : '분류를 선택하세요.', description: lengthOf(values.description)>1000 ? '메모는 공백 제거 후 1,000자까지입니다.' : ''}; }
