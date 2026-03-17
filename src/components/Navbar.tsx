import { Link, useLocation } from "react-router-dom";
import { Bus, User, LayoutDashboard, LogOut, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  const location = useLocation();
  const [isLoggedIn] = useState(true);

  return (
    <nav className="sticky top-0 z-50 mmt-gradient shadow-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-full bg-primary-foreground/10 border border-primary-foreground/20 flex items-center justify-center">
            <Bus className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-extrabold tracking-tight text-primary-foreground leading-none">
              BusGo
            </span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-primary-foreground/60 font-medium">
              Travel smart
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1">
          {isLoggedIn ? (
            <>
              <Link to="/dashboard">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline text-xs font-semibold">My Trips</span>
                </Button>
              </Link>
              <Link to="/admin">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden sm:inline text-xs font-semibold">Admin</span>
                </Button>
              </Link>
              <Link to="/login">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline text-xs font-semibold">Logout</span>
                </Button>
              </Link>
            </>
          ) : (
            <Link to="/login">
              <Button size="sm" className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 font-bold text-xs">
                Login or Create Account
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;