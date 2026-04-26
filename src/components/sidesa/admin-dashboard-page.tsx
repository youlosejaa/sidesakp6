"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/sidesa/status-badge";
import {
  FileText,
  Users,
  Bell,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  Loader2,
  BarChart3,
  PieChartIcon,
  Settings,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface AdminStats {
  totalRequests: number;
  statusMap: Record<string, number>;
  totalUsers: number | null;
  totalAnnouncements: number;
  monthlyStats: Array<{
    month: string;
    monthIndex: number;
    total: number;
    submitted: number;
    verified: number;
    in_process: number;
    completed: number;
    rejected: number;
    collected: number;
  }>;
  serviceTypeBreakdown: Array<{
    serviceTypeId: string;
    name: string;
    code: string;
    count: number;
  }>;
  recentActivity: Array<{
    id: string;
    toStatus: string;
    notes: string | null;
    createdAt: string;
    serviceRequest: {
      requestId: string;
      serviceType: { name: string; code: string };
      user: { name: string };
    };
  }>;
}

const CHART_COLORS = ["#059669", "#0d9488", "#0891b2", "#d97706", "#ea580c", "#dc2626", "#7c3aed", "#2563eb"];

export function AdminDashboardPage() {
  const { data: session } = useSession();
  const { navigate } = useAppStore();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard/stats");
      const data = await res.json();
      if (data.success) setStats(data.data);
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-amber-600 animate-spin" />
      </div>
    );
  }

  const completionRate = stats?.totalRequests
    ? Math.round(
        ((stats.statusMap.completed + stats.statusMap.collected) /
          stats.totalRequests) *
          100
      )
    : 0;

  const rejectionRate = stats?.totalRequests
    ? Math.round((stats.statusMap.rejected / stats.totalRequests) * 100)
    : 0;

  // Get last 6 months for bar chart
  const barChartData = stats?.monthlyStats
    ? stats.monthlyStats
        .filter((m) => m.total > 0)
        .slice(-6)
    : [];

  // Pie chart data
  const pieChartData = stats?.serviceTypeBreakdown
    ? stats.serviceTypeBreakdown.map((st) => ({
        name: st.code,
        fullName: st.name,
        value: st.count,
      }))
    : [];

  return (
    <div>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Dashboard Admin
          </h1>
          <p className="text-gray-500 mt-1">
            Selamat datang, {session?.user?.name || "Admin"}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8">
          <Card
            className="border-amber-200 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate("admin-requests")}
          >
            <CardContent className="p-3 md:p-5 flex items-center gap-3 md:gap-4">
              <div className="h-10 w-10 md:h-12 md:w-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
                <FileText className="h-5 w-5 md:h-6 md:w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-gray-900 text-xs md:text-sm lg:text-base leading-tight">Kelola Permohonan</h3>
                <p className="text-xs text-gray-500">{stats?.totalRequests || 0} permohonan</p>
              </div>
            </CardContent>
          </Card>
          <Card
            className="border-blue-200 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate("admin-users")}
          >
            <CardContent className="p-3 md:p-5 flex items-center gap-3 md:gap-4">
              <div className="h-10 w-10 md:h-12 md:w-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                <Users className="h-5 w-5 md:h-6 md:w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-gray-900 text-xs md:text-sm lg:text-base leading-tight">Kelola Pengguna</h3>
                <p className="text-xs text-gray-500">{stats?.totalUsers || 0} pengguna</p>
              </div>
            </CardContent>
          </Card>
          <Card
            className="border-amber-200 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate("admin-announcements")}
          >
            <CardContent className="p-3 md:p-5 flex items-center gap-3 md:gap-4">
              <div className="h-10 w-10 md:h-12 md:w-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
                <Bell className="h-5 w-5 md:h-6 md:w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-gray-900 text-xs md:text-sm lg:text-base leading-tight">Pengumuman</h3>
                <p className="text-xs text-gray-500">{stats?.totalAnnouncements || 0} pengumuman</p>
              </div>
            </CardContent>
          </Card>
          <Card
            className="border-purple-200 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate("admin-profile")}
          >
            <CardContent className="p-3 md:p-5 flex items-center gap-3 md:gap-4">
              <div className="h-10 w-10 md:h-12 md:w-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 shrink-0">
                <Settings className="h-5 w-5 md:h-6 md:w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-gray-900 text-xs md:text-sm lg:text-base leading-tight">Profil Kelurahan</h3>
                <p className="text-sm text-gray-500">Edit profil desa</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-4 mb-8">
          <Card className="border-amber-100">
            <CardContent className="p-4 text-center">
              <Clock className="h-5 w-5 text-amber-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-amber-700">
                {stats?.statusMap?.submitted || 0}
              </p>
              <p className="text-xs text-gray-500">Diajukan</p>
            </CardContent>
          </Card>
          <Card className="border-blue-100">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-5 w-5 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-blue-700">
                {stats?.statusMap?.verified || 0}
              </p>
              <p className="text-xs text-gray-500">Diverifikasi</p>
            </CardContent>
          </Card>
          <Card className="border-orange-100">
            <CardContent className="p-4 text-center">
              <TrendingUp className="h-5 w-5 text-orange-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-orange-700">
                {stats?.statusMap?.in_process || 0}
              </p>
              <p className="text-xs text-gray-500">Diproses</p>
            </CardContent>
          </Card>
          <Card className="border-green-100">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-5 w-5 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-green-700">
                {stats?.statusMap?.completed || 0}
              </p>
              <p className="text-xs text-gray-500">Selesai</p>
            </CardContent>
          </Card>
          <Card className="border-emerald-100">
            <CardContent className="p-4 text-center">
              <FileText className="h-5 w-5 text-emerald-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-emerald-700">
                {stats?.statusMap?.collected || 0}
              </p>
              <p className="text-xs text-gray-500">Diambil</p>
            </CardContent>
          </Card>
          <Card className="border-red-100">
            <CardContent className="p-4 text-center">
              <XCircle className="h-5 w-5 text-red-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-red-700">
                {stats?.statusMap?.rejected || 0}
              </p>
              <p className="text-xs text-gray-500">Ditolak</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Card className="border-amber-100">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-14 w-14 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
                <TrendingUp className="h-7 w-7" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Tingkat Penyelesaian</p>
                <p className="text-3xl font-bold text-amber-700">{completionRate}%</p>
                <p className="text-xs text-gray-400">
                  {stats?.statusMap?.completed || 0} selesai + {stats?.statusMap?.collected || 0} diambil dari {stats?.totalRequests || 0} total
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-red-100">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-14 w-14 bg-red-100 rounded-xl flex items-center justify-center text-red-600">
                <XCircle className="h-7 w-7" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Tingkat Penolakan</p>
                <p className="text-3xl font-bold text-red-700">{rejectionRate}%</p>
                <p className="text-xs text-gray-400">
                  {stats?.statusMap?.rejected || 0} ditolak dari {stats?.totalRequests || 0} total
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Bar Chart - Monthly Statistics */}
          <Card className="lg:col-span-2 border-amber-100">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-amber-600" />
                Statistik Bulanan
              </CardTitle>
            </CardHeader>
            <CardContent>
              {barChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={barChartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value: string) => value.substring(0, 3)}
                    />
                    <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid #e5e7eb",
                        boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                      }}
                    />
                    <Bar dataKey="completed" name="Selesai" fill="#059669" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="in_process" name="Diproses" fill="#d97706" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="submitted" name="Diajukan" fill="#f59e0b" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="rejected" name="Ditolak" fill="#dc2626" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Belum ada data statistik bulanan</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pie Chart - Service Type Distribution */}
          <Card className="border-amber-100">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <PieChartIcon className="h-5 w-5 text-amber-600" />
                Distribusi Layanan
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pieChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieChartData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number, name: string) => {
                        const item = pieChartData.find((p) => p.name === name);
                        return [`${value} permohonan`, item?.fullName || name];
                      }}
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid #e5e7eb",
                        boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                      }}
                    />
                    <Legend
                      formatter={(value: string) => {
                        const item = pieChartData.find((p) => p.name === value);
                        return item?.fullName || value;
                      }}
                      wrapperStyle={{ fontSize: "11px" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <PieChartIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Belum ada data distribusi layanan</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="border-amber-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-semibold">Aktivitas Terbaru</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("admin-requests")}
              className="text-amber-600"
            >
              Lihat Semua
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            {stats?.recentActivity && stats.recentActivity.length > 0 ? (
              <div className="space-y-3">
                {stats.recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {activity.serviceRequest.serviceType.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {activity.serviceRequest.requestId} &middot;{" "}
                          {activity.serviceRequest.user.name}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 hidden sm:inline">
                        {new Date(activity.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <StatusBadge status={activity.toStatus} showIcon={false} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center py-8 text-gray-500">
                Belum ada aktivitas
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
