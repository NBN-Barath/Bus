import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import LoadingScreen from '@/components/LoadingScreen';
import { UserRole } from '@/services/authService';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
}

/**
 * ProtectedRoute Component
 * Ensures user is authenticated and has required role
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles,
}) => {
  const { isAuthenticated, role, isLoading } = useAuth();

  // Show loading while checking auth
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Not authenticated - redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role if specified
  if (requiredRoles && !requiredRoles.includes(role as UserRole)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

/**
 * Public route that redirects authenticated users based on role
 */
export const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, role, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  // Already authenticated - redirect based on role
  if (isAuthenticated) {
    switch (role) {
      case 'admin':
        return <Navigate to="/admin-dashboard" replace />;
      case 'agency':
        return <Navigate to="/agency-dashboard" replace />;
      case 'passenger':
        return <Navigate to="/home" replace />;
      default:
        return <Navigate to="/home" replace />;
    }
  }

  return <>{children}</>;
};

/**
 * Unauthorized page component
 */
export const UnauthorizedPage: React.FC = () => {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="text-6xl font-bold text-red-600">403</div>
        <h1 className="text-3xl font-bold text-foreground">Access Denied</h1>
        <p className="text-muted-foreground max-w-md">
          You don't have permission to access this resource. Your user role doesn't have the required access level.
        </p>
        <div className="flex gap-3 justify-center pt-4">
          <button
            onClick={() => window.history.back()}
            className="px-6 py-2 rounded-lg border border-border bg-card hover:bg-card/80"
          >
            Go Back
          </button>
          <button
            onClick={logout}
            className="px-6 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};
