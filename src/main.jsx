import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom';
import {TaskProvider} from './hooks/useTasks';
import {Header} from './components/UI';
import {Dashboard,TaskList,Detail,TaskForm,Missing} from './pages/Pages';
import styles from './App.module.css';
function App(){return <BrowserRouter><TaskProvider><div className={styles.app}><Header title="마감 노트"/><main><Routes><Route path="/" element={<Navigate to="/tasks" replace/>}/><Route path="/dashboard" element={<Dashboard/>}/><Route path="/tasks" element={<TaskList/>}/><Route path="/tasks/new" element={<TaskForm/>}/><Route path="/tasks/:taskId" element={<Detail/>}/><Route path="/tasks/:taskId/edit" element={<TaskForm/>}/><Route path="*" element={<Missing route/>}/></Routes></main><footer><strong>나만의 익명 할 일 공간</strong><p>할 일은 현재 브라우저의 익명 사용자 공간에 저장됩니다.</p><p>익명 데이터는 다른 브라우저·시크릿 창·기기에 공유되지 않습니다. 브라우저 인증 정보가 사라지면 기존 데이터에 다시 접근할 수 없습니다.</p></footer></div></TaskProvider></BrowserRouter>;}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);

