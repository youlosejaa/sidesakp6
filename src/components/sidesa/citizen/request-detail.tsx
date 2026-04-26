'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useAppStore } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { StatusBadge } from '@/components/sidesa/status-badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ArrowLeft,
  Download,
  FileText,
  Loader2,
  CheckCircle2,
  Circle,
  Clock,
  XCircle,
  AlertTriangle,
} from 'lucide-react'

interface StatusLog {
  id: string
  fromStatus: string | null
  toStatus: string
  notes: string | null
  createdAt: string
}

interface Document {
  id: string
  fileName: string
  originalName: string
  fileType: string
  fileSize: number
  mimeType: string
  createdAt: string
}

interface ServiceRequestDetail {
  id: string
  requestId: string
  documentNumber: string | null
  status: string
  rejectionReason: string | null
  notes: string | null
  formData: string
  createdAt: string
  updatedAt: string
  user: {
    id: string
    name: string
    email: string
    nik: string | null
    phone: string | null
    address: string | null
  }
  serviceType: {
    id: string
    name: string
    code: string
    description: string | null
  }
  documents: Document[]
  statusLogs: StatusLog[]
}

const STATUS_FLOW: { key: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'submitted', label: 'Diajukan', icon: Clock },
  { key: 'verified', label: 'Diverifikasi', icon: CheckCircle2 },
  { key: 'in_process', label: 'Diproses', icon: Clock },
  { key: 'completed', label: 'Selesai', icon: CheckCircle2 },
  { key: 'collected', label: 'Diambil', icon: CheckCircle2 },
]

const REJECTED_STATUS = { key: 'rejected', label: 'Ditolak', icon: XCircle }

const adminStatusOptions = [
  { value: 'verified', label: 'Diverifikasi' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'in_process', label: 'Diproses' },
  { value: 'completed', label: 'Selesai' },
  { value: 'collected', label: 'Diambil' },
]

function getStatusLogForStatus(status: string, logs: StatusLog[]): StatusLog | undefined {
  return logs.find((log) => log.toStatus === status)
}

function isStatusReached(status: string, currentStatus: string, logs: StatusLog[]): boolean {
  return logs.some((log) => log.toStatus === status)
}

export function RequestDetail() {
  const { data: session } = useSession()
  const { pageParams, navigate } = useAppStore()
  const [request, setRequest] = useState<ServiceRequestDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Admin state
  const [adminStatus, setAdminStatus] = useState('')
  const [adminNotes, setAdminNotes] = useState('')
  const [adminRejectionReason, setAdminRejectionReason] = useState('')
  const [updating, setUpdating] = useState(false)

  const isAdmin = session?.user?.role === 'admin'

  useEffect(() => {
    async function fetchDetail() {
      const id = pageParams.id
      if (!id) {
        setError('ID Permohonan tidak ditemukan')
        setLoading(false)
        return
      }

      try {
        const res = await fetch(`/api/service-requests/${id}`)
        if (res.ok) {
          const data = await res.json()
          if (data.success) {
            setRequest(data.data)
          } else {
            setError(data.error || 'Gagal mengambil detail permohonan')
          }
        } else {
          setError('Gagal mengambil detail permohonan')
        }
      } catch (err) {
        console.error('Error fetching request detail:', err)
        setError('Terjadi kesalahan saat mengambil detail')
      } finally {
        setLoading(false)
      }
    }

    fetchDetail()
  }, [pageParams.id])

  const handleStatusUpdate = async () => {
    if (!request || !adminStatus) return

    setUpdating(true)
    try {
      const body: Record<string, unknown> = {
        status: adminStatus,
        notes: adminNotes || null,
      }

      if (adminStatus === 'rejected') {
        body.rejectionReason = adminRejectionReason
      }

      const res = await fetch(`/api/service-requests/${request.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (data.success) {
        setRequest(data.data)
        setAdminStatus('')
        setAdminNotes('')
        setAdminRejectionReason('')
      } else {
        alert(data.error || 'Gagal memperbarui status')
      }
    } catch (err) {
      console.error('Error updating status:', err)
      alert('Terjadi kesalahan saat memperbarui status')
    } finally {
      setUpdating(false)
    }
  }

  const parseFormData = (formDataStr: string): Record<string, string> => {
    try {
      return JSON.parse(formDataStr)
    } catch {
      return {}
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  if (error || !request) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-3" />
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Permohonan Tidak Ditemukan</h2>
        <p className="text-gray-500 text-sm mb-4">{error || 'Detail permohonan tidak tersedia'}</p>
        <Button
          variant="outline"
          onClick={() => navigate(isAdmin ? 'admin-requests' : 'my-requests')}
          className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali ke Daftar
        </Button>
      </div>
    )
  }

  const formDataParsed = parseFormData(request.formData)
  const isRejected = request.status === 'rejected'
  const hasResultDoc = request.documents.some((d) => d.fileType === 'result')

  // Build timeline items based on current status
  const timelineItems = [...STATUS_FLOW]
  if (isRejected) {
    // Insert rejected after the last reached status in the normal flow
    const rejectedLog = getStatusLogForStatus('rejected', request.statusLogs)
    const fromStatus = rejectedLog?.fromStatus
    const insertIndex = fromStatus
      ? STATUS_FLOW.findIndex((s) => s.key === fromStatus) + 1
      : 1
    timelineItems.splice(insertIndex, 0, REJECTED_STATUS)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(isAdmin ? 'admin-requests' : 'my-requests')}
          className="shrink-0"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Kembali
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              {request.requestId}
            </h1>
            <StatusBadge status={request.status} />
          </div>
          <p className="text-gray-500 text-sm mt-0.5">
            {request.serviceType.name} — Diajukan pada{' '}
            {new Date(request.createdAt).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      </div>

      {/* Request Info Card */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Informasi Permohonan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-500">ID Permohonan</span>
              <p className="font-semibold text-gray-900">{request.requestId}</p>
            </div>
            {request.documentNumber && (
              <div>
                <span className="text-gray-500">Nomor Dokumen</span>
                <p className="font-semibold text-emerald-700">{request.documentNumber}</p>
              </div>
            )}
            <div>
              <span className="text-gray-500">Jenis Layanan</span>
              <p className="font-semibold text-gray-900">{request.serviceType.name} ({request.serviceType.code})</p>
            </div>
            <div>
              <span className="text-gray-500">Tanggal Pengajuan</span>
              <p className="font-semibold text-gray-900">
                {new Date(request.createdAt).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
          {request.rejectionReason && (
            <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg">
              <p className="text-sm font-medium text-red-700">Alasan Penolakan:</p>
              <p className="text-sm text-red-600 mt-1">{request.rejectionReason}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Status Timeline */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Status Permohonan</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Desktop Timeline (horizontal) */}
          <div className="hidden md:flex items-start justify-between relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200" />
            {timelineItems.map((item, index) => {
              const reached = isStatusReached(item.key, request.status, request.statusLogs)
              const isCurrent = request.status === item.key
              const log = getStatusLogForStatus(item.key, request.statusLogs)
              const Icon = item.icon

              return (
                <div
                  key={item.key}
                  className="relative flex flex-col items-center text-center z-10"
                  style={{ flex: '1 1 0' }}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                      isCurrent
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : reached
                          ? 'bg-emerald-100 border-emerald-400 text-emerald-600'
                          : 'bg-white border-gray-200 text-gray-300'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <p
                    className={`text-xs font-medium mt-2 ${
                      isCurrent
                        ? 'text-emerald-700'
                        : reached
                          ? 'text-gray-700'
                          : 'text-gray-400'
                    }`}
                  >
                    {item.label}
                  </p>
                  {log && (
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {new Date(log.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  )}
                </div>
              )
            })}
          </div>

          {/* Mobile Timeline (vertical) */}
          <div className="md:hidden space-y-0">
            {timelineItems.map((item, index) => {
              const reached = isStatusReached(item.key, request.status, request.statusLogs)
              const isCurrent = request.status === item.key
              const log = getStatusLogForStatus(item.key, request.statusLogs)
              const Icon = item.icon

              return (
                <div key={item.key} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 ${
                        isCurrent
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : reached
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-600'
                            : 'bg-white border-gray-200 text-gray-300'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    {index < timelineItems.length - 1 && (
                      <div className={`w-0.5 h-8 ${reached ? 'bg-emerald-300' : 'bg-gray-200'}`} />
                    )}
                  </div>
                  <div className="pb-4">
                    <p
                      className={`text-sm font-medium ${
                        isCurrent
                          ? 'text-emerald-700'
                          : reached
                            ? 'text-gray-700'
                            : 'text-gray-400'
                      }`}
                    >
                      {item.label}
                    </p>
                    {log && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(log.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    )}
                    {log?.notes && (
                      <p className="text-xs text-gray-500 mt-0.5">{log.notes}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Form Data */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Data Formulir</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {Object.entries(formDataParsed).map(([key, value]) => (
              <div key={key}>
                <span className="text-gray-500 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
                </span>
                <p className="font-medium text-gray-900 mt-0.5">{value || '-'}</p>
              </div>
            ))}
          </div>
          {request.notes && (
            <>
              <Separator className="my-4" />
              <div>
                <span className="text-gray-500 text-sm">Catatan</span>
                <p className="font-medium text-gray-900 text-sm mt-0.5">{request.notes}</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Documents */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Dokumen</CardTitle>
        </CardHeader>
        <CardContent>
          {request.documents.length === 0 ? (
            <p className="text-sm text-gray-500">Tidak ada dokumen terlampir</p>
          ) : (
            <div className="space-y-2">
              {request.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="h-5 w-5 text-gray-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-700 truncate">
                        {doc.originalName}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge variant="outline" className="text-[10px] h-5">
                          {doc.fileType === 'result' ? 'Hasil' : 'Persyaratan'}
                        </Badge>
                        <span className="text-xs text-gray-400">
                          {(doc.fileSize / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(`/api/documents/${doc.id}`, '_blank')}
                    className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 shrink-0"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Result Document Download */}
          {(request.status === 'completed' || request.status === 'collected') && hasResultDoc && (
            <div className="mt-4 p-4 bg-emerald-50 border border-emerald-100 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  <div>
                    <p className="font-semibold text-emerald-800">Dokumen Hasil Tersedia</p>
                    <p className="text-sm text-emerald-600">
                      Dokumen telah selesai dan siap diunduh
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => {
                    const resultDoc = request.documents.find((d) => d.fileType === 'result')
                    if (resultDoc) {
                      window.open(`/api/documents/${resultDoc.id}`, '_blank')
                    }
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Unduh
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Admin: Status Update */}
      {isAdmin && request.status !== 'collected' && request.status !== 'rejected' && (
        <Card className="border-0 shadow-sm border-t-2 border-t-emerald-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Perbarui Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Ubah Status</Label>
              <Select value={adminStatus} onValueChange={setAdminStatus}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Pilih status baru..." />
                </SelectTrigger>
                <SelectContent>
                  {adminStatusOptions
                    .filter((opt) => {
                      const currentIndex = STATUS_FLOW.findIndex((s) => s.key === request.status)
                      const optIndex = STATUS_FLOW.findIndex((s) => s.key === opt.value)
                      return opt.value === 'rejected' || optIndex > currentIndex
                    })
                    .map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {adminStatus === 'rejected' && (
              <div>
                <Label>Alasan Penolakan *</Label>
                <Textarea
                  value={adminRejectionReason}
                  onChange={(e) => setAdminRejectionReason(e.target.value)}
                  placeholder="Masukkan alasan penolakan..."
                  rows={2}
                  className="mt-1.5"
                />
              </div>
            )}

            <div>
              <Label>Catatan</Label>
              <Textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Tambahkan catatan (opsional)..."
                rows={2}
                className="mt-1.5"
              />
            </div>

            <Button
              onClick={handleStatusUpdate}
              disabled={!adminStatus || updating || (adminStatus === 'rejected' && !adminRejectionReason)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {updating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Memperbarui...
                </>
              ) : (
                'Perbarui Status'
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
