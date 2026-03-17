import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type SeatStatus = "available" | "booked" | "selected";

interface Seat {
  id: string;
  status: SeatStatus;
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
      seats.push({ id, status: bookedIds.has(id) ? "booked" : "available" });
    }
  }
  return seats;
};

const SeatGrid = ({ onSelectionChange }: SeatGridProps) => {
  const [seats, setSeats] = useState<Seat[]>(generateSeats);
  const selected = seats.filter((s) => s.status === "selected").map((s) => s.id);

  const toggleSeat = (id: string) => {
    setSeats((prev) =>
      prev.map((s) => {
        if (s.id !== id || s.status === "booked") return s;
        const newStatus = s.status === "selected" ? "available" : "selected";
        return { ...s, status: newStatus };
      })
    );
    const next = seats.find((s) => s.id === id);
    if (!next || next.status === "booked") return;
    const newSelected =
      next.status === "selected"
        ? selected.filter((sid) => sid !== id)
        : [...selected, id];
    onSelectionChange?.(newSelected);
  };

  return (
    <div className="space-y-5">
      {/* Legend */}
      <div className="flex items-center gap-6 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded border-2 border-success bg-success/10" />
          <span className="font-medium">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded border-2 border-border bg-occupied" />
          <span className="font-medium">Booked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded border-2 border-primary bg-primary" />
          <span className="font-medium">Selected</span>
        </div>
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
                  <SeatButton key={seat.id} seat={seat} onClick={() => toggleSeat(seat.id)} />
                );
              })}
              <div className="flex items-center justify-center">
                {row === 0 && <span className="text-[8px] text-muted-foreground font-medium rotate-90 whitespace-nowrap">AISLE</span>}
              </div>
              {["C", "D"].map((col) => {
                const seat = seats.find((s) => s.id === `${row + 1}${col}`)!;
                return (
                  <SeatButton key={seat.id} seat={seat} onClick={() => toggleSeat(seat.id)} />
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

const SeatButton = ({ seat, onClick }: { seat: Seat; onClick: () => void }) => (
  <motion.button
    whileHover={seat.status !== "booked" ? { scale: 1.05 } : undefined}
    whileTap={seat.status !== "booked" ? { scale: 0.95 } : undefined}
    disabled={seat.status === "booked"}
    onClick={onClick}
    className={cn(
      "h-10 rounded text-xs font-mono-data font-bold transition-colors duration-150 border-2",
      seat.status === "available" && "bg-success/10 border-success text-success hover:bg-success/20 cursor-pointer",
      seat.status === "booked" && "bg-occupied border-border text-muted-foreground/50 cursor-not-allowed line-through",
      seat.status === "selected" && "bg-primary border-primary text-primary-foreground cursor-pointer shadow-md"
    )}
  >
    {seat.id}
  </motion.button>
);

export default SeatGrid;