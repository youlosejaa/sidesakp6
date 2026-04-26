"use client";

import { useEffect, useState, useCallback } from "react";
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
import { Loader2, ArrowLeft, PlusCircle, AlertCircle, CheckCircle } from "lucide-react";

interface ServiceType {
  id: string;
  name: string;
  code: string;
  description: string | null;
  requirements: string | null;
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

  const fetchServiceTypes = useCallback(async () => {
    try {
      const res = await fetch("/api/service-types");
      const data = await res.json();
      if (data.success) setServiceTypes(data.data);
    } catch {
      // silent fail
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
        setSuccess(true);
        setCreatedId(data.data.id);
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
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Permohonan Berhasil Dibuat!
            </h2>
            <p className="text-gray-500 mb-6">
              Permohonan Anda telah berhasil diajukan. Anda dapat memantau status permohonan di halaman Permohonan Saya.
            </p>
            <div className="flex flex-col gap-2">
              <Button
                onClick={() => navigate("request-detail", { id: createdId })}
                className="bg-amber-600 hover:bg-amber-700 text-white"
              >
                Lihat Detail Permohonan
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("my-requests")}
                className="border-amber-200 text-amber-700"
              >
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
        <Button
          variant="ghost"
          onClick={() => navigate("my-requests")}
          className="mb-6 text-gray-600 hover:text-amber-700 hover:bg-amber-50"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali
        </Button>

        <Card className="border-amber-100">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                <PlusCircle className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-xl">Buat Permohonan Baru</CardTitle>
                <p className="text-sm text-gray-500">
                  Isi formulir untuk mengajukan layanan administrasi
                </p>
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

              {/* Service Type */}
              <div className="space-y-2">
                <Label>Jenis Layanan *</Label>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="border-amber-200 focus:border-amber-500 focus:ring-amber-500">
                    <SelectValue placeholder="Pilih jenis layanan" />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceTypes.map((st) => (
                      <SelectItem key={st.id} value={st.id}>
                        {st.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedService?.description && (
                  <p className="text-xs text-gray-500">
                    {selectedService.description}
                  </p>
                )}
              </div>

              {/* Requirements */}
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

              {/* Form Fields */}
              <div className="space-y-2">
                <Label>Nama Pemohon</Label>
                <Input
                  value={formData.name || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Nama sesuai KTP"
                  className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-2">
                <Label>NIK</Label>
                <Input
                  value={formData.nik || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      nik: e.target.value.replace(/\D/g, "").slice(0, 16),
                    }))
                  }
                  placeholder="16 digit NIK"
                  maxLength={16}
                  className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-2">
                <Label>Alamat</Label>
                <Textarea
                  value={formData.address || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, address: e.target.value }))
                  }
                  placeholder="Alamat lengkap"
                  rows={3}
                  className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-2">
                <Label>Catatan Tambahan</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan atau keterangan tambahan (opsional)"
                  rows={3}
                  className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold"
                disabled={loading || fetchingTypes}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Mengirim...
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Ajukan Permohonan
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
