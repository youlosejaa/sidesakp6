"use client";

import { useEffect, useState, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/sidesa/status-badge";
import {
  FileText,
  PlusCircle,
  Loader2,
  Search,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import { Input } from "@/components/ui/input";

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
  createdAt: string;
  serviceType: { name: string; code: string };
  documents: Document[];
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function MyRequestsPage() {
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

  const statusFilters = [
    { value: "", label: "Semua" },
    { value: "submitted", label: "Diajukan" },
    { value: "verified", label: "Diverifikasi" },
    { value: "in_process", label: "Diproses" },
    { value: "completed", label: "Selesai" },
    { value: "collected", label: "Diambil" },
    { value: "rejected", label: "Ditolak" },
  ];

  const getResultDocuments = (req: ServiceRequest) => {
    return req.documents.filter((doc) => doc.fileType === "result");
  };

  const handleDownloadSurat = (e: React.MouseEvent, docId: string) => {
    e.stopPropagation();
    window.open(`/api/documents/${docId}`, "_blank");
  };

  return (
    <div className="py-8 md:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Permohonan Saya</h1>
            <p className="text-gray-500 text-sm mt-1">
              Daftar seluruh permohonan layanan Anda
            </p>
          </div>
          <Button
            onClick={() => navigate("new-request")}
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            <PlusCircle className="h-4 w-4 mr-2" />
            Buat Baru
          </Button>
        </div>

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
                    r.serviceType.name.toLowerCase().includes(search.toLowerCase())
                )
                .map((req) => {
                  const resultDocs = getResultDocuments(req);
                  const canDownload =
                    (req.status === "completed" || req.status === "collected") &&
                    resultDocs.length > 0;

                  return (
                    <Card
                      key={req.id}
                      className="border-amber-50 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => navigate("request-detail", { id: req.id })}
                    >
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600 shrink-0">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-sm">
                              {req.serviceType.name}
                            </p>
                            <p className="text-xs text-gray-500">{req.requestId}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400 hidden sm:block">
                            {new Date(req.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                          <StatusBadge status={req.status} showIcon={false} />
                          {canDownload && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 h-8 text-xs gap-1"
                              onClick={(e) => handleDownloadSurat(e, resultDocs[0].id)}
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Unduh Surat</span>
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>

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
            <p className="text-gray-500 mb-4">Belum ada permohonan</p>
            <Button
              onClick={() => navigate("new-request")}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Buat Permohonan Pertama
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}