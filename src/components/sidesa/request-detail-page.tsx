"use client";

import { useEffect, useState, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/sidesa/status-badge";
import {
  ArrowLeft,
  FileText,
  Clock,
  User,
  Calendar,
  Loader2,
  Download,
  FileCheck,
} from "lucide-react";

type RequestStatus = "completed" | "collected" | "rejected" | "submitted" | "verified" | "in_process";

interface StatusLog {
  id: string;
  fromStatus: RequestStatus | null;
  toStatus: RequestStatus;
  notes: string | null;
  createdAt: string;
}

interface ServiceRequestDetail {
  id: string;
  requestId: string;
  documentNumber: string | null;
  status: RequestStatus;
  rejectionReason: string | null;
  notes: string | null;
  formData: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    nik: string | null;
    phone: string | null;
    address: string | null;
  };
  serviceType: {
    id: string;
    name: string;
    code: string;
    description: string | null;
  };
  documents: Array<{
    id: string;
    fileName: string;
    originalName: string;
    fileType: string;
    createdAt: string;
  }>;
  statusLogs: StatusLog[];
}

export function RequestDetailPage() {
  const { navigate, pageParams } = useAppStore();
  const [request, setRequest] = useState<ServiceRequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRequest = useCallback(async () => {
    if (!pageParams.id) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/service-requests/${pageParams.id}`);
      const data = await res.json();
      if (data.success) {
        setRequest(data.data);
      } else {
        setError("Permohonan tidak ditemukan");
      }
    } catch {
      setError("Terjadi kesalahan saat mengambil detail permohonan");
    } finally {
      setLoading(false);
    }
  }, [pageParams.id]);

  useEffect(() => {
    fetchRequest();
  }, [fetchRequest]);

  const parseFormData = (formDataStr: string) => {
    try {
      return JSON.parse(formDataStr);
    } catch {
      return {};
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-amber-600 animate-spin" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <Card className="max-w-md border-amber-100">
          <CardContent className="p-8 text-center">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">
              {error || "Permohonan tidak ditemukan"}
            </p>
            <Button
              onClick={() => navigate("my-requests")}
              variant="outline"
              className="border-amber-200 text-amber-700"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

const formDataObj = parseFormData(request.formData);
  const resultDocuments = request.documents.filter((d) => d.fileType === "result");
  const canDownload = (request.status === "completed" || request.status === "collected") && resultDocuments.length > 0;

  return (
    <div className="py-8 md:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          onClick={() => navigate("my-requests")}
          className="mb-6 text-gray-600 hover:text-amber-700 hover:bg-amber-50"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali
        </Button>

        {/* Header Card */}
        <Card className="border-amber-100 mb-6">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-gray-900">
                  {request.serviceType.name}
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  {request.requestId}
                </p>
              </div>
              <StatusBadge status={request.status} />
            </div>

            {request.documentNumber && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-amber-700">
                  <span className="font-medium">Nomor Dokumen:</span>{" "}
                  {request.documentNumber}
                </p>
              </div>
            )}

            {/* Download Surat Banner */}
            {canDownload && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                      <FileCheck className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-emerald-700">
                        Surat telah selesai diproses
                      </p>
                      <p className="text-xs text-emerald-600">
                        {resultDocuments.length} dokumen tersedia untuk diunduh
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {resultDocuments.map((doc) => (
                      <Button
                        key={doc.id}
                        variant="outline"
                        size="sm"
                        className="bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-600 h-9 gap-1.5"
                        onClick={() => window.open(`/api/documents/${doc.id}`, "_blank")}
                      >
                        <Download className="h-4 w-4" />
                        Unduh Surat
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="h-4 w-4 text-amber-600" />
                <span>
                  Diajukan:{" "}
                  {new Date(request.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <User className="h-4 w-4 text-amber-600" />
                <span>{request.user.name}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Applicant Info */}
        <Card className="border-amber-100 mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Data Pemohon</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-gray-400">Nama</p>
                <p className="text-gray-700">{request.user.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="text-gray-700">{request.user.email}</p>
              </div>
              {request.user.nik && (
                <div>
                  <p className="text-xs text-gray-400">NIK</p>
                  <p className="text-gray-700">{request.user.nik}</p>
                </div>
              )}
              {request.user.phone && (
                <div>
                  <p className="text-xs text-gray-400">No. HP</p>
                  <p className="text-gray-700">{request.user.phone}</p>
                </div>
              )}
              {request.user.address && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-400">Alamat</p>
                  <p className="text-gray-700">{request.user.address}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Form Data */}
        {Object.keys(formDataObj).length > 0 && (
          <Card className="border-amber-100 mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Data Formulir</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                {Object.entries(formDataObj).map(([key, value]) => (
                  <div key={key}>
                    <p className="text-xs text-gray-400 capitalize">{key}</p>
                    <p className="text-gray-700">{String(value)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Notes & Rejection Reason */}
        {(request.notes || request.rejectionReason) && (
          <Card className="border-amber-100 mb-6">
            <CardContent className="p-6 space-y-4">
              {request.rejectionReason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-red-700 mb-1">
                    Alasan Penolakan:
                  </p>
                  <p className="text-sm text-red-600">{request.rejectionReason}</p>
                </div>
              )}
              {request.notes && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Catatan:</p>
                  <p className="text-sm text-gray-600">{request.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Documents */}
        {request.documents.length > 0 && (
          <Card className="border-amber-100 mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Dokumen</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {request.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <FileCheck className="h-5 w-5 text-amber-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          {doc.originalName}
                        </p>
                        <p className="text-xs text-gray-400">
                          {doc.fileType === "requirement"
                            ? "Dokumen Persyaratan"
                            : "Dokumen Hasil"}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(`/api/documents/${doc.id}`, "_blank")}
                      className="text-amber-600 hover:text-amber-700"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Status Timeline */}
        <Card className="border-amber-100">
          <CardHeader>
            <CardTitle className="text-lg">Riwayat Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {request.statusLogs.map((log, idx) => (
                <div key={log.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                      <Clock className="h-4 w-4 text-amber-600" />
                    </div>
                    {idx < request.statusLogs.length - 1 && (
                      <div className="w-px h-full bg-amber-200 mt-1" />
                    )}
                  </div>
                  <div className="pb-4">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={log.toStatus} showIcon={false} />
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
                      <p className="text-sm text-gray-500 mt-1">{log.notes}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
