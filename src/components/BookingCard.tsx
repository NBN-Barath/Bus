import { Calendar, MapPin, Armchair, ArrowRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface BookingCardProps {
  busName: string;
  route: string;
  date: string;
  seats: string;
  fare: string;
  status: "confirmed" | "cancelled";
  onCancel?: () => void;
}

const BookingCard = ({ busName, route, date, seats, fare, status, onCancel }: BookingCardProps) => (
  <div className="bg-card rounded-lg border border-border shadow-mmt overflow-hidden">
    {/* Top color bar */}
    <div className={`h-1 ${status === "confirmed" ? "bg-success" : "bg-muted"}`} />

    <div className="p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-foreground">{busName}</h3>
          <Badge
            className={`text-[10px] font-bold uppercase ${
              status === "confirmed"
                ? "bg-success/10 text-success border-success/30"
                : "bg-muted text-muted-foreground border-border"
            }`}
            variant="outline"
          >
            {status}
          </Badge>
        </div>
        <span className="font-mono-data font-extrabold text-lg text-foreground">₹{fare}</span>
      </div>

      <div className="grid grid-cols-3 gap-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-primary" /> 
          <span>{route}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-primary" /> 
          <span className="font-mono-data">{date}</span>
        </div>
        <div className="flex items-center gap-2">
          <Armchair className="w-3.5 h-3.5 text-primary" /> 
          <span>Seat {seats}</span>
        </div>
      </div>

      {status === "confirmed" && onCancel && (
        <div className="flex justify-end pt-1">
          <Button
            variant="outline"
            size="sm"
            onClick={onCancel}
            className="text-destructive border-destructive/30 hover:bg-destructive/10 font-semibold text-xs"
          >
            Cancel Booking
          </Button>
        </div>
      )}
    </div>
  </div>
);

export default BookingCard;