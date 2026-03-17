import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import SeatGrid from "@/components/SeatGrid";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const SeatsPage = () => {
  const navigate = useNavigate();
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const pricePerSeat = 850;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-[1fr_320px] gap-8">
          {/* Bus info + seats */}
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-bold text-foreground">KPN Travels</h1>
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                Chennai <ArrowRight className="w-3 h-3" /> Bangalore · AC Sleeper
              </p>
            </div>

            <div className="bg-card rounded-2xl border border-border shadow-card p-6">
              <SeatGrid onSelectionChange={setSelectedSeats} />
            </div>
          </div>

          {/* Booking summary */}
          <div className="md:sticky md:top-24 h-fit">
            <div className="bg-card rounded-2xl border border-border shadow-card p-6 space-y-5">
              <h2 className="font-semibold text-foreground">Booking Summary</h2>

              {selectedSeats.length === 0 ? (
                <p className="text-sm text-muted-foreground">Select seats to continue</p>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Seats</span>
                    <span className="font-mono-data font-medium text-foreground">{selectedSeats.join(", ")}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Price per seat</span>
                    <span className="font-mono-data text-foreground">₹{pricePerSeat}</span>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex justify-between font-semibold">
                    <span className="text-foreground">Total</span>
                    <span className="font-mono-data text-foreground">₹{selectedSeats.length * pricePerSeat}</span>
                  </div>
                </div>
              )}

              <Button
                className="w-full h-11 font-semibold"
                disabled={selectedSeats.length === 0}
                onClick={() => navigate("/booking", { state: { seats: selectedSeats, total: selectedSeats.length * pricePerSeat } })}
              >
                Confirm Booking
              </Button>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default SeatsPage;
