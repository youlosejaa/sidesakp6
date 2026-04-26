'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import {
  Loader2,
  Save,
  MapPin,
  Target,
  History,
  Phone,
  User,
  Building,
  Plus,
  Trash2,
  Eye,
} from 'lucide-react'
import { toast } from '@/hooks/use-toast'

interface VillageProfile {
  id: string
  villageName: string
  district: string
  regency: string
  province: string
  vision: string | null
  mission: string | null
  history: string | null
  organizationChart: string | null
  address: string | null
  phone: string | null
  email: string | null
  logo: string | null
  headName: string | null
  headNip: string | null
}

export default function VillageProfileEditor() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  const [form, setForm] = useState({
    villageName: '',
    district: '',
    regency: '',
    province: '',
    vision: '',
    missionItems: [''] as string[],
    history: '',
    organizationChart: '',
    address: '',
    phone: '',
    email: '',
    headName: '',
    headNip: '',
  })

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch('/api/village-profile')
        if (res.ok) {
          const json = await res.json()
          if (json.data) {
            const profile: VillageProfile = json.data
            let missionItems: string[] = ['']
            if (profile.mission) {
              try {
                const parsed = JSON.parse(profile.mission)
                if (Array.isArray(parsed)) {
                  missionItems = parsed.length > 0 ? parsed : ['']
                }
              } catch {
                missionItems = [profile.mission]
              }
            }

            let orgChart = ''
            if (profile.organizationChart) {
              try {
                orgChart = JSON.stringify(
                  JSON.parse(profile.organizationChart),
                  null,
                  2
                )
              } catch {
                orgChart = profile.organizationChart
              }
            }

            setForm({
              villageName: profile.villageName || '',
              district: profile.district || '',
              regency: profile.regency || '',
              province: profile.province || '',
              vision: profile.vision || '',
              missionItems,
              history: profile.history || '',
              organizationChart: orgChart,
              address: profile.address || '',
              phone: profile.phone || '',
              email: profile.email || '',
              headName: profile.headName || '',
              headNip: profile.headNip || '',
            })
          }
        }
      } catch (error) {
        console.error('Failed to fetch village profile:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [])

  const handleSave = async () => {
    if (!form.villageName.trim()) {
      toast({
        title: 'Error',
        description: 'Nama desa harus diisi',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)
    try {
      const body: Record<string, unknown> = {
        villageName: form.villageName.trim(),
        district: form.district.trim(),
        regency: form.regency.trim(),
        province: form.province.trim(),
        vision: form.vision.trim() || null,
        mission: form.missionItems.filter((m) => m.trim()),
        history: form.history.trim() || null,
        address: form.address.trim() || null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        headName: form.headName.trim() || null,
        headNip: form.headNip.trim() || null,
      }

      if (form.organizationChart.trim()) {
        try {
          body.organizationChart = JSON.parse(form.organizationChart)
        } catch {
          body.organizationChart = form.organizationChart.trim()
        }
      } else {
        body.organizationChart = null
      }

      const res = await fetch('/api/village-profile/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (res.ok) {
        toast({
          title: 'Berhasil',
          description: 'Profil desa berhasil diperbarui',
        })
      } else {
        const json = await res.json()
        toast({
          title: 'Error',
          description: json.error || 'Gagal memperbarui profil desa',
          variant: 'destructive',
        })
      }
    } catch {
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat memperbarui profil desa',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const addMissionItem = () => {
    setForm({ ...form, missionItems: [...form.missionItems, ''] })
  }

  const removeMissionItem = (index: number) => {
    const items = form.missionItems.filter((_, i) => i !== index)
    if (items.length === 0) items.push('')
    setForm({ ...form, missionItems: items })
  }

  const updateMissionItem = (index: number, value: string) => {
    const items = [...form.missionItems]
    items[index] = value
    setForm({ ...form, missionItems: items })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Profil Desa
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola informasi profil desa/kelurahan
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setShowPreview(!showPreview)}
            className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
          >
            <Eye className="h-4 w-4 mr-2" />
            {showPreview ? 'Tutup Preview' : 'Preview'}
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Simpan
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Section */}
        <div className="space-y-6">
          {/* Informasi Desa */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Building className="h-4 w-4 text-emerald-600" />
                Informasi Desa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Nama Desa/Kelurahan *</Label>
                <Input
                  value={form.villageName}
                  onChange={(e) =>
                    setForm({ ...form, villageName: e.target.value })
                  }
                  placeholder="Nama Desa/Kelurahan"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <Label>Kecamatan</Label>
                  <Input
                    value={form.district}
                    onChange={(e) =>
                      setForm({ ...form, district: e.target.value })
                    }
                    placeholder="Kecamatan"
                  />
                </div>
                <div>
                  <Label>Kabupaten/Kota</Label>
                  <Input
                    value={form.regency}
                    onChange={(e) =>
                      setForm({ ...form, regency: e.target.value })
                    }
                    placeholder="Kabupaten/Kota"
                  />
                </div>
                <div>
                  <Label>Provinsi</Label>
                  <Input
                    value={form.province}
                    onChange={(e) =>
                      setForm({ ...form, province: e.target.value })
                    }
                    placeholder="Provinsi"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Visi & Misi */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Target className="h-4 w-4 text-emerald-600" />
                Visi & Misi
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Visi</Label>
                <Textarea
                  value={form.vision}
                  onChange={(e) =>
                    setForm({ ...form, vision: e.target.value })
                  }
                  placeholder="Visi desa/kelurahan..."
                  rows={3}
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Misi</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addMissionItem}
                    className="text-emerald-600 border-emerald-200 hover:bg-emerald-50 h-7"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Tambah
                  </Button>
                </div>
                <div className="space-y-2">
                  {form.missionItems.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span className="text-sm text-gray-400 w-6 shrink-0">
                        {index + 1}.
                      </span>
                      <Input
                        value={item}
                        onChange={(e) =>
                          updateMissionItem(index, e.target.value)
                        }
                        placeholder={`Misi ke-${index + 1}`}
                        className="flex-1"
                      />
                      {form.missionItems.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMissionItem(index)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50 h-8 w-8 p-0"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sejarah */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <History className="h-4 w-4 text-emerald-600" />
                Sejarah
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={form.history}
                onChange={(e) =>
                  setForm({ ...form, history: e.target.value })
                }
                placeholder="Sejarah desa/kelurahan..."
                rows={5}
              />
            </CardContent>
          </Card>

          {/* Struktur Organisasi */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Building className="h-4 w-4 text-emerald-600" />
                Struktur Organisasi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Label className="text-xs text-gray-500">
                Data struktur organisasi dalam format JSON
              </Label>
              <Textarea
                value={form.organizationChart}
                onChange={(e) =>
                  setForm({ ...form, organizationChart: e.target.value })
                }
                placeholder='{"positions": [{"title": "Kepala Desa", "name": "..."}, ...]}'
                rows={6}
                className="font-mono text-sm"
              />
            </CardContent>
          </Card>

          {/* Kontak & Kepala Desa */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-600" />
                Kontak & Kepala Desa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Alamat</Label>
                <Input
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                  placeholder="Alamat kantor desa"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label>Telepon</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="Nomor telepon"
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="Email desa"
                  />
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    Nama Kepala Desa
                  </Label>
                  <Input
                    value={form.headName}
                    onChange={(e) =>
                      setForm({ ...form, headName: e.target.value })
                    }
                    placeholder="Nama Kepala Desa/Lurah"
                  />
                </div>
                <div>
                  <Label>NIP Kepala Desa</Label>
                  <Input
                    value={form.headNip}
                    onChange={(e) =>
                      setForm({ ...form, headNip: e.target.value })
                    }
                    placeholder="NIP Kepala Desa/Lurah"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview Section */}
        {showPreview && (
          <div className="space-y-6">
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Eye className="h-4 w-4 text-emerald-600" />
                  Preview Profil Desa
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Village Info */}
                <div className="text-center p-4 bg-emerald-50 rounded-lg">
                  <h2 className="text-xl font-bold text-emerald-800">
                    {form.villageName || 'Nama Desa'}
                  </h2>
                  <p className="text-sm text-emerald-600 mt-1">
                    {[form.district, form.regency, form.province]
                      .filter(Boolean)
                      .join(', ') || 'Belum diisi'}
                  </p>
                </div>

                {/* Kepala Desa */}
                {form.headName && (
                  <div className="text-center">
                    <p className="text-sm text-gray-500">Kepala Desa/Lurah</p>
                    <p className="font-semibold text-gray-900">
                      {form.headName}
                    </p>
                    {form.headNip && (
                      <p className="text-xs text-gray-400">
                        NIP: {form.headNip}
                      </p>
                    )}
                  </div>
                )}

                <Separator />

                {/* Visi */}
                {form.vision && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <Target className="h-4 w-4 text-emerald-600" />
                      Visi
                    </h3>
                    <p className="text-sm text-gray-600 italic">
                      &quot;{form.vision}&quot;
                    </p>
                  </div>
                )}

                {/* Misi */}
                {form.missionItems.some((m) => m.trim()) && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <Target className="h-4 w-4 text-emerald-600" />
                      Misi
                    </h3>
                    <ol className="list-decimal list-inside space-y-1">
                      {form.missionItems
                        .filter((m) => m.trim())
                        .map((item, index) => (
                          <li key={index} className="text-sm text-gray-600">
                            {item}
                          </li>
                        ))}
                    </ol>
                  </div>
                )}

                {/* Sejarah */}
                {form.history && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                        <History className="h-4 w-4 text-emerald-600" />
                        Sejarah
                      </h3>
                      <p className="text-sm text-gray-600 whitespace-pre-wrap">
                        {form.history}
                      </p>
                    </div>
                  </>
                )}

                {/* Kontak */}
                {(form.address || form.phone || form.email) && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-emerald-600" />
                        Kontak
                      </h3>
                      <div className="space-y-1 text-sm text-gray-600">
                        {form.address && <p>📍 {form.address}</p>}
                        {form.phone && <p>📞 {form.phone}</p>}
                        {form.email && <p>✉️ {form.email}</p>}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
