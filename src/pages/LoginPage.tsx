import { useState } from "react";
import { Link } from "react-router-dom";
import { Bus, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import FormInput from "@/components/FormInput";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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
            <p className="text-sm text-muted-foreground">Sign in to access your bookings</p>
          </div>

          <div className="bg-card rounded-lg border border-border shadow-mmt p-6 space-y-5">
            <FormInput label="Email Address" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <FormInput label="Password" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-3.5 h-3.5 rounded border-border text-primary" />
                <span className="text-muted-foreground">Remember me</span>
              </label>
              <button className="text-primary font-semibold hover:underline">Forgot password?</button>
            </div>
            <Button className="w-full h-11 font-bold uppercase tracking-wide bg-primary text-primary-foreground hover:bg-primary-dark" onClick={() => window.location.href = "/search"}>
              Login
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            New to BusGo?{" "}
            <Link to="/register" className="text-primary font-bold hover:underline">
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;