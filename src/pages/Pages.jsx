import React, {useEffect, useRef, useState} from 'react';
import {Link, useLocation, useNavigate, useParams} from 'react-router-dom';
import {useTasks} from '../hooks/useTasks';
import {groups, groupOf, validate} from '../lib/tasks';
import {validateCategoryName} from '../lib/categories';
import {Button, PageTitle, StatusState, StatusFilter, TaskCard, SummaryCard, Field, CategorySelect, ConfirmDialog} from '../components/UI';

export function RemoteState({children}) {
  const {loading, error, refresh} = useTasks();
  if (error) return <StatusState kind="error" title={error} onRetry={refresh}><Link to="/tasks">목록으로 돌아가기</Link></StatusState>;
  if (loading) return <StatusState title="데이터를 불러오는 중…"/>;
  return children;
}
export function Dashboard() {
  const {tasks} = useTasks();
  return <RemoteState><PageTitle title="대시보드" description="다가오는 마감, 한눈에 살펴보세요."/><div className="summaries">{groups.map((group,index) => <SummaryCard key={group} label={group} index={index} count={tasks.filter(task => !task.isCompleted && groupOf(task.dueDate) === index).length}/>)}</div></RemoteState>;
}
export function TaskList() {return <RemoteState><TaskListView {...useTasks()}/></RemoteState>;}
export function TaskListView({tasks, categories, toggle, pending = new Set(), mutationError = ''}) {
  const [filter, setFilter] = useState('미완료');
  const location = useLocation();
  const target = new URLSearchParams(location.search).get('group');
  const hasIncompleteInTarget = tasks.some(task => !task.isCompleted && String(groupOf(task.dueDate)) === target);
  const visible = tasks.filter(task => filter === '전체' || task.isCompleted === (filter === '완료'))
    .sort((a,b) => a.dueDate.localeCompare(b.dueDate) || a.createdAt.localeCompare(b.createdAt));
  useEffect(() => {
    setFilter('미완료');
  }, [target]);
  useEffect(() => {
    if (target !== null) document.getElementById(`group-${target}`)?.scrollIntoView({block: 'center'});
  }, [target]);
  return <><PageTitle title="할 일 목록" description="하나씩 마무리하며, 마감에 여유를 더하세요."/>
    <div className="toolbar"><StatusFilter value={filter} onChange={setFilter}/></div>
    {mutationError && <StatusState kind="error" title={mutationError}/>}
    {target !== null && !hasIncompleteInTarget && <StatusState title="선택한 날짜 그룹에 미완료 할 일이 없습니다."/>}
    {!tasks.length ? <StatusState title="아직 할 일이 없습니다."><Link to="/tasks/new">첫 할 일 등록</Link></StatusState> : <>
      {!visible.length && <StatusState title="조건에 맞는 할 일이 없습니다."><Button onClick={() => setFilter('전체')}>전체 보기</Button></StatusState>}
      {groups.map((group,index) => {
        const rows = visible.filter(task => groupOf(task.dueDate) === index);
        return !!rows.length && <section id={`group-${index}`} key={group}><h2 className="groupTitle">{group} <small>{rows.length}</small></h2>{rows.map(task => <TaskCard key={task.id} task={task} pending={pending.has(task.id)} category={categories.find(category => category.id === task.categoryId)?.name || '분류 확인 필요'} onToggle={toggle}/>)}</section>;
      })}
    </>}
  </>;
}
export function Missing({route = false}) {
  return <StatusState title={route ? 'Not Found · 페이지를 찾을 수 없습니다.' : '할 일을 찾을 수 없습니다.'}><p>주소를 확인하거나 목록으로 돌아가세요.</p>{route && <Link to="/dashboard">대시보드로 돌아가기</Link>} <Link to="/tasks">목록으로 돌아가기</Link></StatusState>;
}
export function Detail() {
  const {taskId} = useParams();
  const {tasks, categories, remove} = useTasks();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const task = tasks.find(task => task.id === taskId);
  const deleteTask = async () => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try { await remove(task.id); navigate('/tasks'); }
    catch (failure) { setError(failure.message); setConfirm(false); }
    finally { lock.current = false; setBusy(false); }
  };
  return <RemoteState>{!task ? <Missing/> : <>
    <Link to="/tasks">← 목록 돌아가기</Link><PageTitle title={task.title} description="할 일 상세"/>
    {error && <StatusState kind="error" title={error}/>}
    <div className="panel"><p>마감일　{task.dueDate}</p><p>분류　{categories.find(category => category.id === task.categoryId)?.name || '분류 확인 필요'}</p><p>상태　{task.isCompleted ? '완료' : '미완료'} (목록에서 변경)</p><hr/><p className="memo">{task.description || '메모 없음'}</p><small>생성 {task.createdAt} / 수정 {task.updatedAt}</small><div className="actions"><Link className="primary" to={`/tasks/${task.id}/edit`}>수정</Link><Button disabled={busy} onClick={() => setConfirm(true)}>삭제</Button></div></div>
    <ConfirmDialog open={confirm} busy={busy} onCancel={() => setConfirm(false)} onConfirm={deleteTask}/>
  </>}</RemoteState>;
}
export function TaskForm() {
  const {taskId} = useParams();
  const {tasks, categories, save, addCategory, categoryNotice} = useTasks();
  const task = tasks.find(task => task.id === taskId);
  return <RemoteState>{taskId && !task ? <Missing/> : <Form key={taskId || 'new'} task={task} categories={categories} save={save} addCategory={addCategory} categoryNotice={categoryNotice}/>}</RemoteState>;
}
function Form({task, categories, save, addCategory, categoryNotice}) {
  const navigate = useNavigate();
  const [values, setValues] = useState({title: task?.title || '', dueDate: task?.dueDate || '', categoryId: task?.categoryId || '', description: task?.description || ''});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [categoryBusy, setCategoryBusy] = useState(false);
  const [categoryError, setCategoryError] = useState('');
  const saveLock = useRef(false);
  const categoryLock = useRef(false);
  const errors = validate(values);
  const change = event => setValues(previous => ({...previous, [event.target.name]: event.target.value}));
  const createCategory = async () => {
    if (categoryLock.current) return;
    const validation = validateCategoryName(categoryName);
    if (validation) {setCategoryError(validation); return;}
    categoryLock.current = true; setCategoryBusy(true); setCategoryError('');
    try {
      const id = await addCategory(categoryName);
      setValues(previous => ({...previous, categoryId: id}));
      setCategoryName('');
    } catch (failure) {setCategoryError(failure.message);}
    finally {categoryLock.current = false; setCategoryBusy(false);}
  };
  const submit = async event => {
    event.preventDefault();
    if (saveLock.current || categoryLock.current) return;
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;
    saveLock.current = true; setBusy(true); setError('');
    try {
      const id = await save({...values, title: values.title.trim(), description: values.description.trim()}, task?.id);
      navigate(task ? `/tasks/${id}` : '/tasks');
    } catch (failure) {setError(failure.message);}
    finally {saveLock.current = false; setBusy(false);}
  };
  return <><PageTitle title={task ? '할 일 수정' : '새 할 일'} description="별표(*) 항목을 입력해 주세요. 과거 날짜도 등록할 수 있습니다."/>
    <form className="panel" onSubmit={submit} noValidate>
      {error && <StatusState kind="error" title={error}/>}
      <fieldset disabled={busy || categoryBusy}>
        <Field label="제목 *" name="title" value={values.title} onChange={change} limit={100} error={(submitted || values.title) && errors.title}/>
        <Field label="마감일 *" name="dueDate" value={values.dueDate} onChange={change} placeholder="YYYY-MM-DD" error={(submitted || values.dueDate) && errors.dueDate}/>
        <CategorySelect options={task && !categories.some(category => category.id === task.categoryId) ? [...categories, {id: task.categoryId, name: '분류 확인 필요'}] : categories} value={values.categoryId} onChange={change} error={submitted && errors.categoryId}/>
        {categoryNotice && <p role="status">{categoryNotice}</p>}
        <Field label="새 분류명" name="categoryName" value={categoryName} onChange={event => setCategoryName(event.target.value)} limit={30} error={categoryError}/>
        <Button type="button" onClick={createCategory}>분류 추가</Button>
        <Field label="메모" name="description" multiline value={values.description} onChange={change} limit={1000} error={errors.description}/>
      </fieldset>
      {categoryBusy && <p role="status">분류 추가 중…</p>}
      <div className="actions"><Link to={task ? `/tasks/${task.id}` : '/tasks'}>취소</Link><Button type="submit" busy={busy} disabled={categoryBusy}>저장</Button></div>
    </form>
  </>;
}
