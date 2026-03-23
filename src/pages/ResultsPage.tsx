import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import BusCard from "@/components/BusCard";
import RouteCard from "@/components/RouteCard";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Filter, SlidersHorizontal, ArrowUpDown, Bus as BusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const directBuses = [
  { name: "KPN Travels", type: "AC Sleeper", departure: "22:00", arrival: "06:00", duration: "8h", seats: 12, price: 850, rating: 4.5 },
  { name: "SRS Travels", type: "AC Seater", departure: "21:30", arrival: "05:30", duration: "8h", seats: 4, price: 650, rating: 4.1 },
  { name: "Parveen Travels", type: "Non-AC Seater", departure: "20:00", arrival: "05:00", duration: "9h", seats: 22, price: 450, rating: 3.8 },
  { name: "Greenline Travels", type: "AC Sleeper", departure: "23:00", arrival: "07:00", duration: "8h", seats: 8, price: 900, rating: 4.7 },
];

const multiRoutes = [
  {
    segments: [
      { busName: "KPN Travels", from: "Chennai", to: "Salem", departure: "18:00", arrival: "23:00" },
      { busName: "SRS Travels", from: "Salem", to: "Bangalore", departure: "00:15", arrival: "04:30" },
    ],
    transferCity: "Salem",
    layover: "1h 15m",
    totalTime: "10h 30m",
    totalPrice: 720,
  },
  {
    segments: [
      { busName: "Parveen Travels", from: "Chennai", to: "Trichy", departure: "19:00", arrival: "00:30" },
      { busName: "Greenline Travels", from: "Trichy", to: "Bangalore", departure: "02:00", arrival: "06:00" },
    ],
    transferCity: "Trichy",
    layover: "1h 30m",
    totalTime: "11h",
    totalPrice: 680,
  },
];

const filterOptions = ["AC", "Non-AC", "Sleeper", "Seater"];
const sortOptions = ["Price: Low to High", "Price: High to Low", "Departure", "Rating"];

const ResultsPage = () => {
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [showMulti, setShowMulti] = useState(false);

  const toggleFilter = (f: string) => {
    setActiveFilters((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  };

  const filteredBuses = activeFilters.length === 0
    ? directBuses
    : directBuses.filter((b) => activeFilters.some((f) => b.type.includes(f)));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Route header bar */}
      <div className="mmt-gradient py-4 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-primary-foreground flex items-center gap-2">
                Chennai <ArrowRight className="w-4 h-4 text-primary-foreground/60" /> Bangalore
              </h1>
              <p className="text-xs text-primary-foreground/60 font-medium">Mar 18, 2026 · {directBuses.length} buses found</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 font-semibold text-xs"
            >
              Modify Search
            </Button>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
          {/* Sidebar filters */}
          <aside className="space-y-4">
            <div className="bg-card rounded-lg border border-border shadow-mmt p-4 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Bus Type</p>
                {filterOptions.map((f) => (
                  <label key={f} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={activeFilters.includes(f)}
                      onChange={() => toggleFilter(f)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                    />
                    <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{f}</span>
                  </label>
                ))}
              </div>

              <div className="border-t border-border pt-3 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sort By</p>
                {sortOptions.map((s) => (
                  <button key={s} className="w-full text-left text-sm text-muted-foreground hover:text-primary hover:bg-primary/5 px-2 py-1.5 rounded transition-colors">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Bus list */}
          <div className="space-y-3">
            {filteredBuses.map((bus, i) => (
              <motion.div
                key={bus.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <BusCard {...bus} />
              </motion.div>
            ))}

            {/* Multi-bus section */}
            <div className="mt-8 space-y-4">
              <button
                onClick={() => setShowMulti(!showMulti)}
                className="w-full flex items-center justify-between bg-primary/5 border border-primary/20 rounded-lg px-5 py-3.5 hover:bg-primary/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <BusIcon className="w-5 h-5 text-primary" />
                  <div className="text-left">
                    <p className="text-sm font-bold text-foreground">Connected Journeys</p>
                    <p className="text-xs text-muted-foreground">No direct bus? Try multi-stop routes</p>
                  </div>
                </div>
                <Badge className="bg-primary text-primary-foreground font-bold">{multiRoutes.length} options</Badge>
              </button>

              {showMulti && (
                <div className="space-y-4">
                  {multiRoutes.map((route, i) => (
                    <RouteCard key={i} option={i + 1} {...route} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ResultsPage;