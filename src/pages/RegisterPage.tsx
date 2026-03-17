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
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center mx-auto">
            <Bus className="w-6 h-6 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Create account</h1>
          <p className="text-sm text-muted-foreground">Start booking buses with BusGo</p>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-card p-6 space-y-4">
          <FormInput label="Full Name" placeholder="John Doe" value={form.name} onChange={update("name")} />
          <FormInput label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={update("email")} />
          <FormInput label="Phone Number" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={update("phone")} />
          <FormInput label="Password" type="password" placeholder="••••••••" value={form.password} onChange={update("password")} />
          <FormInput label="Confirm Password" type="password" placeholder="••••••••" value={form.confirm} onChange={update("confirm")} />
          <Button className="w-full h-11 font-semibold" onClick={() => window.location.href = "/search"}>
            Create Account
          </Button>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="text-primary font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
