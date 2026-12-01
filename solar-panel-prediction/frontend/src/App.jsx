import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from './components/MainLayout';
import LandingPage from './pages/LandingPage';

// Pages with charts are loaded on demand to keep the first load small.
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const DatasetPage = lazy(() => import('./pages/DatasetPage'));
const TrainPage = lazy(() => import('./pages/TrainPage'));
const PredictPage = lazy(() => import('./pages/PredictPage'));
const EdaPage = lazy(() => import('./pages/EdaPage'));
const PerformancePage = lazy(() => import('./pages/PerformancePage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const ReportsPage = lazy(() => import('./pages/ReportsPage'));

export default function App() {
  return (
    <MainLayout>
      <Suspense fallback={<div className="card p-4 text-sm text-slate-500">Loading…</div>}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dataset" element={<DatasetPage />} />
          <Route path="/train" element={<TrainPage />} />
          <Route path="/predict" element={<PredictPage />} />
          <Route path="/eda" element={<EdaPage />} />
          <Route path="/performance" element={<PerformancePage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </MainLayout>
  );
}
