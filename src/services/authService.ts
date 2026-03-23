import { supabase } from '@/lib/supabase-client';

export type UserRole = 'passenger' | 'agency' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
}

export interface Agency {
  id: number;
  user_id: string;
  agency_name: string;
  registration_number?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  created_at: string;
}

class AuthService {
  /**
   * Register new user with role selection
   */
  async registerUser(
    email: string,
    password: string,
    name: string,
    phone: string,
    role: UserRole = 'passenger'
  ) {
    try {
      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            phone,
            role,
          },
        },
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('User creation failed');

      const requiresEmailConfirmation = !authData.session;

      // If email confirmation is required, there is no authenticated session yet.
      // Defer profile/agency insertion until first successful login.
      if (requiresEmailConfirmation) {
        return {
          success: true,
          user: authData.user,
          requiresEmailConfirmation: true,
          message: 'Registration successful. Please verify your email before logging in.',
        };
      }

      // Create profile
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: authData.user.id,
          name,
          email,
          phone,
          role,
          is_active: true,
        });

      if (profileError) throw profileError;

      // If agency, create agency record
      if (role === 'agency') {
        const { error: agencyError } = await supabase
          .from('agencies')
          .upsert({
            user_id: authData.user.id,
            agency_name: name,
            phone,
            email,
            status: 'pending', // Agencies need admin approval
          }, { onConflict: 'user_id' });

        if (agencyError) throw agencyError;
      }

      return {
        success: true,
        user: authData.user,
        requiresEmailConfirmation: false,
      };
    } catch (error: any) {
      console.error('Registration error:', error.message);

      const rawMessage = (error?.message || '').toLowerCase();
      const rawCode = (error?.code || '').toLowerCase();
      const status = Number(error?.status || error?.statusCode || 0);

      if (
        status === 429 ||
        rawCode === 'over_request_rate_limit' ||
        rawMessage.includes('rate limit') ||
        rawMessage.includes('too many requests')
      ) {
        return {
          success: false,
          error: 'Too many signup attempts. Please wait 1-2 minutes and try again.',
        };
      }

      if (rawMessage.includes('user already registered') || rawCode === 'user_already_exists') {
        return {
          success: false,
          error: 'This email is already registered. Please login instead.',
        };
      }

      if (rawMessage.includes('invalid email')) {
        return {
          success: false,
          error: 'Please enter a valid email address.',
        };
      }

      if (rawMessage.includes('password')) {
        return {
          success: false,
          error: 'Password does not meet requirements. Use at least 6 characters.',
        };
      }

      return { success: false, error: error?.message || 'Registration failed. Please try again.' };
    }
  }

  /**
   * Login user and return profile with role
   */
  async loginUser(email: string, password: string) {
    try {
      // Ensure login is validated against fresh credentials, not a stale cached session.
      await supabase.auth.signOut();

      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Login failed');

      const metadata = authData.user.user_metadata || {};
      const fallbackName = metadata.name || authData.user.email?.split('@')[0] || 'User';
      const fallbackPhone = metadata.phone || null;
      const fallbackRole: UserRole =
        metadata.role === 'agency' || metadata.role === 'admin' || metadata.role === 'passenger'
          ? metadata.role
          : 'passenger';

      const fallbackProfile: UserProfile = {
        id: authData.user.id,
        name: fallbackName,
        email: authData.user.email || email,
        phone: fallbackPhone,
        role: fallbackRole,
        is_active: true,
        created_at: new Date().toISOString(),
      };

      // Fetch user profile to get role
      let { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .maybeSingle();

      // Recover from legacy data where auth user exists but profile row is missing.
      if (!profile) {
        const { error: createProfileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            name: fallbackName,
            email: authData.user.email,
            phone: fallbackPhone,
            role: fallbackRole,
            is_active: true,
          });

        if (createProfileError) {
          console.warn(`Profile creation skipped during login: ${createProfileError.message}`);
          profile = fallbackProfile;
          profileError = null;
        } else {
          const profileResult = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authData.user.id)
            .single();

          profile = profileResult.data;
          profileError = profileResult.error;
        }
      }

      if (profileError || !profile) {
        console.warn('Using fallback profile due to profile fetch error during login');
        profile = fallbackProfile;
      }

      // If agency, fetch agency details
      let agency = null;
      if (profile.role === 'agency') {
        const { data: agencyData } = await supabase
          .from('agencies')
          .select('*')
          .eq('user_id', authData.user.id)
          .single();
        agency = agencyData;
      }

      return { 
        success: true, 
        user: authData.user, 
        profile,
        agency 
      };
    } catch (error: any) {
      console.error('Login error:', error.message);

      const rawMessage = (error?.message || '').toLowerCase();
      const rawCode = (error?.code || '').toLowerCase();

      if (
        rawMessage.includes('email not confirmed') ||
        rawMessage.includes('email not verified') ||
        rawCode === 'email_not_confirmed' ||
        rawCode === 'email_not_verified'
      ) {
        return {
          success: false,
          error: 'Email not confirmed. Please verify your email from inbox, then login.',
        };
      }

      if (
        rawMessage.includes('invalid login credentials') ||
        rawMessage.includes('invalid email or password') ||
        rawCode === 'invalid_grant'
      ) {
        return {
          success: false,
          error:
            'Invalid email or password. If you just registered, confirm your email first and then login.',
        };
      }

      if (rawMessage.includes('too many requests') || rawCode === 'over_request_rate_limit') {
        return {
          success: false,
          error: 'Too many login attempts. Please wait a minute and try again.',
        };
      }

      return {
        success: false,
        error: error?.message || 'Login failed. Please try again.',
      };
    }
  }

  /**
   * Logout user
   */
  async logoutUser() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      console.error('Logout error:', error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get current user session
   */
  async getCurrentUser() {
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      return data.user;
    } catch (error: any) {
      // Avoid noisy console errors for unauthenticated visitors on public pages.
      const msg = (error?.message || '').toLowerCase();
      if (!msg.includes('auth session missing')) {
        console.error('Get current user error:', error.message);
      }
      return null;
    }
  }

  /**
   * Get user profile by ID
   */
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Get user profile error:', error.message);
      return null;
    }
  }

  /**
   * Get agency details by user ID
   */
  async getAgencyByUserId(userId: string): Promise<Agency | null> {
    try {
      const { data, error } = await supabase
        .from('agencies')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Get agency error:', error.message);
      return null;
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, updates: Partial<UserProfile>) {
    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId);

      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      console.error('Update profile error:', error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get all pending agencies (for admin approval)
   */
  async getPendingAgencies(): Promise<Agency[]> {
    try {
      const { data, error } = await supabase
        .from('agencies')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Get pending agencies error:', error.message);
      return [];
    }
  }

  /**
   * Approve agency (admin only)
   */
  async approveAgency(agencyId: number, adminId: string) {
    try {
      const { error } = await supabase
        .from('agencies')
        .update({
          status: 'approved',
          approved_by: adminId,
          approval_date: new Date().toISOString(),
        })
        .eq('id', agencyId);

      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      console.error('Approve agency error:', error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Reject agency (admin only)
   */
  async rejectAgency(agencyId: number, reason: string, adminId: string) {
    try {
      const { error } = await supabase
        .from('agencies')
        .update({
          status: 'rejected',
          rejection_reason: reason,
          approved_by: adminId,
          approval_date: new Date().toISOString(),
        })
        .eq('id', agencyId);

      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      console.error('Reject agency error:', error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get all approved agencies
   */
  async getApprovedAgencies(): Promise<Agency[]> {
    try {
      const { data, error } = await supabase
        .from('agencies')
        .select('*')
        .eq('status', 'approved')
        .order('agency_name', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Get approved agencies error:', error.message);
      return [];
    }
  }

  /**
   * Subscribe to auth state changes
   */
  onAuthStateChange(callback: (user: any) => void) {
    return supabase.auth.onAuthStateChange((_event, session) => {
      callback(session?.user || null);
    });
  }

  /**
   * Check if user is admin
   */
  async isAdmin(userId: string): Promise<boolean> {
    try {
      const profile = await this.getUserProfile(userId);
      return profile?.role === 'admin';
    } catch (error) {
      return false;
    }
  }

  /**
   * Check if user is agency owner
   */
  async isAgency(userId: string): Promise<boolean> {
    try {
      const profile = await this.getUserProfile(userId);
      return profile?.role === 'agency';
    } catch (error) {
      return false;
    }
  }

  /**
   * Check if user is passenger
   */
  async isPassenger(userId: string): Promise<boolean> {
    try {
      const profile = await this.getUserProfile(userId);
      return profile?.role === 'passenger';
    } catch (error) {
      return false;
    }
  }
}

export const authService = new AuthService();
