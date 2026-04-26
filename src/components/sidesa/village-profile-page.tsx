"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  BatikDivider,
  BatikBorderStrip,
  BatikCorner,
  BatikKawungPattern,
} from "@/components/sidesa/batik-patterns";
import {
  Landmark,
  Eye,
  Target,
  BookOpen,
  Users,
  Phone,
  Mail,
  MapPin,
  Building2,
  User,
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
  organizationChart: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  headName: string | null;
  headNip: string | null;
  logo: string | null;
}

export function VillageProfilePage() {
  const [profile, setProfile] = useState<VillageProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/village-profile");
      const data = await res.json();
      if (data.success && data.data) {
        setProfile(data.data);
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

  const missionItems = profile?.mission
    ? (() => {
        try {
          return JSON.parse(profile.mission);
        } catch {
          return [profile.mission];
        }
      })()
    : [];

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <div className="animate-pulse space-y-4 w-full max-w-4xl mx-auto px-4">
          <div className="h-12 bg-gray-200 rounded-lg w-3/4 mx-auto" />
          <div className="h-6 bg-gray-200 rounded-lg w-1/2 mx-auto" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="h-48 bg-gray-200 rounded-lg" />
            <div className="h-48 bg-gray-200 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 md:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="mx-auto h-16 w-16 bg-gradient-to-br from-amber-600 to-amber-700 rounded-xl flex items-center justify-center mb-4 shadow-md">
            <Landmark className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            {profile?.villageName || "Kelurahan Kampung 6"}
          </h1>
          <p className="text-gray-500">
            {profile?.district || "Kec. Tarakan Timur"},{" "}
            {profile?.regency || "Kota Tarakan"},{" "}
            {profile?.province || "Kalimantan Utara"}
          </p>
          <BatikDivider variant="simple" className="mt-6 max-w-md mx-auto" />
        </div>

        {/* Location Card */}
        <Card className="border-amber-200 mb-6 shadow-sm overflow-hidden relative">
          <BatikBorderStrip color="amber" className="opacity-30" />
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                <Building2 className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Informasi Wilayah</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-amber-600 mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Alamat</p>
                  <p className="text-sm text-gray-700">
                    {profile?.address || "Jl. Yos Sudarso, Kec. Tarakan Timur, Kota Tarakan, Kalimantan Utara"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-amber-600 mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Telepon</p>
                  <p className="text-sm text-gray-700">
                    {profile?.phone || "(021) 1234-5678"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="h-4 w-4 text-amber-600 mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Email</p>
                  <p className="text-sm text-gray-700">
                    {profile?.email || "kelurahan.kampung6@tarakankota.go.id"}
                  </p>
                </div>
              </div>
              {profile?.headName && (
                <div className="flex items-start gap-2">
                  <User className="h-4 w-4 text-amber-600 mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400">Kepala Kelurahan</p>
                    <p className="text-sm text-gray-700">{profile.headName}</p>
                    {profile.headNip && (
                      <p className="text-xs text-gray-400">NIP: {profile.headNip}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Visi */}
        <Card className="border-amber-200 mb-6 shadow-sm overflow-hidden relative">
          <BatikBorderStrip color="amber" className="opacity-30" />
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                <Eye className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Visi</h2>
            </div>
            <p className="text-gray-700 leading-relaxed">
              {profile?.vision ||
                "Mewujudkan Kelurahan Kampung 6 Kota Tarakan yang maju, mandiri, dan sejahtera melalui pelayanan administrasi yang profesional dan berbasis teknologi."}
            </p>
          </CardContent>
        </Card>

        {/* Misi */}
        <Card className="border-green-200 mb-6 shadow-sm overflow-hidden relative">
          <BatikBorderStrip color="green" className="opacity-30" />
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                <Target className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Misi</h2>
            </div>
            <ol className="space-y-3">
              {missionItems.length > 0 ? (
                missionItems.map((item: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="bg-amber-600 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-gray-700 leading-relaxed">{item}</span>
                  </li>
                ))
              ) : (
                <>
                  {[
                    "Meningkatkan kualitas pelayanan publik yang berkeadilan dan merata",
                    "Mengembangkan sistem administrasi digital yang terintegrasi",
                    "Meningkatkan partisipasi masyarakat dalam pembangunan kelurahan",
                    "Mewujudkan tata kelola pemerintahan yang transparan dan akuntabel",
                    "Membangun infrastruktur kelurahan yang berkelanjutan",
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="bg-amber-600 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="text-gray-700 leading-relaxed">{item}</span>
                    </li>
                  ))}
                </>
              )}
            </ol>
          </CardContent>
        </Card>

        {/* Sejarah */}
        {(profile?.history || !profile) && (
          <Card className="border-amber-200 mb-6 shadow-sm overflow-hidden relative">
            <BatikBorderStrip color="amber" className="opacity-30" />
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Sejarah</h2>
              </div>
              <p className="text-gray-700 leading-relaxed">
                {profile?.history ||
                  "Kelurahan Kampung 6 merupakan salah satu kelurahan yang terletak di Kecamatan Tarakan Timur, Kota Tarakan, Provinsi Kalimantan Utara. Kelurahan ini memiliki sejarah panjang dalam pelayanan masyarakat dan terus berupaya meningkatkan kualitas pelayanan melalui digitalisasi administrasi."}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Struktur Organisasi */}
        {profile?.organizationChart && (
          <Card className="border-green-200 mb-6 shadow-sm overflow-hidden relative">
            <BatikBorderStrip color="green" className="opacity-30" />
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                  <Users className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Struktur Organisasi</h2>
              </div>
              <div className="text-gray-700 leading-relaxed">
                {(() => {
                  try {
                    const org = JSON.parse(profile.organizationChart!);
                    if (Array.isArray(org)) {
                      return (
                        <ul className="space-y-2">
                          {org.map((item: string, idx: number) => (
                            <li key={idx} className="flex items-center gap-2">
                              <Badge className="bg-amber-100 text-amber-700 text-xs">
                                {idx + 1}
                              </Badge>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    return <p>{profile.organizationChart}</p>;
                  } catch {
                    return <p>{profile.organizationChart}</p>;
                  }
                })()}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Contact Info */}
        <Card className="border-amber-200 shadow-sm overflow-hidden relative">
          <BatikBorderStrip color="amber" className="opacity-30" />
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                <Phone className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Hubungi Kami</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-amber-600 shrink-0" />
                <span className="text-gray-700">
                  {profile?.address || "Jl. Yos Sudarso, Kec. Tarakan Timur, Kota Tarakan, Kalimantan Utara"}
                </span>
              </div>
              <Separator />
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-amber-600 shrink-0" />
                <span className="text-gray-700">
                  {profile?.phone || "(021) 1234-5678"}
                </span>
              </div>
              <Separator />
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-amber-600 shrink-0" />
                <span className="text-gray-700">
                  {profile?.email || "kelurahan.kampung6@tarakankota.go.id"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
