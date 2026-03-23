import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import SeatGrid from "@/components/SeatGrid";
import { BoardingPointsSelector } from "@/components/BoardingPointsSelector";
import { TripScheduleSelector } from "@/components/TripScheduleSelector";
import { SeatPreferencesSelector } from "@/components/SeatPreferencesSelector";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Info, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { pricingService } from "@/services";

const SeatsPage = () => {
  const navigate = useNavigate();
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [occupancy, setOccupancy] = useState(25); // Current occupancy: 25 seats out of 40
  const [showBoardingPoints, setShowBoardingPoints] = useState(false);
  const pricePerSeat = 850;

  // Calculate dynamic price based on occupancy
  const totalRouteDistance = 350; // km
  const dynamicPrice = pricingService.calculatePrice({
    basePrice: pricePerSeat,
    occupancyPercentage: occupancy,
    daysUntilTrip: 2,
    dayOfWeek: new Date().getDay(),
    isFestivalPeriod: false,
    isWeekend: [0, 6].includes(new Date().getDay()),
    isHoliday: false,
  });

  const priceChange = dynamicPrice - pricePerSeat;
  const isDiscounted = priceChange < 0;

  const handleBoardingPointChange = (point: any) => {
    console.log("Boarding point selected:", point);
  };

  const handleDroppingPointChange = (point: any) => {
    console.log("Dropping point selected:", point);
  };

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

      <main className="container mx-auto px-4 py-6 max-w-6xl">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Trip Schedule Selector */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-lg border border-border shadow-mmt p-6"
          >
            <TripScheduleSelector
              from="Chennai"
              to="Bangalore"
              date={new Date().toISOString().split('T')[0]}
              onSelectTrip={(trip) => console.log("Trip selected:", trip)}
            />
          </motion.div>

          {/* Main Layout */}
          <div className="grid md:grid-cols-[1fr_320px] gap-6">
            {/* Seat layout and preferences */}
            <div className="space-y-4">
              <div className="bg-card rounded-lg border border-border shadow-mmt p-6">
                <h2 className="text-base font-bold text-foreground mb-4">Select Your Seats</h2>
                <SeatGrid onSelectionChange={setSelectedSeats} />
              </div>

              {/* Seat Preferences Selector */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <SeatPreferencesSelector
                  busType="sleeper"
                  onSave={(prefs) => console.log("Preferences saved:", prefs)}
                />
              </motion.div>

              {/* Boarding & Dropping Points Selector */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <BoardingPointsSelector
                  routeId={1}
                  onBoardingPointChange={handleBoardingPointChange}
                  onDroppingPointChange={handleDroppingPointChange}
                  basePrice={dynamicPrice}
                  totalRouteDistance={totalRouteDistance}
                />
              </motion.div>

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
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-foreground text-base">Booking Details</h2>
                {priceChange !== 0 && (
                  <Badge className={isDiscounted ? "bg-green-500" : "bg-orange-500"}>
                    <Zap className="w-3 h-3 mr-1" />
                    {isDiscounted ? `Save ${Math.abs(priceChange)}` : `Extra ${priceChange}`}
                  </Badge>
                )}
              </div>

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
                    <span className="text-muted-foreground">Base Price ({selectedSeats.length} × ₹{pricePerSeat})</span>
                    <span className="font-mono-data text-muted-foreground line-through">₹{selectedSeats.length * pricePerSeat}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Dynamic Price</span>
                    <span className={`font-mono-data font-bold ${isDiscounted ? "text-green-600" : "text-orange-600"}`}>
                      ₹{selectedSeats.length * dynamicPrice}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Occupancy: {occupancy}/40 seats</span>
                    <span>{Math.round((occupancy / 40) * 100)}% full</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Service Tax (5%)</span>
                    <span className="font-mono-data text-foreground">₹{Math.round(selectedSeats.length * dynamicPrice * 0.05)}</span>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex justify-between font-bold text-base">
                    <span className="text-foreground">Total Amount</span>
                    <span className="font-mono-data text-primary">₹{Math.round(selectedSeats.length * dynamicPrice * 1.05)}</span>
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
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default SeatsPage;