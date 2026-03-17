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
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex items-center gap-5 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-md bg-success/30 border border-success/50" />
          Available
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-md bg-occupied border border-border" />
          Booked
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-md bg-primary border border-primary" />
          Selected
        </div>
      </div>

      {/* Driver indicator */}
      <div className="flex justify-end pr-2">
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Driver</span>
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
            <div /> {/* Aisle */}
            {["C", "D"].map((col) => {
              const seat = seats.find((s) => s.id === `${row + 1}${col}`)!;
              return (
                <SeatButton key={seat.id} seat={seat} onClick={() => toggleSeat(seat.id)} />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

const SeatButton = ({ seat, onClick }: { seat: Seat; onClick: () => void }) => (
  <motion.button
    whileHover={seat.status !== "booked" ? { scale: 1.08 } : undefined}
    whileTap={seat.status !== "booked" ? { scale: 0.95 } : undefined}
    disabled={seat.status === "booked"}
    onClick={onClick}
    className={cn(
      "h-10 rounded-lg text-xs font-mono-data font-medium transition-colors duration-200 border",
      seat.status === "available" && "bg-success/20 border-success/40 text-success-foreground hover:bg-success/30 cursor-pointer",
      seat.status === "booked" && "bg-occupied border-border text-muted-foreground cursor-not-allowed",
      seat.status === "selected" && "bg-primary border-primary text-primary-foreground cursor-pointer"
    )}
  >
    {seat.id}
  </motion.button>
);

export default SeatGrid;
