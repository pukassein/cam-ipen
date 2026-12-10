/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { HomePage } from './pages/public/HomePage';
import { EquipmentCatalogPage } from './pages/public/EquipmentCatalogPage';
import { EquipmentDetailPage } from './pages/public/EquipmentDetailPage';
import { SchedulingPage } from './pages/public/SchedulingPage';
import { RulesPage } from './pages/public/RulesPage';
import { ContactPage } from './pages/public/ContactPage';
import { HistoryTeamPage } from './pages/public/HistoryTeamPage';
import { LoginPage, PasswordRecoveryPage, RegisterPage, ResetPasswordPage } from './pages/auth/AuthPages';
import { UserDashboardPage } from './pages/user/UserDashboardPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ToastContainer } from './components/ui/ToastContainer';
import { ConfirmDialog } from './components/ui/ConfirmDialog';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Website Público e Área do Usuário */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/equipamentos" element={<EquipmentCatalogPage />} />
            <Route path="/equipamentos/:slug" element={<EquipmentDetailPage />} />
            <Route path="/equipamentos/:slug/agenda" element={<SchedulingPage />} />
            <Route path="/agendamentos" element={<Navigate to="/equipamentos" replace />} />
            <Route path="/normas" element={<RulesPage />} />
            <Route path="/contato" element={<ContactPage />} />
            <Route path="/historia-equipe" element={<HistoryTeamPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/cadastro" element={<RegisterPage />} />
            <Route path="/recuperar-senha" element={<PasswordRecoveryPage />} />
            <Route path="/redefinir-senha" element={<ResetPasswordPage />} />
            <Route path="/usuario" element={<UserDashboardPage />} />
          </Route>

          {/* Administração */}
          <Route path="/admin" element={<AdminDashboardPage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
        <ConfirmDialog />
      </BrowserRouter>
    </AppProvider>
  );
}
