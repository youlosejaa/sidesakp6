"use client";

import { useEffect, useState, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Calendar,
  User,
  Bell,
  Loader2,
} from "lucide-react";

interface Announcement {
  id: string;
  title: string;
  content: string;
  category: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  author: { id: string; name: string };
}

const categoryLabels: Record<string, string> = {
  info: "Info",
  news: "Berita",
  announcement: "Pengumuman",
};

const categoryColors: Record<string, string> = {
  info: "bg-blue-100 text-blue-700",
  news: "bg-amber-100 text-amber-700",
  announcement: "bg-green-100 text-green-700",
};

export function AnnouncementDetail() {
  const { navigate, pageParams } = useAppStore();
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnnouncement = useCallback(async () => {
    if (!pageParams.id) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/announcements/${pageParams.id}`);
      const data = await res.json();
      if (data.success) {
        setAnnouncement(data.data);
      } else {
        setError("Pengumuman tidak ditemukan");
      }
    } catch {
      setError("Terjadi kesalahan saat mengambil pengumuman");
    } finally {
      setLoading(false);
    }
  }, [pageParams.id]);

  useEffect(() => {
    fetchAnnouncement();
  }, [fetchAnnouncement]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-green-600 animate-spin" />
      </div>
    );
  }

  if (error || !announcement) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <Card className="max-w-md border-green-100">
          <CardContent className="p-8 text-center">
            <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">{error || "Pengumuman tidak ditemukan"}</p>
            <Button
              onClick={() => navigate("announcements")}
              variant="outline"
              className="border-green-200 text-green-700"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali ke Pengumuman
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="py-8 md:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back button */}
        <Button
          variant="ghost"
          onClick={() => navigate("announcements")}
          className="mb-6 text-gray-600 hover:text-green-700 hover:bg-green-50"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali ke Pengumuman
        </Button>

        <Card className="border-green-100">
          <CardContent className="p-6 md:p-8">
            {/* Category & Date */}
            <div className="flex items-center gap-3 mb-4">
              <Badge className={categoryColors[announcement.category] || "bg-gray-100 text-gray-700"}>
                {categoryLabels[announcement.category] || announcement.category}
              </Badge>
              <span className="text-sm text-gray-400 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(announcement.createdAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              {announcement.title}
            </h1>

            {/* Author */}
            <div className="flex items-center gap-2 mb-6">
              <User className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-500">
                Ditulis oleh {announcement.author.name}
              </span>
            </div>

            <Separator className="mb-6" />

            {/* Content */}
            <div className="prose prose-gray max-w-none">
              {announcement.content.split("\n").map((paragraph, idx) => (
                <p key={idx} className="text-gray-700 leading-relaxed mb-4">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Updated info */}
            {announcement.updatedAt !== announcement.createdAt && (
              <div className="mt-6 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-400">
                  Diperbarui pada{" "}
                  {new Date(announcement.updatedAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
