import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import BookingCard from "@/components/BookingCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const cancelled = bookings.filter((b) => b.status === "cancelled");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Dashboard header */}
      <div className="mmt-gradient py-6 px-4">
        <div className="container mx-auto max-w-3xl">
          <h1 className="text-xl font-extrabold text-primary-foreground">My Trips</h1>
          <p className="text-xs text-primary-foreground/60 font-medium mt-1">{bookings.length} total bookings</p>
        </div>
      </div>

      <main className="container mx-auto px-4 py-6 max-w-3xl">
        <Tabs defaultValue="upcoming" className="space-y-4">
          <TabsList className="bg-card border border-border shadow-mmt">
            <TabsTrigger value="upcoming" className="font-semibold text-xs">
              Upcoming ({confirmed.length})
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="font-semibold text-xs">
              Cancelled ({cancelled.length})
            </TabsTrigger>
            <TabsTrigger value="all" className="font-semibold text-xs">
              All ({bookings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-3">
            {confirmed.map((b, i) => (
              <motion.div key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <BookingCard {...b} onCancel={() => cancelBooking(b.id)} />
              </motion.div>
            ))}
            {confirmed.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-10">No upcoming trips</p>
            )}
          </TabsContent>

          <TabsContent value="cancelled" className="space-y-3">
            {cancelled.map((b, i) => (
              <motion.div key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <BookingCard {...b} />
              </motion.div>
            ))}
          </TabsContent>

          <TabsContent value="all" className="space-y-3">
            {bookings.map((b, i) => (
              <motion.div key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <BookingCard {...b} onCancel={b.status === "confirmed" ? () => cancelBooking(b.id) : undefined} />
              </motion.div>
            ))}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default DashboardPage;