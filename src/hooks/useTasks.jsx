import React, {createContext, useContext, useEffect, useRef, useState} from 'react';
import {useLocation} from 'react-router-dom';
import {getFirebaseClient, observeAnonymousUser} from '../lib/firebase';
import {createRepository} from '../lib/repository';

const Context = createContext(null);
export function TaskProvider({children}) {
  const {pathname} = useLocation();
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState({tasks: [], categories: [], loading: true, error: '', path: ''});
  const [pending, setPending] = useState(new Set());
  const [mutationError, setMutationError] = useState('');
  const [categoryNotice, setCategoryNotice] = useState('');
  const locks = useRef(new Map());
  const repository = useRef(null);
  const initialized = useRef(null);

  useEffect(() => {
    let active = true;
    setAuthError('');
    try {
      const {auth, db} = getFirebaseClient();
      const unsubscribe = observeAnonymousUser(auth, nextUser => {
        if (!active) return;
        if (!nextUser) {
          repository.current = null;
          initialized.current = null;
          setUser(null);
          setState({tasks: [], categories: [], loading: true, error: '', path: ''});
          return;
        }
        repository.current = createRepository(db, nextUser.uid);
        setUser(nextUser);
      }, () => active && setAuthError('익명 인증에 실패했습니다. 연결을 확인하고 다시 시도하세요.'));
      return () => { active = false; unsubscribe(); };
    } catch {
      setAuthError('Firebase 설정을 확인할 수 없습니다. 연결 설정 후 다시 시도하세요.');
    }
    return () => { active = false; };
  }, [retry]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const repo = repository.current;
    setState(previous => ({...previous, loading: true, error: '', path: pathname}));
    (async () => {
      try {
        if (initialized.current !== user.uid) {
          await repo.initializeCategories();
          initialized.current = user.uid;
        }
        const match = pathname.match(/^\/tasks\/([^/]+)(?:\/edit)?$/);
        const id = match && match[1] !== 'new' ? match[1] : null;
        const [categories, result] = await Promise.all([repo.listCategories(), id ? repo.getTask(id) : repo.listTasks()]);
        const loaded = id ? (result ? [result] : []) : result;
        if (active) setState({categories, tasks: loaded.map(task => locks.current.has(task.id) ? {...task, isCompleted: !locks.current.get(task.id)} : task),
          loading: false, error: '', path: pathname});
      } catch {
        if (active) setState(previous => ({...previous, loading: false, error: '데이터를 불러오지 못했습니다. 연결을 확인하고 다시 시도하세요.', path: pathname}));
      }
    })();
    return () => { active = false; };
  }, [user, pathname, retry]);

  const requireRepository = () => {
    if (!user || !repository.current) throw new Error('auth-required');
    return repository.current;
  };
  const save = async (values, id) => {
    try { return await requireRepository().save(values, id); }
    catch { throw new Error('저장하지 못했습니다. 입력을 유지했으니 연결을 확인하고 다시 시도하세요.'); }
  };
  const remove = async id => {
    try { await requireRepository().remove(id); }
    catch { throw new Error('삭제하지 못했습니다. 연결을 확인하고 다시 시도하세요.'); }
  };
  const addCategory = async name => {
    setCategoryNotice('');
    try {
      const repo = requireRepository();
      const id = await repo.addCategory(name);
      // The write is committed. Keep its known ID/name available even if the
      // following server read fails, so retrying never requires another write.
      setState(previous => ({...previous, categories: previous.categories.some(category => category.id === id)
        ? previous.categories : [...previous.categories, {id, name: name.trim()}]}));
      try {
        const categories = await repo.listCategories();
        setState(previous => ({...previous, categories}));
      } catch {
        setCategoryNotice('분류는 저장됐습니다. 목록 갱신에 실패했지만 새 분류를 선택해 사용할 수 있습니다.');
      }
      return id;
    } catch (error) {
      throw new Error(error.message === 'duplicate-category' ? '이미 같은 이름의 분류가 있습니다.' : '분류를 추가하지 못했습니다. 연결을 확인하고 다시 시도하세요.');
    }
  };
  const toggle = async id => {
    if (locks.current.has(id)) return;
    const previous = state.tasks.find(task => task.id === id);
    if (!previous) return;
    locks.current.set(id, previous.isCompleted);
    setPending(new Set(locks.current.keys()));
    setMutationError('');
    setState(current => ({...current, tasks: current.tasks.map(task => task.id === id ? {...task, isCompleted: !previous.isCompleted} : task)}));
    let persisted = false;
    try {
      await requireRepository().toggle(id, !previous.isCompleted);
      persisted = true;
      const saved = await requireRepository().getTask(id);
      if (saved) setState(current => ({...current, tasks: current.tasks.map(task => task.id === id ? saved : task)}));
    } catch {
      if (persisted) {
        setMutationError('완료 상태는 저장됐지만 최신 정보를 다시 불러오지 못했습니다. 목록에 다시 접속해 주세요.');
      } else {
        setState(current => ({...current, tasks: current.tasks.map(task => task.id === id ? {...task, isCompleted: previous.isCompleted} : task)}));
        setMutationError('완료 상태를 저장하지 못했습니다. 이전 상태로 복원했습니다. 다시 체크해 주세요.');
      }
    } finally {
      locks.current.delete(id);
      setPending(new Set(locks.current.keys()));
    }
  };
  return <Context.Provider value={{...state, loading: !user || state.loading || state.path !== pathname,
    error: authError || state.error, pending, mutationError, categoryNotice, save, remove, toggle, addCategory,
    refresh: () => setRetry(value => value + 1)}}>{children}</Context.Provider>;
}
export const useTasks = () => useContext(Context);
