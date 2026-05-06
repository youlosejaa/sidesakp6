"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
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
  Download,
  Upload,
  FileCheck,
  PackageCheck,
  X,
  Clock,
  User,
  Calendar,
} from "lucide-react";

interface Document {
  id: string;
  originalName: string;
  fileType: string;
  fileName: string;
  fileSize: number;
}

interface ServiceRequest {
  id: string;
  requestId: string;
  status: string;
  rejectionReason: string | null;
  notes: string | null;
  documentNumber: string | null;
  formData: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    nik: string | null;
    phone: string | null;
    address: string | null;
  };
  serviceType: { id: string; name: string; code: string; template?: string };
  documents: Document[];
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface StatusLog {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  notes: string | null;
  createdAt: string;
}

interface RequestDetail extends ServiceRequest {
  statusLogs: StatusLog[];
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

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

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

  // Status update dialog
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [updating, setUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [updateError, setUpdateError] = useState("");

  // Result document upload (in status update dialog)
  const [resultFiles, setResultFiles] = useState<File[]>([]);
  const [uploadingResult, setUploadingResult] = useState(false);
  const resultFileRef = useRef<HTMLInputElement>(null);

  // Detail dialog
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailData, setDetailData] = useState<RequestDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Detail dialog result file upload
  const [detailResultFiles, setDetailResultFiles] = useState<File[]>([]);
  const [uploadingDetailResult, setUploadingDetailResult] = useState(false);
  const [detailUploadSuccess, setDetailUploadSuccess] = useState(false);
  const [detailUploadError, setDetailUploadError] = useState("");
  const detailResultFileRef = useRef<HTMLInputElement>(null);

  const fetchRequests = useCallback(async (page: number, status: string) => {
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
  }, []);

  useEffect(() => {
    fetchRequests(1, statusFilter);
  }, [statusFilter, fetchRequests]);

  // Fetch detail for the eye icon
  const openDetail = async (req: ServiceRequest) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailData(null);
    setDetailResultFiles([]);
    setDetailUploadSuccess(false);
    setDetailUploadError("");
    try {
      const res = await fetch(`/api/service-requests/${req.id}`);
      const data = await res.json();
      if (data.success) {
        setDetailData(data.data);
      }
    } catch {
      // silent
    } finally {
      setDetailLoading(false);
    }
  };

  const addDetailResultFiles = (files: FileList | null) => {
    if (!files) return;
    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > MAX_FILE_SIZE) {
        setDetailUploadError(`File "${file.name}" melebihi batas 2MB`);
        continue;
      }
      validFiles.push(file);
    }
    if (validFiles.length > 0) {
      setDetailResultFiles((prev) => [...prev, ...validFiles]);
      setDetailUploadError("");
    }
  };

  const removeDetailResultFile = (index: number) => {
    setDetailResultFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUploadDetailResult = async () => {
    if (!detailData || detailResultFiles.length === 0) return;
    setUploadingDetailResult(true);
    setDetailUploadError("");
    setDetailUploadSuccess(false);
    let hasError = false;
    try {
      for (const file of detailResultFiles) {
        const fileFormData = new FormData();
        fileFormData.append("file", file);
        fileFormData.append("serviceRequestId", detailData.id);
        fileFormData.append("fileType", "result");
        const res = await fetch("/api/upload", {
          method: "POST",
          body: fileFormData,
        });
        const data = await res.json();
        if (!data.success) {
          setDetailUploadError(data.error || "Gagal mengunggah file");
          hasError = true;
          break;
        }
      }
      if (!hasError) {
        setDetailUploadSuccess(true);
        setDetailResultFiles([]);
        // Refresh detail data
        const res = await fetch(`/api/service-requests/${detailData.id}`);
        const refreshData = await res.json();
        if (refreshData.success) {
          setDetailData(refreshData.data);
        }
        fetchRequests(pagination.page, statusFilter);
      }
    } catch {
      setDetailUploadError("Terjadi kesalahan jaringan");
    } finally {
      setUploadingDetailResult(false);
    }
  };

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
        // If completing and there are result files to upload
        if (newStatus === "completed" && resultFiles.length > 0) {
          setUploadingResult(true);
          for (const file of resultFiles) {
            const fileFormData = new FormData();
            fileFormData.append("file", file);
            fileFormData.append("serviceRequestId", selectedRequest.id);
            fileFormData.append("fileType", "result");
            await fetch("/api/upload", { method: "POST", body: fileFormData });
          }
          setUploadingResult(false);
          setResultFiles([]);
        }

        setUpdateSuccess(true);
        setTimeout(() => {
          fetchRequests(pagination.page, statusFilter);
          setSelectedRequest(null);
          setNewStatus("");
          setAdminNotes("");
          setRejectionReason("");
          setUpdateSuccess(false);
          setResultFiles([]);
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

  const addResultFiles = (files: FileList | null) => {
    if (!files) return;
    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > MAX_FILE_SIZE) {
        setUpdateError(`File "${file.name}" melebihi batas 2MB`);
        continue;
      }
      validFiles.push(file);
    }
    if (validFiles.length > 0) {
      setResultFiles((prev) => [...prev, ...validFiles]);
      setUpdateError("");
    }
  };

  const removeResultFile = (index: number) => {
    setResultFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const parseFormData = (formDataStr: string) => {
    try {
      return JSON.parse(formDataStr);
    } catch {
      return {};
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
          <h1 className="text-2xl font-bold text-gray-900">
            Kelola Permohonan
          </h1>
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
                    r.requestId
                      .toLowerCase()
                      .includes(search.toLowerCase()) ||
                    r.user.name.toLowerCase().includes(search.toLowerCase()) ||
                    r.serviceType.name
                      .toLowerCase()
                      .includes(search.toLowerCase())
                )
                .map((req) => {
                  const requirementDocs = (req.documents || []).filter(
                    (d) => d.fileType === "requirement"
                  );
                  const resultDocs = (req.documents || []).filter(
                    (d) => d.fileType === "result"
                  );

                  return (
                    <Card key={req.id} className="border-amber-50">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600 shrink-0">
                              <FileText className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 text-sm">
                                {req.serviceType.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {req.requestId} · {req.user.name}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-gray-400 hidden sm:block">
                              {new Date(req.createdAt).toLocaleDateString(
                                "id-ID",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                }
                              )}
                            </span>
                            <StatusBadge
                              status={req.status as "submitted" | "verified" | "rejected" | "in_process" | "completed" | "collected"}
                              showIcon={false}
                            />
                            {/* Document count badges */}
                            {requirementDocs.length > 0 && (
                              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full hidden sm:inline-flex items-center gap-1">
                                <FileCheck className="h-3 w-3" />
                                {requirementDocs.length} berkas
                              </span>
                            )}
                            {resultDocs.length > 0 && (
                              <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full hidden sm:inline-flex items-center gap-1">
                                <PackageCheck className="h-3 w-3" />
                                {resultDocs.length} surat
                              </span>
                            )}

                            <div className="flex gap-1">
                              {/* Eye - Detail dialog with documents */}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openDetail(req)}
                                className="text-amber-600 hover:bg-amber-50"
                                title="Lihat Detail & Dokumen"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              {/* Edit - Status update dialog */}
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
                                        setUpdateError("");
                                        setResultFiles([]);
                                      }}
                                      className="text-blue-600 hover:bg-blue-50"
                                    >
                                      <Edit3 className="h-4 w-4" />
                                    </Button>
                                  </DialogTrigger>
<DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto">
                                    <DialogHeader>
                                      <DialogTitle>
                                        Update Status Permohonan
                                      </DialogTitle>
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
                                        <Select
                                          value={newStatus}
                                          onValueChange={setNewStatus}
                                        >
                                          <SelectTrigger>
                                            <SelectValue placeholder="Pilih status baru" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            {statusTransitions[
                                              req.status
                                            ]?.map((t) => (
                                              <SelectItem
                                                key={t.value}
                                                value={t.value}
                                              >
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
                                            onChange={(e) =>
                                              setRejectionReason(e.target.value)
                                            }
                                            placeholder="Masukkan alasan penolakan"
                                            rows={3}
                                            className="max-h-[120px] overflow-y-auto resize-none"
                                          />
                                        </div>
                                      )}

                                      {/* Upload result document when completing */}
                                      {newStatus === "completed" && (
                                        <div className="space-y-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                                          <div className="flex items-center gap-2">
                                            <Upload className="h-4 w-4 text-emerald-600" />
                                            <Label className="text-emerald-700 font-medium">
                                              Unggah Surat yang Sudah Jadi
                                            </Label>
                                          </div>
                                          <p className="text-xs text-emerald-600">
                                            Unggah dokumen surat yang sudah
                                            selesai diproses. Warga akan dapat
                                            mengunduhnya. Maks. 2MB per file.
                                          </p>
                                          <div
                                            className="border-2 border-dashed border-emerald-300 rounded-lg p-3 text-center hover:border-emerald-400 hover:bg-emerald-50/50 transition-colors cursor-pointer"
                                            onClick={() =>
                                              resultFileRef.current?.click()
                                            }
                                          >
                                            <Upload className="h-6 w-6 text-emerald-400 mx-auto mb-1" />
                                            <p className="text-xs text-emerald-600 font-medium">
                                              Klik untuk pilih file
                                            </p>
                                          </div>
                                          <input
                                            ref={resultFileRef}
                                            type="file"
                                            multiple
                                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                            className="hidden"
                                            onChange={(e) => {
                                              addResultFiles(e.target.files);
                                              if (e.target) e.target.value = "";
                                            }}
                                          />
                                          {resultFiles.length > 0 && (
                                            <div className="space-y-1">
                                              {resultFiles.map((file, idx) => (
                                                <div
                                                  key={idx}
                                                  className="flex items-center justify-between p-2 bg-white rounded border border-emerald-200 text-xs"
                                                >
                                                  <div className="flex items-center gap-2 min-w-0">
                                                    <FileCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                                                    <span className="truncate text-gray-700">
                                                      {file.name}
                                                    </span>
                                                    <span className="text-gray-400 shrink-0">
                                                      ({formatFileSize(file.size)})
                                                    </span>
                                                  </div>
                                                  <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-6 w-6 p-0 text-red-400 hover:text-red-600"
                                                    onClick={() =>
                                                      removeResultFile(idx)
                                                    }
                                                  >
                                                    <X className="h-3 w-3" />
                                                  </Button>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      )}

                                      <div className="space-y-2">
                                        <Label>Catatan (Opsional)</Label>
                                        <Textarea
                                          value={adminNotes}
                                          onChange={(e) =>
                                            setAdminNotes(e.target.value)
                                          }
                                          placeholder="Catatan tambahan"
                                          rows={2}
                                          className="max-h-[100px] overflow-y-auto resize-none"
                                        />
                                      </div>
                                      <Button
                                        onClick={handleUpdateStatus}
                                        disabled={
                                          !newStatus ||
                                          updating ||
                                          (newStatus === "rejected" &&
                                            !rejectionReason)
                                        }
                                        className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                                      >
                                        {updating || uploadingResult ? (
                                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        ) : null}
                                        {uploadingResult
                                          ? "Mengunggah surat..."
                                          : "Update Status"}
                                      </Button>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    fetchRequests(pagination.page - 1, statusFilter)
                  }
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
                  onClick={() =>
                    fetchRequests(pagination.page + 1, statusFilter)
                  }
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

      {/* Detail Dialog with Documents */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
<DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Permohonan</DialogTitle>
          </DialogHeader>
          {detailLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 text-amber-600 animate-spin" />
            </div>
          ) : detailData ? (
            <div className="space-y-4 mt-4">
              {/* Header Info */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {detailData.serviceType.name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {detailData.requestId}
                  </p>
                </div>
                <StatusBadge status={detailData.status as "submitted" | "verified" | "rejected" | "in_process" | "completed" | "collected"} />
              </div>

              {detailData.documentNumber && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <p className="text-sm text-amber-700">
                    <span className="font-medium">Nomor Dokumen:</span>{" "}
                    {detailData.documentNumber}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="h-4 w-4 text-amber-600" />
                  <span>
                    Diajukan:{" "}
                    {new Date(detailData.createdAt).toLocaleDateString(
                      "id-ID",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="h-4 w-4 text-amber-600" />
                  <span>{detailData.user.name}</span>
                </div>
              </div>

              <Separator />

              {/* Applicant Info */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">
                  Data Pemohon
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-xs text-gray-400">Nama</p>
                    <p className="text-gray-700">{detailData.user.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Email</p>
                    <p className="text-gray-700">{detailData.user.email}</p>
                  </div>
                  {detailData.user.nik && (
                    <div>
                      <p className="text-xs text-gray-400">NIK</p>
                      <p className="text-gray-700">{detailData.user.nik}</p>
                    </div>
                  )}
                  {detailData.user.phone && (
                    <div>
                      <p className="text-xs text-gray-400">No. HP</p>
                      <p className="text-gray-700">{detailData.user.phone}</p>
                    </div>
                  )}
                  {detailData.user.address && (
                    <div className="sm:col-span-2">
                      <p className="text-xs text-gray-400">Alamat</p>
                      <p className="text-gray-700">{detailData.user.address}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Form Data - with template labels from service type */}
              {detailData.formData &&
                Object.keys(parseFormData(detailData.formData)).length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">
                      Data Formulir
                    </h4>
                    {(() => {
                      const formValues = parseFormData(detailData.formData);
                      // Get template labels from serviceType.template for nicer display
                      let templateLabels: Record<string, string> = {};
                      try {
                        const templateStr = detailData.serviceType.template;
                        if (templateStr) {
                          const parsed = JSON.parse(templateStr);
                          if (parsed && typeof parsed === "object") {
                            templateLabels = parsed;
                          }
                        }
                      } catch {
                        // ignore
                      }
                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                          {Object.entries(formValues).map(([key, value]) => {
                            const label = templateLabels[key] || key;
                            const isLongText = String(value).length > 60;
                            return (
                              <div key={key} className={isLongText ? "sm:col-span-2" : ""}>
                                <p className="text-xs text-gray-400">
                                  {label}
                                </p>
                                <p className="text-gray-700">{String(value)}</p>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                )}

              <Separator />

              {/* Auto-Generated Letter Preview */}
              {(() => {
                const templateStr = detailData.serviceType.template;
                if (!templateStr) return null;
                try {
                  const templateObj = JSON.parse(templateStr);
                  if (!templateObj || typeof templateObj !== "object") return null;
                  const formValues = parseFormData(detailData.formData) || {};
                  const letterFields = Object.entries(templateObj).map(([key, label]) => ({
                    key,
                    label: String(label),
                    value: formValues[key] || "—",
                  }));
                  return (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-amber-600" />
                        Preview Surat (Auto-Generate)
                      </h4>
                      <div className="bg-white border-2 border-amber-200 rounded-lg p-4 space-y-3">
                        <div className="text-center border-b border-amber-200 pb-3">
                          <p className="text-xs text-gray-500 uppercase tracking-wider">
                            Pemerintah Kota Tarakan
                          </p>
                          <p className="text-sm font-bold text-gray-900">
                            Kelurahan Kampung 6
                          </p>
                          <p className="text-xs text-gray-500">
                            Kecamatan Tarakan Timur, Kota Tarakan, Kalimantan Utara
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold text-gray-900 uppercase">
                            {detailData.serviceType.name}
                          </p>
                          {detailData.documentNumber && (
                            <p className="text-xs text-gray-500">
                              Nomor: {detailData.documentNumber}
                            </p>
                          )}
                        </div>
                        <div className="text-sm text-gray-700 leading-relaxed">
                          <p>Yang bertanda tangan di bawah ini, Lurah Kelurahan Kampung 6, Kecamatan Tarakan Timur, Kota Tarakan, Provinsi Kalimantan Utara, dengan ini menerangkan bahwa:</p>
                        </div>
                        <div className="bg-amber-50/50 rounded-lg p-3 space-y-1.5">
                          {letterFields.map((field) => (
                            <div key={field.key} className="flex text-sm">
                              <span className="text-gray-500 w-40 shrink-0">{field.label}</span>
                              <span className="text-gray-400 mr-2">:</span>
                              <span className="text-gray-900 font-medium">{field.value}</span>
                            </div>
                          ))}
                        </div>
                        <div className="text-sm text-gray-700 leading-relaxed">
                          <p>Demikian surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.</p>
                        </div>
                        <div className="text-right text-sm pt-2">
                          <p className="text-gray-500">Tarakan, {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>
                          <p className="text-gray-500">Lurah Kelurahan Kampung 6</p>
                          <div className="h-16" />
                          <p className="font-medium text-gray-900">___________________</p>
                          <p className="text-xs text-gray-500">NIP. </p>
                        </div>
                      </div>
                    </div>
                  );
                } catch {
                  return null;
                }
              })()}

              <Separator />

              {/* Requirement Documents (uploaded by citizen) */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-blue-500" />
                  Dokumen Persyaratan (diunggah warga)
                </h4>
                {(detailData.documents || []).filter(
                  (d) => d.fileType === "requirement"
                ).length > 0 ? (
                  <div className="space-y-2">
                    {(detailData.documents || [])
                      .filter((d) => d.fileType === "requirement")
                      .map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="h-4 w-4 text-blue-500 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-700 truncate">
                                {doc.originalName}
                              </p>
                              <p className="text-xs text-gray-400">
                                {formatFileSize(doc.fileSize)}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="shrink-0 h-8 text-blue-600 border-blue-200 hover:bg-blue-100 gap-1"
                            onClick={() =>
                              window.open(
                                `/api/documents/${doc.id}`,
                                "_blank"
                              )
                            }
                          >
                            <Download className="h-3.5 w-3.5" />
                            Unduh
                          </Button>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 italic">
                    Tidak ada dokumen persyaratan yang diunggah
                  </p>
                )}
              </div>

              {/* Result Documents (uploaded by admin) */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <PackageCheck className="h-4 w-4 text-emerald-500" />
                  Dokumen Hasil (surat jadi)
                </h4>
                {(detailData.documents || []).filter(
                  (d) => d.fileType === "result"
                ).length > 0 ? (
                  <div className="space-y-2">
                    {(detailData.documents || [])
                      .filter((d) => d.fileType === "result")
                      .map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <PackageCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-700 truncate">
                                {doc.originalName}
                              </p>
                              <p className="text-xs text-gray-400">
                                {formatFileSize(doc.fileSize)}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="shrink-0 h-8 text-emerald-600 border-emerald-200 hover:bg-emerald-100 gap-1"
                            onClick={() =>
                              window.open(
                                `/api/documents/${doc.id}`,
                                "_blank"
                              )
                            }
                          >
                            <Download className="h-3.5 w-3.5" />
                            Unduh
                          </Button>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 italic">
                    Belum ada surat jadi yang diunggah
                  </p>
                )}

                {/* Upload result document for completed/collected requests */}
                {(detailData.status === "completed" ||
                  detailData.status === "collected" ||
                  detailData.status === "in_process") && (
                  <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg space-y-3">
                    <div className="flex items-center gap-2">
                      <Upload className="h-4 w-4 text-emerald-600" />
                      <span className="text-sm font-medium text-emerald-700">
                        Unggah Surat yang Sudah Jadi
                      </span>
                    </div>
                    {detailUploadSuccess && (
                      <div className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded text-green-700 text-xs">
                        <CheckCircle className="h-3.5 w-3.5 shrink-0" />
                        Dokumen berhasil diunggah!
                      </div>
                    )}
                    {detailUploadError && (
                      <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        {detailUploadError}
                      </div>
                    )}
                    <div
                      className="border-2 border-dashed border-emerald-300 rounded-lg p-3 text-center hover:border-emerald-400 hover:bg-emerald-50/50 transition-colors cursor-pointer"
                      onClick={() => detailResultFileRef.current?.click()}
                    >
                      <Upload className="h-5 w-5 text-emerald-400 mx-auto mb-1" />
                      <p className="text-xs text-emerald-600 font-medium">
                        Klik untuk pilih file
                      </p>
                    </div>
                    <input
                      ref={detailResultFileRef}
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      className="hidden"
                      onChange={(e) => {
                        addDetailResultFiles(e.target.files);
                        if (e.target) e.target.value = "";
                      }}
                    />
                    {detailResultFiles.length > 0 && (
                      <div className="space-y-1">
                        {detailResultFiles.map((file, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-2 bg-white rounded border border-emerald-200 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <FileCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                              <span className="truncate text-gray-700">
                                {file.name}
                              </span>
                              <span className="text-gray-400 shrink-0">
                                ({formatFileSize(file.size)})
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 text-red-400 hover:text-red-600"
                              onClick={() => removeDetailResultFile(idx)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                        <Button
                          onClick={handleUploadDetailResult}
                          disabled={uploadingDetailResult}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm h-9"
                        >
                          {uploadingDetailResult ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Upload className="h-4 w-4 mr-2" />
                          )}
                          {uploadingDetailResult
                            ? "Mengunggah..."
                            : "Unggah Semua File"}
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Rejection Reason */}
              {detailData.rejectionReason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-red-700 mb-1">
                    Alasan Penolakan:
                  </p>
                  <p className="text-sm text-red-600">
                    {detailData.rejectionReason}
                  </p>
                </div>
              )}

              {/* Notes */}
              {detailData.notes && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">
                    Catatan:
                  </p>
                  <p className="text-sm text-gray-600">
                    {detailData.notes}
                  </p>
                </div>
              )}

              {/* Status Timeline */}
              {detailData.statusLogs && detailData.statusLogs.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">
                    Riwayat Status
                  </h4>
                  <div className="space-y-3">
                    {detailData.statusLogs.map((log, idx) => (
                      <div key={log.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="h-7 w-7 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                            <Clock className="h-3.5 w-3.5 text-amber-600" />
                          </div>
                          {idx < detailData.statusLogs.length - 1 && (
                            <div className="w-px h-full bg-amber-200 mt-1" />
                          )}
                        </div>
                        <div className="pb-3">
                          <div className="flex items-center gap-2">
                            <StatusBadge
                              status={log.toStatus as "submitted" | "verified" | "rejected" | "in_process" | "completed" | "collected"}
                              showIcon={false}
                            />
                            <span className="text-xs text-gray-400">
                              {new Date(log.createdAt).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          {log.notes && (
                            <p className="text-xs text-gray-500 mt-1">
                              {log.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Gagal memuat detail
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}