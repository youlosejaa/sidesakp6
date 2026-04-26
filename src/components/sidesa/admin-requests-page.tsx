"use client";

import { useEffect, useState, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/sidesa/status-badge";
import {
  FileText,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Eye,
  Edit3,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

interface ServiceRequest {
  id: string;
  requestId: string;
  status: string;
  rejectionReason: string | null;
  notes: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string };
  serviceType: { id: string; name: string; code: string };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const statusTransitions: Record<string, { label: string; value: string }[]> = {
  submitted: [
    { label: "Verifikasi", value: "verified" },
    { label: "Tolak", value: "rejected" },
  ],
  verified: [
    { label: "Proses", value: "in_process" },
    { label: "Tolak", value: "rejected" },
  ],
  in_process: [
    { label: "Selesaikan", value: "completed" },
    { label: "Tolak", value: "rejected" },
  ],
  completed: [{ label: "Diambil", value: "collected" }],
  collected: [],
  rejected: [],
};

export function AdminRequestsPage() {
  const { navigate } = useAppStore();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [updating, setUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [updateError, setUpdateError] = useState("");

  const fetchRequests = useCallback(
    async (page: number, status: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: "10",
        });
        if (status) params.set("status", status);
        const res = await fetch(`/api/service-requests?${params}`);
        const data = await res.json();
        if (data.success) {
          setRequests(data.data);
          setPagination(data.pagination);
        }
      } catch {
        // silent fail
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchRequests(1, statusFilter);
  }, [statusFilter, fetchRequests]);

  const handleUpdateStatus = async () => {
    if (!selectedRequest || !newStatus) return;
    setUpdating(true);
    setUpdateSuccess(false);
    setUpdateError("");

    try {
      const body: Record<string, string> = { status: newStatus };
      if (adminNotes) body.notes = adminNotes;
      if (newStatus === "rejected" && rejectionReason) {
        body.rejectionReason = rejectionReason;
      }

      const res = await fetch(`/api/service-requests/${selectedRequest.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (data.success) {
        setUpdateSuccess(true);
        setTimeout(() => {
          fetchRequests(pagination.page, statusFilter);
          setSelectedRequest(null);
          setNewStatus("");
          setAdminNotes("");
          setRejectionReason("");
          setUpdateSuccess(false);
        }, 1000);
      } else {
        setUpdateError(data.error || "Gagal memperbarui status");
      }
    } catch {
      setUpdateError("Terjadi kesalahan jaringan");
    } finally {
      setUpdating(false);
    }
  };

  const statusFilters = [
    { value: "", label: "Semua" },
    { value: "submitted", label: "Diajukan" },
    { value: "verified", label: "Diverifikasi" },
    { value: "in_process", label: "Diproses" },
    { value: "completed", label: "Selesai" },
    { value: "collected", label: "Diambil" },
    { value: "rejected", label: "Ditolak" },
  ];

  return (
    <div>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Kelola Permohonan</h1>
          <p className="text-gray-500 text-sm mt-1">
            Kelola semua permohonan layanan administrasi
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari permohonan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 border-amber-200 focus:border-amber-500 focus:ring-amber-500"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {statusFilters.map((f) => (
              <Button
                key={f.value}
                variant={statusFilter === f.value ? "default" : "outline"}
                size="sm"
                className={
                  statusFilter === f.value
                    ? "bg-amber-600 hover:bg-amber-700 text-white"
                    : "border-amber-200 text-gray-600"
                }
                onClick={() => setStatusFilter(f.value)}
              >
                {f.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 text-amber-600 animate-spin" />
          </div>
        ) : requests.length > 0 ? (
          <>
            <div className="space-y-3">
              {requests
                .filter(
                  (r) =>
                    !search ||
                    r.requestId.toLowerCase().includes(search.toLowerCase()) ||
                    r.user.name.toLowerCase().includes(search.toLowerCase()) ||
                    r.serviceType.name.toLowerCase().includes(search.toLowerCase())
                )
                .map((req) => (
                  <Card key={req.id} className="border-amber-50">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600 shrink-0">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">
                            {req.serviceType.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {req.requestId} &middot; {req.user.name}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-400 hidden sm:block">
                          {new Date(req.createdAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                        <StatusBadge status={req.status} showIcon={false} />
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              navigate("request-detail", { id: req.id })
                            }
                            className="text-amber-600 hover:bg-amber-50"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {statusTransitions[req.status]?.length > 0 && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedRequest(req);
                                    setNewStatus("");
                                    setAdminNotes("");
                                    setRejectionReason("");
                                    setUpdateSuccess(false);
                                  }}
                                  className="text-blue-600 hover:bg-blue-50"
                                >
                                  <Edit3 className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Update Status Permohonan</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4 mt-4">
                                  {updateError && (
                                    <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                                      <AlertCircle className="h-4 w-4 shrink-0" />
                                      {updateError}
                                    </div>
                                  )}
                                  {updateSuccess && (
                                    <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                                      <CheckCircle className="h-4 w-4" />
                                      Status berhasil diperbarui!
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-sm text-gray-600">
                                      <strong>{req.serviceType.name}</strong> - {req.requestId}
                                    </p>
                                    <p className="text-xs text-gray-400">
                                      Pemohon: {req.user.name}
                                    </p>
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Status Baru</Label>
                                    <Select value={newStatus} onValueChange={setNewStatus}>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Pilih status baru" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {statusTransitions[req.status]?.map((t) => (
                                          <SelectItem key={t.value} value={t.value}>
                                            {t.label}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  {newStatus === "rejected" && (
                                    <div className="space-y-2">
                                      <Label>Alasan Penolakan *</Label>
                                      <Textarea
                                        value={rejectionReason}
                                        onChange={(e) => setRejectionReason(e.target.value)}
                                        placeholder="Masukkan alasan penolakan"
                                        rows={3}
                                        className="max-h-[120px] overflow-y-auto resize-none"
                                      />
                                    </div>
                                  )}
                                  <div className="space-y-2">
                                    <Label>Catatan (Opsional)</Label>
                                    <Textarea
                                      value={adminNotes}
                                      onChange={(e) => setAdminNotes(e.target.value)}
                                      placeholder="Catatan tambahan"
                                      rows={2}
                                      className="max-h-[100px] overflow-y-auto resize-none"
                                    />
                                  </div>
                                  <Button
                                    onClick={handleUpdateStatus}
                                    disabled={!newStatus || updating || (newStatus === "rejected" && !rejectionReason)}
                                    className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                                  >
                                    {updating ? (
                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    ) : null}
                                    Update Status
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchRequests(pagination.page - 1, statusFilter)}
                  className="border-amber-200"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-gray-500">
                  Halaman {pagination.page} dari {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => fetchRequests(pagination.page + 1, statusFilter)}
                  className="border-amber-200"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Belum ada permohonan</p>
          </div>
        )}
      </div>
    </div>
  );
}
