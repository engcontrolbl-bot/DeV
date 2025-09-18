
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import StudyPage from './pages/StudyPage';
import McqPage from './pages/McqPage';
import DashboardPage from './pages/DashboardPage';
import PracticePage from './pages/PracticePage';
import ResultsPage from './pages/ResultsPage';
import PdfViewerPage from './pages/PdfViewerPage';
import AiGeneratorPage from './pages/AiGeneratorPage';
import IrpwmTestPage from './pages/IrpwmTestPage';

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/study" element={<StudyPage />} />
            <Route path="/study/:chapterId" element={<PdfViewerPage />} />
            <Route path="/mcq" element={<McqPage />} />
            <Route path="/mcq/practice/:chapterId" element={<PracticePage />} />
            <Route path="/mcq/results" element={<ResultsPage />} />
            <Route path="/ai-generator" element={<AiGeneratorPage />} />
            <Route path="/irpwm-test" element={<IrpwmTestPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </ThemeProvider>
  );
};

export default App;