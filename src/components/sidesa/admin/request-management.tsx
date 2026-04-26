'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Search,
  RotateCcw,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Filter,
} from 'lucide-react'
import { toast } from '@/hooks/use-toast'

interface ServiceRequest {
  id: string
  requestId: string
  status: string
  createdAt: string
  notes: string | null
  rejectionReason: string | null
  user: {
    id: string
    name: string
    email: string
    nik: string | null
  }
  serviceType: {
    id: string
    name: string
    code: string
  }
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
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

// Valid status transitions
const STATUS_TRANSITIONS: Record<string, string[]> = {
  submitted: ['verified', 'rejected'],
  verified: ['in_process', 'rejected'],
  in_process: ['completed', 'rejected'],
  completed: ['collected'],
  collected: [],
  rejected: [],
}

export default function RequestManagement() {
  const navigate = useAppStore((s) => s.navigate)
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })
  const [loading, setLoading] = useState(true)

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [serviceTypeFilter, setServiceTypeFilter] = useState('')
  const [serviceTypes, setServiceTypes] = useState<
    { id: string; name: string; code: string }[]
  >([])

  // Status update dialog
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [selectedRequest, setSelectedRequest] =
    useState<ServiceRequest | null>(null)
  const [newStatus, setNewStatus] = useState('')
  const [statusNotes, setStatusNotes] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)

  // Fetch service types for filter
  useEffect(() => {
    fetch('/api/service-types')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setServiceTypes(json.data)
      })
      .catch(console.error)
  }, [])

  const fetchRequests = useCallback(
    async (page = 1) => {
      setLoading(true)
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: pagination.limit.toString(),
        })
        if (searchQuery) params.set('search', searchQuery)
        if (statusFilter) params.set('status', statusFilter)

        const res = await fetch(`/api/service-requests?${params}`)
        if (res.ok) {
          const json = await res.json()
          setRequests(json.data || [])
          if (json.pagination) setPagination(json.pagination)
        }
      } catch (error) {
        console.error('Failed to fetch requests:', error)
      } finally {
        setLoading(false)
      }
    },
    [searchQuery, statusFilter, pagination.limit]
  )

  useEffect(() => {
    fetchRequests(1)
  }, [searchQuery, statusFilter, fetchRequests])

  const handleStatusUpdate = async () => {
    if (!selectedRequest || !newStatus) return

    if (newStatus === 'rejected' && !statusNotes.trim()) {
      toast({
        title: 'Error',
        description: 'Alasan penolakan harus diisi',
        variant: 'destructive',
      })
      return
    }

    setUpdatingStatus(true)
    try {
      const body: Record<string, string> = { status: newStatus }
      if (statusNotes.trim()) body.notes = statusNotes.trim()
      if (newStatus === 'rejected') body.rejectionReason = statusNotes.trim()

      const res = await fetch(`/api/service-requests/${selectedRequest.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (res.ok) {
        toast({
          title: 'Berhasil',
          description: `Status permohonan berhasil diubah ke ${STATUS_LABELS[newStatus]}`,
        })
        setStatusDialogOpen(false)
        setSelectedRequest(null)
        setNewStatus('')
        setStatusNotes('')
        fetchRequests(pagination.page)
      } else {
        const json = await res.json()
        toast({
          title: 'Error',
          description: json.error || 'Gagal mengubah status',
          variant: 'destructive',
        })
      }
    } catch {
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat mengubah status',
        variant: 'destructive',
      })
    } finally {
      setUpdatingStatus(false)
    }
  }

  const openStatusDialog = (request: ServiceRequest) => {
    setSelectedRequest(request)
    setNewStatus('')
    setStatusNotes('')
    setStatusDialogOpen(true)
  }

  const resetFilters = () => {
    setSearchQuery('')
    setStatusFilter('')
    setServiceTypeFilter('')
  }

  const goToPage = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages) {
      fetchRequests(page)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Kelola Permohonan
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Kelola semua permohonan layanan administrasi desa
        </p>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <Label className="text-xs text-gray-500">Cari</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="ID permohonan atau nama..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs text-gray-500">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Semua status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua status</SelectItem>
                  <SelectItem value="submitted">Diajukan</SelectItem>
                  <SelectItem value="verified">Diverifikasi</SelectItem>
                  <SelectItem value="in_process">Diproses</SelectItem>
                  <SelectItem value="completed">Selesai</SelectItem>
                  <SelectItem value="collected">Diambil</SelectItem>
                  <SelectItem value="rejected">Ditolak</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-gray-500">Jenis Layanan</Label>
              <Select
                value={serviceTypeFilter}
                onValueChange={setServiceTypeFilter}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Semua layanan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua layanan</SelectItem>
                  {serviceTypes.map((st) => (
                    <SelectItem key={st.id} value={st.id}>
                      {st.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={resetFilters}
                className="w-full"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset Filter
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <div className="flex items-center justify-between p-4 border-b">
            <div className="text-sm text-gray-500">
              Total: <span className="font-medium">{pagination.total}</span>{' '}
              permohonan
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => fetchRequests(pagination.page)}
              className="text-emerald-600"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
            </div>
          ) : requests.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID Permohonan</TableHead>
                      <TableHead>Pemohon</TableHead>
                      <TableHead className="hidden md:table-cell">
                        NIK
                      </TableHead>
                      <TableHead className="hidden lg:table-cell">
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
                    {requests.map((req) => (
                      <TableRow key={req.id}>
                        <TableCell className="font-mono text-sm">
                          {req.requestId}
                        </TableCell>
                        <TableCell className="font-medium">
                          {req.user.name}
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-sm text-gray-500">
                          {req.user.nik || '-'}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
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
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                navigate('request-detail', { id: req.id })
                              }
                              className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                              title="Detail"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {STATUS_TRANSITIONS[req.status]?.length > 0 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openStatusDialog(req)}
                                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                title="Ubah Status"
                              >
                                <RefreshCw className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between p-4 border-t">
                <div className="text-sm text-gray-500">
                  Halaman {pagination.page} dari {pagination.totalPages || 1}
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={pagination.limit.toString()}
                    onValueChange={(value) => {
                      setPagination((prev) => ({
                        ...prev,
                        limit: parseInt(value),
                      }))
                      fetchRequests(1)
                    }}
                  >
                    <SelectTrigger className="w-[80px] h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5</SelectItem>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(pagination.page - 1)}
                    disabled={pagination.page <= 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(pagination.page + 1)}
                    disabled={pagination.page >= pagination.totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <Search className="h-12 w-12 mb-2" />
              <p>Tidak ada permohonan ditemukan</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Status Update Dialog */}
      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ubah Status Permohonan</DialogTitle>
            <DialogDescription>
              Ubah status permohonan {selectedRequest?.requestId}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label className="text-sm font-medium">Status Saat Ini</Label>
              <div className="mt-1">
                <Badge
                  variant="secondary"
                  className={
                    STATUS_COLORS[selectedRequest?.status || ''] ||
                    'bg-gray-100 text-gray-800'
                  }
                >
                  {STATUS_LABELS[selectedRequest?.status || ''] ||
                    selectedRequest?.status}
                </Badge>
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium">Status Baru</Label>
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Pilih status baru" />
                </SelectTrigger>
                <SelectContent>
                  {(
                    STATUS_TRANSITIONS[selectedRequest?.status || ''] || []
                  ).map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium">
                {newStatus === 'rejected'
                  ? 'Alasan Penolakan *'
                  : 'Catatan'}
              </Label>
              <Textarea
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                placeholder={
                  newStatus === 'rejected'
                    ? 'Masukkan alasan penolakan...'
                    : 'Tambahkan catatan (opsional)...'
                }
                className="mt-1"
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setStatusDialogOpen(false)}
              disabled={updatingStatus}
            >
              Batal
            </Button>
            <Button
              onClick={handleStatusUpdate}
              disabled={!newStatus || updatingStatus}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {updatingStatus && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Simpan Perubahan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
