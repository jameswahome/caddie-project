import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Navigation } from "./components/layout/Navigation";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";

// Auth Pages
import { Login } from "./pages/auth/Login";
import { Signup } from "./pages/auth/Signup";

// Dashboard Pages
import { Dashboard } from "./pages/dashboard/Dashboard";

// Caddie Pages
import { AvailableCaddies } from "./pages/caddies/AvailableCaddies";
import { CaddieDetails } from "./pages/caddies/CaddieDetails";

// Booking Pages
import { Bookings } from "./pages/bookings/Bookings";

// Profile Pages
import { Profile } from "./pages/profile/Profile";

// Admin Management Pages
import MemberManagement from "./pages/admin/MemberManagement";
import CaddieManagement from "./pages/admin/CaddieManagement";

// Layout Component
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background-green">
      {user && <Navigation />}
      <main className={user ? "pt-0" : ""}>{children}</main>
    </div>
  );
};

// Public Route Component
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="loading w-8 h-8 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            {/* Public Routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <PublicRoute>
                  <Signup />
                </PublicRoute>
              }
            />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* Member-only Routes */}
            <Route
              path="/caddies"
              element={
                <ProtectedRoute allowedRoles={["member"]}>
                  <AvailableCaddies />
                </ProtectedRoute>
              }
            />
            <Route
              path="/caddies/:id"
              element={
                <ProtectedRoute allowedRoles={["member"]}>
                  <CaddieDetails />
                </ProtectedRoute>
              }
            />

            {/* Shared Routes (All authenticated users) */}
            <Route
              path="/bookings"
              element={
                <ProtectedRoute>
                  <Bookings />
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

            {/* Admin-only Routes */}
            <Route
              path="/users"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <MemberManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manage-caddies"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <CaddieManagement />
                </ProtectedRoute>
              }
            />

            {/* Catch-all Routes */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route
              path="*"
              element={
                <div className="min-h-screen flex items-center justify-center">
                  <div className="text-center">
                    <h1 className="text-4xl font-bold text-text-dark mb-4">
                      404
                    </h1>
                    <p className="text-gray-600 mb-4">Page not found</p>
                    <a href="/dashboard" className="btn-primary">
                      Go to Dashboard
                    </a>
                  </div>
                </div>
              }
            />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;
