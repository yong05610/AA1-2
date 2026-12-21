import {dateAfter} from './tasks';
export const categories = [{id:'work',name:'업무'},{id:'personal',name:'개인'},{id:'study',name:'학습'},{id:'other',name:'기타'}];
export const createTasks = () => [-2,0,7,31].flatMap((day,i) => [false,true].map((done,j) => ({id:`task-${i*2+j+1}`,title:['제안서 검토하기','오늘의 할 일 정리','React 상태 흐름 복습','다음 달 계획 세우기'][i]+(done?' · 완료 예시':''),dueDate:dateAfter(day),categoryId:i===3?'missing':categories[i].id,description:'마감을 확인하고 작은 단계부터 진행하세요.\n더미 데이터로 화면 동작을 확인합니다.',isCompleted:done,createdAt:'2026-12-01T09:00:00.000Z',updatedAt:'2026-12-01T09:00:00.000Z'})));
