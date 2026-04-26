"use client";

import { useSession, signOut } from "next-auth/react";
import { useAppStore } from "@/lib/store";
import type { Page } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import {
  LayoutDashboard,
  FileText,
  Users,
  Bell,
  Settings,
  Home,
  Landmark,
  LogOut,
  Menu,
  ChevronLeft,
  ShieldCheck,
} from "lucide-react";

const adminNavItems: {
  label: string;
  page: Page;
  icon: React.ReactNode;
  group?: string;
}[] = [
  { label: "Dashboard", page: "admin-dashboard", icon: <LayoutDashboard className="h-4 w-4" />, group: "Menu Utama" },
  { label: "Kelola Permohonan", page: "admin-requests", icon: <FileText className="h-4 w-4" />, group: "Menu Utama" },
  { label: "Kelola Pengguna", page: "admin-users", icon: <Users className="h-4 w-4" />, group: "Menu Utama" },
  { label: "Kelola Pengumuman", page: "admin-announcements", icon: <Bell className="h-4 w-4" />, group: "Menu Utama" },
  { label: "Profil Kelurahan", page: "admin-profile", icon: <Settings className="h-4 w-4" />, group: "Pengaturan" },
];

const publicNavItems: { label: string; page: Page; icon: React.ReactNode }[] = [
  { label: "Beranda", page: "home", icon: <Home className="h-4 w-4" /> },
  { label: "Profil Desa", page: "profile", icon: <Landmark className="h-4 w-4" /> },
];

export function AdminSidebar() {
  const { data: session } = useSession();
  const { currentPage, navigate, sidebarOpen, setSidebarOpen } = useAppStore();

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const isActive = (page: Page) => currentPage === page;

  // Group admin nav items
  const groups = adminNavItems.reduce<Record<string, typeof adminNavItems>>((acc, item) => {
    const group = item.group || "Lainnya";
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {});

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo / Brand */}
      <div className="p-4 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 bg-gradient-to-br from-amber-600 to-amber-700 rounded-lg flex items-center justify-center shadow-sm shrink-0">
            <Landmark className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-base font-bold text-amber-700 leading-tight">SIDESA</span>
            <span className="text-[10px] text-green-700 leading-tight truncate">
              Kel. Kampung 6
            </span>
          </div>
        </div>
      </div>

      <Separator className="mx-3 w-auto" />

      {/* Admin Badge */}
      <div className="px-4 py-3">
        <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs">
          <ShieldCheck className="h-3 w-3 mr-1" />
          Panel Admin
        </Badge>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-1">
        {Object.entries(groups).map(([groupName, items], groupIdx) => (
          <div key={groupName}>
            {groupIdx > 0 && (
              <p className="px-2 py-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                {groupName}
              </p>
            )}
            {items.map((item) => (
              <Button
                key={item.page}
                variant={isActive(item.page) ? "default" : "ghost"}
                size="sm"
                className={
                  isActive(item.page)
                    ? "bg-amber-600 hover:bg-amber-700 text-white w-full justify-start mb-0.5"
                    : "text-gray-600 hover:text-amber-700 hover:bg-amber-50 w-full justify-start mb-0.5"
                }
                onClick={() => {
                  navigate(item.page);
                  setSidebarOpen(false);
                }}
              >
                {item.icon}
                <span className="ml-2 text-sm">{item.label}</span>
              </Button>
            ))}
          </div>
        ))}

        {/* Public Links */}
        <div className="pt-2">
          <p className="px-2 py-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
            Halaman Publik
          </p>
          {publicNavItems.map((item) => (
            <Button
              key={item.page}
              variant={isActive(item.page) ? "default" : "ghost"}
              size="sm"
              className={
                isActive(item.page)
                  ? "bg-amber-600 hover:bg-amber-700 text-white w-full justify-start mb-0.5"
                  : "text-gray-500 hover:text-amber-700 hover:bg-amber-50 w-full justify-start mb-0.5"
              }
              onClick={() => {
                navigate(item.page);
                setSidebarOpen(false);
              }}
            >
              {item.icon}
              <span className="ml-2 text-sm">{item.label}</span>
            </Button>
          ))}
        </div>
      </nav>

      {/* User Info / Logout */}
      <div className="border-t p-3">
        {session?.user && (
          <div className="flex items-center gap-2.5 mb-2 px-1">
            <Avatar className="h-8 w-8 bg-amber-100 shrink-0">
              <AvatarFallback className="bg-amber-600 text-white text-xs">
                {getUserInitials(session.user.name || "U")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {session.user.name}
              </p>
              <p className="text-[11px] text-gray-500 truncate">{session.user.email}</p>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Keluar
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-gray-200 z-40">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar (Sheet) */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Menu Admin</SheetTitle>
          </SheetHeader>
          {sidebarContent}
        </SheetContent>
      </Sheet>
    </>
  );
}

export function AdminTopBar() {
  const { data: session } = useSession();
  const { setSidebarOpen, navigate } = useAppStore();

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-30 bg-white border-b border-gray-200 h-14 lg:left-64">
      <div className="flex items-center justify-between h-full px-4">
        {/* Left: Menu toggle (mobile) + Logo (mobile only) */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          {/* Mobile logo */}
          <button
            onClick={() => navigate("admin-dashboard")}
            className="flex items-center gap-2 lg:hidden"
          >
            <div className="h-8 w-8 bg-gradient-to-br from-amber-600 to-amber-700 rounded-lg flex items-center justify-center">
              <Landmark className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-bold text-amber-700">SIDESA</span>
          </button>
          {/* Desktop breadcrumb area */}
          <div className="hidden lg:flex items-center gap-1 text-sm text-gray-500">
            <ShieldCheck className="h-4 w-4 text-amber-600" />
            <span className="font-medium text-gray-700">Admin Panel</span>
          </div>
        </div>

        {/* Right: User info */}
        <div className="flex items-center gap-2">
          {session?.user && (
            <div className="flex items-center gap-2">
              <Avatar className="h-7 w-7 bg-amber-100">
                <AvatarFallback className="bg-amber-600 text-white text-[10px]">
                  {getUserInitials(session.user.name || "U")}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-gray-700 hidden sm:inline max-w-[120px] truncate">
                {session.user.name}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
