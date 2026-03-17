import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import SeatGrid from "@/components/SeatGrid";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Info } from "lucide-react";

const SeatsPage = () => {
  const navigate = useNavigate();
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const pricePerSeat = 850;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Route header */}
      <div className="mmt-gradient py-3 px-4">
        <div className="container mx-auto max-w-5xl">
          <p className="text-sm font-bold text-primary-foreground flex items-center gap-2">
            Chennai <ArrowRight className="w-3 h-3 text-primary-foreground/60" /> Bangalore
            <span className="text-primary-foreground/50 font-normal">• KPN Travels • AC Sleeper</span>
          </p>
        </div>
      </div>

      <main className="container mx-auto px-4 py-6 max-w-5xl">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-[1fr_320px] gap-6">
          {/* Seat layout */}
          <div className="space-y-4">
            <div className="bg-card rounded-lg border border-border shadow-mmt p-6">
              <h2 className="text-base font-bold text-foreground mb-4">Select Your Seats</h2>
              <SeatGrid onSelectionChange={setSelectedSeats} />
            </div>

            {/* Info box */}
            <div className="flex items-start gap-3 bg-primary/5 border border-primary/20 rounded-lg p-4">
              <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="text-xs text-muted-foreground space-y-1">
                <p className="font-semibold text-foreground">Boarding & Dropping Policy</p>
                <p>Boarding point: Koyambedu Bus Stand, Chennai at 22:00</p>
                <p>Dropping point: Majestic Bus Station, Bangalore at 06:00</p>
              </div>
            </div>
          </div>

          {/* Booking summary */}
          <div className="md:sticky md:top-24 h-fit space-y-4">
            <div className="bg-card rounded-lg border border-border shadow-mmt p-5 space-y-4">
              <h2 className="font-bold text-foreground text-base">Booking Details</h2>

              {selectedSeats.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-sm text-muted-foreground">Click on available seats to proceed</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Selected Seats</span>
                    <span className="font-bold text-foreground">{selectedSeats.join(", ")}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Fare ({selectedSeats.length} × ₹{pricePerSeat})</span>
                    <span className="font-mono-data text-foreground">₹{selectedSeats.length * pricePerSeat}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Service Tax</span>
                    <span className="font-mono-data text-foreground">₹{Math.round(selectedSeats.length * pricePerSeat * 0.05)}</span>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex justify-between font-bold text-base">
                    <span className="text-foreground">Total Amount</span>
                    <span className="font-mono-data text-primary">₹{Math.round(selectedSeats.length * pricePerSeat * 1.05)}</span>
                  </div>
                </div>
              )}

              <Button
                className="w-full h-12 font-bold text-sm uppercase tracking-wide bg-accent text-accent-foreground hover:bg-accent/90"
                disabled={selectedSeats.length === 0}
                onClick={() => navigate("/booking", { state: { seats: selectedSeats, total: Math.round(selectedSeats.length * pricePerSeat * 1.05) } })}
              >
                Proceed to Book
              </Button>

              <div className="flex items-center gap-2 justify-center text-xs text-muted-foreground">
                <Shield className="w-3.5 h-3.5 text-success" />
                <span>Safe & Secure Payment</span>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default SeatsPage;