import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService, UserRole, UserProfile, Agency } from '@/services/authService';

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  agency: Agency | null;
  role: UserRole | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<any>;
  register: (email: string, password: string, name: string, phone: string, role: UserRole) => Promise<any>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [agency, setAgency] = useState<Agency | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const buildFallbackProfile = (authUser: any): UserProfile => {
    const metadata = authUser?.user_metadata || {};
    const fallbackRole: UserRole =
      metadata.role === 'agency' || metadata.role === 'admin' || metadata.role === 'passenger'
        ? metadata.role
        : 'passenger';

    return {
      id: authUser.id,
      name: metadata.name || authUser.email?.split('@')[0] || 'User',
      email: authUser.email || '',
      phone: metadata.phone || undefined,
      role: fallbackRole,
      is_active: true,
      created_at: new Date().toISOString(),
    };
  };

  // Check current session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const currentUser = await authService.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          const userProfile =
            (await authService.getUserProfile(currentUser.id)) || buildFallbackProfile(currentUser);
          setProfile(userProfile);

          // Fetch agency if user is agency
          if (userProfile?.role === 'agency') {
            const agencyData = await authService.getAgencyByUserId(currentUser.id);
            setAgency(agencyData);
          }
        }
      } catch (error) {
        console.error('Session check error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();

    // Subscribe to auth changes
    const { data: authListener } = authService.onAuthStateChange(async (authUser) => {
      if (authUser) {
        setUser(authUser);
        const userProfile =
          (await authService.getUserProfile(authUser.id)) || buildFallbackProfile(authUser);
        setProfile(userProfile);

        if (userProfile?.role === 'agency') {
          const agencyData = await authService.getAgencyByUserId(authUser.id);
          setAgency(agencyData);
        }
      } else {
        setUser(null);
        setProfile(null);
        setAgency(null);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const result = await authService.loginUser(email, password);
      if (result.success) {
        setUser(result.user);
        setProfile(result.profile);
        setAgency(result.agency || null);
      }
      return result;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string, phone: string, role: UserRole) => {
    setIsLoading(true);
    try {
      const result = await authService.registerUser(email, password, name, phone, role);
      if (result.success) {
        if (result.requiresEmailConfirmation) {
          return result;
        }

        // Auto-login after registration
        return await login(email, password);
      }
      return result;
    } finally {
      setIsLoading(false);
    }
  };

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

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const result = await authService.updateProfile(user.id, updates);
    if (result.success) {
      const updated = await authService.getUserProfile(user.id);
      setProfile(updated);
    }
  };

  const value: AuthContextType = {
    user,
    profile,
    agency,
    role: profile?.role || null,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
