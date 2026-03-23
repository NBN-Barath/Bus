import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, ArrowRight, Bus } from 'lucide-react';
import { UserRole } from '@/services/authService';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'passenger' as UserRole,
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (formData.phone.length < 10) newErrors.phone = 'Phone must be at least 10 digits';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    if (!validateForm()) return;

    const result = await register(
      formData.email,
      formData.password,
      formData.name,
      formData.phone,
      formData.role
    );

    if (result.success && result.requiresEmailConfirmation) {
      setSuccessMessage(
        result.message ||
          'Account created. Please verify your email, then login.'
      );
      return;
    }

    if (result.success) {
      // Redirect based on role
      switch (formData.role) {
        case 'admin':
          navigate('/admin-dashboard');
          break;
        case 'agency':
          navigate('/agency-dashboard');
          break;
        default:
          navigate('/home');
      }
    } else {
      setServerError(result.error || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 mmt-gradient items-center justify-center p-12">
        <div className="max-w-md space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary-foreground/10 border border-primary-foreground/20 flex items-center justify-center">
              <Bus className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-extrabold text-primary-foreground">BusGo</span>
          </div>
          <h2 className="text-3xl font-extrabold text-primary-foreground leading-tight">
            Join thousands of Smart Travellers & Agencies
          </h2>
          <p className="text-primary-foreground/60 text-sm leading-relaxed">
            Create a free account as a passenger, travel agency, or bus operator. Book tickets, manage routes, and grow your business.
          </p>
          <div className="space-y-2 text-sm text-primary-foreground/80">
            <p>✓ Easy ticket booking & management</p>
            <p>✓ Real-time tracking & notifications</p>
            <p>✓ Secure payments</p>
            <p>✓ 24/7 customer support</p>
          </div>
        </div>
      </div>

      {/* Right register form */}
      <div className="flex-1 flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm space-y-6">
          <div className="lg:hidden flex items-center gap-2.5 justify-center mb-4">
            <div className="w-10 h-10 rounded-full mmt-gradient flex items-center justify-center">
              <Bus className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-extrabold text-foreground">BusGo</span>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-foreground">Create Account</h1>
            <p className="text-sm text-muted-foreground">Start your journey with BusGo</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-card rounded-lg border border-border shadow-mmt p-6 space-y-4">
            {successMessage && (
              <div className="flex gap-2 p-3 rounded-lg bg-green-50 border border-green-200">
                <p className="text-sm text-green-800">{successMessage}</p>
              </div>
            )}

            {serverError && (
              <div className="flex gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{serverError}</p>
              </div>
            )}

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={errors.email ? 'border-red-500' : ''}
              />
              {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+91-9876543210"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={errors.phone ? 'border-red-500' : ''}
              />
              {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className={errors.password ? 'border-red-500' : ''}
              />
              {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password *</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className={errors.confirmPassword ? 'border-red-500' : ''}
              />
              {errors.confirmPassword && (
                <p className="text-xs text-red-600">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Role Selection */}
            <div className="space-y-3 py-4 border-t border-b">
              <Label className="text-base font-semibold">I am registering as *</Label>
              <RadioGroup value={formData.role} onValueChange={(value: any) => setFormData({ ...formData, role: value })}>
                <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                  <RadioGroupItem value="passenger" id="passenger" />
                  <Label htmlFor="passenger" className="flex-1 cursor-pointer">
                    <p className="font-medium">Passenger</p>
                    <p className="text-xs text-muted-foreground">
                      Search and book bus tickets
                    </p>
                  </Label>
                </div>

                <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                  <RadioGroupItem value="agency" id="agency" />
                  <Label htmlFor="agency" className="flex-1 cursor-pointer">
                    <p className="font-medium">Travel Agency</p>
                    <p className="text-xs text-muted-foreground">
                      Manage buses, routes, and bookings
                    </p>
                  </Label>
                </div>
              </RadioGroup>
              <p className="text-xs text-muted-foreground">
                * Admin accounts are created by invitation only
              </p>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 font-bold uppercase tracking-wide bg-primary text-primary-foreground hover:bg-primary-dark gap-2"
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="font-bold text-primary hover:underline"
            >
              Login here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;