import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import useAuthStore    from './store/authStore.js';
import LandingPage     from './pages/LandingPage.jsx';
import AuthPage        from './pages/AuthPage.jsx';
import Dashboard       from './pages/Dashboard.jsx';
import RecorderPage    from './pages/RecorderPage.jsx';
import MeetingDetail   from './pages/MeetingDetail.jsx';
import ProfilePage     from './pages/ProfilePage.jsx';
import ActionItemsPage from './pages/ActionItemsPage.jsx';
import KnowledgePage   from './pages/KnowledgePage.jsx';
import AppLayout       from './components/layout/AppLayout.jsx';
import Spinner         from './components/ui/Spinner.jsx';
const RA=({c})=>{const{user,loading}=useAuthStore();if(loading)return <div className="h-screen flex items-center justify-center"><Spinner size={30}/></div>;return user?c:<Navigate to="/auth" replace/>;};
const RI=({c})=>{const{user,loading}=useAuthStore();if(loading)return <div className="h-screen flex items-center justify-center"><Spinner size={30}/></div>;return user?<Navigate to="/dashboard" replace/>:c;};
export default function App(){
  const init=useAuthStore((s)=>s.init);
  useEffect(()=>{init();},[]);
  return(
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{duration:4000,style:{background:'rgba(12,17,32,0.97)',color:'#fff',border:'1px solid rgba(255,255,255,0.08)',backdropFilter:'blur(12px)',borderRadius:'12px',fontSize:'14px',fontFamily:'"Plus Jakarta Sans",sans-serif',boxShadow:'0 8px 32px rgba(0,0,0,0.45)'},success:{iconTheme:{primary:'#00F5A0',secondary:'#060910'}},error:{iconTheme:{primary:'#F43F5E',secondary:'#060910'}},loading:{iconTheme:{primary:'#6C5CE7',secondary:'#060910'}}}}/>
      <Routes>
        <Route path="/"     element={<RI c={<LandingPage/>}/>}/>
        <Route path="/auth" element={<RI c={<AuthPage/>}/>}/>
        <Route path="/" element={<RA c={<AppLayout/>}/>}>
          <Route path="dashboard"    element={<Dashboard/>}/>
          <Route path="record"       element={<RecorderPage/>}/>
          <Route path="meetings/:id" element={<MeetingDetail/>}/>
          <Route path="actions"      element={<ActionItemsPage/>}/>
          <Route path="knowledge"    element={<KnowledgePage/>}/>
          <Route path="profile"      element={<ProfilePage/>}/>
        </Route>
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
    </BrowserRouter>
  );
}
