import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Calendar, Search, ArrowRightLeft, Bus, Shield, Headphones, CreditCard, Star, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComp } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import Navbar from "@/components/Navbar";

const cities = ["Chennai", "Bangalore", "Coimbatore", "Madurai", "Salem", "Trichy", "Pollachi", "Pondicherry"];

const offers = [
  { code: "BUSGO100", desc: "Flat ₹100 off on first booking", color: "bg-accent/10 border-accent/30 text-accent" },
  { code: "WEEKEND", desc: "15% off on weekend travel", color: "bg-primary/10 border-primary/30 text-primary" },
  { code: "GROUP5", desc: "Book 5+ seats, get 20% off", color: "bg-success/10 border-success/30 text-success" },
];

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

      {/* Hero gradient section */}
      <div className="mmt-gradient pb-28 pt-8 px-4 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-[10%] w-32 h-32 rounded-full border border-primary-foreground" />
          <div className="absolute bottom-10 right-[15%] w-48 h-48 rounded-full border border-primary-foreground" />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 rounded-full border border-primary-foreground" />
        </div>

        <div className="container mx-auto max-w-4xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center space-y-2"
          >
            <h1 className="text-3xl sm:text-4xl font-extrabold text-primary-foreground tracking-tight">
              Bus Ticket Booking
            </h1>
            <p className="text-primary-foreground/70 text-sm font-medium">
              Search & book bus tickets across 500+ routes at lowest prices
            </p>
          </motion.div>
        </div>
      </div>

      {/* Floating search card */}
      <div className="container mx-auto px-4 -mt-20 relative z-20 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="bg-card rounded-xl shadow-elevated border border-border p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_1fr_auto] gap-4 items-end">
            {/* From */}
            <div className="space-y-1.5 text-left">
              <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-primary" /> From
              </label>
              <Select value={source} onValueChange={setSource}>
                <SelectTrigger className="h-12 border-border bg-card font-semibold text-base">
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
            <Button
              variant="outline"
              size="icon"
              onClick={swap}
              className="self-end h-12 w-12 rounded-full border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
            >
              <ArrowRightLeft className="w-4 h-4" />
            </Button>

            {/* To */}
            <div className="space-y-1.5 text-left">
              <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-primary" /> To
              </label>
              <Select value={destination} onValueChange={setDestination}>
                <SelectTrigger className="h-12 border-border bg-card font-semibold text-base">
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
              <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-primary" /> Travel Date
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("h-12 w-full justify-start font-semibold text-base", !date && "text-muted-foreground")}
                  >
                    {date ? format(date, "dd MMM, EEE") : "Pick date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComp mode="single" selected={date} onSelect={setDate} initialFocus className="p-3 pointer-events-auto" />
                </PopoverContent>
              </Popover>
            </div>

            {/* Search */}
            <Button
              className="h-12 px-8 font-bold text-sm gap-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 shadow-md"
              onClick={() => navigate("/results")}
            >
              <Search className="w-4 h-4" />
              SEARCH
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Content below search */}
      <div className="container mx-auto px-4 max-w-4xl py-10 space-y-10">
        {/* Offers */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Offers for You</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {offers.map((offer) => (
              <div
                key={offer.code}
                className={`rounded-lg border p-4 space-y-1 ${offer.color}`}
              >
                <p className="font-bold text-sm tracking-wide">{offer.code}</p>
                <p className="text-xs opacity-80">{offer.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Popular routes */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-4"
        >
          <h2 className="text-lg font-bold text-foreground">Popular Bus Routes</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { from: "Chennai", to: "Bangalore", price: "₹450" },
              { from: "Chennai", to: "Coimbatore", price: "₹550" },
              { from: "Madurai", to: "Chennai", price: "₹400" },
              { from: "Salem", to: "Pollachi", price: "₹250" },
            ].map((r) => (
              <button
                key={`${r.from}-${r.to}`}
                onClick={() => {
                  setSource(r.from);
                  setDestination(r.to);
                }}
                className="bg-card rounded-lg border border-border p-4 text-left hover:shadow-card hover:border-primary/30 transition-all group"
              >
                <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {r.from} → {r.to}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Starting from <span className="font-bold text-foreground">{r.price}</span></p>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Trust badges */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-t border-border"
        >
          {[
            { icon: Shield, label: "Safe & Secure", sub: "Verified operators" },
            { icon: Star, label: "Rated 4.5/5", sub: "By 50k+ users" },
            { icon: Headphones, label: "24/7 Support", sub: "Always available" },
            { icon: CreditCard, label: "Easy Refund", sub: "Hassle-free cancellation" },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{sub}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default SearchPage;