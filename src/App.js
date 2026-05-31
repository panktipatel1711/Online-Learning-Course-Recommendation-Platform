import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ListingPage from './pages/ListingPage';
import DetailsPage from './pages/DetailsPage';

const NavigationBar = () => {
  const { authenticated, logout } = useContext(AuthContext);
  return (
    <nav className="bg-slate-900 border-b border-slate-800 text-white px-6 py-4 flex justify-between items-center shadow-lg">
      <Link to="/" className="text-xl font-bold tracking-wider text-indigo-400">EDTECH.CORE</Link>
      <div className="flex items-center gap-6 text-sm font-medium">
        <Link to="/courses" className="hover:text-indigo-400 transition-colors">Browse Catalog</Link>
        {authenticated ? (
          <>
            <Link to="/dashboard" className="hover:text-indigo-400 transition-colors">Dashboard</Link>
            <button onClick={logout} className="bg-slate-800 hover:bg-rose-950 border border-slate-700 hover:border-rose-800 px-4 py-2 rounded-lg transition-all text-rose-400">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-indigo-400 transition-colors">Sign In</Link>
            <Link to="/register" className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg text-white font-semibold transition-all shadow-md shadow-indigo-900/30">Join Free</Link>
          </>
        )}
      </div>
    </nav>
  );
};

const RouteProtectionGuard = ({ children }) => {
  const { authenticated } = useContext(AuthContext);
  return authenticated ? children : <Navigate to="/login" replace />;
};

const CoreApplicationLayout = () => {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
        <NavigationBar />
        <main className="flex-1 max-w-7xl w-full mx-auto p-6">
          <Routes>
            <Route path="/" element={<Navigate to="/courses" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/courses" element={<ListingPage />} />
            <Route path="/courses/:id" element={<DetailsPage />} />
            <Route path="/dashboard" element={
              <RouteProtectionGuard>
                <DashboardPage />
              </RouteProtectionGuard>
            } />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <CoreApplicationLayout />
    </AuthProvider>
  );
}