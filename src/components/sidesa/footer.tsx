"use client";

import { useAppStore } from "@/lib/store";
import type { Page } from "@/lib/store";
import { useVillageProfile } from "@/lib/village-profile-context";
import { BatikBorderStrip } from "@/components/sidesa/batik-patterns";
import { Landmark, Phone, Mail, MapPin } from "lucide-react";

export function Footer() {
  const { navigate } = useAppStore();
  const { villageProfile } = useVillageProfile();

  const footerLinks: { label: string; page: Page }[] = [
    { label: "Profil", page: "profile" },
    { label: "Pengumuman", page: "announcements" },
  ];

  const displayName = villageProfile?.villageName || "Kelurahan Kampung 6";
  const displayLocation = [
    villageProfile?.district || "Kec. Tarakan Timur",
    villageProfile?.regency || "Kota Tarakan",
  ].filter(Boolean).join(", ");

  const displayAddress = villageProfile?.address ||
    `Jl. Yos Sudarso, ${displayLocation}, ${villageProfile?.province || "Kalimantan Utara"}`;
  const displayPhone = villageProfile?.phone || "(0551) 123-456";
  const displayEmail = villageProfile?.email || "kelurahan.kampung6@tarakankota.go.id";

  return (
    <footer className="bg-gradient-to-b from-green-800 to-green-900 text-white mt-auto relative">
      {/* Batik accent strip at top */}
      <BatikBorderStrip color="amber" className="opacity-50" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Branding */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-9 w-9 bg-amber-600 rounded-lg flex items-center justify-center">
                <Landmark className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold">SIDESA</h3>
                <p className="text-amber-300 text-xs">{displayName}</p>
              </div>
            </div>
            <p className="text-green-200 text-sm">
              Sistem Informasi Pelayanan Administrasi dan Profil{" "}
              {displayName}. Melayani masyarakat dengan teknologi digital.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-3 text-amber-300">Tautan</h4>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.page}>
                  <button
                    onClick={() => navigate(link.page)}
                    className="text-green-200 hover:text-amber-300 transition-colors text-sm"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => navigate("home")}
                  className="text-green-200 hover:text-amber-300 transition-colors text-sm"
                >
                  Beranda
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-3 text-amber-300">Kontak</h4>
            <ul className="space-y-2 text-sm text-green-200">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-amber-400" />
                <span className="break-words">{displayAddress}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="break-all">{displayPhone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="break-all text-xs sm:text-sm">{displayEmail}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-green-700/60 text-center">
          <div className="flex items-center justify-center gap-2 text-sm text-green-300">
            <span>&copy; 2025 {displayName} Kota Tarakan.</span>
          </div>
          <p className="text-xs text-green-400/60 mt-1">Hak cipta dilindungi undang-undang.</p>
        </div>
      </div>
    </footer>
  );
}
