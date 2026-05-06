"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  RefreshCw,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface ServiceTypeItem {
  id: string;
  name: string;
  code: string;
  description: string | null;
  requirements: string | null;
  template: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    serviceRequests: number;
  };
}

export default function ServiceTypeCrud() {
  const [serviceTypes, setServiceTypes] = useState<ServiceTypeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ServiceTypeItem | null>(null);
  const [form, setForm] = useState({
    name: "",
    code: "",
    description: "",
    requirements: "",
    template: "",
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<ServiceTypeItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchServiceTypes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ includeInactive: "true" });
      if (searchQuery) params.set("search", searchQuery);
      const res = await fetch(`/api/service-types?${params}`);
      if (res.ok) {
        const json = await res.json();
        setServiceTypes(json.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch service types:", error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    fetchServiceTypes();
  }, [fetchServiceTypes]);

  const openCreateDialog = () => {
    setEditingItem(null);
    setForm({ name: "", code: "", description: "", requirements: "", template: "", isActive: true });
    setDialogOpen(true);
  };

  const openEditDialog = (item: ServiceTypeItem) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      code: item.code,
      description: item.description || "",
      requirements: item.requirements || "",
      template: item.template || "",
      isActive: item.isActive,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.code.trim()) {
      toast({ title: "Error", description: "Nama dan kode layanan wajib diisi", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const url = editingItem ? `/api/service-types/${editingItem.id}` : "/api/service-types";
      const method = editingItem ? "PUT" : "POST";
      const body: Record<string, unknown> = {
        name: form.name.trim(),
        code: form.code.trim(),
        isActive: form.isActive,
      };
      if (form.description.trim()) body.description = form.description.trim();
      if (form.requirements.trim()) body.requirements = form.requirements.trim();
      if (form.template.trim()) body.template = form.template.trim();

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast({
          title: "Berhasil",
          description: editingItem ? "Layanan berhasil diperbarui" : "Layanan berhasil dibuat",
        });
        setDialogOpen(false);
        fetchServiceTypes();
      } else {
        const json = await res.json();
        toast({ title: "Error", description: json.error || "Gagal menyimpan layanan", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Terjadi kesalahan saat menyimpan layanan", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const openDeleteDialog = (item: ServiceTypeItem) => {
    setDeletingItem(item);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/service-types/${deletingItem.id}`, { method: "DELETE" });
      if (res.ok) {
        toast({ title: "Berhasil", description: "Layanan berhasil dinonaktifkan" });
        setDeleteDialogOpen(false);
        fetchServiceTypes();
      } else {
        const json = await res.json();
        toast({ title: "Error", description: json.error || "Gagal menghapus layanan", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Terjadi kesalahan saat menghapus layanan", variant: "destructive" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kelola Jenis Surat</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola jenis layanan administrasi yang tersedia</p>
        </div>
        <Button onClick={openCreateDialog} className="bg-amber-600 hover:bg-amber-700 text-white">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Layanan
        </Button>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari nama, kode, atau deskripsi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <div className="flex items-center justify-between p-4 border-b">
            <div className="text-sm text-gray-500">
              Total: <span className="font-medium">{serviceTypes.length}</span> layanan
            </div>
            <Button variant="ghost" size="sm" onClick={() => fetchServiceTypes()} className="text-amber-600">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-amber-600" />
            </div>
          ) : serviceTypes.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead className="hidden md:table-cell">Deskripsi</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden sm:table-cell">Permohonan</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {serviceTypes.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono text-sm font-medium">{item.code}</TableCell>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-gray-500 max-w-xs truncate">
                        {item.description || "-"}
                      </TableCell>
                      <TableCell>
                        <span className={"inline-flex items-center px-2 py-0.5 rounded text-xs font-medium " +
                          (item.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800")}>
                          {item.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm text-gray-500">
                        {item._count?.serviceRequests || 0}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDialog(item)}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openDeleteDialog(item)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            title="Nonaktifkan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <FileText className="h-12 w-12 mb-2" />
              <p>Tidak ada layanan ditemukan</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingItem ? "Edit Layanan" : "Tambah Layanan"}</DialogTitle>
            <DialogDescription>
              {editingItem ? `Perbarui informasi layanan ${editingItem.name}` : "Tambah jenis layanan administrasi baru"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Kode Layanan</Label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="contoh: SKU"
                  disabled={!!editingItem}
                />
              </div>
              <div>
                <Label>Nama Layanan</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nama layanan"
                />
              </div>
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Deskripsi singkat layanan..."
                rows={2}
              />
            </div>
            <div>
              <Label>Persyaratan</Label>
              <Textarea
                value={form.requirements}
                onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                placeholder="Daftar dokumen yang diperlukan..."
                rows={3}
              />
            </div>
            <div>
              <Label>Template</Label>
              <Textarea
                value={form.template}
                onChange={(e) => setForm({ ...form, template: e.target.value })}
                placeholder="Template surat..."
                rows={3}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Status Aktif</Label>
              <Switch checked={form.isActive} onCheckedChange={(checked) => setForm({ ...form, isActive: checked })} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>Batal</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-amber-600 hover:bg-amber-700 text-white">
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Konfirmasi Nonaktifkan
            </DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menonaktifkan layanan <strong>{deletingItem?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={deleting}>Batal</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Nonaktifkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
