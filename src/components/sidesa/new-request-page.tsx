"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Loader2,
  ArrowLeft,
  PlusCircle,
  AlertCircle,
  CheckCircle,
  Upload,
  FileText,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";

interface ServiceType {
  id: string;
  name: string;
  code: string;
  description: string | null;
  requirements: string | null;
}

interface UploadFile {
  file: File;
  id: string;
  uploading: boolean;
  progress: number;
  uploaded: boolean;
  error: string;
  documentId?: string;
}

export function NewRequestPage() {
  const { navigate } = useAppStore();
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [selectedType, setSelectedType] = useState("");
  const [notes, setNotes] = useState("");
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [fetchingTypes, setFetchingTypes] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [createdId, setCreatedId] = useState("");
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_FILE_SIZE = 2 * 1024 * 1024;

  const fetchServiceTypes = useCallback(async () => {
    try {
      const res = await fetch("/api/service-types");
      const data = await res.json();
      if (data.success) setServiceTypes(data.data);
    } catch {
      // silent
    } finally {
      setFetchingTypes(false);
    }
  }, []);

  useEffect(() => {
    fetchServiceTypes();
  }, [fetchServiceTypes]);

  const selectedService = serviceTypes.find((st) => st.id === selectedType);
  const requirements = selectedService?.requirements
    ? (() => {
        try {
          return JSON.parse(selectedService.requirements);
        } catch {
          return [selectedService.requirements];
        }
      })()
    : [];

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const newFiles: UploadFile[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > MAX_FILE_SIZE) {
        setError(`File "${file.name}" melebihi batas 2MB. File tidak ditambahkan.`);
        continue;
      }
      newFiles.push({
        file,
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2)}`,
        uploading: false,
        progress: 0,
        uploaded: false,
        error: "",
      });
    }
    if (newFiles.length > 0) {
      setUploadFiles((prev) => [...prev, ...newFiles]);
      setError("");
    }
  };

  const removeFile = (id: string) => {
    setUploadFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith("image/")) return <ImageIcon className="h-4 w-4 text-blue-500" />;
    return <FileText className="h-4 w-4 text-amber-500" />;
  };

  const uploadAllFiles = async (serviceRequestId: string) => {
    setUploadingFiles(true);
    const filesToUpload = uploadFiles.filter((f) => !f.uploaded);
    for (const uploadFile of filesToUpload) {
      try {
        setUploadFiles((prev) =>
          prev.map((f) =>
            f.id === uploadFile.id ? { ...f, uploading: true, progress: 0, error: "" } : f
          )
        );
        const fileFormData = new FormData();
        fileFormData.append("file", uploadFile.file);
        fileFormData.append("serviceRequestId", serviceRequestId);
        fileFormData.append("fileType", "requirement");
        const res = await fetch("/api/upload", { method: "POST", body: fileFormData });
        const data = await res.json();
        if (data.success) {
          setUploadFiles((prev) =>
            prev.map((f) =>
              f.id === uploadFile.id
                ? { ...f, uploading: false, progress: 100, uploaded: true, documentId: data.data.id }
                : f
            )
          );
        } else {
          setUploadFiles((prev) =>
            prev.map((f) =>
              f.id === uploadFile.id
                ? { ...f, uploading: false, error: data.error || "Gagal mengunggah" }
                : f
            )
          );
        }
      } catch {
        setUploadFiles((prev) =>
          prev.map((f) =>
            f.id === uploadFile.id ? { ...f, uploading: false, error: "Kesalahan jaringan" } : f
          )
        );
      }
    }
    setUploadingFiles(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedType) {
      setError("Pilih jenis layanan terlebih dahulu");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/service-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceTypeId: selectedType,
          notes: notes || undefined,
          formData: JSON.stringify(formData),
        }),
      });
      const data = await res.json();
      if (data.success) {
        const requestId = data.data.id;
        setCreatedId(requestId);
        if (uploadFiles.length > 0) {
          await uploadAllFiles(requestId);
        }
        setSuccess(true);
      } else {
        setError(data.error || "Terjadi kesalahan saat membuat permohonan");
      }
    } catch {
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md border-amber-100">
          <CardContent className="p-8 text-center">
            <div className="mx-auto h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Permohonan Berhasil Dibuat!</h2>
            <p className="text-gray-500 mb-6">
              Permohonan Anda telah berhasil diajukan. Anda dapat memantau status permohonan di halaman Permohonan Saya.
            </p>
            <div className="flex flex-col gap-2">
              <Button onClick={() => navigate("request-detail", { id: createdId })} className="bg-amber-600 hover:bg-amber-700 text-white">
                Lihat Detail Permohonan
              </Button>
              <Button variant="outline" onClick={() => navigate("my-requests")} className="border-amber-200 text-amber-700">
                Lihat Semua Permohonan
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="py-8 md:py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button variant="ghost" onClick={() => navigate("my-requests")} className="mb-6 text-gray-600 hover:text-amber-700 hover:bg-amber-50">
          <ArrowLeft className="h-4 w-4 mr-2" /> Kembali
        </Button>
        <Card className="border-amber-100">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                <PlusCircle className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-xl">Buat Permohonan Baru</CardTitle>
                <p className="text-sm text-gray-500">Isi formulir untuk mengajukan layanan administrasi</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <div className="space-y-2">
                <Label>Jenis Layanan *</Label>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="border-amber-200 focus:border-amber-500 focus:ring-amber-500">
                    <SelectValue placeholder="Pilih jenis layanan" />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceTypes.map((st) => (
                      <SelectItem key={st.id} value={st.id}>{st.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedService?.description && (
                  <p className="text-xs text-gray-500">{selectedService.description}</p>
                )}
              </div>
              {requirements.length > 0 && (
                <div className="space-y-2">
                  <Label>Dokumen yang Diperlukan</Label>
                  <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                    {requirements.map((req: string, idx: number) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="space-y-2">
                <Label>Nama Pemohon</Label>
                <Input value={formData.name || ""} onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))} placeholder="Nama sesuai KTP" className="border-amber-200 focus:border-amber-500 focus:ring-amber-500" />
              </div>
              <div className="space-y-2">
                <Label>NIK</Label>
                <Input value={formData.nik || ""} onChange={(e) => setFormData((prev) => ({ ...prev, nik: e.target.value.replace(/\D/g, "").slice(0, 16) }))} placeholder="16 digit NIK" maxLength={16} className="border-amber-200 focus:border-amber-500 focus:ring-amber-500" />
              </div>
              <div className="space-y-2">
                <Label>Alamat</Label>
                <Textarea value={formData.address || ""} onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))} placeholder="Alamat lengkap" rows={3} className="border-amber-200 focus:border-amber-500 focus:ring-amber-500" />
              </div>
              <div className="space-y-3">
                <Label>Unggah Dokumen</Label>
                <p className="text-xs text-gray-500">Unggah dokumen persyaratan yang diperlukan. Maksimal 2MB per file. Format: PDF, JPG, PNG, DOC.</p>
                <div className="border-2 border-dashed border-amber-200 rounded-lg p-4 text-center hover:border-amber-400 hover:bg-amber-50/50 transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()} onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }} onDrop={(e) => { e.preventDefault(); e.stopPropagation(); addFiles(e.dataTransfer.files); }}>
                  <Upload className="h-8 w-8 text-amber-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 font-medium">Klik atau seret file ke sini</p>
                  <p className="text-xs text-gray-400 mt-1">Maks. 2MB per file &bull; PDF, JPG, PNG, DOC</p>
                </div>
                <input ref={fileInputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" className="hidden" onChange={(e) => { addFiles(e.target.files); if (e.target) e.target.value = ""; }} />
                {uploadFiles.length > 0 && (
                  <div className="border border-amber-200 rounded-lg overflow-hidden">
                    <div className="bg-amber-50 px-4 py-2 flex items-center justify-between">
                      <span className="text-sm font-medium text-amber-700">Daftar File ({uploadFiles.length})</span>
                      <Button type="button" variant="ghost" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50 h-7 text-xs" onClick={() => setUploadFiles([])}>Hapus Semua</Button>
                    </div>
                    <div className="divide-y divide-amber-100">
                      {uploadFiles.map((uf) => (
                        <div key={uf.id} className="px-4 py-3 flex items-center gap-3 hover:bg-amber-50/50 transition-colors">
                          <div className="h-9 w-9 bg-amber-100 rounded-lg flex items-center justify-center shrink-0">{getFileIcon(uf.file)}</div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-700 truncate">{uf.file.name}</p>
                            <p className="text-xs text-gray-400">{formatFileSize(uf.file.size)}</p>
                            {uf.error && <p className="text-xs text-red-500 mt-0.5">{uf.error}</p>}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {uf.uploading && <Loader2 className="h-4 w-4 text-amber-600 animate-spin" />}
                            {uf.uploaded && <CheckCircle className="h-4 w-4 text-green-500" />}
                            {!uf.uploading && !uf.uploaded && (
                              <Button type="button" variant="ghost" size="sm" className="text-red-400 hover:text-red-600 hover:bg-red-50 h-8 w-8 p-0" onClick={() => removeFile(uf.id)}><Trash2 className="h-4 w-4" /></Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold" disabled={loading || fetchingTypes || uploadingFiles}>
                {loading || uploadingFiles ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" />{uploadingFiles ? "Mengunggah dokumen..." : "Mengirim..."}</>
                ) : (
                  <><PlusCircle className="h-4 w-4 mr-2" />Ajukan Permohonan</>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}