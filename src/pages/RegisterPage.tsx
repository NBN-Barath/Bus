import { useState } from "react";
import { Link } from "react-router-dom";
import { Bus } from "lucide-react";
import { Button } from "@/components/ui/button";
import FormInput from "@/components/FormInput";

const RegisterPage = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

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
            Join Thousands of<br />Smart Travellers
          </h2>
          <p className="text-primary-foreground/60 text-sm leading-relaxed">
            Create your free account and start booking bus tickets at the lowest prices across 500+ routes in India.
          </p>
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

          <div className="bg-card rounded-lg border border-border shadow-mmt p-6 space-y-4">
            <FormInput label="Full Name" placeholder="Enter your name" value={form.name} onChange={update("name")} />
            <FormInput label="Email Address" type="email" placeholder="you@example.com" value={form.email} onChange={update("email")} />
            <FormInput label="Mobile Number" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={update("phone")} />
            <FormInput label="Password" type="password" placeholder="Create a password" value={form.password} onChange={update("password")} />
            <FormInput label="Confirm Password" type="password" placeholder="Re-enter password" value={form.confirm} onChange={update("confirm")} />
            <Button className="w-full h-11 font-bold uppercase tracking-wide bg-primary text-primary-foreground hover:bg-primary-dark" onClick={() => window.location.href = "/search"}>
              Register
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-bold hover:underline">
              Login Here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;