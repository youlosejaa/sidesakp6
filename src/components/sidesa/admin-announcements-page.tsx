"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
import {
  Bell,
  PlusCircle,
  Loader2,
  Edit3,
  Trash2,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

interface Announcement {
  id: string;
  title: string;
  content: string;
  category: string;
  isPublished: boolean;
  createdAt: string;
  author: { id: string; name: string };
}

const categoryLabels: Record<string, string> = {
  info: "Info",
  news: "Berita",
  announcement: "Pengumuman",
};

export function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "info",
    isPublished: true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/announcements?limit=50&includeDrafts=true");
      const data = await res.json();
      if (data.success) setAnnouncements(data.data);
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const openCreateDialog = () => {
    setEditId(null);
    setForm({ title: "", content: "", category: "info", isPublished: true });
    setError("");
    setSuccess(false);
    setShowDialog(true);
  };

  const openEditDialog = (ann: Announcement) => {
    setEditId(ann.id);
    setForm({
      title: ann.title,
      content: ann.content,
      category: ann.category,
      isPublished: ann.isPublished,
    });
    setError("");
    setSuccess(false);
    setShowDialog(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");

    try {
      const url = editId
        ? `/api/announcements/${editId}`
        : "/api/announcements";
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        setTimeout(() => {
          setShowDialog(false);
          fetchAnnouncements();
        }, 1000);
      } else {
        setError(data.error || "Gagal menyimpan pengumuman");
      }
    } catch {
      setError("Terjadi kesalahan jaringan");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin ingin menghapus pengumuman ini?")) return;
    try {
      await fetch(`/api/announcements/${id}`, { method: "DELETE" });
      fetchAnnouncements();
    } catch {
      // silent fail
    }
  };

  return (
    <div>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">Kelola Pengumuman</h1>
            <p className="text-gray-500 text-sm mt-1">
              Kelola pengumuman dan informasi kelurahan
            </p>
          </div>
          <Button
            onClick={openCreateDialog}
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            <PlusCircle className="h-4 w-4 mr-2" />
            Buat Pengumuman
          </Button>
        </div>

        {/* Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editId ? "Edit Pengumuman" : "Buat Pengumuman Baru"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}
              {success && (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                  <CheckCircle className="h-4 w-4" />
                  Berhasil disimpan!
                </div>
              )}
              <div className="space-y-2">
                <Label>Judul *</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Judul pengumuman"
                />
              </div>
              <div className="space-y-2">
                <Label>Kategori</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="news">Berita</SelectItem>
                    <SelectItem value="announcement">Pengumuman</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Konten *</Label>
                <Textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Isi pengumuman"
                  rows={6}
                  className="max-h-[200px] overflow-y-auto resize-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPublished"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="isPublished">Publikasikan</Label>
              </div>
              <Button
                onClick={handleSave}
                disabled={saving || !form.title || !form.content}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white"
              >
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                {editId ? "Simpan Perubahan" : "Buat Pengumuman"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 text-amber-600 animate-spin" />
          </div>
        ) : announcements.length > 0 ? (
          <div className="space-y-3">
            {announcements.map((ann) => (
              <Card key={ann.id} className="border-amber-50">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className="bg-amber-100 text-amber-700 text-xs">
                        {categoryLabels[ann.category] || ann.category}
                      </Badge>
                      {!ann.isPublished && (
                        <Badge className="bg-gray-100 text-gray-500 text-xs">
                          Draft
                        </Badge>
                      )}
                    </div>
                    <p className="font-medium text-gray-900 text-sm truncate">
                      {ann.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      Oleh {ann.author.name} &middot;{" "}
                      {new Date(ann.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex gap-1 ml-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(ann)}
                      className="text-blue-600 hover:bg-blue-50"
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(ann.id)}
                      className="text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Belum ada pengumuman</p>
          </div>
        )}
      </div>
    </div>
  );
}
