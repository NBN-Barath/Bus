import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import FormInput from "@/components/FormInput";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Bus, Route, BookOpen, Plus, BarChart3 } from "lucide-react";
import { AdminAnalyticsDashboard } from "@/components/AdminAnalyticsDashboard";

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

      {/* Admin header */}
      <div className="mmt-gradient py-6 px-4">
        <div className="container mx-auto max-w-5xl">
          <h1 className="text-xl font-extrabold text-primary-foreground">Admin Dashboard</h1>
          <p className="text-xs text-primary-foreground/60 font-medium mt-1">Manage buses, routes, and bookings</p>
        </div>
      </div>

      <main className="container mx-auto px-4 py-6 max-w-5xl">
        <Tabs defaultValue="buses" className="space-y-6">
          <TabsList className="bg-card border border-border shadow-mmt">
            <TabsTrigger value="buses" className="gap-2 font-semibold text-xs">
              <Bus className="w-3.5 h-3.5" /> Buses
            </TabsTrigger>
            <TabsTrigger value="routes" className="gap-2 font-semibold text-xs">
              <Route className="w-3.5 h-3.5" /> Routes
            </TabsTrigger>
            <TabsTrigger value="bookings" className="gap-2 font-semibold text-xs">
              <BookOpen className="w-3.5 h-3.5" /> Bookings
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2 font-semibold text-xs">
              <BarChart3 className="w-3.5 h-3.5" /> Analytics
            </TabsTrigger>
          </TabsList>

          {/* Add Bus */}
          <TabsContent value="buses" className="space-y-6">
            <div className="bg-card rounded-lg border border-border shadow-mmt p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-primary" />
                <h2 className="font-bold text-foreground">Add New Bus</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <FormInput label="Bus Name" placeholder="Enter operator name" value={busName} onChange={(e) => setBusName(e.target.value)} />
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-foreground">Bus Type</label>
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
              <Button className="font-bold bg-primary text-primary-foreground hover:bg-primary-dark">
                <Plus className="w-4 h-4 mr-1" /> Add Bus
              </Button>
            </div>

            <div className="bg-card rounded-lg border border-border shadow-mmt overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/50">
                    <TableHead className="font-bold">Bus Name</TableHead>
                    <TableHead className="font-bold">Type</TableHead>
                    <TableHead className="font-bold">Route</TableHead>
                    <TableHead className="text-right font-bold">Seats</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {existingBuses.map((bus) => (
                    <TableRow key={bus.id} className="hover:bg-secondary/30">
                      <TableCell className="font-semibold">{bus.name}</TableCell>
                      <TableCell><Badge variant="outline" className="font-semibold text-[10px]">{bus.type}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{bus.route}</TableCell>
                      <TableCell className="text-right font-mono-data font-bold">{bus.seats}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Add Route */}
          <TabsContent value="routes">
            <div className="bg-card rounded-lg border border-border shadow-mmt p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-primary" />
                <h2 className="font-bold text-foreground">Add New Route</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-foreground">From</label>
                  <Select value={routeFrom} onValueChange={setRouteFrom}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Origin city" /></SelectTrigger>
                    <SelectContent>
                      {cities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-foreground">To</label>
                  <Select value={routeTo} onValueChange={setRouteTo}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Destination city" /></SelectTrigger>
                    <SelectContent>
                      {cities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button className="font-bold bg-primary text-primary-foreground hover:bg-primary-dark">
                <Plus className="w-4 h-4 mr-1" /> Add Route
              </Button>
            </div>
          </TabsContent>

          {/* All Bookings */}
          <TabsContent value="bookings">
            <div className="bg-card rounded-lg border border-border shadow-mmt overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/50">
                    <TableHead className="font-bold">ID</TableHead>
                    <TableHead className="font-bold">User</TableHead>
                    <TableHead className="font-bold">Bus</TableHead>
                    <TableHead className="font-bold">Route</TableHead>
                    <TableHead className="font-bold">Seats</TableHead>
                    <TableHead className="font-bold">Date</TableHead>
                    <TableHead className="font-bold">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allBookings.map((b) => (
                    <TableRow key={b.id} className="hover:bg-secondary/30">
                      <TableCell className="font-mono-data text-xs font-bold">{b.id}</TableCell>
                      <TableCell className="font-semibold">{b.user}</TableCell>
                      <TableCell>{b.bus}</TableCell>
                      <TableCell className="text-muted-foreground">{b.route}</TableCell>
                      <TableCell className="font-mono-data">{b.seats}</TableCell>
                      <TableCell className="font-mono-data">{b.date}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`font-bold text-[10px] ${
                            b.status === "confirmed"
                              ? "bg-success/10 text-success border-success/30"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {b.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Analytics Dashboard */}
          <TabsContent value="analytics">
            <AdminAnalyticsDashboard />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminPage;