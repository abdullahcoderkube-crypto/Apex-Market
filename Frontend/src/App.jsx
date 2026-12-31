import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthLanding from './pages/AuthLanding';
import Home from './pages/Home';
import RoleSelection from './pages/RoleSelection';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';
import CheckoutSuccess from './pages/CheckoutSuccess';
import CheckoutFailure from './pages/CheckoutFailure';
import StockConflict from './pages/StockConflict';
import Orders from './pages/Orders';
import Profile from './pages/Profile';
// Protected Route Component: Restricts access to authenticated users only
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="center-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to role selection if user has multiple roles and hasn't selected one
  if (user.roles && user.roles.length > 1 && !user.role) {
    return <Navigate to="/role-selection" replace />;
  }

  return children;
};

// Role Selection Route: Restricts access to authenticated users with multiple roles
const RoleSelectionRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="center-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.roles || user.roles.length <= 1) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Root Route Component: Shows AuthLanding to logged-out visitors, Home to authenticated users
const RootRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="center-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthLanding initialMode="login" />;
  }

  if (user.roles && user.roles.length > 1 && !user.role) {
    return <Navigate to="/role-selection" replace />;
  }

  return <Home />;
};

// Public Route Component: Prevents logged-in users from accessing Login/Register pages
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="center-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Landing & Authentication Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <AuthLanding initialMode="login" />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <AuthLanding initialMode="register" />
              </PublicRoute>
            }
          />

          {/* Role Selection Route */}
          <Route
            path="/role-selection"
            element={
              <RoleSelectionRoute>
                <RoleSelection />
              </RoleSelectionRoute>
            }
          />

          {/* Root Route: Landing page when logged out, Home when logged in */}
          <Route path="/" element={<RootRoute />} />
          <Route
            path="/product/:id"
            element={
              <ProtectedRoute>
                <ProductDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout/success"
            element={
              <ProtectedRoute>
                <CheckoutSuccess />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout/failure"
            element={
              <ProtectedRoute>
                <CheckoutFailure />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout/stock-conflict"
            element={
              <ProtectedRoute>
                <StockConflict />
              </ProtectedRoute>
            }
          />

          {/* Fallback route - Redirect any other URL to Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

