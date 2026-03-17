import { motion } from "framer-motion";
import { Clock, Wifi, Droplets, Wind } from "lucide-react";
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
}

const BusCard = ({ name, type, departure, arrival, duration, seats, price, isSegment = false }: BusCardProps) => {
  const navigate = useNavigate();

  const amenityIcons = type.includes("AC") ? [Wind, Wifi, Droplets] : [Wifi];

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      className="bg-card rounded-xl border border-border shadow-card p-5 hover:shadow-elevated transition-shadow duration-250"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-foreground">{name}</h3>
            <Badge variant="secondary" className="text-xs font-medium">
              {type}
            </Badge>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <span className="font-mono-data font-semibold text-foreground text-lg">{departure}</span>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <div className="w-8 h-px bg-border" />
              <Clock className="w-3.5 h-3.5" />
              <span className="text-xs">{duration}</span>
              <div className="w-8 h-px bg-border" />
            </div>
            <span className="font-mono-data font-semibold text-foreground text-lg">{arrival}</span>
          </div>

          <div className="flex items-center gap-3">
            {amenityIcons.map((Icon, i) => (
              <Icon key={i} className="w-3.5 h-3.5 text-muted-foreground" />
            ))}
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-1.5">
          <span className="font-mono-data text-2xl font-bold text-foreground">₹{price}</span>
          <span className={`text-xs font-medium ${seats <= 5 ? "text-primary" : "text-success"}`}>
            {seats} seats left
          </span>
          {!isSegment && (
            <Button
              size="sm"
              className="mt-1"
              onClick={() => navigate("/seats")}
            >
              View Seats
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default BusCard;
