import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import AuthProvider from './auth/AuthProvider';
import ProtectedRoute from './auth/ProtectedRoute';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BrandSelectPage from './pages/BrandSelectPage';
import ConnectionsPage from './pages/ConnectionsPage';
import CreateSchedulePage from './pages/CreateSchedulePage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<BrandSelectPage />} />
            <Route path="/brand/:brandId/connections" element={<ConnectionsPage />} />
            <Route path="/brand/:brandId/schedule" element={<CreateSchedulePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
