"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useVillageProfile } from "@/lib/village-profile-context";
import {
  Settings,
  Loader2,
  Save,
  AlertCircle,
  CheckCircle,
  PlusCircle,
  X,
} from "lucide-react";

interface VillageProfileData {
  id: string;
  villageName: string;
  district: string;
  regency: string;
  province: string;
  vision: string | null;
  mission: string | null;
  history: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  headName: string | null;
  headNip: string | null;
}

export function AdminProfilePage() {
  const { refetch: refetchVillageProfile } = useVillageProfile();
  const [form, setForm] = useState({
    villageName: "",
    district: "",
    regency: "",
    province: "",
    vision: "",
    history: "",
    address: "",
    phone: "",
    email: "",
    headName: "",
    headNip: "",
  });
  const [missions, setMissions] = useState<string[]>([""]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/village-profile");
      const data = await res.json();
      if (data.success && data.data) {
        const p = data.data;
        setForm({
          villageName: p.villageName || "",
          district: p.district || "",
          regency: p.regency || "",
          province: p.province || "",
          vision: p.vision || "",
          history: p.history || "",
          address: p.address || "",
          phone: p.phone || "",
          email: p.email || "",
          headName: p.headName || "",
          headNip: p.headNip || "",
        });

        // Parse mission into array
        let missionItems: string[] = [];
        if (p.mission) {
          try {
            const parsed = JSON.parse(p.mission);
            if (Array.isArray(parsed)) {
              missionItems = parsed.filter((s: string) => s.trim());
            }
          } catch {
            missionItems = [p.mission];
          }
        }
        if (missionItems.length === 0) missionItems = [""];
        setMissions(missionItems);
      }
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const addMission = () => {
    setMissions([...missions, ""]);
  };

  const removeMission = (index: number) => {
    if (missions.length <= 1) return;
    setMissions(missions.filter((_, i) => i !== index));
  };

  const updateMission = (index: number, value: string) => {
    const updated = [...missions];
    updated[index] = value;
    setMissions(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess(false);

    try {
      // Convert missions array to JSON string, filtering empty entries
      const missionValue = JSON.stringify(
        missions.filter((m) => m.trim()).length > 0
          ? missions.filter((m) => m.trim())
          : [""]
      );

      const res = await fetch("/api/village-profile/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          mission: missionValue,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        // Refresh village profile in context so all connected components update
        refetchVillageProfile();
      } else {
        setError(data.error || "Gagal menyimpan profil");
      }
    } catch {
      setError("Terjadi kesalahan jaringan");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-amber-600 animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Profil Kelurahan</h1>
            <p className="text-gray-500 text-sm">
              Edit informasi profil kelurahan
            </p>
          </div>
        </div>

        <Card className="border-amber-100">
          <CardContent className="p-6 space-y-6">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}
            {success && (
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                <CheckCircle className="h-4 w-4" />
                Profil berhasil disimpan!
              </div>
            )}

            {/* Informasi Dasar */}
            <CardHeader className="p-0">
              <CardTitle className="text-base">Informasi Dasar</CardTitle>
            </CardHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nama Kelurahan</Label>
                <Input
                  value={form.villageName}
                  onChange={(e) => setForm({ ...form, villageName: e.target.value })}
                  placeholder="Nama kelurahan"
                  className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                />
              </div>
              <div className="space-y-2">
                <Label>Kecamatan</Label>
                <Input
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  placeholder="Nama kecamatan"
                  className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                />
              </div>
              <div className="space-y-2">
                <Label>Kabupaten/Kota</Label>
                <Input
                  value={form.regency}
                  onChange={(e) => setForm({ ...form, regency: e.target.value })}
                  placeholder="Nama kabupaten/kota"
                  className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                />
              </div>
              <div className="space-y-2">
                <Label>Provinsi</Label>
                <Input
                  value={form.province}
                  onChange={(e) => setForm({ ...form, province: e.target.value })}
                  placeholder="Nama provinsi"
                  className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Kepala Kelurahan */}
            <CardHeader className="p-0 pt-2">
              <CardTitle className="text-base">Kepala Kelurahan</CardTitle>
            </CardHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nama Kepala Kelurahan</Label>
                <Input
                  value={form.headName}
                  onChange={(e) => setForm({ ...form, headName: e.target.value })}
                  placeholder="Nama kepala kelurahan"
                  className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                />
              </div>
              <div className="space-y-2">
                <Label>NIP</Label>
                <Input
                  value={form.headNip}
                  onChange={(e) => setForm({ ...form, headNip: e.target.value })}
                  placeholder="NIP kepala kelurahan"
                  className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Kontak */}
            <CardHeader className="p-0 pt-2">
              <CardTitle className="text-base">Kontak</CardTitle>
            </CardHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Alamat</Label>
                <Textarea
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Alamat lengkap"
                  rows={2}
                  className="border-amber-200 focus:border-amber-500 focus:ring-amber-500 max-h-[120px] overflow-y-auto resize-none"
                />
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Telepon</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Nomor telepon"
                    className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Email kelurahan"
                    className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* Visi & Misi */}
            <CardHeader className="p-0 pt-2">
              <CardTitle className="text-base">Visi & Misi</CardTitle>
            </CardHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Visi</Label>
                <Textarea
                  value={form.vision}
                  onChange={(e) => setForm({ ...form, vision: e.target.value })}
                  placeholder="Visi kelurahan"
                  rows={3}
                  className="border-amber-200 focus:border-amber-500 focus:ring-amber-500 max-h-[150px] overflow-y-auto resize-none"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Misi</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={addMission}
                    className="text-amber-600 hover:text-amber-700 hover:bg-amber-50 h-7 text-xs"
                  >
                    <PlusCircle className="h-3.5 w-3.5 mr-1" />
                    Tambah Misi
                  </Button>
                </div>
                <div className="space-y-2">
                  {missions.map((mission, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="bg-amber-100 text-amber-700 text-xs font-semibold w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-2">
                        {idx + 1}
                      </span>
                      <Input
                        value={mission}
                        onChange={(e) => updateMission(idx, e.target.value)}
                        placeholder={`Misi ke-${idx + 1}`}
                        className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                      />
                      {missions.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMission(idx)}
                          className="text-red-400 hover:text-red-600 hover:bg-red-50 h-9 w-9 shrink-0 p-0"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sejarah */}
            <CardHeader className="p-0 pt-2">
              <CardTitle className="text-base">Sejarah</CardTitle>
            </CardHeader>
            <div className="space-y-2">
              <Textarea
                value={form.history}
                onChange={(e) => setForm({ ...form, history: e.target.value })}
                placeholder="Sejarah kelurahan"
                rows={4}
                className="border-amber-200 focus:border-amber-500 focus:ring-amber-500 max-h-[200px] overflow-y-auto resize-none"
              />
            </div>

            <Button
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Simpan Profil
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
