'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useAppStore } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  PackageCheck,
  ClipboardList,
  Eye,
  TrendingUp,
  BarChart3,
} from 'lucide-react'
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
} from 'recharts'

interface StatusMap {
  submitted: number
  verified: number
  rejected: number
  in_process: number
  completed: number
  collected: number
}

interface MonthlyStat {
  month: string
  monthIndex: number
  total: number
  submitted: number
  verified: number
  in_process: number
  completed: number
  rejected: number
  collected: number
}

interface ServiceTypeBreakdown {
  serviceTypeId: string
  name: string
  code: string
  count: number
}

interface RecentRequest {
  id: string
  requestId: string
  status: string
  createdAt: string
  user: { id: string; name: string; email: string }
  serviceType: { id: string; name: string; code: string }
}

interface DashboardData {
  totalRequests: number
  statusMap: StatusMap
  monthlyStats: MonthlyStat[]
  serviceTypeBreakdown: ServiceTypeBreakdown[]
  recentActivity: unknown[]
  totalUsers: number | null
  totalAnnouncements: number
}

const STATUS_LABELS: Record<string, string> = {
  submitted: 'Diajukan',
  verified: 'Diverifikasi',
  rejected: 'Ditolak',
  in_process: 'Diproses',
  completed: 'Selesai',
  collected: 'Diambil',
}

const STATUS_COLORS: Record<string, string> = {
  submitted: 'bg-yellow-100 text-yellow-800',
  verified: 'bg-blue-100 text-blue-800',
  rejected: 'bg-red-100 text-red-800',
  in_process: 'bg-orange-100 text-orange-800',
  completed: 'bg-green-100 text-green-800',
  collected: 'bg-emerald-100 text-emerald-800',
}

const PIE_COLORS = [
  '#10b981',
  '#14b8a6',
  '#06b6d4',
  '#f59e0b',
  '#f97316',
  '#f43f5e',
  '#8b5cf6',
  '#6366f1',
]

export default function AdminDashboard() {
  const { data: session } = useSession()
  const navigate = useAppStore((s) => s.navigate)
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [recentRequests, setRecentRequests] = useState<RecentRequest[]>([])

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, requestsRes] = await Promise.all([
          fetch('/api/dashboard/stats'),
          fetch('/api/service-requests?limit=10&page=1'),
        ])

        if (statsRes.ok) {
          const statsJson = await statsRes.json()
          setData(statsJson.data)
        }

        if (requestsRes.ok) {
          const reqJson = await requestsRes.json()
          setRecentRequests(reqJson.data || [])
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  const statusMap = data?.statusMap || {
    submitted: 0,
    verified: 0,
    rejected: 0,
    in_process: 0,
    completed: 0,
    collected: 0,
  }

  const totalRequests = data?.totalRequests || 0
  const completedCount = statusMap.completed + statusMap.collected
  const rejectedCount = statusMap.rejected
  const completionRate =
    totalRequests > 0
      ? Math.round((completedCount / totalRequests) * 100)
      : 0
  const rejectionRate =
    totalRequests > 0
      ? Math.round((rejectedCount / totalRequests) * 100)
      : 0

  // Get last 6 months of stats
  const currentMonth = new Date().getMonth()
  const monthlyStats = (data?.monthlyStats || []).filter(
    (m) => m.monthIndex <= currentMonth && m.monthIndex >= currentMonth - 5
  )
  // Take only last 6 months that have data
  const last6Months = monthlyStats.slice(-6)

  const serviceTypeBreakdown = data?.serviceTypeBreakdown || []

  const statsCards = [
    {
      title: 'Total Permohonan',
      value: totalRequests,
      icon: ClipboardList,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
    },
    {
      title: 'Diajukan',
      value: statusMap.submitted,
      icon: FileText,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      title: 'Diproses',
      value: statusMap.in_process,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Selesai',
      value: statusMap.completed,
      icon: CheckCircle2,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Ditolak',
      value: statusMap.rejected,
      icon: XCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: 'Diambil',
      value: statusMap.collected,
      icon: PackageCheck,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin</h1>
          <p className="text-sm text-gray-500 mt-1">
            Selamat datang, {session?.user?.name || 'Admin'}
          </p>
        </div>
        <Button
          onClick={() => navigate('admin-requests')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          <BarChart3 className="h-4 w-4 mr-2" />
          Kelola Permohonan
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statsCards.map((card) => (
          <Card key={card.title} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${card.bgColor}`}>
                  <card.icon className={`h-5 w-5 ${card.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {card.value}
                  </p>
                  <p className="text-xs text-gray-500">{card.title}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-50">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Tingkat Penyelesaian</p>
                <p className="text-xl font-bold text-green-600">
                  {completionRate}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-50">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Tingkat Penolakan</p>
                <p className="text-xl font-bold text-red-600">
                  {rejectionRate}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Statistics Bar Chart */}
        <Card className="lg:col-span-2 border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">
              Statistik Bulanan
            </CardTitle>
          </CardHeader>
          <CardContent>
            {last6Months.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={last6Months}>
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value: string) => value.substring(0, 3)}
                  />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                    }}
                  />
                  <Bar
                    dataKey="total"
                    name="Total Permohonan"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="completed"
                    name="Selesai"
                    fill="#22c55e"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="rejected"
                    name="Ditolak"
                    fill="#ef4444"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-400">
                Belum ada data statistik bulanan
              </div>
            )}
          </CardContent>
        </Card>

        {/* Service Type Distribution Pie Chart */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">
              Distribusi Jenis Layanan
            </CardTitle>
          </CardHeader>
          <CardContent>
            {serviceTypeBreakdown.length > 0 ? (
              <div>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={serviceTypeBreakdown}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                    >
                      {serviceTypeBreakdown.map((_entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            PIE_COLORS[index % PIE_COLORS.length]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                  {serviceTypeBreakdown.map((item, index) => (
                    <div
                      key={item.serviceTypeId}
                      className="flex items-center justify-between text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor:
                              PIE_COLORS[index % PIE_COLORS.length],
                          }}
                        />
                        <span className="text-gray-600 truncate">
                          {item.name}
                        </span>
                      </div>
                      <span className="font-medium text-gray-900">
                        {item.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-400">
                Belum ada data distribusi layanan
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Requests Table */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">
              Permohonan Terbaru
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('admin-requests')}
              className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
            >
              Lihat Semua
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {recentRequests.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Pemohon</TableHead>
                    <TableHead className="hidden md:table-cell">
                      Jenis Layanan
                    </TableHead>
                    <TableHead className="hidden sm:table-cell">
                      Tanggal
                    </TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentRequests.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-mono text-sm">
                        {req.requestId}
                      </TableCell>
                      <TableCell className="font-medium">
                        {req.user.name}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {req.serviceType.name}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm text-gray-500">
                        {new Date(req.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={
                            STATUS_COLORS[req.status] ||
                            'bg-gray-100 text-gray-800'
                          }
                        >
                          {STATUS_LABELS[req.status] || req.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            navigate('request-detail', { id: req.id })
                          }
                          className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-gray-400">
              <ClipboardList className="h-12 w-12 mb-2" />
              <p>Belum ada permohonan</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
