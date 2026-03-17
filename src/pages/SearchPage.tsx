import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Calendar, Search, ArrowRightLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComp } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import Navbar from "@/components/Navbar";

const cities = ["Chennai", "Bangalore", "Coimbatore", "Madurai", "Salem", "Trichy", "Pollachi", "Pondicherry"];

const SearchPage = () => {
  const navigate = useNavigate();
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState<Date | undefined>(new Date());

  const swap = () => {
    setSource(destination);
    setDestination(source);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-20 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl mx-auto text-center space-y-8"
        >
          <div className="space-y-3">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground text-balance">
              Where are we going today?
            </h1>
            <p className="text-muted-foreground text-lg">
              Find and book bus tickets across 500+ routes
            </p>
          </div>

          {/* Search pill */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-2xl border border-border shadow-elevated p-3 sm:p-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_1fr_auto] gap-3 items-end">
              {/* From */}
              <div className="space-y-1.5 text-left">
                <label className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> From
                </label>
                <Select value={source} onValueChange={setSource}>
                  <SelectTrigger className="h-11 border-0 bg-secondary/50 font-medium">
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Swap */}
              <Button variant="ghost" size="icon" onClick={swap} className="text-muted-foreground hover:text-foreground self-end h-11">
                <ArrowRightLeft className="w-4 h-4" />
              </Button>

              {/* To */}
              <div className="space-y-1.5 text-left">
                <label className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> To
                </label>
                <Select value={destination} onValueChange={setDestination}>
                  <SelectTrigger className="h-11 border-0 bg-secondary/50 font-medium">
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date */}
              <div className="space-y-1.5 text-left">
                <label className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Date
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" className={cn("h-11 w-full justify-start font-medium bg-secondary/50 border-0", !date && "text-muted-foreground")}>
                      {date ? format(date, "MMM dd, yyyy") : "Pick date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComp mode="single" selected={date} onSelect={setDate} initialFocus className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Search */}
              <Button className="h-11 px-6 font-semibold gap-2" onClick={() => navigate("/results")}>
                <Search className="w-4 h-4" />
                Search
              </Button>
            </div>
          </motion.div>

          {/* Popular routes */}
          <div className="pt-8 space-y-3">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Popular routes</p>
            <div className="flex flex-wrap justify-center gap-2">
              {["Chennai → Bangalore", "Chennai → Coimbatore", "Madurai → Chennai", "Salem → Pollachi"].map((r) => (
                <button
                  key={r}
                  className="px-4 py-2 rounded-full border border-border bg-card text-sm text-foreground hover:shadow-soft transition-shadow"
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default SearchPage;
