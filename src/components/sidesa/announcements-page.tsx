"use client";

import { useEffect, useState, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bell,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Calendar,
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

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const categoryLabels: Record<string, string> = {
  info: "Info",
  news: "Berita",
  announcement: "Pengumuman",
};

const categoryColors: Record<string, string> = {
  info: "bg-blue-100 text-blue-700 hover:bg-blue-100",
  news: "bg-amber-100 text-amber-700 hover:bg-amber-100",
  announcement: "bg-green-100 text-green-700 hover:bg-green-100",
};

export function AnnouncementsPage() {
  const { navigate } = useAppStore();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 6,
    total: 0,
    totalPages: 0,
  });
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  const fetchAnnouncements = useCallback(
    async (page: number, category: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: "6",
        });
        if (category && category !== "all") {
          params.set("category", category);
        }
        const res = await fetch(`/api/announcements?${params}`);
        const data = await res.json();
        if (data.success) {
          setAnnouncements(data.data);
          setPagination(data.pagination);
        }
      } catch {
        // silent fail
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchAnnouncements(1, activeCategory);
  }, [activeCategory, fetchAnnouncements]);

  const handlePageChange = (newPage: number) => {
    fetchAnnouncements(newPage, activeCategory);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="py-8 md:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto h-14 w-14 bg-gradient-to-br from-amber-600 to-amber-700 rounded-xl flex items-center justify-center mb-4 shadow-md">
            <Bell className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Pengumuman</h1>
          <p className="text-gray-500">
            Informasi dan pengumuman terbaru dari Kelurahan Kampung 6 Kota Tarakan
          </p>
        </div>

        {/* Category Filter */}
        <Tabs
          value={activeCategory}
          onValueChange={setActiveCategory}
          className="mb-8"
        >
          <TabsList className="bg-amber-50">
            <TabsTrigger value="all" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
              Semua
            </TabsTrigger>
            <TabsTrigger value="info" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
              Info
            </TabsTrigger>
            <TabsTrigger value="news" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
              Berita
            </TabsTrigger>
            <TabsTrigger value="announcement" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
              Pengumuman
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-48 bg-gray-200 rounded-lg" />
              </div>
            ))}
          </div>
        ) : announcements.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                      <Badge className={categoryColors[ann.category] || "bg-gray-100 text-gray-700"}>
                        {categoryLabels[ann.category] || ann.category}
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                      {ann.title}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-3 mb-4">
                      {ann.content}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(ann.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                      <span className="text-amber-600 text-sm font-medium flex items-center gap-1">
                        Baca
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  className="border-amber-200"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                    .filter(
                      (p) =>
                        p === 1 ||
                        p === pagination.totalPages ||
                        Math.abs(p - pagination.page) <= 1
                    )
                    .map((p, idx, arr) => {
                      const prev = arr[idx - 1];
                      const showEllipsis = prev && p - prev > 1;
                      return (
                        <span key={p} className="flex items-center">
                          {showEllipsis && (
                            <span className="px-2 text-gray-400">...</span>
                          )}
                          <Button
                            variant={p === pagination.page ? "default" : "outline"}
                            size="sm"
                            className={
                              p === pagination.page
                                ? "bg-amber-600 hover:bg-amber-700 text-white"
                                : "border-amber-200"
                            }
                            onClick={() => handlePageChange(p)}
                          >
                            {p}
                          </Button>
                        </span>
                      );
                    })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                  className="border-amber-200"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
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
