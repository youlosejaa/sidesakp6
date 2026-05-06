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
  AlertCircle,
} from "lucide-react";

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

const defaultStatusMap: Record<string, number> = {
  submitted: 0,
  verified: 0,
  rejected: 0,
  in_process: 0,
  completed: 0,
  collected: 0,
};

// ============ CSS BAR CHART ============
function CssBarChart({ data }: { data: Array<{ month: string; total: number; completed: number; submitted: number; in_process: number; rejected: number }> }) {
  const hasAnyData = data.some((d) => d.total > 0);
  if (data.length === 0 || !hasAnyData) {
    return (
      <div className="h-[260px] flex items-center justify-center text-gray-400">
        <div className="text-center">
          <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Belum ada data statistik bulanan</p>
        </div>
      </div>
    );
  }

  const maxTotal = Math.max(...data.map((d) => d.total), 1);

  return (
    <div className="space-y-3">
      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs">
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" /> Selesai</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-amber-600" /> Diproses</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Diajukan</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-red-600" /> Ditolak</span>
      </div>

      {/* Bars */}
      <div className="flex items-end gap-2 h-[220px]">
        {data.map((item, idx) => {
          const totalH = (item.total / maxTotal) * 100;
          const completedH = (item.completed / maxTotal) * 100;
          const inProcessH = (item.in_process / maxTotal) * 100;
          const submittedH = (item.submitted / maxTotal) * 100;
          const rejectedH = (item.rejected / maxTotal) * 100;

          return (
            <div key={idx} className="flex-1 flex flex-col items-center gap-1 min-w-0">
              <span className="text-[10px] font-semibold text-gray-700">{item.total}</span>
              <div className="w-full relative" style={{ height: "200px" }}>
                <div className="absolute bottom-0 w-full flex flex-col-reverse rounded-t-sm overflow-hidden" style={{ height: `${Math.max(totalH, 2)}%` }}>
                  <div style={{ height: `${item.total > 0 ? (completedH / totalH) * 100 : 0}%` }} className="bg-emerald-600 w-full" />
                  <div style={{ height: `${item.total > 0 ? (inProcessH / totalH) * 100 : 0}%` }} className="bg-amber-600 w-full" />
                  <div style={{ height: `${item.total > 0 ? (submittedH / totalH) * 100 : 0}%` }} className="bg-amber-400 w-full" />
                  <div style={{ height: `${item.total > 0 ? (rejectedH / totalH) * 100 : 0}%` }} className="bg-red-600 w-full" />
                </div>
              </div>
              <span className="text-[10px] text-gray-500 truncate w-full text-center">{item.month.substring(0, 3)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============ CSS DONUT CHART ============
function CssDonutChart({ data }: { data: Array<{ name: string; fullName: string; value: number; color: string }> }) {
  if (data.length === 0) {
    return (
      <div className="h-[260px] flex items-center justify-center text-gray-400">
        <div className="text-center">
          <PieChartIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Belum ada data distribusi layanan</p>
        </div>
      </div>
    );
  }

  const total = data.reduce((sum, d) => sum + d.value, 0);

  // Build segments with cumulative percentages using reduce (no mutation)
  const segments = data.reduce<Array<{
    name: string; fullName: string; value: number; color: string; percent: number; startPercent: number;
  }>>((acc, item, idx) => {
    const percent = total > 0 ? (item.value / total) * 100 : 0;
    const startPercent = acc.length > 0 ? acc[idx - 1].startPercent + acc[idx - 1].percent : 0;
    acc.push({ ...item, percent, startPercent });
    return acc;
  }, []);

  // SVG donut using stroke-dasharray
  const radius = 60;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <svg width="160" height="160" viewBox="0 0 160 160">
          {/* Background circle */}
          <circle cx="80" cy="80" r={radius} fill="none" stroke="#f3f4f6" strokeWidth="24" />
          {/* Segments */}
          {segments.map((seg, idx) => {
            const dashLength = (seg.percent / 100) * circumference;
            const dashOffset = -(seg.startPercent / 100) * circumference;
            return (
              <circle
                key={idx}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="24"
                strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
                transform="rotate(-90 80 80)"
                className="transition-all duration-500"
              />
            );
          })}
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-gray-900">{total}</span>
          <span className="text-[10px] text-gray-500">Total</span>
        </div>
      </div>
      {/* Legend */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 w-full">
        {segments.map((seg, idx) => (
          <div key={idx} className="flex items-center gap-1.5 text-xs">
            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
            <span className="text-gray-600 truncate">{seg.fullName}</span>
            <span className="text-gray-400 font-medium ml-auto">{seg.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  const { data: session } = useSession();
  const { navigate } = useAppStore();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

const fetchStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/dashboard/stats");
      console.log("[AdminDashboard] Fetch stats response:", res.status);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      console.log("[AdminDashboard] Stats data:", data);
      if (data.success) {
        setStats(data.data);
      } else {
        setError(data.error || "Gagal memuat statistik");
      }
    } catch (err) {
      console.error("[AdminDashboard] Fetch error:", err);
      setError("Terjadi kesalahan jaringan");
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

  if (error) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <Card className="max-w-md border-amber-100">
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-red-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">{error}</p>
            <Button
              onClick={fetchStats}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              Coba Lagi
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusMap = stats?.statusMap || defaultStatusMap;
  const totalRequests = stats?.totalRequests || 0;

  const completionRate = totalRequests
    ? Math.round(
        ((statusMap.completed + statusMap.collected) / totalRequests) * 100
      )
    : 0;

  const rejectionRate = totalRequests
    ? Math.round((statusMap.rejected / totalRequests) * 100)
    : 0;

// Get last 6 months for bar chart
  const barChartData = Array.isArray(stats?.monthlyStats)
    ? stats!.monthlyStats.slice(-6)
    : [];

  // Pie chart data
  const pieChartData = Array.isArray(stats?.serviceTypeBreakdown)
    ? stats.serviceTypeBreakdown.map((st, idx) => ({
        name: st.code,
        fullName: st.name,
        value: st.count,
        color: CHART_COLORS[idx % CHART_COLORS.length],
      }))
    : [];

  // Recent activity
  const recentActivity = Array.isArray(stats?.recentActivity)
    ? stats.recentActivity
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
                <p className="text-xs text-gray-500">{totalRequests} permohonan</p>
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
                {statusMap.submitted || 0}
              </p>
              <p className="text-xs text-gray-500">Diajukan</p>
            </CardContent>
          </Card>
          <Card className="border-blue-100">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-5 w-5 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-blue-700">
                {statusMap.verified || 0}
              </p>
              <p className="text-xs text-gray-500">Diverifikasi</p>
            </CardContent>
          </Card>
          <Card className="border-orange-100">
            <CardContent className="p-4 text-center">
              <TrendingUp className="h-5 w-5 text-orange-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-orange-700">
                {statusMap.in_process || 0}
              </p>
              <p className="text-xs text-gray-500">Diproses</p>
            </CardContent>
          </Card>
          <Card className="border-green-100">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-5 w-5 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-green-700">
                {statusMap.completed || 0}
              </p>
              <p className="text-xs text-gray-500">Selesai</p>
            </CardContent>
          </Card>
          <Card className="border-emerald-100">
            <CardContent className="p-4 text-center">
              <FileText className="h-5 w-5 text-emerald-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-emerald-700">
                {statusMap.collected || 0}
              </p>
              <p className="text-xs text-gray-500">Diambil</p>
            </CardContent>
          </Card>
          <Card className="border-red-100">
            <CardContent className="p-4 text-center">
              <XCircle className="h-5 w-5 text-red-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-red-700">
                {statusMap.rejected || 0}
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
                  {statusMap.completed || 0} selesai + {statusMap.collected || 0} diambil dari {totalRequests} total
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
                  {statusMap.rejected || 0} ditolak dari {totalRequests} total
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
              <CssBarChart data={barChartData} />
            </CardContent>
          </Card>

          {/* Donut Chart - Service Type Distribution */}
          <Card className="border-amber-100">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <PieChartIcon className="h-5 w-5 text-amber-600" />
                Distribusi Layanan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CssDonutChart data={pieChartData} />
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
            {recentActivity.length > 0 ? (
              <div className="space-y-3">
                {recentActivity.map((activity) => (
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
                          {activity.serviceRequest.requestId} ·{" "}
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
<StatusBadge status={activity.toStatus as "submitted" | "verified" | "in_process" | "completed" | "rejected" | "collected"} showIcon={false} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Clock className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">Belum ada aktivitas</p>
                <p className="text-gray-400 text-xs mt-1">Aktivitas akan muncul saat ada perubahan status permohonan</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}