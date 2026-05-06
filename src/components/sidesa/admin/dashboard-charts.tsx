"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, PieChartIcon } from "lucide-react";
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

const CHART_COLORS = [
  "#059669",
  "#0d9488",
  "#0891b2",
  "#d97706",
  "#ea580c",
  "#dc2626",
  "#7c3aed",
  "#2563eb",
];

interface AdminStats {
  monthlyStats?: Array<{
    month: string;
    total: number;
    submitted: number;
    completed: number;
    in_process: number;
    rejected: number;
  }>;
  serviceTypeBreakdown?: Array<{
    name: string;
    code: string;
    count: number;
  }>;
}

export function DashboardCharts({ stats }: { stats: AdminStats | null }) {
  const monthlyStats = Array.isArray(stats?.monthlyStats)
    ? stats!.monthlyStats
    : [];
  const serviceTypeBreakdown = Array.isArray(stats?.serviceTypeBreakdown)
    ? stats!.serviceTypeBreakdown
    : [];

  const barChartData = monthlyStats.filter((m) => m.total > 0).slice(-6);

  const pieChartData = serviceTypeBreakdown.map((st) => ({
    name: st.code,
    fullName: st.name,
    value: st.count,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
              <BarChart
                data={barChartData}
                margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
              >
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
                <Bar
                  dataKey="completed"
                  name="Selesai"
                  fill="#059669"
                  radius={[2, 2, 0, 0]}
                />
                <Bar
                  dataKey="in_process"
                  name="Diproses"
                  fill="#d97706"
                  radius={[2, 2, 0, 0]}
                />
                <Bar
                  dataKey="submitted"
                  name="Diajukan"
                  fill="#f59e0b"
                  radius={[2, 2, 0, 0]}
                />
                <Bar
                  dataKey="rejected"
                  name="Ditolak"
                  fill="#dc2626"
                  radius={[2, 2, 0, 0]}
                />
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
  );
}
