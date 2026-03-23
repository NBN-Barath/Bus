# 💻 BusGo Auth System - Code Implementation & Logic

## Part 1: Authentication Service Logic

### 1.1 Service Initialization

```typescript
// src/services/authService.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseKey);

export default class AuthService {
  // Service methods...
}
```

### 1.2 User Registration Logic

```typescript
// Complete registration flow with logic
async registerUser(
  email: string,
  password: string,
  name: string,
  phone: string,
  role: 'passenger' | 'agency' = 'passenger'
): Promise<{ user: any; profile: any; agency?: any }> {
  try {
    // Step 1: Create auth user in Supabase
    const { data: authData, error: authError } = 
      await supabase.auth.signUp({ email, password });
    
    if (authError) throw authError;
    if (!authData.user) throw new Error('User creation failed');

    const userId = authData.user.id;

    // Step 2: Create profile record linked to auth user
    const { data: profileData, error: profileError } = 
      await supabase
        .from('profiles')
        .insert({
          id: userId,              // Links to auth.users(id)
          name,
          email,
          phone,
          role,
          is_active: true
        })
        .select()
        .single();

    if (profileError) throw profileError;

    // Step 3: If agency, create agency record with pending status
    let agencyData = null;
    if (role === 'agency') {
      const { data: newAgency, error: agencyError } = 
        await supabase
          .from('agencies')
          .insert({
            user_id: userId,
            agency_name: name,  // Use company name
            phone,
            email,
            status: 'pending',  // Requires admin approval
            created_at: new Date()
          })
          .select()
          .single();

      if (agencyError) throw agencyError;
      agencyData = newAgency;
    }

    return {
      user: authData.user,
      profile: profileData,
      agency: agencyData
    };
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
}
```

### 1.3 User Login Logic

```typescript
// Login with profile + agency data fetching
async loginUser(
  email: string,
  password: string
): Promise<{ user: any; profile: any; agency?: any }> {
  try {
    // Step 1: Authenticate user
    const { data: authData, error: authError } = 
      await supabase.auth.signInWithPassword({ email, password });

    if (authError) throw authError;
    if (!authData.user) throw new Error('Login failed');

    // Step 2: Fetch user profile
    const { data: profileData, error: profileError } = 
      await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

    if (profileError) throw profileError;

    // Step 3: If agency, also fetch agency details
    let agencyData = null;
    if (profileData.role === 'agency') {
      const { data: agency, error: agencyError } = 
        await supabase
          .from('agencies')
          .select('*')
          .eq('user_id', authData.user.id)
          .single();

      if (agencyError && agencyError.code !== 'PGRST116') {
        throw agencyError;
      }
      agencyData = agency;
    }

    return {
      user: authData.user,
      profile: profileData,
      agency: agencyData
    };
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}
```

### 1.4 Agency Approval Workflow

```typescript
// Admin approves agency for operation
async approveAgency(
  agencyId: number,
  adminId: string
): Promise<any> {
  try {
    // Step 1: Verify caller is admin
    const isAdmin = await this.isAdmin(adminId);
    if (!isAdmin) throw new Error('Unauthorized: Admin required');

    // Step 2: Update agency status to approved
    const { data: updated, error: updateError } = 
      await supabase
        .from('agencies')
        .update({
          status: 'approved',
          approved_by: adminId,
          approval_date: new Date().toISOString()
        })
        .eq('id', agencyId)
        .select()
        .single();

    if (updateError) throw updateError;

    // Step 3: Optional - Send notification email to agency
    // await sendApprovalEmail(updated.email);

    return updated;
  } catch (error) {
    console.error('Approval error:', error);
    throw error;
  }
}

// Admin rejects agency with reason
async rejectAgency(
  agencyId: number,
  reason: string,
  adminId: string
): Promise<any> {
  try {
    // Step 1: Verify admin
    const isAdmin = await this.isAdmin(adminId);
    if (!isAdmin) throw new Error('Unauthorized: Admin required');

    // Step 2: Update rejection
    const { data: updated, error } = 
      await supabase
        .from('agencies')
        .update({
          status: 'rejected',
          rejection_reason: reason,
          approved_by: adminId,
          approval_date: new Date().toISOString()
        })
        .eq('id', agencyId)
        .select()
        .single();

    if (error) throw error;

    // Step 3: Optional - Send rejection email
    // await sendRejectionEmail(updated.email, reason);

    return updated;
  } catch (error) {
    console.error('Rejection error:', error);
    throw error;
  }
}
```

### 1.5 Role Verification Logic

```typescript
// Check if user has specific role
async isAdmin(userId: string): Promise<boolean> {
  try {
    const { data, error } = 
      await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();

    if (error) return false;
    return data?.role === 'admin';
  } catch {
    return false;
  }
}

async isAgency(userId: string): Promise<boolean> {
  try {
    const { data, error } = 
      await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();

    if (error) return false;
    return data?.role === 'agency';
  } catch {
    return false;
  }
}

async isPassenger(userId: string): Promise<boolean> {
  try {
    const { data, error } = 
      await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();

    if (error) return false;
    return data?.role === 'passenger';
  } catch {
    return false;
  }
}
```

---

## Part 2: Authentication Context Logic

### 2.1 State Management

```typescript
// src/context/AuthContext.tsx
import React, { createContext, useState, useEffect } from 'react';
import authService from '@/services/authService';

export type UserRole = 'passenger' | 'agency' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  is_active: boolean;
}

export interface Agency {
  id: number;
  user_id: string;
  agency_name: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  approved_by?: string;
  approval_date?: string;
}

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  agency: Agency | null;
  role: UserRole | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, phone: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [agency, setAgency] = useState<Agency | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Logic: Check if user is authenticated on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const currentUser = await authService.getCurrentUser();
        if (currentUser) {
          // User is logged in - fetch full profile
          const userProfile = await authService.getUserProfile(currentUser.id);
          setProfile(userProfile);
          setUser(currentUser);

          // If agency, fetch agency details
          if (userProfile.role === 'agency') {
            const agencyData = await authService.getAgencyByUserId(currentUser.id);
            setAgency(agencyData);
          }
        }
      } catch (error) {
        console.error('Auth init error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    // Logic: Subscribe to auth state changes
    const unsubscribe = authService.onAuthStateChange(async (authUser) => {
      if (authUser) {
        const userProfile = await authService.getUserProfile(authUser.id);
        setProfile(userProfile);
        setUser(authUser);

        // Fetch agency if present
        if (userProfile.role === 'agency') {
          const agencyData = await authService.getAgencyByUserId(authUser.id);
          setAgency(agencyData);
        }
      } else {
        // User logged out
        setUser(null);
        setProfile(null);
        setAgency(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Logic: Login handler
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const result = await authService.loginUser(email, password);
      setUser(result.user);
      setProfile(result.profile);
      if (result.agency) setAgency(result.agency);
    } finally {
      setIsLoading(false);
    }
  };

  // Logic: Register handler
  const register = async (
    email: string,
    password: string,
    name: string,
    phone: string,
    role: UserRole
  ) => {
    setIsLoading(true);
    try {
      const result = await authService.registerUser(
        email,
        password,
        name,
        phone,
        role
      );
      setUser(result.user);
      setProfile(result.profile);
      if (result.agency) setAgency(result.agency);
    } finally {
      setIsLoading(false);
    }
  };

  // Logic: Logout handler
  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logoutUser();
      setUser(null);
      setProfile(null);
      setAgency(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Logic: Update profile
  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) throw new Error('No user logged in');
    try {
      const updated = await authService.updateProfile(user.id, updates);
      setProfile(updated);
    } catch (error) {
      console.error('Profile update error:', error);
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    profile,
    agency,
    role: profile?.role || null,
    isLoading,
    isAuthenticated: !!user && !!profile,
    login,
    register,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for using auth context
export function useAuth(): AuthContextType {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

---

## Part 3: Protected Route Logic

### 3.1 Route Protection Component

```typescript
// src/components/ProtectedRoute.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import LoadingScreen from '@/components/LoadingScreen';

interface ProtectedRouteProps {
  requiredRoles?: ('passenger' | 'agency' | 'admin')[];
  children: React.ReactNode;
}

export function ProtectedRoute({ 
  requiredRoles = [], 
  children 
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, role } = useAuth();

  // Logic: Show loading while checking auth
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Logic: Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Logic: Check role if required roles specified
  if (requiredRoles.length > 0 && !requiredRoles.includes(role!)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Logic: User is authenticated and has required role
  return <>{children}</>;
}

// Public route - redirect authenticated users based on role
export function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, role } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  // Logic: If authenticated, redirect based on role
  if (isAuthenticated) {
    switch (role) {
      case 'admin':
        return <Navigate to="/admin-dashboard" replace />;
      case 'agency':
        return <Navigate to="/agency-dashboard" replace />;
      case 'passenger':
        return <Navigate to="/home" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  // Logic: If not authenticated, show the public page
  return <>{children}</>;
}

// Unauthorized error page
export function UnauthorizedPage() {
  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4">
      <h1 className="text-4xl font-bold">403 - Unauthorized</h1>
      <p className="text-xl text-gray-600">
        You don't have permission to access this page
      </p>
      <a href="/login" className="text-blue-500 hover:underline">
        Go to Login
      </a>
    </div>
  );
}

export default ProtectedRoute;
```

---

## Part 4: Login & Register Logic

### 4.1 Register Page Implementation

```typescript
// src/pages/RegisterPage.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle } from 'lucide-react';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();

  // State for form inputs
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'passenger' as 'passenger' | 'agency'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');

  // Logic: Validate form inputs
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.includes('@')) {
      newErrors.email = 'Valid email is required';
    }

    if (!formData.phone.match(/^\+?\d{10,}$/)) {
      newErrors.phone = 'Valid phone number is required';
    }

    if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Logic: Handle registration submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    // Validate first
    if (!validateForm()) {
      return;
    }

    try {
      // Call auth service to register
      await register(
        formData.email,
        formData.password,
        formData.name,
        formData.phone,
        formData.role
      );

      // Logic: Auto-redirect based on role after registration
      if (formData.role === 'agency') {
        navigate('/agency-dashboard');
      } else {
        navigate('/home');
      }
    } catch (error: any) {
      setServerError(error.message || 'Registration failed');
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Role Selection Panel */}
      <div className="flex-1 bg-gradient-to-br from-blue-600 to-blue-800 hidden md:flex flex-col justify-center items-center text-white p-8">
        <h2 className="text-4xl font-bold mb-4">Choose Your Role</h2>
        <div className="space-y-4 text-lg">
          <div className={formData.role === 'passenger' ? 'bg-white/20 p-4 rounded' : ''}>
            👤 Passenger - Book and manage tickets
          </div>
          <div className={formData.role === 'agency' ? 'bg-white/20 p-4 rounded' : ''}>
            🚌 Travel Agency - Manage buses and bookings
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold mb-6">Create Account</h1>

          {/* Server Error Display */}
          {serverError && (
            <div className="flex items-center gap-2 bg-red-100 text-red-700 p-3 rounded mb-4">
              <AlertCircle size={20} />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Field */}
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Full Name"
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && <span className="text-red-500 text-sm">{errors.name}</span>}
            </div>

            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="user@example.com"
                className={errors.email ? 'border-red-500' : ''}
              />
              {errors.email && <span className="text-red-500 text-sm">{errors.email}</span>}
            </div>

            {/* Phone Field */}
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <Input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="+91-9876543210"
                className={errors.phone ? 'border-red-500' : ''}
              />
              {errors.phone && <span className="text-red-500 text-sm">{errors.phone}</span>}
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="••••••••"
                className={errors.password ? 'border-red-500' : ''}
              />
              {errors.password && <span className="text-red-500 text-sm">{errors.password}</span>}
            </div>

            {/* Confirm Password Field */}
            <div>
              <label className="block text-sm font-medium mb-1">Confirm Password</label>
              <Input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                placeholder="••••••••"
                className={errors.confirmPassword ? 'border-red-500' : ''}
              />
              {errors.confirmPassword && <span className="text-red-500 text-sm">{errors.confirmPassword}</span>}
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium mb-3">I am a:</label>
              <div className="space-y-2">
                <label className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="role"
                    value="passenger"
                    checked={formData.role === 'passenger'}
                    onChange={(e) => setFormData({...formData, role: 'passenger'})}
                  />
                  <span>Passenger</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="role"
                    value="agency"
                    checked={formData.role === 'agency'}
                    onChange={(e) => setFormData({...formData, role: 'agency'})}
                  />
                  <span>Travel Agency</span>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          {/* Login Link */}
          <p className="text-center mt-4 text-gray-600">
            Already have an account?{' '}
            <a href="/login" className="text-blue-500 hover:underline">
              Login here
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
```

### 4.2 Login Page Implementation

```typescript
// src/pages/LoginPage.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Logic: Handle login submission
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate inputs
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }

    try {
      // Login using auth context
      await login(email, password);

      // Note: Navigation happens automatically via ProtectedRoute
      // based on user's role. No need to manually navigate here.
    } catch (err: any) {
      setError(err.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center mb-8">Login</h1>

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          {/* Email Input */}
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              disabled={isLoading}
            />
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={isLoading}
            />
          </div>

          {/* Remember Me Checkbox */}
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={isLoading}
            />
            <span className="text-sm">Remember me</span>
          </label>

          {/* Login Button */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        {/* Register Link */}
        <p className="text-center mt-6 text-gray-600">
          Don't have an account?{' '}
          <a href="/register" className="text-blue-500 hover:underline font-medium">
            Register here
          </a>
        </p>

        {/* Forgot Password Link */}
        <p className="text-center mt-2">
          <a href="#" className="text-sm text-gray-500 hover:text-gray-700">
            Forgot password?
          </a>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
```

---

## Part 5: Row Level Security Logic

### 5.1 RLS Policy Examples

```sql
-- Profiles Table RLS: Users can only see/update their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'admin'
    )
  );

-- Agencies Table RLS: Agencies see their own, passengers see approved, admins see all
CREATE POLICY "Agencies view own" ON agencies
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Passengers see approved agencies" ON agencies
  FOR SELECT
  USING (
    status = 'approved'
    OR auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
  );

-- Bookings Table RLS: Isolation by user and agency
CREATE POLICY "Passengers see own bookings" ON bookings
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Agencies see related bookings" ON bookings
  FOR SELECT
  USING (
    agency_id IN (
      SELECT id FROM agencies WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Admins see all bookings" ON bookings
  FOR SELECT
  USING (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
  );
```

---

## Part 6: Data Fetching Logic

### 6.1 Fetching Bookings by Role

```typescript
// Different queries based on user role

// Passenger - Get own bookings only
async function getPassengerBookings(userId: string) {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      agencies(agency_name),
      routes(source, destination),
      buses(bus_number, bus_type)
    `)
    .eq('user_id', userId)  // RLS enforces this
    .order('created_at', { ascending: false });

  return { data, error };
}

// Agency - Get own agency's bookings
async function getAgencyBookings(agencyId: number) {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      profiles(name, email, phone),
      buses(bus_number, bus_type),
      routes(source, destination)
    `)
    .eq('agency_id', agencyId)  // RLS enforces this
    .order('created_at', { ascending: false });

  return { data, error };
}

// Admin - Get all bookings with full details
async function getAllBookings() {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      profiles(name, email, phone, role),
      agencies(agency_name),
      buses(bus_number, bus_type),
      routes(source, destination)
    `)
    .order('created_at', { ascending: false });

  return { data, error };
}
```

---

## Part 7: Error Handling Pattern

```typescript
// Comprehensive error handling in auth operations

try {
  // Attempt operation
  const { data, error } = await supabase
    .from('some_table')
    .select('*');

  // Handle different error types
  if (error) {
    if (error.code === 'PGRST116') {
      // Table/column not found
      console.error('Invalid query:', error.message);
    } else if (error.code === '42P01') {
      // Permission denied (RLS violation)
      console.error('Permission denied:', error.message);
    } else if (error.status === 401) {
      // Unauthorized
      console.error('Auth required:', error.message);
      // Redirect to login
      navigate('/login');
    } else {
      // Generic error
      console.error('Error:', error.message);
    }
    throw error;
  }

  // Success - process data
  processData(data);
} catch (error) {
  // Handle unexpected errors
  console.error('Unexpected error:', error);
  showErrorNotification('Something went wrong');
}
```

---

## Summary: Logic Flow Diagram

```
User Opens App
    ↓
AuthProvider Checks Session
    ├─ If logged in → Fetch profile + agency
    └─ If logged out → Set user = null
    ↓
User Navigates to Route
    ↓
ProtectedRoute Checks Auth
    ├─ Not authenticated → Redirect to /login
    └─ Missing role → Redirect to /unauthorized
    ├─ Has required role → Render component
    ↓
Component Uses useAuth()
    ├─ Access user, profile, role
    ├─ Can call login, logout, register
    └─ Subscribe to auth changes
    ↓
User Performs Action
    ├─ Call authService method
    └─ Update Supabase DB
    ↓
RLS Policies Enforce Access
    ├─ Passenger sees own data only
    ├─ Agency sees own agency data only
    └─ Admin sees all data
    ↓
Context Updates
    └─ All components re-render with new state
```

This is the **complete code implementation** showing exactly how authentication flows through your application! 🚀
