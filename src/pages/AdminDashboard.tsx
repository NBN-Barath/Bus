import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/lib/supabase-client';
import { authService } from '@/services/authService';
import { LogOut, CheckCircle, XCircle, AlertCircle, Users, Building2, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Agency {
  id: number;
  agency_name: string;
  registration_number: string;
  phone: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  user_id: string;
  created_at: string;
}

interface UserStats {
  totalUsers: number;
  passengers: number;
  agencies: number;
  admins: number;
}

const AdminDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [pendingAgencies, setPendingAgencies] = useState<Agency[]>([]);
  const [allAgencies, setAllAgencies] = useState<Agency[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    totalUsers: 0,
    passengers: 0,
    agencies: 0,
    admins: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [rejectReason, setRejectReason] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);

      // Fetch pending agencies
      const pending = await authService.getPendingAgencies();
      setPendingAgencies(pending);

      // Fetch all agencies
      const { data: allAgenciesData, error: agenciesError } = await supabase
        .from('agencies')
        .select('*')
        .order('created_at', { ascending: false });

      if (!agenciesError) {
        setAllAgencies(allAgenciesData || []);
      }

      // Fetch user statistics
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('role');

      if (!profilesError && profilesData) {
        const stats = {
          totalUsers: profilesData.length,
          passengers: profilesData.filter((p: any) => p.role === 'passenger').length,
          agencies: profilesData.filter((p: any) => p.role === 'agency').length,
          admins: profilesData.filter((p: any) => p.role === 'admin').length,
        };
        setUserStats(stats);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveAgency = async (agencyId: number) => {
    try {
      const result = await authService.approveAgency(agencyId, 'admin-user-id');
      if (result.success) {
        // Refresh data
        await fetchDashboardData();
      }
    } catch (error) {
      console.error('Error approving agency:', error);
    }
  };

  const handleRejectAgency = async (agencyId: number) => {
    const reason = rejectReason[agencyId] || 'No reason provided';
    try {
      const result = await authService.rejectAgency(agencyId, reason, 'admin-user-id');
      if (result.success) {
        await fetchDashboardData();
      }
    } catch (error) {
      console.error('Error rejecting agency:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <div className="mmt-gradient py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-primary-foreground">Admin Dashboard</h1>
              <p className="text-primary-foreground/70 mt-1">System Management & Monitoring</p>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="gap-2 text-primary-foreground border-primary-foreground hover:bg-primary-foreground/10"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Users className="w-4 h-4" /> Total Users
                </p>
                <p className="text-3xl font-bold text-foreground">{userStats.totalUsers}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Users className="w-4 h-4" /> Passengers
                </p>
                <p className="text-3xl font-bold text-foreground">{userStats.passengers}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Building2 className="w-4 h-4" /> Agencies
                </p>
                <p className="text-3xl font-bold text-foreground">{userStats.agencies}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Pending Approvals
                </p>
                <p className="text-3xl font-bold text-orange-600">{pendingAgencies.length}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending">
              Pending Agencies
              {pendingAgencies.length > 0 && (
                <Badge className="ml-2 bg-orange-500">{pendingAgencies.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="approved">Approved Agencies</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
          </TabsList>

          {/* Pending Agencies Tab */}
          <TabsContent value="pending" className="space-y-4">
            <h2 className="text-2xl font-bold">Pending Agency Approvals</h2>

            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading agencies...</p>
              </div>
            ) : pendingAgencies.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground">No pending approvals</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {pendingAgencies.map((agency) => (
                  <Card key={agency.id} className="border-orange-200">
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <div>
                            <p className="text-sm text-muted-foreground">Agency Name</p>
                            <p className="font-bold text-lg">{agency.agency_name}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Registration Number</p>
                            <p className="font-mono">{agency.registration_number}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">Email</p>
                              <p className="text-sm">{agency.email}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Phone</p>
                              <p className="text-sm">{agency.phone}</p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <p className="text-sm text-muted-foreground">Submitted On</p>
                            <p className="text-sm">
                              {new Date(agency.created_at).toLocaleDateString('en-IN')}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-2">Rejection Reason (if applicable)</p>
                            <input
                              type="text"
                              placeholder="Enter reason for rejection..."
                              className="w-full px-3 py-2 text-sm border rounded-md"
                              value={rejectReason[agency.id] || ''}
                              onChange={(e) =>
                                setRejectReason({
                                  ...rejectReason,
                                  [agency.id]: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleApproveAgency(agency.id)}
                              className="flex-1 gap-2 bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="w-4 h-4" />
                              Approve
                            </Button>
                            <Button
                              onClick={() => handleRejectAgency(agency.id)}
                              variant="destructive"
                              className="flex-1 gap-2"
                            >
                              <XCircle className="w-4 h-4" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Approved Agencies Tab */}
          <TabsContent value="approved" className="space-y-4">
            <h2 className="text-2xl font-bold">Approved Agencies</h2>

            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading agencies...</p>
              </div>
            ) : allAgencies.filter((a) => a.status === 'approved').length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground">No approved agencies</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {allAgencies
                  .filter((a) => a.status === 'approved')
                  .map((agency) => (
                    <Card key={agency.id}>
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Agency</p>
                            <p className="font-semibold">{agency.agency_name}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Email</p>
                            <p className="text-sm">{agency.email}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Phone</p>
                            <p className="text-sm">{agency.phone}</p>
                          </div>
                          <div className="flex items-end">
                            <Badge className="bg-green-100 text-green-800">Approved</Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            )}
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <h2 className="text-2xl font-bold">User Statistics</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">Passengers</p>
                    <p className="text-4xl font-bold text-foreground">{userStats.passengers}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {((userStats.passengers / userStats.totalUsers) * 100).toFixed(1)}% of total
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">Agencies</p>
                    <p className="text-4xl font-bold text-foreground">{userStats.agencies}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {((userStats.agencies / userStats.totalUsers) * 100).toFixed(1)}% of total
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">Admins</p>
                    <p className="text-4xl font-bold text-foreground">{userStats.admins}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {((userStats.admins / userStats.totalUsers) * 100).toFixed(1)}% of total
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>System Overview</CardTitle>
                <CardDescription>Complete user breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b">
                    <span>Total Users</span>
                    <span className="font-bold">{userStats.totalUsers}</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b">
                    <span>Passengers</span>
                    <span className="font-bold text-blue-600">{userStats.passengers}</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b">
                    <span>Agencies</span>
                    <span className="font-bold text-green-600">{userStats.agencies}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Admins</span>
                    <span className="font-bold text-purple-600">{userStats.admins}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
