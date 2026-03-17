import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const BookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { seats?: string[]; total?: number } | null;
  const seats = state?.seats || ["3B", "3C"];
  const total = state?.total || 1700;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-16 max-w-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="bg-card rounded-2xl border border-border shadow-elevated p-8 space-y-6 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-foreground">Booking Confirmed!</h1>
            <p className="text-sm text-muted-foreground">Your tickets have been booked successfully</p>
          </div>

          <div className="bg-secondary/50 rounded-xl p-5 space-y-3 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Bus</span>
              <span className="font-medium text-foreground">KPN Travels</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Route</span>
              <span className="font-medium text-foreground flex items-center gap-1">
                Chennai <ArrowRight className="w-3 h-3" /> Bangalore
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date</span>
              <span className="font-mono-data text-foreground">Mar 18, 2026</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Seats</span>
              <span className="font-mono-data text-foreground">{seats.join(", ")}</span>
            </div>
            <div className="h-px bg-border" />
            <div className="flex justify-between font-semibold">
              <span className="text-foreground">Total Fare</span>
              <span className="font-mono-data text-foreground">₹{total}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => navigate("/dashboard")}>
              My Trips
            </Button>
            <Button className="flex-1" onClick={() => navigate("/search")}>
              Book Another
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default BookingPage;
