import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import BusCard from "@/components/BusCard";
import RouteCard from "@/components/RouteCard";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const directBuses = [
  { name: "KPN Travels", type: "AC Sleeper", departure: "22:00", arrival: "06:00", duration: "8h", seats: 12, price: 850 },
  { name: "SRS Travels", type: "AC Seater", departure: "21:30", arrival: "05:30", duration: "8h", seats: 4, price: 650 },
  { name: "Parveen Travels", type: "Non-AC Seater", departure: "20:00", arrival: "05:00", duration: "9h", seats: 22, price: 450 },
  { name: "Greenline Travels", type: "AC Sleeper", departure: "23:00", arrival: "07:00", duration: "8h", seats: 8, price: 900 },
];

const multiRoutes = [
  {
    segments: [
      { busName: "KPN Travels", from: "Chennai", to: "Salem", departure: "18:00", arrival: "23:00" },
      { busName: "SRS Travels", from: "Salem", to: "Pollachi", departure: "00:15", arrival: "03:30" },
    ],
    transferCity: "Salem",
    layover: "1h 15m",
    totalTime: "9h 30m",
    totalPrice: 720,
  },
  {
    segments: [
      { busName: "Parveen Travels", from: "Chennai", to: "Trichy", departure: "19:00", arrival: "00:30" },
      { busName: "Greenline Travels", from: "Trichy", to: "Pollachi", departure: "02:00", arrival: "05:00" },
    ],
    transferCity: "Trichy",
    layover: "1h 30m",
    totalTime: "10h",
    totalPrice: 680,
  },
];

const filterOptions = ["AC", "Non-AC", "Sleeper", "Seater"];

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
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
              Chennai <ArrowRight className="w-4 h-4 text-muted-foreground" /> Bangalore
            </h1>
            <p className="text-sm text-muted-foreground">Mar 18, 2026 · {directBuses.length} buses found</p>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            {filterOptions.map((f) => (
              <button
                key={f}
                onClick={() => toggleFilter(f)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  activeFilters.includes(f)
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:border-foreground/20"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Direct buses */}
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
        </div>

        {/* Multi-bus toggle */}
        <div className="mt-10 space-y-4">
          <Button variant="outline" className="w-full gap-2" onClick={() => setShowMulti(!showMulti)}>
            {showMulti ? "Hide" : "Show"} Connected Journeys
            <Badge variant="secondary">{multiRoutes.length} options</Badge>
          </Button>

          {showMulti && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                No direct bus? These connected routes get you there.
              </p>
              {multiRoutes.map((route, i) => (
                <RouteCard key={i} option={i + 1} {...route} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ResultsPage;
