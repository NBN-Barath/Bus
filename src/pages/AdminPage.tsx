import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import FormInput from "@/components/FormInput";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const cities = ["Chennai", "Bangalore", "Coimbatore", "Madurai", "Salem", "Trichy", "Pollachi"];

const existingBuses = [
  { id: 1, name: "KPN Travels", type: "AC Sleeper", route: "Chennai → Bangalore", seats: 40 },
  { id: 2, name: "SRS Travels", type: "AC Seater", route: "Chennai → Coimbatore", seats: 45 },
  { id: 3, name: "Parveen Travels", type: "Non-AC", route: "Madurai → Chennai", seats: 50 },
];

const allBookings = [
  { id: "BK001", user: "John Doe", bus: "KPN Travels", route: "Chennai → Bangalore", seats: "3B, 3C", date: "Mar 18", status: "confirmed" },
  { id: "BK002", user: "Jane Smith", bus: "SRS Travels", route: "Chennai → Coimbatore", seats: "5A", date: "Mar 19", status: "confirmed" },
  { id: "BK003", user: "Raj Kumar", bus: "Parveen Travels", route: "Madurai → Chennai", seats: "8D", date: "Mar 20", status: "cancelled" },
];

const AdminPage = () => {
  const [busName, setBusName] = useState("");
  const [busType, setBusType] = useState("");
  const [routeFrom, setRouteFrom] = useState("");
  const [routeTo, setRouteTo] = useState("");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>

          <Tabs defaultValue="buses" className="space-y-6">
            <TabsList className="bg-secondary">
              <TabsTrigger value="buses">Manage Buses</TabsTrigger>
              <TabsTrigger value="routes">Add Route</TabsTrigger>
              <TabsTrigger value="bookings">All Bookings</TabsTrigger>
            </TabsList>

            {/* Add Bus */}
            <TabsContent value="buses" className="space-y-6">
              <div className="bg-card rounded-xl border border-border shadow-card p-6 space-y-4">
                <h2 className="font-semibold text-foreground">Add New Bus</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <FormInput label="Bus Name" placeholder="Enter bus name" value={busName} onChange={(e) => setBusName(e.target.value)} />
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">Bus Type</label>
                    <Select value={busType} onValueChange={setBusType}>
                      <SelectTrigger className="h-11"><SelectValue placeholder="Select type" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ac-sleeper">AC Sleeper</SelectItem>
                        <SelectItem value="ac-seater">AC Seater</SelectItem>
                        <SelectItem value="non-ac">Non-AC</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="font-semibold">Add Bus</Button>
              </div>

              {/* Existing buses table */}
              <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bus Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead className="text-right">Seats</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {existingBuses.map((bus) => (
                      <TableRow key={bus.id}>
                        <TableCell className="font-medium">{bus.name}</TableCell>
                        <TableCell><Badge variant="secondary">{bus.type}</Badge></TableCell>
                        <TableCell className="text-muted-foreground">{bus.route}</TableCell>
                        <TableCell className="text-right font-mono-data">{bus.seats}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* Add Route */}
            <TabsContent value="routes">
              <div className="bg-card rounded-xl border border-border shadow-card p-6 space-y-4">
                <h2 className="font-semibold text-foreground">Add New Route</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">From</label>
                    <Select value={routeFrom} onValueChange={setRouteFrom}>
                      <SelectTrigger className="h-11"><SelectValue placeholder="Origin city" /></SelectTrigger>
                      <SelectContent>
                        {cities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">To</label>
                    <Select value={routeTo} onValueChange={setRouteTo}>
                      <SelectTrigger className="h-11"><SelectValue placeholder="Destination city" /></SelectTrigger>
                      <SelectContent>
                        {cities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="font-semibold">Add Route</Button>
              </div>
            </TabsContent>

            {/* All Bookings */}
            <TabsContent value="bookings">
              <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Bus</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Seats</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allBookings.map((b) => (
                      <TableRow key={b.id}>
                        <TableCell className="font-mono-data text-xs">{b.id}</TableCell>
                        <TableCell className="font-medium">{b.user}</TableCell>
                        <TableCell>{b.bus}</TableCell>
                        <TableCell className="text-muted-foreground">{b.route}</TableCell>
                        <TableCell className="font-mono-data">{b.seats}</TableCell>
                        <TableCell className="font-mono-data">{b.date}</TableCell>
                        <TableCell>
                          <Badge variant={b.status === "confirmed" ? "default" : "secondary"}>
                            {b.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>
    </div>
  );
};

export default AdminPage;
