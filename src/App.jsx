import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAppContext } from './hooks/AppContext';
import LandingPage from './pages/LandingPage';
import DashboardLayout from './components/DashboardLayout';
import Home from './pages/Home';
import Repositories from './pages/Repositories';
import Analysis from './pages/Analysis';
import Documentation from './pages/Documentation';
import QnA from './pages/QnA';
import SimilarRepos from './pages/SimilarRepos';

import AnalyzeByUrl from './pages/AnalyzeByUrl';

function App() {
  const { username } = useAppContext();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/analyze-url" element={<AnalyzeByUrl />} />
        <Route path="/dashboard" element={username ? <DashboardLayout /> : <Navigate to="/" />}>
          <Route index element={<Home />} />
          <Route path="repositories" element={<Repositories />} />
          <Route path="analysis" element={<Analysis />} />
          <Route path="documentation" element={<Documentation />} />
          <Route path="qna" element={<QnA />} />
          <Route path="suggest-repos" element={<SimilarRepos />} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App;
