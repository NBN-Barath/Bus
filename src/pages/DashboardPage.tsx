import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import BookingCard from "@/components/BookingCard";

const initialBookings = [
  { id: 1, busName: "KPN Travels", route: "Chennai → Bangalore", date: "Mar 18, 2026", seats: "3B, 3C", fare: "1700", status: "confirmed" as const },
  { id: 2, busName: "SRS Travels", route: "Bangalore → Coimbatore", date: "Mar 10, 2026", seats: "5A", fare: "650", status: "confirmed" as const },
  { id: 3, busName: "Parveen Travels", route: "Madurai → Chennai", date: "Feb 28, 2026", seats: "8D", fare: "450", status: "cancelled" as const },
];

const DashboardPage = () => {
  const [bookings, setBookings] = useState(initialBookings);

  const cancelBooking = (id: number) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "cancelled" as const } : b))
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My Trips</h1>
            <p className="text-sm text-muted-foreground">{bookings.length} bookings</p>
          </div>

          <div className="space-y-4">
            {bookings.map((b, i) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <BookingCard
                  busName={b.busName}
                  route={b.route}
                  date={b.date}
                  seats={b.seats}
                  fare={b.fare}
                  status={b.status}
                  onCancel={b.status === "confirmed" ? () => cancelBooking(b.id) : undefined}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default DashboardPage;
