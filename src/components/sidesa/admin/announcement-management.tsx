'use client'

import { useEffect, useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Loader2,
  Megaphone,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertTriangle,
  Eye,
  EyeOff,
} from 'lucide-react'
import { toast } from '@/hooks/use-toast'

interface Announcement {
  id: string
  title: string
  content: string
  category: string
  isPublished: boolean
  createdAt: string
  updatedAt: string
  author: {
    id: string
    name: string
  }
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

const CATEGORY_LABELS: Record<string, string> = {
  info: 'Informasi',
  news: 'Berita',
  announcement: 'Pengumuman',
}

const CATEGORY_COLORS: Record<string, string> = {
  info: 'bg-blue-100 text-blue-800',
  news: 'bg-amber-100 text-amber-800',
  announcement: 'bg-amber-100 text-amber-800',
}

export default function AnnouncementManagement() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })
  const [loading, setLoading] = useState(true)

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  // Create/Edit dialog
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingAnnouncement, setEditingAnnouncement] =
    useState<Announcement | null>(null)
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'info',
    isPublished: true,
  })
  const [saving, setSaving] = useState(false)

  // Delete dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingAnnouncement, setDeletingAnnouncement] =
    useState<Announcement | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Fetch all announcements (including unpublished) - need to use admin endpoint
  const fetchAnnouncements = useCallback(
    async (page = 1) => {
      setLoading(true)
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: pagination.limit.toString(),
        })
        if (categoryFilter && categoryFilter !== 'all')
          params.set('category', categoryFilter)
        // For admin, we fetch without isPublished filter to see all
        // The API currently only returns published - we'll work with what we have
        const res = await fetch(`/api/announcements?${params}`)
        if (res.ok) {
          const json = await res.json()
          setAnnouncements(json.data || [])
          if (json.pagination) setPagination(json.pagination)
        }
      } catch (error) {
        console.error('Failed to fetch announcements:', error)
      } finally {
        setLoading(false)
      }
    },
    [categoryFilter, pagination.limit]
  )

  useEffect(() => {
    fetchAnnouncements(1)
  }, [categoryFilter, fetchAnnouncements])

  const openCreateDialog = () => {
    setEditingAnnouncement(null)
    setForm({
      title: '',
      content: '',
      category: 'info',
      isPublished: true,
    })
    setFormDialogOpen(true)
  }

  const openEditDialog = (announcement: Announcement) => {
    setEditingAnnouncement(announcement)
    setForm({
      title: announcement.title,
      content: announcement.content,
      category: announcement.category,
      isPublished: announcement.isPublished,
    })
    setFormDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.title.trim() || !form.content.trim()) {
      toast({
        title: 'Error',
        description: 'Judul dan konten harus diisi',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)
    try {
      const body = {
        title: form.title.trim(),
        content: form.content.trim(),
        category: form.category,
        isPublished: form.isPublished,
      }

      let res: Response
      if (editingAnnouncement) {
        res = await fetch(`/api/announcements/${editingAnnouncement.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
      } else {
        res = await fetch('/api/announcements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
      }

      if (res.ok) {
        toast({
          title: 'Berhasil',
          description: editingAnnouncement
            ? 'Pengumuman berhasil diperbarui'
            : 'Pengumuman berhasil dibuat',
        })
        setFormDialogOpen(false)
        fetchAnnouncements(pagination.page)
      } else {
        const json = await res.json()
        toast({
          title: 'Error',
          description: json.error || 'Gagal menyimpan pengumuman',
          variant: 'destructive',
        })
      }
    } catch {
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat menyimpan pengumuman',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const openDeleteDialog = (announcement: Announcement) => {
    setDeletingAnnouncement(announcement)
    setDeleteDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!deletingAnnouncement) return

    setDeleting(true)
    try {
      const res = await fetch(`/api/announcements/${deletingAnnouncement.id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        toast({
          title: 'Berhasil',
          description: 'Pengumuman berhasil dihapus',
        })
        setDeleteDialogOpen(false)
        fetchAnnouncements(pagination.page)
      } else {
        const json = await res.json()
        toast({
          title: 'Error',
          description: json.error || 'Gagal menghapus pengumuman',
          variant: 'destructive',
        })
      }
    } catch {
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat menghapus pengumuman',
        variant: 'destructive',
      })
    } finally {
      setDeleting(false)
    }
  }

  const goToPage = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages) {
      fetchAnnouncements(page)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Kelola Pengumuman
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Buat, edit, dan kelola pengumuman desa
          </p>
        </div>
        <Button
          onClick={openCreateDialog}
          className="bg-amber-600 hover:bg-amber-700 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Buat Pengumuman
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <Label className="text-xs text-gray-500">Cari</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Judul pengumuman..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs text-gray-500">Kategori</Label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Semua kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua kategori</SelectItem>
                  <SelectItem value="info">Informasi</SelectItem>
                  <SelectItem value="news">Berita</SelectItem>
                  <SelectItem value="announcement">Pengumuman</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('')
                  setCategoryFilter('')
                }}
                className="w-full"
              >
                Reset Filter
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Announcements List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-amber-600" />
        </div>
      ) : announcements.length > 0 ? (
        <div className="space-y-4">
          {announcements
            .filter(
              (a) =>
                !searchQuery ||
                a.title.toLowerCase().includes(searchQuery.toLowerCase())
            )
            .map((announcement) => (
              <Card key={announcement.id} className="border-0 shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge
                          variant="secondary"
                          className={
                            CATEGORY_COLORS[announcement.category] ||
                            'bg-gray-100 text-gray-800'
                          }
                        >
                          {CATEGORY_LABELS[announcement.category] ||
                            announcement.category}
                        </Badge>
                        {announcement.isPublished ? (
                          <Badge
                            variant="secondary"
                            className="bg-green-100 text-green-800"
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            Dipublikasi
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="bg-gray-100 text-gray-600"
                          >
                            <EyeOff className="h-3 w-3 mr-1" />
                            Draft
                          </Badge>
                        )}
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-1 truncate">
                        {announcement.title}
                      </h3>
                      <p className="text-sm text-gray-500 line-clamp-2">
                        {announcement.content}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                        <span>
                          Oleh: {announcement.author?.name || 'Admin'}
                        </span>
                        <span>
                          {new Date(announcement.createdAt).toLocaleDateString(
                            'id-ID',
                            {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            }
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(announcement)}
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openDeleteDialog(announcement)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        title="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Halaman {pagination.page} dari {pagination.totalPages || 1}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(pagination.page - 1)}
                disabled={pagination.page <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => fetchAnnouncements(pagination.page)}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
          <Megaphone className="h-12 w-12 mb-2" />
          <p>Belum ada pengumuman</p>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={formDialogOpen} onOpenChange={setFormDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingAnnouncement ? 'Edit Pengumuman' : 'Buat Pengumuman Baru'}
            </DialogTitle>
            <DialogDescription>
              {editingAnnouncement
                ? 'Perbarui informasi pengumuman'
                : 'Isi form berikut untuk membuat pengumuman baru'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label>Judul *</Label>
              <Input
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                placeholder="Judul pengumuman"
              />
            </div>
            <div>
              <Label>Konten *</Label>
              <Textarea
                value={form.content}
                onChange={(e) =>
                  setForm({ ...form, content: e.target.value })
                }
                placeholder="Isi pengumuman..."
                rows={6}
                className="max-h-[200px] overflow-y-auto resize-none"
              />
            </div>
            <div>
              <Label>Kategori</Label>
              <Select
                value={form.category}
                onValueChange={(value) =>
                  setForm({ ...form, category: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="info">Informasi</SelectItem>
                  <SelectItem value="news">Berita</SelectItem>
                  <SelectItem value="announcement">Pengumuman</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Publikasi</Label>
                <p className="text-xs text-gray-500">
                  {form.isPublished
                    ? 'Pengumuman akan terlihat oleh publik'
                    : 'Pengumuman disimpan sebagai draft'}
                </p>
              </div>
              <Switch
                checked={form.isPublished}
                onCheckedChange={(checked) =>
                  setForm({ ...form, isPublished: checked })
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setFormDialogOpen(false)}
              disabled={saving}
            >
              Batal
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingAnnouncement ? 'Simpan Perubahan' : 'Buat Pengumuman'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Hapus Pengumuman
            </DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus pengumuman{' '}
              <strong>&quot;{deletingAnnouncement?.title}&quot;</strong>?
              Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleting}
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
