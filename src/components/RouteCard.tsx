import { motion } from "framer-motion";
import { Clock, ArrowRight, Bus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";

interface Segment {
  busName: string;
  from: string;
  to: string;
  departure: string;
  arrival: string;
}

interface RouteCardProps {
  option: number;
  segments: Segment[];
  transferCity: string;
  layover: string;
  totalTime: string;
  totalPrice: number;
}

const RouteCard = ({ option, segments, transferCity, layover, totalTime, totalPrice }: RouteCardProps) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: option * 0.08 }}
      className="bg-card rounded-lg border border-border shadow-mmt overflow-hidden"
    >
      <div className="px-5 py-3 border-b border-border bg-primary/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bus className="w-4 h-4 text-primary" />
          <span className="text-sm font-bold text-foreground">Option {option}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground flex items-center gap-1 font-medium">
            <Clock className="w-3.5 h-3.5" /> {totalTime}
          </span>
          <span className="font-mono-data font-extrabold text-lg text-foreground">₹{totalPrice}</span>
        </div>
      </div>

      <div className="p-5">
        <div className="relative border-l-2 border-dashed border-primary/30 ml-3 pl-7 space-y-5">
          {/* Origin dot */}
          <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-primary ring-4 ring-primary/20" />

          {/* Segment 1 */}
          <div className="space-y-1.5">
            <p className="text-sm font-bold text-foreground">{segments[0].busName}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-mono-data font-bold text-foreground">{segments[0].departure}</span>
              <span>{segments[0].from}</span>
              <ArrowRight className="w-3 h-3" />
              <span className="font-mono-data font-bold text-foreground">{segments[0].arrival}</span>
              <span>{segments[0].to}</span>
            </div>
          </div>

          {/* Transfer badge */}
          <div className="inline-flex items-center gap-2 py-2 px-3 bg-accent/10 border border-accent/30 rounded-lg text-xs">
            <Clock className="w-3.5 h-3.5 text-accent" />
            <span className="font-medium">Change at</span>
            <Badge className="bg-accent text-accent-foreground font-bold">{transferCity}</Badge>
            <span className="text-muted-foreground font-medium">• {layover} layover</span>
          </div>

          {/* Segment 2 */}
          <div className="space-y-1.5">
            <p className="text-sm font-bold text-foreground">{segments[1].busName}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-mono-data font-bold text-foreground">{segments[1].departure}</span>
              <span>{segments[1].from}</span>
              <ArrowRight className="w-3 h-3" />
              <span className="font-mono-data font-bold text-foreground">{segments[1].arrival}</span>
              <span>{segments[1].to}</span>
            </div>
          </div>

          {/* Destination dot */}
          <div className="absolute -left-[7px] bottom-0 w-3 h-3 rounded-full bg-foreground ring-4 ring-foreground/20" />
        </div>

        <div className="mt-5 flex justify-end">
          <Button
            size="sm"
            className="font-bold text-xs uppercase tracking-wide bg-accent text-accent-foreground hover:bg-accent/90"
            onClick={() => navigate("/seats")}
          >
            Book This Route
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default RouteCard;