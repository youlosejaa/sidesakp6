"use client";

import { useEffect, useState, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FileText,
  Plus,
  Search,
  Loader2,
  Edit3,
  Trash2,
  Eye,
  Sparkles,
  Copy,
  CheckCircle,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

interface ServiceType {
  id: string;
  name: string;
  code: string;
  description: string | null;
  requirements: string | null;
  template: string | null;
  isActive: boolean;
  createdAt: string;
  _count?: { serviceRequests: number };
}

// Pre-defined letter templates for common village/kelurahan services
const LETTER_TEMPLATES: Record<string, {
  name: string;
  code: string;
  description: string;
  requirements: string[];
  template: Record<string, string>;
}> = {
  sku: {
    name: "Surat Keterangan Usaha",
    code: "SKU",
    description: "Surat keterangan untuk kegiatan usaha yang dijalankan oleh warga",
    requirements: ["KTP", "Kartu Keluarga", "Surat Izin Tempat Usaha (jika ada)", "Foto lokasi usaha"],
    template: {
      namaLengkap: "Nama lengkap pemohon",
      nik: "NIK (16 digit)",
      tempatTanggalLahir: "Tempat, tanggal lahir",
      jenisKelamin: "Jenis kelamin (L/P)",
      alamat: "Alamat lengkap",
      namaUsaha: "Nama usaha",
      jenisUsaha: "Jenis usaha",
      alamatUsaha: "Alamat lokasi usaha",
      lamanyaUsaha: "Lama usaha (tahun)",
    },
  },
  skck: {
    name: "Surat Pengantar SKCK",
    code: "SKCK",
    description: "Surat pengantar untuk pembuatan Surat Keterangan Catatan Kepolisian",
    requirements: ["KTP", "Kartu Keluarga", "Pas foto 4x6 (6 lembar)"],
    template: {
      namaLengkap: "Nama lengkap pemohon",
      nik: "NIK (16 digit)",
      tempatTanggalLahir: "Tempat, tanggal lahir",
      jenisKelamin: "Jenis kelamin (L/P)",
      alamat: "Alamat lengkap",
      agama: "Agama",
      statusPerkawinan: "Status perkawinan",
      pekerjaan: "Pekerjaan",
      keperluan: "Keperluan pembuatan SKCK",
    },
  },
  sktm: {
    name: "Surat Keterangan Tidak Mampu",
    code: "SKTM",
    description: "Surat keterangan untuk warga yang kurang mampu secara ekonomi",
    requirements: ["KTP", "Kartu Keluarga", "Surat keterangan RT/RW"],
    template: {
      namaLengkap: "Nama lengkap pemohon",
      nik: "NIK (16 digit)",
      tempatTanggalLahir: "Tempat, tanggal lahir",
      jenisKelamin: "Jenis kelamin (L/P)",
      alamat: "Alamat lengkap",
      pekerjaan: "Pekerjaan",
      penghasilan: "Penghasilan per bulan",
      jumlahTanggungan: "Jumlah tanggungan",
      keperluan: "Keperluan SKTM",
    },
  },
  skd: {
    name: "Surat Keterangan Domisili",
    code: "SKD",
    description: "Surat keterangan tempat tinggal bagi warga",
    requirements: ["KTP", "Kartu Keluarga", "Surat keterangan RT/RW"],
    template: {
      namaLengkap: "Nama lengkap pemohon",
      nik: "NIK (16 digit)",
      tempatTanggalLahir: "Tempat, tanggal lahir",
      jenisKelamin: "Jenis kelamin (L/P)",
      alamat: "Alamat lengkap saat ini",
      alamatAsal: "Alamat asal (jika berbeda)",
      lamaTinggal: "Lama tinggal (tahun)",
      keperluan: "Keperluan surat domisili",
    },
  },
  skp: {
    name: "Surat Keterangan Pindah",
    code: "SKP",
    description: "Surat keterangan untuk pindah alamat/domisili",
    requirements: ["KTP", "Kartu Keluarga", "Surat keterangan RT/RW asal", "Surat keterangan RT/RW tujuan"],
    template: {
      namaLengkap: "Nama lengkap pemohon",
      nik: "NIK (16 digit)",
      tempatTanggalLahir: "Tempat, tanggal lahir",
      alamatAsal: "Alamat asal",
      alamatTujuan: "Alamat tujuan pindah",
      alasanPindah: "Alasan pindah",
      jumlahAnggota: "Jumlah anggota keluarga yang pindah",
    },
  },
  skn: {
    name: "Surat Keterangan Nikah",
    code: "SKN",
    description: "Surat keterangan untuk keperluan pernikahan",
    requirements: ["KTP", "Kartu Keluarga", "Akta kelahiran", "Surat keterangan RT/RW", "Pas foto 2x3 (4 lembar)"],
    template: {
      namaLengkap: "Nama lengkap pemohon",
      nik: "NIK (16 digit)",
      tempatTanggalLahir: "Tempat, tanggal lahir",
      jenisKelamin: "Jenis kelamin (L/P)",
      alamat: "Alamat lengkap",
      agama: "Agama",
      statusPerkawinan: "Status perkawinan sebelumnya (belum kawin/duda/janda)",
      namaPasangan: "Nama calon pasangan",
      tanggalNikah: "Rencana tanggal nikah",
    },
  },
  skk: {
    name: "Surat Keterangan Kematian",
    code: "SKK",
    description: "Surat keterangan kematian bagi warga",
    requirements: ["KTP almarhum", "Kartu Keluarga", "Surat keterangan RS/Puskesmas", "KTP pelapor"],
    template: {
      namaAlmarhum: "Nama almarhum/ah",
      nikAlmarhum: "NIK almarhum/ah",
      tempatTanggalLahir: "Tempat, tanggal lahir almarhum/ah",
      jenisKelamin: "Jenis kelamin",
      alamat: "Alamat terakhir",
      tanggalWafat: "Tanggal wafat",
      tempatWafat: "Tempat wafat",
      penyebab: "Penyebab kematian",
      namaPelapor: "Nama pelapor",
    },
  },
  sk_lahir: {
    name: "Surat Keterangan Kelahiran",
    code: "SKL",
    description: "Surat keterangan kelahiran bagi bayi/newborn",
    requirements: ["KTP ayah", "KTP ibu", "Kartu Keluarga", "Surat keterangan RS/Bidan", "Buku nikah"],
    template: {
      namaBayi: "Nama bayi",
      jenisKelamin: "Jenis kelamin bayi (L/P)",
      tempatTanggalLahir: "Tempat, tanggal lahir bayi",
      namaAyah: "Nama ayah",
      nikAyah: "NIK ayah",
      namaIbu: "Nama ibu",
      nikIbu: "NIK ibu",
      alamat: "Alamat orang tua",
    },
  },
};

export function AdminServiceTypesPage() {
  const { navigate } = useAppStore();
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showInactive, setShowInactive] = useState(false);

  // Create dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [createFromTemplate, setCreateFromTemplate] = useState(false);
  const [selectedTemplateKey, setSelectedTemplateKey] = useState("");
  const [createForm, setCreateForm] = useState({
    name: "",
    code: "",
    description: "",
    requirements: "",
    template: "",
  });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState(false);

  // Edit dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editingType, setEditingType] = useState<ServiceType | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    code: "",
    description: "",
    requirements: "",
    template: "",
  });
  const [updating, setUpdating] = useState(false);
  const [editError, setEditError] = useState("");
  const [editSuccess, setEditSuccess] = useState(false);

  // Template preview dialog
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<ServiceType | null>(null);

  const fetchServiceTypes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (showInactive) params.set("all", "true");
      if (search) params.set("search", search);
      const res = await fetch(`/api/service-types?${params}`);
      const data = await res.json();
      if (data.success) {
        setServiceTypes(data.data);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [showInactive, search]);

  useEffect(() => {
    fetchServiceTypes();
  }, [fetchServiceTypes]);

  const handleTemplateSelect = (key: string) => {
    setSelectedTemplateKey(key);
    const tmpl = LETTER_TEMPLATES[key];
    if (tmpl) {
      setCreateForm({
        name: tmpl.name,
        code: tmpl.code,
        description: tmpl.description,
        requirements: JSON.stringify(tmpl.requirements, null, 2),
        template: JSON.stringify(tmpl.template, null, 2),
      });
    }
  };

  const handleCreate = async () => {
    if (!createForm.name || !createForm.code) {
      setCreateError("Nama dan kode harus diisi");
      return;
    }
    setCreating(true);
    setCreateError("");
    setCreateSuccess(false);
    try {
      const body: Record<string, string> = {
        name: createForm.name,
        code: createForm.code,
      };
      if (createForm.description) body.description = createForm.description;
      if (createForm.requirements) body.requirements = createForm.requirements;
      if (createForm.template) body.template = createForm.template;

      const res = await fetch("/api/service-types", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        setCreateSuccess(true);
        setTimeout(() => {
          setCreateOpen(false);
          setCreateFromTemplate(false);
          setCreateForm({ name: "", code: "", description: "", requirements: "", template: "" });
          setCreateSuccess(false);
          fetchServiceTypes();
        }, 1000);
      } else {
        setCreateError(data.error || "Gagal membuat jenis layanan");
      }
    } catch {
      setCreateError("Terjadi kesalahan jaringan");
    } finally {
      setCreating(false);
    }
  };

  const handleEdit = async () => {
    if (!editingType || !editForm.name || !editForm.code) {
      setEditError("Nama dan kode harus diisi");
      return;
    }
    setUpdating(true);
    setEditError("");
    setEditSuccess(false);
    try {
      const body: Record<string, string> = {
        name: editForm.name,
        code: editForm.code,
      };
      if (editForm.description) body.description = editForm.description;
      if (editForm.requirements) body.requirements = editForm.requirements;
      if (editForm.template) body.template = editForm.template;

      const res = await fetch(`/api/service-types/${editingType.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        setEditSuccess(true);
        setTimeout(() => {
          setEditOpen(false);
          setEditingType(null);
          setEditSuccess(false);
          fetchServiceTypes();
        }, 1000);
      } else {
        setEditError(data.error || "Gagal mengubah jenis layanan");
      }
    } catch {
      setEditError("Terjadi kesalahan jaringan");
    } finally {
      setUpdating(false);
    }
  };

  const handleToggleActive = async (st: ServiceType) => {
    try {
      await fetch(`/api/service-types/${st.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !st.isActive }),
      });
      fetchServiceTypes();
    } catch {
      // silent
    }
  };

  const handleDelete = async (st: ServiceType) => {
    if (!confirm(`Hapus jenis layanan "${st.name}"?`)) return;
    try {
      await fetch(`/api/service-types/${st.id}`, { method: "DELETE" });
      fetchServiceTypes();
    } catch {
      // silent
    }
  };

  const openEdit = (st: ServiceType) => {
    setEditingType(st);
    setEditForm({
      name: st.name,
      code: st.code,
      description: st.description || "",
      requirements: st.requirements || "",
      template: st.template || "",
    });
    setEditError("");
    setEditSuccess(false);
    setEditOpen(true);
  };

  const openPreview = (st: ServiceType) => {
    setPreviewTemplate(st);
    setPreviewOpen(true);
  };

  const parseJSON = (str: string | null) => {
    if (!str) return null;
    try {
      return JSON.parse(str);
    } catch {
      return null;
    }
  };

  // Auto-generate all templates
  const handleGenerateAll = async () => {
    if (!confirm("Buat semua template surat secara otomatis?")) return;
    setCreating(true);
    try {
      for (const [, tmpl] of Object.entries(LETTER_TEMPLATES)) {
        const existing = serviceTypes.find((st) => st.code === tmpl.code);
        if (existing) continue;

        await fetch("/api/service-types", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: tmpl.name,
            code: tmpl.code,
            description: tmpl.description,
            requirements: JSON.stringify(tmpl.requirements),
            template: JSON.stringify(tmpl.template),
          }),
        });
      }
      fetchServiceTypes();
    } catch {
      // silent
    } finally {
      setCreating(false);
    }
  };

  const existingTemplateCodes = serviceTypes.map((st) => st.code);
  const hasNewTemplates = Object.values(LETTER_TEMPLATES).some(
    (tmpl) => !existingTemplateCodes.includes(tmpl.code)
  );

  return (
    <div>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Kelola Jenis Surat</h1>
          <p className="text-gray-500 text-sm mt-1">
            Kelola jenis surat dan template layanan administrasi
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari jenis surat..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 border-amber-200 focus:border-amber-500 focus:ring-amber-500"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowInactive(!showInactive)}
              className="border-amber-200"
            >
              {showInactive ? (
                <ToggleRight className="h-4 w-4 mr-1 text-amber-600" />
              ) : (
                <ToggleLeft className="h-4 w-4 mr-1 text-gray-400" />
              )}
              {showInactive ? "Semua" : "Aktif"}
            </Button>
            {hasNewTemplates && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerateAll}
                disabled={creating}
                className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              >
                <Sparkles className="h-4 w-4 mr-1" />
                {creating ? "Membuat..." : "Auto Generate Semua"}
              </Button>
            )}
            <Dialog
              open={createOpen}
              onOpenChange={(open) => {
                setCreateOpen(open);
                if (!open) {
                  setCreateFromTemplate(false);
                  setCreateForm({ name: "", code: "", description: "", requirements: "", template: "" });
                  setCreateError("");
                  setCreateSuccess(false);
                }
              }}
            >
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Tambah Jenis Surat
                </Button>
              </DialogTrigger>
<DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-base">Tambah Jenis Surat Baru</DialogTitle>
                </DialogHeader>
                <div className="space-y-3 mt-3">
                  {createError && (
                    <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {createError}
                    </div>
                  )}
                  {createSuccess && (
                    <div className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded-lg text-green-700 text-xs">
                      <CheckCircle className="h-3.5 w-3.5" />
                      Jenis surat berhasil dibuat!
                    </div>
                  )}

                  {/* Template selection */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant={createFromTemplate ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCreateFromTemplate(!createFromTemplate)}
                        className={createFromTemplate ? "bg-amber-600 hover:bg-amber-700 text-white h-8 text-xs" : "border-amber-200 h-8 text-xs"}
                      >
                        <Sparkles className="h-3.5 w-3.5 mr-1" />
                        Pilih Template
                      </Button>
                      <span className="text-[10px] text-gray-400">atau isi manual</span>
                    </div>
                    {createFromTemplate && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {Object.entries(LETTER_TEMPLATES).map(([key, tmpl]) => {
                          const exists = existingTemplateCodes.includes(tmpl.code);
                          return (
                            <button
                              key={key}
                              onClick={() => !exists && handleTemplateSelect(key)}
                              disabled={exists}
                              className={`p-2 rounded-lg border text-left transition-colors ${
                                exists
                                  ? "border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed"
                                  : selectedTemplateKey === key
                                  ? "border-amber-400 bg-amber-50 cursor-pointer"
                                  : "border-gray-200 hover:border-amber-300 hover:bg-amber-50/50 cursor-pointer"
                              }`}
                            >
                              <p className="text-[11px] font-bold text-amber-700">{tmpl.code}</p>
                              <p className="text-[10px] text-gray-700 leading-tight">{tmpl.name}</p>
                              {exists && (
                                <p className="text-[9px] text-gray-400 mt-0.5">Sudah ada</p>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Nama Jenis Surat *</Label>
                      <Input
                        value={createForm.name}
                        onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                        placeholder="Contoh: Surat Keterangan Usaha"
                        className="text-sm h-9"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Kode *</Label>
                      <Input
                        value={createForm.code}
                        onChange={(e) => setCreateForm({ ...createForm, code: e.target.value.toUpperCase() })}
                        placeholder="Contoh: SKU"
                        maxLength={10}
                        className="text-sm h-9"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Deskripsi</Label>
                    <Textarea
                      value={createForm.description}
                      onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                      placeholder="Deskripsi singkat tentang jenis surat ini"
                      rows={2}
                      className="text-xs resize-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Persyaratan (JSON Array)</Label>
                    <Textarea
                      value={createForm.requirements}
                      onChange={(e) => setCreateForm({ ...createForm, requirements: e.target.value })}
                      placeholder='["KTP", "Kartu Keluarga", "Surat RT/RW"]'
                      rows={3}
                      className="font-mono text-[11px] leading-relaxed resize-none"
                    />
                    <p className="text-[10px] text-gray-400">Format: array JSON berisi daftar dokumen persyaratan</p>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Template Formulir (JSON Object)</Label>
                    <Textarea
                      value={createForm.template}
                      onChange={(e) => setCreateForm({ ...createForm, template: e.target.value })}
                      placeholder='{"namaLengkap": "Nama lengkap", "nik": "NIK 16 digit"}'
                      rows={4}
                      className="font-mono text-[11px] leading-relaxed resize-none"
                    />
                    <p className="text-[10px] text-gray-400">Format: object JSON dengan key = nama field, value = label</p>
                  </div>

                  <Button
                    onClick={handleCreate}
                    disabled={creating || !createForm.name || !createForm.code}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white h-9 text-sm"
                  >
                    {creating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                    Buat Jenis Surat
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 text-amber-600 animate-spin" />
          </div>
        ) : serviceTypes.length > 0 ? (
          <div className="space-y-3">
            {serviceTypes.map((st) => {
              const reqs = parseJSON(st.requirements);
              const tmpl = parseJSON(st.template);

              return (
                <Card key={st.id} className={`border-amber-50 ${!st.isActive ? "opacity-60" : ""}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600 shrink-0">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900 text-sm">
                              {st.name}
                            </p>
                            <span className="text-xs font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded">
                              {st.code}
                            </span>
                            {!st.isActive && (
                              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">
                                Nonaktif
                              </span>
                            )}
                          </div>
                          {st.description && (
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                              {st.description}
                            </p>
                          )}
                          <div className="flex items-center gap-4 mt-2">
                            {reqs && Array.isArray(reqs) && (
                              <span className="text-xs text-gray-400 flex items-center gap-1">
                                <Copy className="h-3 w-3" />
                                {reqs.length} persyaratan
                              </span>
                            )}
                            {tmpl && typeof tmpl === "object" && (
                              <span className="text-xs text-gray-400 flex items-center gap-1">
                                <FileText className="h-3 w-3" />
                                {Object.keys(tmpl).length} field formulir
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openPreview(st)}
                          className="text-amber-600 hover:bg-amber-50"
                          title="Lihat Template"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(st)}
                          className="text-blue-600 hover:bg-blue-50"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleActive(st)}
                          className={st.isActive ? "text-orange-600 hover:bg-orange-50" : "text-green-600 hover:bg-green-50"}
                          title={st.isActive ? "Nonaktifkan" : "Aktifkan"}
                        >
                          {st.isActive ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(st)}
                          className="text-red-600 hover:bg-red-50"
                          title="Hapus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">Belum ada jenis surat</p>
            <div className="flex items-center justify-center gap-3">
              <Button
                onClick={handleGenerateAll}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Auto Generate Template
              </Button>
              <Button
                onClick={() => setCreateOpen(true)}
                variant="outline"
                className="border-amber-200 text-amber-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Buat Manual
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Dialog - RESPONSIVE */}
      <Dialog
        open={editOpen}
        onOpenChange={(open) => {
          setEditOpen(open);
          if (!open) setEditingType(null);
        }}
      >
<DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">Edit Jenis Surat</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-3">
            {editError && (
              <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {editError}
              </div>
            )}
            {editSuccess && (
              <div className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded-lg text-green-700 text-xs">
                <CheckCircle className="h-3.5 w-3.5" />
                Jenis surat berhasil diperbarui!
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Nama Jenis Surat *</Label>
                <Input
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="text-sm h-9"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Kode *</Label>
                <Input
                  value={editForm.code}
                  onChange={(e) => setEditForm({ ...editForm, code: e.target.value.toUpperCase() })}
                  maxLength={10}
                  className="text-sm h-9"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Deskripsi</Label>
              <Textarea
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                rows={2}
                className="text-xs resize-none"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Persyaratan (JSON Array)</Label>
              <Textarea
                value={editForm.requirements}
                onChange={(e) => setEditForm({ ...editForm, requirements: e.target.value })}
                rows={3}
                className="font-mono text-[11px] leading-relaxed resize-none"
              />
              <p className="text-[10px] text-gray-400">Format: ["KTP", "Kartu Keluarga"]</p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Template Formulir (JSON Object)</Label>
              <Textarea
                value={editForm.template}
                onChange={(e) => setEditForm({ ...editForm, template: e.target.value })}
                rows={4}
                className="font-mono text-[11px] leading-relaxed resize-none"
              />
              <p className="text-[10px] text-gray-400">Format: {"{"}"key": "label"{"}"}</p>
            </div>
            <Button
              onClick={handleEdit}
              disabled={updating || !editForm.name || !editForm.code}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white h-9 text-sm"
            >
              {updating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Edit3 className="h-4 w-4 mr-2" />}
              Simpan Perubahan
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog - RESPONSIVE */}
      <Dialog
        open={previewOpen}
        onOpenChange={(open) => {
          setPreviewOpen(open);
          if (!open) setPreviewTemplate(null);
        }}
      >
<DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">Preview: {previewTemplate?.name}</DialogTitle>
          </DialogHeader>
          {previewTemplate && (
            <div className="space-y-4 mt-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded">
                  {previewTemplate.code}
                </span>
                {!previewTemplate.isActive && (
                  <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">
                    Nonaktif
                  </span>
                )}
              </div>

              {previewTemplate.description && (
                <div>
                  <Label className="text-xs text-gray-400">Deskripsi</Label>
                  <p className="text-sm text-gray-700 mt-1">{previewTemplate.description}</p>
                </div>
              )}

              {/* Requirements */}
              {(() => {
                const reqs = parseJSON(previewTemplate.requirements);
                if (!reqs || !Array.isArray(reqs)) return null;
                return (
                  <div>
                    <Label className="text-xs text-gray-400">Persyaratan</Label>
                    <ul className="mt-1 space-y-1">
                      {reqs.map((req: string, idx: number) => (
                        <li key={idx} className="text-sm text-gray-700 flex items-center gap-2">
                          <span className="h-5 w-5 bg-amber-100 rounded text-amber-700 text-xs flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })()}

              {/* Template fields */}
              {(() => {
                const tmpl = parseJSON(previewTemplate.template);
                if (!tmpl || typeof tmpl !== "object") return null;
                return (
                  <div>
                    <Label className="text-xs text-gray-400">Field Formulir</Label>
                    <div className="mt-1 space-y-2">
                      {Object.entries(tmpl).map(([key, value]) => (
                        <div key={key} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                          <span className="text-xs font-mono text-amber-700 shrink-0">{key}</span>
                          <span className="text-xs text-gray-400">→</span>
                          <span className="text-xs text-gray-600">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}