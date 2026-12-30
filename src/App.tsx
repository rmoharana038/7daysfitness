import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { StorePage } from './pages/StorePage';
import { AdminHubPage } from './pages/AdminHubPage';
import { ClientsAdminPage } from './pages/ClientsAdminPage';
import { StoreAdminPage } from './pages/StoreAdminPage';
import { SiteEditorAdminPage } from './pages/SiteEditorAdminPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-obsidian">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
    <WhatsAppButton />
    <CartDrawer />
  </div>
);

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public Pages */}
            <Route
              path="/"
              element={
                <PublicLayout>
                  <HomePage />
                </PublicLayout>
              }
            />
            <Route
              path="/store"
              element={
                <PublicLayout>
                  <StorePage />
                </PublicLayout>
              }
            />

            {/* Separate Dedicated Admin Panels (direct URL only) */}
            <Route path="/admin" element={<AdminHubPage />} />
            <Route path="/admin/clients" element={<ClientsAdminPage />} />
            <Route path="/admin/store" element={<StoreAdminPage />} />
            <Route path="/admin/editor" element={<SiteEditorAdminPage />} />

            {/* Fallback */}
            <Route
              path="*"
              element={
                <PublicLayout>
                  <HomePage />
                </PublicLayout>
              }
            />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
};

export default App;
