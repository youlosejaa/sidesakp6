"use client";

import { useSession, signOut } from "next-auth/react";
import { useAppStore } from "@/lib/store";
import type { Page } from "@/lib/store";
import { useVillageProfile } from "@/lib/village-profile-context";
import { Button } from "@/components/ui/button";
import { BatikBorderStrip } from "@/components/sidesa/batik-patterns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Menu,
  LogOut,
  User,
  Home,
  Landmark,
  Bell,
  LayoutDashboard,
  FileText,
  PlusCircle,
  ShieldCheck,
  Users,
  Settings,
  ChevronDown,
} from "lucide-react";

export function Navbar() {
  const { data: session } = useSession();
  const { currentPage, navigate, sidebarOpen, setSidebarOpen } = useAppStore();
  const { villageProfile } = useVillageProfile();

  const isAdmin = session?.user?.role === "admin";
  const isLoggedIn = !!session?.user;

  const publicLinks: { label: string; page: Page; icon: React.ReactNode }[] = [
    { label: "Beranda", page: "home", icon: <Home className="h-4 w-4" /> },
    { label: "Profil", page: "profile", icon: <Landmark className="h-4 w-4" /> },
    { label: "Pengumuman", page: "announcements", icon: <Bell className="h-4 w-4" /> },
  ];

  const citizenLinks: { label: string; page: Page; icon: React.ReactNode }[] = [
    { label: "Dashboard", page: "dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: "Permohonan Saya", page: "my-requests", icon: <FileText className="h-4 w-4" /> },
    { label: "Buat Permohonan", page: "new-request", icon: <PlusCircle className="h-4 w-4" /> },
  ];

  const adminLinks: { label: string; page: Page; icon: React.ReactNode }[] = [
    { label: "Dashboard Admin", page: "admin-dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: "Kelola Permohonan", page: "admin-requests", icon: <FileText className="h-4 w-4" /> },
    { label: "Kelola Pengguna", page: "admin-users", icon: <Users className="h-4 w-4" /> },
    { label: "Kelola Pengumuman", page: "admin-announcements", icon: <Bell className="h-4 w-4" /> },
    { label: "Kelola Profil", page: "admin-profile", icon: <Settings className="h-4 w-4" /> },
  ];

  // Admin users use the sidebar for navigation, so only show public links + citizen links in navbar
  // For admins, we only show minimal links since they'll use the admin sidebar when on admin pages
  const navLinks = isLoggedIn
    ? isAdmin
      ? [...publicLinks]  // Admin uses sidebar for admin nav, only show public links in navbar
      : [...publicLinks, ...citizenLinks]
    : publicLinks;

  const isActive = (page: Page) => currentPage === page;

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleBadge = (role: string) => {
    if (role === "admin") {
      return (
        <Badge className="bg-amber-600 text-white text-xs hover:bg-amber-700">
          <ShieldCheck className="h-3 w-3 mr-1" />
          Admin
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="text-xs">
        Warga
      </Badge>
    );
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => navigate("home")}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="h-9 w-9 bg-gradient-to-br from-amber-600 to-amber-700 rounded-lg flex items-center justify-center shadow-sm">
              <Landmark className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold text-amber-700 leading-tight">SIDESA</span>
              <span className="text-[10px] text-green-700 leading-tight hidden sm:block">
                {villageProfile?.villageName ? `Kel. ${villageProfile.villageName.replace("Kelurahan ", "")}` : "Kel. Kampung 6"}
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Button
                key={link.page}
                variant={isActive(link.page) ? "default" : "ghost"}
                size="sm"
                className={
                  isActive(link.page)
                    ? "bg-amber-600 hover:bg-amber-700 text-white"
                    : "text-gray-600 hover:text-amber-700 hover:bg-amber-50"
                }
                onClick={() => navigate(link.page)}
              >
                {link.icon}
                <span className="ml-1.5">{link.label}</span>
              </Button>
            ))}
          </nav>

          {/* Right side: user menu or auth buttons */}
          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 px-2">
                    <Avatar className="h-8 w-8 bg-amber-100">
                      <AvatarFallback className="bg-amber-600 text-white text-xs">
                        {getUserInitials(session.user.name || "U")}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline text-sm font-medium text-gray-700">
                      {session.user.name}
                    </span>
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium">{session.user.name}</p>
                    <p className="text-xs text-muted-foreground">{session.user.email}</p>
                    <div className="mt-1">{getRoleBadge(session.user.role)}</div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() =>
                      navigate(isAdmin ? "admin-dashboard" : "dashboard")
                    }
                  >
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("profile")}>
                    <User className="h-4 w-4 mr-2" />
                    Profil Desa
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="text-red-600 focus:text-red-600"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Keluar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("login")}
                  className="text-amber-700 hover:text-amber-800 hover:bg-amber-50"
                >
                  Masuk
                </Button>
                <Button
                  size="sm"
                  onClick={() => navigate("register")}
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                >
                  Daftar
                </Button>
              </div>
            )}

            {/* Mobile menu */}
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <div className="h-8 w-8 bg-gradient-to-br from-amber-600 to-amber-700 rounded-lg flex items-center justify-center">
                      <Landmark className="h-4 w-4 text-white" />
                    </div>
                    SIDESA
                  </SheetTitle>
                </SheetHeader>

                <div className="mt-6 flex flex-col gap-1">
                  {navLinks.map((link) => (
                    <SheetClose asChild key={link.page}>
                      <Button
                        variant={isActive(link.page) ? "default" : "ghost"}
                        className={
                          isActive(link.page)
                            ? "bg-amber-600 hover:bg-amber-700 text-white justify-start"
                            : "text-gray-600 hover:text-amber-700 hover:bg-amber-50 justify-start"
                        }
                        onClick={() => navigate(link.page)}
                      >
                        {link.icon}
                        <span className="ml-2">{link.label}</span>
                      </Button>
                    </SheetClose>
                  ))}

                  {!isLoggedIn && (
                    <>
                      <div className="my-3 border-t" />
                      <SheetClose asChild>
                        <Button
                          variant="outline"
                          className="border-amber-600 text-amber-700 hover:bg-amber-50"
                          onClick={() => navigate("login")}
                        >
                          Masuk
                        </Button>
                      </SheetClose>
                      <SheetClose asChild>
                        <Button
                          className="bg-amber-600 hover:bg-amber-700 text-white"
                          onClick={() => navigate("register")}
                        >
                          Daftar
                        </Button>
                      </SheetClose>
                    </>
                  )}

                  {isLoggedIn && (
                    <>
                      <div className="my-3 border-t" />
                      <div className="px-3 py-2">
                        <p className="text-sm font-medium">{session?.user?.name}</p>
                        <p className="text-xs text-muted-foreground">{session?.user?.email}</p>
                        {session?.user?.role && getRoleBadge(session.user.role)}
                      </div>
                      <SheetClose asChild>
                        <Button
                          variant="ghost"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 justify-start"
                          onClick={() => signOut({ callbackUrl: "/" })}
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Keluar
                        </Button>
                      </SheetClose>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      {/* Batik accent strip at bottom of navbar */}
      <BatikBorderStrip color="amber" className="opacity-40" />
    </header>
  );
}
