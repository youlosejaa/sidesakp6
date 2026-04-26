"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/sidesa/status-badge";
import {
  FileText,
  PlusCircle,
  Clock,
  CheckCircle,
  Loader2,
  ArrowRight,
  LayoutDashboard,
} from "lucide-react";

interface DashboardStats {
  totalRequests: number;
  statusMap: Record<string, number>;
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

interface ServiceRequest {
  id: string;
  requestId: string;
  status: string;
  createdAt: string;
  serviceType: { name: string; code: string };
}

export function DashboardPage() {
  const { data: session } = useSession();
  const { navigate } = useAppStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentRequests, setRecentRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    try {
      const [statsRes, requestsRes] = await Promise.all([
        fetch("/api/dashboard/stats"),
        fetch("/api/service-requests?limit=5"),
      ]);
      const statsData = await statsRes.json();
      const requestsData = await requestsRes.json();

      if (statsData.success) setStats(statsData.data);
      if (requestsData.success) setRecentRequests(requestsData.data);
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-green-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="py-8 md:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Selamat Datang, {session?.user?.name || "Warga"}!
          </h1>
          <p className="text-gray-500 mt-1">
            Dashboard pelayanan administrasi Kelurahan Kampung 6 Kota Tarakan
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <Card
            className="border-green-200 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate("new-request")}
          >
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
                <PlusCircle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Buat Permohonan</h3>
                <p className="text-sm text-gray-500">Ajukan layanan baru</p>
              </div>
            </CardContent>
          </Card>
          <Card
            className="border-green-200 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate("my-requests")}
          >
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Permohonan Saya</h3>
                <p className="text-sm text-gray-500">Lihat status permohonan</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-green-100">
            <CardContent className="p-4 text-center">
              <FileText className="h-5 w-5 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-green-700">
                {stats?.totalRequests || 0}
              </p>
              <p className="text-xs text-gray-500">Total Permohonan</p>
            </CardContent>
          </Card>
          <Card className="border-amber-100">
            <CardContent className="p-4 text-center">
              <Clock className="h-5 w-5 text-amber-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-amber-700">
                {(stats?.statusMap?.submitted || 0) +
                  (stats?.statusMap?.verified || 0) +
                  (stats?.statusMap?.in_process || 0)}
              </p>
              <p className="text-xs text-gray-500">Sedang Diproses</p>
            </CardContent>
          </Card>
          <Card className="border-emerald-100">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-5 w-5 text-emerald-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-emerald-700">
                {(stats?.statusMap?.completed || 0) +
                  (stats?.statusMap?.collected || 0)}
              </p>
              <p className="text-xs text-gray-500">Selesai</p>
            </CardContent>
          </Card>
          <Card className="border-red-100">
            <CardContent className="p-4 text-center">
              <LayoutDashboard className="h-5 w-5 text-red-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-red-700">
                {stats?.statusMap?.rejected || 0}
              </p>
              <p className="text-xs text-gray-500">Ditolak</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Requests */}
        <Card className="border-green-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-semibold">Permohonan Terbaru</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("my-requests")}
              className="text-green-600 hover:text-green-700"
            >
              Lihat Semua
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            {recentRequests.length > 0 ? (
              <div className="space-y-3">
                {recentRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-green-50 transition-colors cursor-pointer"
                    onClick={() => navigate("request-detail", { id: req.id })}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {req.serviceType.name}
                        </p>
                        <p className="text-xs text-gray-500">{req.requestId}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={req.status} showIcon={false} />
                      <span className="text-xs text-gray-400 hidden sm:inline">
                        {new Date(req.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">Belum ada permohonan</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate("new-request")}
                  className="mt-3 border-green-200 text-green-700"
                >
                  Buat Permohonan Pertama
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
