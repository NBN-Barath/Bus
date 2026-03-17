import { Calendar, MapPin, Armchair } from "lucide-react";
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
  <div className="bg-card rounded-xl border border-border shadow-card p-5 space-y-3">
    <div className="flex items-center justify-between">
      <h3 className="font-semibold text-foreground">{busName}</h3>
      <Badge variant={status === "confirmed" ? "default" : "secondary"}>
        {status === "confirmed" ? "Confirmed" : "Cancelled"}
      </Badge>
    </div>
    <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
      <div className="flex items-center gap-2">
        <MapPin className="w-3.5 h-3.5" /> {route}
      </div>
      <div className="flex items-center gap-2">
        <Calendar className="w-3.5 h-3.5" /> {date}
      </div>
      <div className="flex items-center gap-2">
        <Armchair className="w-3.5 h-3.5" /> Seat {seats}
      </div>
      <div className="font-mono-data font-semibold text-foreground">₹{fare}</div>
    </div>
    {status === "confirmed" && onCancel && (
      <Button variant="outline" size="sm" onClick={onCancel} className="text-destructive border-destructive/30 hover:bg-destructive/10">
        Cancel Booking
      </Button>
    )}
  </div>
);

export default BookingCard;
