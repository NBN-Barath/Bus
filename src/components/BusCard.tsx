import { motion } from "framer-motion";
import { Clock, Wifi, Droplets, Wind, Star, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";

interface BusCardProps {
  name: string;
  type: string;
  departure: string;
  arrival: string;
  duration: string;
  seats: number;
  price: number;
  isSegment?: boolean;
  rating?: number;
}

const BusCard = ({ name, type, departure, arrival, duration, seats, price, isSegment = false, rating = 4.2 }: BusCardProps) => {
  const navigate = useNavigate();
  const amenityIcons = type.includes("AC") ? [Wind, Wifi, Droplets] : [Wifi];

  return (
    <div className="bg-card rounded-lg border border-border shadow-mmt hover:shadow-card transition-shadow duration-200 overflow-hidden">
      <div className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1 space-y-3">
            {/* Bus name & rating */}
            <div className="flex items-center gap-3">
              <h3 className="font-bold text-foreground text-base">{name}</h3>
              <div className="flex items-center gap-1 bg-success text-success-foreground px-2 py-0.5 rounded text-xs font-bold">
                <Star className="w-3 h-3 fill-current" />
                {rating}
              </div>
              <Badge variant="outline" className="text-[10px] font-semibold uppercase">
                {type}
              </Badge>
            </div>

            {/* Time block */}
            <div className="flex items-center gap-3">
              <div className="text-center">
                <p className="font-mono-data font-bold text-xl text-foreground">{departure}</p>
                <p className="text-[10px] text-muted-foreground font-medium">Chennai</p>
              </div>
              <div className="flex-1 flex flex-col items-center gap-0.5">
                <span className="text-[10px] text-muted-foreground font-medium">{duration}</span>
                <div className="w-full flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full border-2 border-muted-foreground" />
                  <div className="flex-1 h-px bg-border relative">
                    <div className="absolute inset-0 border-t border-dashed border-muted-foreground/40" />
                  </div>
                  <div className="w-2 h-2 rounded-full bg-muted-foreground" />
                </div>
              </div>
              <div className="text-center">
                <p className="font-mono-data font-bold text-xl text-foreground">{arrival}</p>
                <p className="text-[10px] text-muted-foreground font-medium">Bangalore</p>
              </div>
            </div>

            {/* Amenities */}
            <div className="flex items-center gap-3 text-muted-foreground">
              {amenityIcons.map((Icon, i) => (
                <div key={i} className="flex items-center gap-1 text-xs">
                  <Icon className="w-3.5 h-3.5" />
                </div>
              ))}
              {type.includes("Sleeper") && (
                <span className="text-[10px] bg-secondary text-muted-foreground px-2 py-0.5 rounded font-medium">Sleeper</span>
              )}
            </div>
          </div>

          {/* Price & CTA */}
          <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-2 sm:text-right border-t sm:border-t-0 sm:border-l border-border pt-3 sm:pt-0 sm:pl-5">
            <div>
              <span className="font-mono-data text-2xl font-extrabold text-foreground">₹{price}</span>
            </div>
            <span className={`text-xs font-bold ${seats <= 5 ? "text-destructive" : seats <= 10 ? "text-accent" : "text-success"}`}>
              {seats} Seats Left
            </span>
            {!isSegment && (
              <Button
                size="sm"
                className="font-bold text-xs uppercase tracking-wide bg-accent text-accent-foreground hover:bg-accent/90"
                onClick={() => navigate("/seats")}
              >
                Select Seats
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusCard;