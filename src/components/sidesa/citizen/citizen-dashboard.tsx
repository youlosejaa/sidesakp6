'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useAppStore } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/sidesa/status-badge'
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  ArrowRight,
  Loader2,
} from 'lucide-react'

interface DashboardStats {
  totalRequests: number
  statusMap: Record<string, number>
}

interface RecentRequest {
  id: string
  requestId: string
  status: string
  createdAt: string
  serviceType: {
    name: string
    code: string
  }
}

export function CitizenDashboard() {
  const { data: session } = useSession()
  const navigate = useAppStore((s) => s.navigate)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentRequests, setRecentRequests] = useState<RecentRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, requestsRes] = await Promise.all([
          fetch('/api/dashboard/stats'),
          fetch('/api/service-requests?limit=5'),
        ])

        if (statsRes.ok) {
          const statsData = await statsRes.json()
          if (statsData.success) {
            setStats(statsData.data)
          }
        }

        if (requestsRes.ok) {
          const requestsData = await requestsRes.json()
          if (requestsData.success) {
            setRecentRequests(requestsData.data)
          }
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const processingCount = stats?.statusMap?.in_process || 0
  const completedCount = (stats?.statusMap?.completed || 0) + (stats?.statusMap?.collected || 0)
  const rejectedCount = stats?.statusMap?.rejected || 0

  const statCards = [
    {
      title: 'Total Permohonan',
      value: stats?.totalRequests || 0,
      icon: FileText,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      title: 'Sedang Diproses',
      value: processingCount,
      icon: Clock,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
    },
    {
      title: 'Selesai',
      value: completedCount,
      icon: CheckCircle2,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      title: 'Ditolak',
      value: rejectedCount,
      icon: XCircle,
      color: 'text-red-600',
      bg: 'bg-red-50',
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Selamat Datang, {session?.user?.name || 'Warga'}!
          </h1>
          <p className="text-gray-500 mt-1">
            Kelola permohonan layanan administrasi desa Anda di sini.
          </p>
        </div>
        <Button
          onClick={() => navigate('new-request')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
        >
          <Plus className="h-4 w-4 mr-2" />
          Buat Permohonan Baru
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="border-0 shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className={`${stat.bg} p-2.5 sm:p-3 rounded-xl`}>
                  <stat.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium">{stat.title}</p>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Requests */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">Permohonan Terbaru</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('my-requests')}
              className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
            >
              Lihat Semua
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {recentRequests.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Belum ada permohonan</p>
              <Button
                onClick={() => navigate('new-request')}
                variant="outline"
                size="sm"
                className="mt-3 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              >
                <Plus className="h-4 w-4 mr-1" />
                Buat Permohonan Pertama
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between p-3 sm:p-4 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => navigate('request-detail', { id: request.id })}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-gray-900 truncate">
                        {request.requestId}
                      </span>
                      <StatusBadge status={request.status} />
                    </div>
                    <p className="text-sm text-gray-500 mt-1 truncate">
                      {request.serviceType.name}
                    </p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-xs text-gray-400">
                      {new Date(request.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
