import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import SitesPage from './pages/client/SitesPage';
import InterventionsPage from './pages/client/InterventionsPage';
import StatsPage from './pages/client/StatsPage';
import ProximitePage from './pages/technicien/ProximitePage';
import MissionsPage from './pages/technicien/MissionsPage';
import InterventionDetailPage from './pages/InterventionDetailPage';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute role="client" />}>
        <Route path="/client" element={<Layout />}>
          <Route index element={<Navigate to="sites" replace />} />
          <Route path="sites" element={<SitesPage />} />
          <Route path="interventions" element={<InterventionsPage />} />
          <Route path="statistiques" element={<StatsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="technicien" />}>
        <Route path="/technicien" element={<Layout />}>
          <Route index element={<Navigate to="proximite" replace />} />
          <Route path="proximite" element={<ProximitePage />} />
          <Route path="missions" element={<MissionsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/interventions/:id" element={<InterventionDetailPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
