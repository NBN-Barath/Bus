import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Bus, AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isLoading, role } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setError("Please enter both email and password");
      return;
    }

    const result = await login(cleanEmail, cleanPassword);

    if (!result || !result.success) {
      setError(
        result?.error ||
          "Login failed. Check your email/password and verify email if your account is new."
      );
      return;
    }

    // Redirect based on role - will be handled by useAuth hook
    setTimeout(() => {
      switch (result.profile?.role) {
        case 'admin':
          navigate('/admin-dashboard');
          break;
        case 'agency':
          navigate('/agency-dashboard');
          break;
        default:
          navigate('/home');
      }
    }, 500);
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
            Book Bus Tickets<br />Anytime, Anywhere
          </h2>
          <p className="text-primary-foreground/60 text-sm leading-relaxed">
            Access 500+ routes, lowest fares, and instant booking with live seat selection. Travel smart with BusGo.
          </p>
          <div className="flex gap-6 text-primary-foreground/50 text-xs font-medium">
            <span>✓ Instant confirmation</span>
            <span>✓ 24/7 support</span>
            <span>✓ Easy refunds</span>
          </div>
        </div>
      </div>

      {/* Right login form */}
      <div className="flex-1 flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm space-y-6">
          <div className="lg:hidden flex items-center gap-2.5 justify-center mb-4">
            <div className="w-10 h-10 rounded-full mmt-gradient flex items-center justify-center">
              <Bus className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-extrabold text-foreground">BusGo</span>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-foreground">Welcome Back</h1>
            <p className="text-sm text-muted-foreground">Sign in to access your bookings and account</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-card rounded-lg border border-border shadow-mmt p-6 space-y-5">
            {error && (
              <div className="flex gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-border text-primary"
                />
                <span className="text-muted-foreground">Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => navigate('/forgot-password')}
                className="text-primary font-semibold hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 font-bold uppercase tracking-wide bg-primary text-primary-foreground hover:bg-primary-dark gap-2"
            >
              {isLoading ? 'Logging In...' : 'Login'}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            New to BusGo?{" "}
            <button
              onClick={() => navigate('/register')}
              className="text-primary font-bold hover:underline"
            >
              Create an Account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;