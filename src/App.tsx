import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute, PublicRoute, UnauthorizedPage } from "@/components/ProtectedRoute";
import LoadingScreen from "./components/LoadingScreen";

// Auth Pages
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

// Public Pages
import SearchPage from "./pages/SearchPage";
import ResultsPage from "./pages/ResultsPage";

// Passenger Routes
import SeatsPage from "./pages/SeatsPage";
import BookingPage from "./pages/BookingPage";
import PassengerDashboard from "./pages/PassengerDashboard";
import Index from "./pages/Index";

// Agency Routes
import AgencyDashboard from "./pages/AgencyDashboard";

// Admin Routes
import AdminDashboard from "./pages/AdminDashboard";

// Legacy Pages
import DashboardPage from "./pages/DashboardPage";
import AdminPage from "./pages/AdminPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<SearchPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/results" element={<ResultsPage />} />

              {/* Auth Routes */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <LoginPage />
                  </PublicRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicRoute>
                    <RegisterPage />
                  </PublicRoute>
                }
              />

              {/* Passenger Routes */}
              <Route
                path="/home"
                element={
                  <ProtectedRoute requiredRoles={['passenger']}>
                    <Index />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/passenger-dashboard"
                element={
                  <ProtectedRoute requiredRoles={['passenger']}>
                    <PassengerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seats"
                element={
                  <ProtectedRoute requiredRoles={['passenger']}>
                    <SeatsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/booking"
                element={
                  <ProtectedRoute requiredRoles={['passenger']}>
                    <BookingPage />
                  </ProtectedRoute>
                }
              />

              {/* Agency Routes */}
              <Route
                path="/agency-dashboard"
                element={
                  <ProtectedRoute requiredRoles={['agency']}>
                    <AgencyDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin-dashboard"
                element={
                  <ProtectedRoute requiredRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Legacy Routes */}
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/admin" element={<AdminPage />} />

              {/* Error Routes */}
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
