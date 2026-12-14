import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext';
import { Sidebar } from '../components/Sidebar';
import { MainPage } from '../pages/MainPage';
import { ReportPage } from '../pages/ReportPage';
export function App(){return <BrowserRouter><AuthProvider><div className="app-shell"><Sidebar/><main className="main-content"><Routes><Route path="/" element={<MainPage/>}/><Route path="/community" element={<MainPage/>}/><Route path="/community/trending" element={<MainPage/>}/><Route path="/community/reports/:postId" element={<ReportPage/>}/><Route path="*" element={<p>페이지를 찾을 수 없습니다.</p>}/></Routes></main></div></AuthProvider></BrowserRouter>}
