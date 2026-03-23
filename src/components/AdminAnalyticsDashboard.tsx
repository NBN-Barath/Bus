import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  TrendingUp,
  Users,
  DollarSign,
  TrendingDown,
  BarChart3,
  AlertTriangle,
} from 'lucide-react';

interface AnalyticsData {
  totalRevenue: number;
  totalBookings: number;
  totalPassengers: number;
  occupancyRate: number;
  cancellationRate: number;
  averageRating: number;
  revenueByRoute: Array<{ route: string; revenue: number }>;
  bookingsByDay: Array<{ date: string; bookings: number; revenue: number }>;
  occupancyByRoute: Array<{ route: string; percentage: number }>;
  paymentMethods: Array<{ method: string; count: number }>;
  cancellationReasons: Array<{ reason: string; count: number }>;
}

export const AdminAnalyticsDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    // Mock analytics data - would fetch from API
    setAnalyticsData({
      totalRevenue: 2345000,
      totalBookings: 1523,
      totalPassengers: 4892,
      occupancyRate: 78.5,
      cancellationRate: 8.2,
      averageRating: 4.3,
      revenueByRoute: [
        { route: 'Chennai - Bangalore', revenue: 812000 },
        { route: 'Chennai - Hyderabad', revenue: 456000 },
        { route: 'Chennai - Tirupati', revenue: 234000 },
        { route: 'Bangalore - Mysore', revenue: 342000 },
        { route: 'Chennai - Pondicherry', revenue: 501000 },
      ],
      bookingsByDay: [
        { date: 'Mon', bookings: 245, revenue: 385000 },
        { date: 'Tue', bookings: 189, revenue: 298000 },
        { date: 'Wed', bookings: 267, revenue: 420000 },
        { date: 'Thu', bookings: 123, revenue: 193000 },
        { date: 'Fri', bookings: 312, revenue: 490000 },
        { date: 'Sat', bookings: 235, revenue: 369000 },
        { date: 'Sun', bookings: 352, revenue: 390000 },
      ],
      occupancyByRoute: [
        { route: 'Chennai - Bangalore', percentage: 85 },
        { route: 'Chennai - Hyderabad', percentage: 72 },
        { route: 'Chennai - Tirupati', percentage: 60 },
        { route: 'Bangalore - Mysore', percentage: 91 },
        { route: 'Chennai - Pondicherry', percentage: 68 },
      ],
      paymentMethods: [
        { method: 'Card', count: 712 },
        { method: 'Wallet', count: 456 },
        { method: 'UPI', count: 289 },
        { method: 'NetBanking', count: 66 },
      ],
      cancellationReasons: [
        { reason: 'Schedule Conflict', count: 45 },
        { reason: 'Travel Plans Changed', count: 38 },
        { reason: 'Found Cheaper Alternative', count: 27 },
        { reason: 'Bus Cancelled', count: 5 },
      ],
    });
  }, [timeRange]);

  if (!analyticsData) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6">
      {/* Header with Time Range Selection */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">Real-time business metrics and insights</p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1d">Last 24 Hours</SelectItem>
            <SelectItem value="7d">Last 7 Days</SelectItem>
            <SelectItem value="30d">Last 30 Days</SelectItem>
            <SelectItem value="90d">Last 90 Days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Revenue Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{(analyticsData.totalRevenue / 100000).toFixed(1)}L</div>
            <p className="text-xs text-gray-600 mt-1">
              <span className="text-green-600 inline-flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> +12.5%
              </span>{' '}
              vs last period
            </p>
          </CardContent>
        </Card>

        {/* Bookings Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <BarChart3 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.totalBookings}</div>
            <p className="text-xs text-gray-600 mt-1">
              <span className="text-green-600">+8.3%</span> vs last period
            </p>
          </CardContent>
        </Card>

        {/* Passengers Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Passengers</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.totalPassengers.toLocaleString()}</div>
            <p className="text-xs text-gray-600 mt-1">
              <span className="text-green-600">+15.2%</span> vs last period
            </p>
          </CardContent>
        </Card>

        {/* Occupancy Rate Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.occupancyRate}%</div>
            <p className="text-xs text-gray-600 mt-1">
              <span className="text-red-600">-2.1%</span> vs last period
            </p>
          </CardContent>
        </Card>

        {/* Cancellation Rate Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cancellation Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.cancellationRate}%</div>
            <p className="text-xs text-gray-600 mt-1">
              <span className="text-red-600">+0.8%</span> vs last period
            </p>
          </CardContent>
        </Card>

        {/* Average Rating Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <div className="text-sm">⭐</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.averageRating}/5</div>
            <p className="text-xs text-gray-600 mt-1">
              <span className="text-green-600">+0.2</span> vs last period
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Revenue by Route */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue by Route</CardTitle>
            <CardDescription>Top performing routes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analyticsData.revenueByRoute}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="route" angle={-15} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip formatter={(value) => `₹${value / 1000}K`} />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Bookings & Revenue Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Bookings & Revenue Trend</CardTitle>
            <CardDescription>Weekly performance</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analyticsData.bookingsByDay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="bookings"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="Bookings"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={2}
                  name="Revenue"
                  formatter={(value) => `₹${value / 1000}K`}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Occupancy by Route */}
        <Card>
          <CardHeader>
            <CardTitle>Occupancy by Route</CardTitle>
            <CardDescription>Current capacity utilization</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={analyticsData.occupancyByRoute}
                layout="vertical"
                margin={{ left: 150 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="route" type="category" width={140} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Bar dataKey="percentage" fill="#f59e0b" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Methods</CardTitle>
            <CardDescription>Distribution of payment types</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={analyticsData.paymentMethods}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.method}: ${entry.count}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {analyticsData.paymentMethods.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Cancellation Reasons */}
        <Card>
          <CardHeader>
            <CardTitle>Cancellation Reasons</CardTitle>
            <CardDescription>Why customers cancel</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analyticsData.cancellationReasons.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    ></div>
                    <span className="text-sm">{item.reason}</span>
                  </div>
                  <Badge variant="outline" className="ml-auto">
                    {item.count}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
