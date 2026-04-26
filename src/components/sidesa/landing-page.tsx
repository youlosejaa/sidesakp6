"use client";

import { useEffect, useState, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import { useSession } from "next-auth/react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BatikKawungPattern,
  BatikParangPattern,
  BatikDivider,
  BatikCorner,
  BatikBorderStrip,
} from "@/components/sidesa/batik-patterns";
import {
  FileText,
  Home,
  Shield,
  ArrowRightCircle,
  Baby,
  Heart,
  CreditCard,
  UserCheck,
  ArrowRight,
  Landmark,
  Eye,
  Target,
  Phone,
  Mail,
  MapPin,
  Users,
  CheckCircle,
  Clock,
  TrendingUp,
  Bell,
} from "lucide-react";

interface ServiceType {
  id: string;
  name: string;
  code: string;
  description: string | null;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
  author: { id: string; name: string };
}

interface VillageProfile {
  villageName: string;
  district: string;
  regency: string;
  province: string;
  vision: string | null;
  mission: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  headName: string | null;
}

interface DashboardStats {
  totalRequests: number;
  statusMap: Record<string, number>;
  totalUsers: number | null;
  totalAnnouncements: number;
}

const serviceIcons: Record<string, React.ReactNode> = {
  SKU: <Home className="h-6 w-6" />,
  SKCK: <Shield className="h-6 w-6" />,
  SKTM: <CreditCard className="h-6 w-6" />,
  SKP: <ArrowRightCircle className="h-6 w-6" />,
  SKL: <FileText className="h-6 w-6" />,
  SKB: <Baby className="h-6 w-6" />,
  SKK: <Heart className="h-6 w-6" />,
  SKD: <UserCheck className="h-6 w-6" />,
};

const defaultServiceIcons = <FileText className="h-6 w-6" />;

function AnimatedCounter({ target, duration = 2000 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [target, duration]);

  return <span>{count.toLocaleString("id-ID")}</span>;
}

export function LandingPage() {
  const { navigate } = useAppStore();
  const { data: session } = useSession();
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [villageProfile, setVillageProfile] = useState<VillageProfile | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsVisible, setStatsVisible] = useState(false);

  const fetchServiceTypes = useCallback(async () => {
    try {
      const res = await fetch("/api/service-types");
      const data = await res.json();
      if (data.success) setServiceTypes(data.data);
    } catch {
      // silent fail
    }
  }, []);

  const fetchAnnouncements = useCallback(async () => {
    try {
      const res = await fetch("/api/announcements?limit=3");
      const data = await res.json();
      if (data.success) setAnnouncements(data.data);
    } catch {
      // silent fail
    }
  }, []);

  const fetchVillageProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/village-profile");
      const data = await res.json();
      if (data.success && data.data) setVillageProfile(data.data);
    } catch {
      // silent fail
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard/stats");
      const data = await res.json();
      if (data.success) {
        setStats(data.data);
        setStatsVisible(true);
      }
    } catch {
      // If not authenticated, still show some stats
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadAll() {
      await Promise.all([
        fetchServiceTypes(),
        fetchAnnouncements(),
        fetchVillageProfile(),
        fetchStats(),
      ]);
      if (cancelled) return;
    }

    loadAll();
    return () => { cancelled = true; };
  }, [fetchServiceTypes, fetchAnnouncements, fetchVillageProfile, fetchStats]);

  const getCategoryLabel = (cat: string) => {
    const map: Record<string, string> = {
      info: "Info",
      news: "Berita",
      announcement: "Pengumuman",
    };
    return map[cat] || cat;
  };

  const getCategoryColor = (cat: string) => {
    const map: Record<string, string> = {
      info: "bg-amber-100 text-amber-700",
      news: "bg-green-100 text-green-700",
      announcement: "bg-amber-100 text-amber-700",
    };
    return map[cat] || "bg-gray-100 text-gray-700";
  };

  const missionItems = villageProfile?.mission
    ? (() => {
        try {
          return JSON.parse(villageProfile.mission);
        } catch {
          return [villageProfile.mission];
        }
      })()
    : [];

  return (
    <div className="flex flex-col">
      {/* Hero Section - with kantor kelurahan photo background */}
      <section className="relative text-white overflow-hidden flex items-center min-h-[70vh] sm:min-h-[75vh] md:min-h-[80vh] lg:min-h-[85vh]">
        {/* Background image - fully visible */}
        <div
          className="absolute inset-0 bg-cover bg-center md:bg-[center_30%] bg-no-repeat"
          style={{ backgroundImage: "url('/images/kantor-kelurahan.jpg')" }}
        />
        {/* Subtle dark gradient from bottom for text readability - photo remains visible */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
        {/* Subtle side gradient for mobile readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent md:from-black/20" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-28 w-full">
          <div className="max-w-3xl">
            <Badge className="bg-amber-600/90 text-amber-50 border-amber-400/40 mb-3 sm:mb-4 text-xs sm:text-sm px-2.5 sm:px-3 py-1 backdrop-blur-sm">
              <Landmark className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1.5" />
              Kelurahan Kampung 6 Kota Tarakan
            </Badge>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight mb-4 sm:mb-6 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              Sistem Informasi Pelayanan Administrasi Kelurahan Kampung 6 Kota Tarakan
            </h1>
            <p className="text-white/90 text-sm sm:text-base md:text-lg lg:text-xl mb-6 sm:mb-8 leading-relaxed drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)] max-w-2xl">
              Layanan administrasi digital yang cepat, mudah, dan transparan.
              Ajukan permohonan layanan kapan saja dan di mana saja.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
              {session?.user ? (
                <Button
                  size="lg"
                  onClick={() =>
                    navigate(
                      session.user.role === "admin"
                        ? "admin-dashboard"
                        : "dashboard"
                    )
                  }
                  className="bg-amber-600 text-white hover:bg-amber-700 font-semibold text-sm sm:text-base px-6 sm:px-8 shadow-lg w-full sm:w-auto"
                >
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                  Ke Dashboard
                </Button>
              ) : (
                <>
                  <Button
                    size="lg"
                    onClick={() => navigate("login")}
                    className="bg-amber-600 text-white hover:bg-amber-700 font-semibold text-sm sm:text-base px-6 sm:px-8 shadow-lg w-full sm:w-auto"
                  >
                    Masuk
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => navigate("register")}
                    className="bg-white/20 border-white/40 text-white hover:bg-white/30 font-semibold text-sm sm:text-base px-6 sm:px-8 backdrop-blur-sm w-full sm:w-auto"
                  >
                    Daftar Akun
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Decorative bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path
              d="M0 100L48 88C96 76 192 52 288 40C384 28 480 28 576 34C672 40 768 52 864 58C960 64 1056 64 1152 58C1248 52 1344 40 1392 34L1440 28V100H1392C1344 100 1248 100 1152 100C1056 100 960 100 864 100C768 100 672 100 576 100C480 100 384 100 288 100C192 100 96 100 48 100H0Z"
              fill="white"
            />
          </svg>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 md:py-20 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="bg-amber-100 text-amber-700 mb-3">Layanan Kami</Badge>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Jenis Layanan Administrasi
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Kelurahan Kampung 6 Kota Tarakan menyediakan berbagai layanan administrasi untuk
              kemudahan masyarakat
            </p>
            <BatikDivider variant="simple" className="mt-6 max-w-md mx-auto" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {serviceTypes.length > 0
              ? serviceTypes.map((st) => (
                  <Card
                    key={st.id}
                    className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-amber-100 cursor-pointer bg-gradient-to-b from-white to-amber-50/30"
                    onClick={() => {
                      if (session?.user) {
                        navigate("new-request");
                      } else {
                        navigate("login");
                      }
                    }}
                  >
                    <CardContent className="p-5 md:p-6 text-center">
                      <div className="mx-auto h-14 w-14 bg-amber-50 group-hover:bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 transition-colors mb-3">
                        {serviceIcons[st.code] || defaultServiceIcons}
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm md:text-base mb-1">
                        {st.name}
                      </h3>
                      {st.description && (
                        <p className="text-xs text-gray-500 line-clamp-2">
                          {st.description}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))
              : // Fallback service cards
                [
                  { name: "Surat Keterangan Usaha", code: "SKU" },
                  { name: "SKCK", code: "SKCK" },
                  { name: "Surat Keterangan Tidak Mampu", code: "SKTM" },
                  { name: "Surat Keterangan Pindah", code: "SKP" },
                  { name: "Surat Keterangan Lahir", code: "SKL" },
                  { name: "Surat Keterangan Belum Menikah", code: "SKB" },
                  { name: "Surat Keterangan Kematian", code: "SKK" },
                  { name: "Surat Keterangan Domisili", code: "SKD" },
                ].map((s) => (
                  <Card
                    key={s.code}
                    className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-amber-100 cursor-pointer bg-gradient-to-b from-white to-amber-50/30"
                    onClick={() => {
                      if (session?.user) {
                        navigate("new-request");
                      } else {
                        navigate("login");
                      }
                    }}
                  >
                    <CardContent className="p-5 md:p-6 text-center">
                      <div className="mx-auto h-14 w-14 bg-amber-50 group-hover:bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 transition-colors mb-3">
                        {serviceIcons[s.code] || defaultServiceIcons}
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm md:text-base">
                        {s.name}
                      </h3>
                    </CardContent>
                  </Card>
                ))}
          </div>
        </div>
      </section>

      {/* Batik divider between sections */}
      <BatikDivider variant="kawung" />

      {/* Statistics Section */}
      <section className="py-16 md:py-20 bg-gradient-to-b from-amber-50/50 to-green-50/50 relative">
        <BatikParangPattern opacity={0.04} className="text-green-900" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="bg-green-100 text-green-700 mb-3">Statistik</Badge>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Data Pelayanan Kami
            </h2>
            <p className="text-gray-500">Transparansi pelayanan administrasi kelurahan</p>
            <BatikDivider variant="simple" className="mt-6 max-w-md mx-auto" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            <Card className="border-amber-200 bg-white shadow-sm">
              <CardContent className="p-6 text-center">
                <div className="mx-auto h-12 w-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 mb-3">
                  <FileText className="h-6 w-6" />
                </div>
                <p className="text-3xl font-bold text-amber-700">
                  {statsVisible ? (
                    <AnimatedCounter target={stats?.totalRequests || 0} />
                  ) : (
                    "—"
                  )}
                </p>
                <p className="text-sm text-gray-500 mt-1">Total Permohonan</p>
              </CardContent>
            </Card>

            <Card className="border-green-200 bg-white shadow-sm">
              <CardContent className="p-6 text-center">
                <div className="mx-auto h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600 mb-3">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <p className="text-3xl font-bold text-green-700">
                  {statsVisible ? (
                    <AnimatedCounter
                      target={
                        (stats?.statusMap?.completed || 0) +
                        (stats?.statusMap?.collected || 0)
                      }
                    />
                  ) : (
                    "—"
                  )}
                </p>
                <p className="text-sm text-gray-500 mt-1">Selesai Diproses</p>
              </CardContent>
            </Card>

            <Card className="border-amber-200 bg-white shadow-sm">
              <CardContent className="p-6 text-center">
                <div className="mx-auto h-12 w-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 mb-3">
                  <Users className="h-6 w-6" />
                </div>
                <p className="text-3xl font-bold text-amber-700">
                  {statsVisible ? (
                    <AnimatedCounter target={stats?.totalUsers || 0} />
                  ) : (
                    "—"
                  )}
                </p>
                <p className="text-sm text-gray-500 mt-1">Warga Terdaftar</p>
              </CardContent>
            </Card>

            <Card className="border-green-200 bg-white shadow-sm">
              <CardContent className="p-6 text-center">
                <div className="mx-auto h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600 mb-3">
                  <Clock className="h-6 w-6" />
                </div>
                <p className="text-3xl font-bold text-green-700">
                  {statsVisible ? (
                    <AnimatedCounter
                      target={
                        (stats?.statusMap?.submitted || 0) +
                        (stats?.statusMap?.verified || 0) +
                        (stats?.statusMap?.in_process || 0)
                      }
                    />
                  ) : (
                    "—"
                  )}
                </p>
                <p className="text-sm text-gray-500 mt-1">Sedang Diproses</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Batik divider */}
      <BatikDivider variant="parang" />

      {/* Announcements Section */}
      {announcements.length > 0 && (
        <section className="py-16 md:py-20 bg-white relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-12">
              <div>
                <Badge className="bg-amber-100 text-amber-700 mb-3">Pengumuman</Badge>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                  Pengumuman Terbaru
                </h2>
              </div>
              <Button
                variant="outline"
                onClick={() => navigate("announcements")}
                className="border-amber-200 text-amber-700 hover:bg-amber-50"
              >
                Lihat Semua
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {announcements.map((ann) => (
                <Card
                  key={ann.id}
                  className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer border-amber-100 bg-gradient-to-b from-white to-amber-50/20"
                  onClick={() =>
                    navigate("announcement-detail", { id: ann.id })
                  }
                >
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge className={getCategoryColor(ann.category)}>
                        {getCategoryLabel(ann.category)}
                      </Badge>
                      <span className="text-xs text-gray-400">
                        {new Date(ann.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                      {ann.title}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-3">
                      {ann.content}
                    </p>
                    <div className="mt-4 flex items-center text-amber-600 text-sm font-medium">
                      Baca selengkapnya
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Vision & Mission Section */}
      <section className="py-16 md:py-20 bg-gradient-to-b from-green-50 to-amber-50/30 relative">
        <BatikKawungPattern opacity={0.03} className="text-green-900" />
        <BatikCorner position="top-right" className="opacity-[0.06]" />
        <BatikCorner position="bottom-left" className="opacity-[0.06]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="bg-amber-100 text-amber-700 mb-3">Tentang Kami</Badge>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Visi & Misi
            </h2>
            <p className="text-gray-500">
              {villageProfile?.villageName || "Kelurahan Kampung 6"},{" "}
              {villageProfile?.district || "Kec. Tarakan Timur"},{" "}
              {villageProfile?.regency || "Kota Tarakan"},{" "}
              {villageProfile?.province || "Kalimantan Utara"}
            </p>
            <BatikDivider variant="simple" className="mt-6 max-w-md mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {/* Visi */}
            <Card className="border-amber-200 shadow-sm overflow-hidden relative">
              <BatikBorderStrip color="amber" className="opacity-30" />
              <CardContent className="p-6 md:p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                    <Eye className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Visi</h3>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  {villageProfile?.vision ||
                    "Mewujudkan Kelurahan Kampung 6 Kota Tarakan yang maju, mandiri, dan sejahtera melalui pelayanan administrasi yang profesional dan berbasis teknologi."}
                </p>
              </CardContent>
            </Card>

            {/* Misi */}
            <Card className="border-green-200 shadow-sm overflow-hidden relative">
              <BatikBorderStrip color="green" className="opacity-30" />
              <CardContent className="p-6 md:p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                    <Target className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Misi</h3>
                </div>
                <ol className="space-y-2">
                  {missionItems.length > 0 ? (
                    missionItems.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 text-gray-700">
                        <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))
                  ) : (
                    <>
                      <li className="flex items-start gap-2 text-gray-700">
                        <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded shrink-0 mt-0.5">
                          1
                        </span>
                        <span>Meningkatkan kualitas pelayanan publik</span>
                      </li>
                      <li className="flex items-start gap-2 text-gray-700">
                        <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded shrink-0 mt-0.5">
                          2
                        </span>
                        <span>Mengembangkan sistem administrasi digital</span>
                      </li>
                      <li className="flex items-start gap-2 text-gray-700">
                        <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded shrink-0 mt-0.5">
                          3
                        </span>
                        <span>Meningkatkan partisipasi masyarakat</span>
                      </li>
                      <li className="flex items-start gap-2 text-gray-700">
                        <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded shrink-0 mt-0.5">
                          4
                        </span>
                        <span>Mewujudkan tata kelola yang transparan</span>
                      </li>
                    </>
                  )}
                </ol>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Batik divider */}
      <BatikDivider variant="kawung" />

      {/* Contact Section */}
      <section className="py-16 md:py-20 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="bg-amber-100 text-amber-700 mb-3">Kontak</Badge>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Hubungi Kami
            </h2>
            <p className="text-gray-500">
              Jangan ragu untuk menghubungi kami jika membutuhkan bantuan
            </p>
            <BatikDivider variant="simple" className="mt-6 max-w-md mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <Card className="border-amber-100 text-center shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="mx-auto h-12 w-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 mb-3">
                  <MapPin className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Alamat</h3>
                <p className="text-sm text-gray-500">
                  {villageProfile?.address ||
                    "Jl. Yos Sudarso, Kec. Tarakan Timur, Kota Tarakan, Kalimantan Utara"}
                </p>
              </CardContent>
            </Card>

            <Card className="border-amber-100 text-center shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="mx-auto h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600 mb-3">
                  <Phone className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Telepon</h3>
                <p className="text-sm text-gray-500">
                  {villageProfile?.phone || "(0551) 123-456"}
                </p>
              </CardContent>
            </Card>

            <Card className="border-amber-100 text-center shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="mx-auto h-12 w-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 mb-3">
                  <Mail className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Email</h3>
                <p className="text-sm text-gray-500">
                  {villageProfile?.email || "kelurahan.kampung6@tarakankota.go.id"}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!session?.user && (
        <section className="relative py-12 sm:py-16 md:py-20 text-white overflow-hidden">
          {/* Background image */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/images/kantor-kelurahan.jpg')" }}
          />
          {/* Subtle dark overlay - photo still visible */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />

          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <TrendingUp className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 text-amber-300 drop-shadow" />
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3 sm:mb-4 drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]">
              Mulai Gunakan Layanan Digital Sekarang
            </h2>
            <p className="text-white/85 mb-6 sm:mb-8 text-sm sm:text-base md:text-lg max-w-2xl mx-auto drop-shadow">
              Daftar akun untuk mengakses seluruh layanan administrasi kelurahan
              secara online
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 justify-center">
              <Button
                size="lg"
                onClick={() => navigate("register")}
                className="bg-amber-600 text-white hover:bg-amber-700 font-semibold text-sm sm:text-base px-6 sm:px-8 shadow-lg w-full sm:w-auto"
              >
                Daftar Sekarang
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("login")}
                className="bg-white/20 border-white/40 text-white hover:bg-white/30 font-semibold text-sm sm:text-base px-6 sm:px-8 backdrop-blur-sm w-full sm:w-auto"
              >
                Sudah Punya Akun? Masuk
              </Button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
