import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, ArrowRight, Download, Share2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { PassengerManager } from "@/components/PassengerManager";
import { RatingsReviews } from "@/components/RatingsReviews";

const BookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { seats?: string[]; total?: number } | null;
  const seats = state?.seats || ["3B", "3C"];
  const total = state?.total || 1700;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-12 max-w-3xl space-y-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="bg-card rounded-lg border border-border shadow-elevated overflow-hidden"
        >
          {/* Success header */}
          <div className="mmt-gradient p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-primary-foreground/20 flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-extrabold text-primary-foreground">Booking Confirmed!</h1>
            <p className="text-xs text-primary-foreground/70 mt-1 font-medium">Booking ID: BG-2026031801</p>
          </div>

          {/* Ticket details */}
          <div className="p-6 space-y-4">
            <div className="space-y-3 text-sm">
              {[
                { label: "Bus Operator", value: "KPN Travels" },
                { label: "Bus Type", value: "AC Sleeper" },
              ].map((item) => (
                <div key={item.label} className="flex justify-between">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-semibold text-foreground">{item.value}</span>
                </div>
              ))}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Route</span>
                <span className="font-semibold text-foreground flex items-center gap-1">
                  Chennai <ArrowRight className="w-3 h-3" /> Bangalore
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Travel Date</span>
                <span className="font-mono-data font-semibold text-foreground">18 Mar 2026</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Departure</span>
                <span className="font-mono-data font-semibold text-foreground">22:00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Seat(s)</span>
                <span className="font-mono-data font-bold text-primary">{seats.join(", ")}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex justify-between text-base font-bold">
                <span className="text-foreground">Total Paid</span>
                <span className="font-mono-data text-success">₹{total}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button variant="outline" size="sm" className="flex-1 gap-2 font-semibold">
                <Download className="w-4 h-4" /> Download
              </Button>
              <Button variant="outline" size="sm" className="flex-1 gap-2 font-semibold">
                <Share2 className="w-4 h-4" /> Share
              </Button>
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1 font-bold" onClick={() => navigate("/dashboard")}>
                My Trips
              </Button>
              <Button className="flex-1 font-bold bg-primary text-primary-foreground hover:bg-primary-dark" onClick={() => navigate("/search")}>
                Book Another
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Passenger Manager */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <PassengerManager
            onPassengerSelect={(p) => console.log("Passenger selected:", p)}
            onSavePassenger={(p) => console.log("Passenger saved:", p)}
            onDeletePassenger={(id) => console.log("Passenger deleted:", id)}
          />
        </motion.div>

        {/* Ratings & Reviews */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <RatingsReviews
            busId="BUS-001"
            busName="KPN Travels - AC Sleeper"
            onSubmitRating={(rating) => console.log("Rating submitted:", rating)}
          />
        </motion.div>
      </main>
    </div>
  );
};

export default BookingPage;