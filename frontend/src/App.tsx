import { useEffect } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { PageShell } from './components/layout/PageShell';
import { AppProviders } from './context/AppProviders';
import CheckInPage from './pages/CheckInPage';
import DepartmentPage from './pages/DepartmentPage';
import DepartmentsPage from './pages/DepartmentsPage';
import HomePage from './pages/HomePage';
import LandingPage from './pages/LandingPage';
import MyPlanPage from './pages/MyPlanPage';
import NotFoundPage from './pages/NotFoundPage';
import PrivacyPage from './pages/PrivacyPage';
import SupportPage from './pages/SupportPage';
import TrackPage from './pages/TrackPage';
import UrgentPage from './pages/UrgentPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AppProviders>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<PageShell />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/check-in" element={<CheckInPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
          <Route path="/departments/:id" element={<DepartmentPage />} />
          <Route path="/track" element={<TrackPage />} />
          <Route path="/my-plan" element={<MyPlanPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/urgent" element={<UrgentPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AppProviders>
  );
}
