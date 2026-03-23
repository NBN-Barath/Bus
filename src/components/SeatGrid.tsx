import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type SeatStatus = "available" | "booked" | "selected";
type SeatGender = "female" | "male";

interface Seat {
  id: string;
  status: SeatStatus;
  gender: SeatGender;
  reservedFor?: SeatGender; // Reserved for specific gender due to nearby booking
}

interface SeatGridProps {
  onSelectionChange?: (selected: string[]) => void;
}

const generateSeats = (): Seat[] => {
  const seats: Seat[] = [];
  const bookedIds = new Set(["1A", "2B", "3A", "4D", "5C", "6A", "7B", "8D", "9A", "10C"]);
  for (let row = 1; row <= 10; row++) {
    for (const col of ["A", "B", "C", "D"]) {
      const id = `${row}${col}`;
      // Left side (A, B) = Female, Right side (C, D) = Male
      const gender: SeatGender = (col === "A" || col === "B") ? "female" : "male";
      seats.push({ id, status: bookedIds.has(id) ? "booked" : "available", gender });
    }
  }
  return seats;
};

const getNearbySeatIds = (seatId: string): string[] => {
  const row = parseInt(seatId.slice(0, -1));
  const col = seatId[seatId.length - 1];
  
  const nearby: string[] = [];
  
  // Same row nearby seat
  if (col === "A") nearby.push(`${row}B`);
  if (col === "B") nearby.push(`${row}A`);
  if (col === "C") nearby.push(`${row}D`);
  if (col === "D") nearby.push(`${row}C`);
  
  return nearby;
};

const SeatGrid = ({ onSelectionChange }: SeatGridProps) => {
  const [seats, setSeats] = useState<Seat[]>(generateSeats);
  const [showGenderDialog, setShowGenderDialog] = useState(false);
  const [pendingSeatId, setPendingSeatId] = useState<string | null>(null);
  const selected = seats.filter((s) => s.status === "selected").map((s) => s.id);

  const handleSeatClick = (id: string) => {
    const seat = seats.find((s) => s.id === id);
    if (!seat || seat.status === "booked") return;
    
    // If clicking on already selected seat, just deselect it
    if (seat.status === "selected") {
      confirmGenderSelection(seat.gender);
      return;
    }

    // If there are already selected seats, allow booking adjacent seat (mixed gender)
    if (selected.length > 0) {
      const nearbyIds = getNearbySeatIds(id);
      if (nearbyIds.some((nearbyId) => selected.includes(nearbyId))) {
        // This is adjacent to a selected seat - allow mixed gender, remove reservations
        setSeats((prev) =>
          prev.map((s) => ({
            ...s,
            reservedFor: undefined,
            status: s.id === id && s.status === "available" ? "selected" : s.status,
          }))
        );
        const newSelected = [...selected, id];
        onSelectionChange?.(newSelected);
        return;
      }
    }
    
    setPendingSeatId(id);
    setShowGenderDialog(true);
  };

  const confirmGenderSelection = (selectedGender: SeatGender) => {
    if (!pendingSeatId && !seats.find((s) => s.id === selected[0])?.status) return;

    const seatIdToToggle = pendingSeatId || selected.find((id) => {
      const s = seats.find((seat) => seat.id === id);
      return s?.status === "selected";
    });

    if (!seatIdToToggle) return;

    setSeats((prev) => {
      const clickedSeat = prev.find((s) => s.id === seatIdToToggle);
      if (!clickedSeat || clickedSeat.status === "booked") return prev;

      const nearbyIds = getNearbySeatIds(seatIdToToggle);
      const isSelecting = clickedSeat.status !== "selected";

      // Only reserve adjacent seats if this is NOT a multi-seat booking (i.e., no other seats selected)
      const hasOtherSelectedSeats = selected.length > 0 && selected.some((id) => id !== seatIdToToggle);

      return prev.map((s) => {
        if (s.id === seatIdToToggle) {
          const newStatus = s.status === "selected" ? "available" : "selected";
          return { ...s, status: newStatus };
        }

        // Only apply reservations if this is a single-seat selection
        if (!hasOtherSelectedSeats && nearbyIds.includes(s.id)) {
          if (isSelecting && s.status === "available") {
            return { ...s, reservedFor: selectedGender };
          } else if (!isSelecting) {
            return { ...s, reservedFor: undefined };
          }
        }

        return s;
      });
    });

    const clickedSeat = seats.find((s) => s.id === seatIdToToggle);
    if (!clickedSeat || clickedSeat.status === "booked") {
      setShowGenderDialog(false);
      setPendingSeatId(null);
      return;
    }

    const newSelected =
      clickedSeat.status === "selected"
        ? selected.filter((sid) => sid !== seatIdToToggle)
        : [...selected, seatIdToToggle];
    onSelectionChange?.(newSelected);
    
    setShowGenderDialog(false);
    setPendingSeatId(null);
  };

  const clearAllSelections = () => {
    setSeats((prev) =>
      prev.map((s) => ({
        ...s,
        status: s.status === "selected" ? "available" : s.status,
        reservedFor: undefined,
      }))
    );
    onSelectionChange?.([]);
  };

  return (
    <div className="space-y-5">
      {/* Gender Selection Dialog */}
      <Dialog open={showGenderDialog} onOpenChange={setShowGenderDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select Your Gender</DialogTitle>
            <DialogDescription>
              Please tell us your gender to book seat {pendingSeatId}
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => confirmGenderSelection("female")}
              className="text-rose-600 border-rose-500 hover:bg-rose-50"
            >
              Female
            </Button>
            <Button
              variant="outline"
              onClick={() => confirmGenderSelection("male")}
              className="text-blue-600 border-blue-500 hover:bg-blue-50"
            >
              Male
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Legend */}
      <div className="flex items-center justify-between gap-6 flex-wrap">
        <div className="flex items-center gap-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded border-2 border-border bg-muted" />
            <span className="font-medium">Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded border-2 border-rose-500 bg-rose-200" />
            <span className="font-medium">Booked (Female)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded border-2 border-blue-500 bg-blue-200" />
            <span className="font-medium">Booked (Male)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded border-2 border-primary bg-primary" />
            <span className="font-medium">Selected</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded border-2 border-amber-500 bg-amber-100" />
            <span className="font-medium">Reserved</span>
          </div>
        </div>
        {selected.length > 0 && (
          <Button
            size="sm"
            variant="outline"
            onClick={clearAllSelections}
            className="text-red-600 border-red-300 hover:bg-red-50"
          >
            Clear Selection ({selected.length})
          </Button>
        )}
      </div>

      {/* Bus shape container */}
      <div className="bg-secondary/50 rounded-xl border border-border p-5">
        {/* Front indicator */}
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-border">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Front</span>
          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <span className="text-[9px] font-bold text-muted-foreground">🚍</span>
          </div>
        </div>

        {/* Seat grid */}
        <div className="grid gap-y-2">
          {Array.from({ length: 10 }, (_, row) => (
            <div key={row} className="grid grid-cols-[1fr_1fr_2rem_1fr_1fr] gap-2">
              {["A", "B"].map((col) => {
                const seat = seats.find((s) => s.id === `${row + 1}${col}`)!;
                return (
                  <SeatButton key={seat.id} seat={seat} onClick={() => handleSeatClick(seat.id)} />
                );
              })}
              <div className="flex items-center justify-center">
                {row === 0 && <span className="text-[8px] text-muted-foreground font-medium rotate-90 whitespace-nowrap">AISLE</span>}
              </div>
              {["C", "D"].map((col) => {
                const seat = seats.find((s) => s.id === `${row + 1}${col}`)!;
                return (
                  <SeatButton key={seat.id} seat={seat} onClick={() => handleSeatClick(seat.id)} />
                );
              })}
            </div>
          ))}
        </div>

        {/* Rear */}
        <div className="mt-4 pt-3 border-t border-border">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Rear</span>
        </div>
      </div>
    </div>
  );
};

const SeatButton = ({ seat, onClick }: { seat: Seat; onClick: () => void }) => {
  const isFemale = seat.gender === "female";
  const isReserved = seat.reservedFor && seat.reservedFor !== seat.gender;
  
  // Define base styles based on status and gender
  let baseStyle = "";
  
  if (seat.status === "selected") {
    baseStyle = "bg-primary border-primary text-primary-foreground shadow-md cursor-pointer";
  } else if (isReserved) {
    baseStyle = "bg-amber-100 border-amber-500 text-amber-700 cursor-not-allowed";
  } else if (seat.status === "available") {
    // Available seats are neutral - no gender color
    baseStyle = "bg-muted border-border text-muted-foreground hover:bg-muted/80 cursor-pointer";
  } else if (seat.status === "booked") {
    // Booked seats show gender color
    if (isFemale) {
      baseStyle = "bg-rose-200 border-rose-600 text-rose-800 cursor-not-allowed line-through";
    } else {
      baseStyle = "bg-blue-200 border-blue-600 text-blue-800 cursor-not-allowed line-through";
    }
  }
  
  return (
    <motion.button
      whileHover={seat.status !== "booked" && !isReserved ? { scale: 1.05 } : undefined}
      whileTap={seat.status !== "booked" && !isReserved ? { scale: 0.95 } : undefined}
      disabled={seat.status === "booked" || isReserved}
      onClick={onClick}
      className={cn(
        "h-10 rounded text-xs font-mono-data font-bold transition-colors duration-150 border-2",
        baseStyle
      )}
      title={isReserved ? `Reserved for ${seat.reservedFor}` : ""}
    >
      {seat.id}
    </motion.button>
  );
};

export default SeatGrid;