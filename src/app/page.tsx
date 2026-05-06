"use client";

import { useSession } from "next-auth/react";
import { useAppStore } from "@/lib/store";
import { Navbar } from "@/components/sidesa/navbar";
import { Footer } from "@/components/sidesa/footer";
import { AdminSidebar, AdminTopBar } from "@/components/sidesa/admin-sidebar";
import { LandingPage } from "@/components/sidesa/landing-page";
import { LoginForm } from "@/components/sidesa/login-form";
import { RegisterForm } from "@/components/sidesa/register-form";
import { VillageProfilePage } from "@/components/sidesa/village-profile-page";
import { AnnouncementsPage } from "@/components/sidesa/announcements-page";
import { AnnouncementDetail } from "@/components/sidesa/announcement-detail";
import { DashboardPage } from "@/components/sidesa/dashboard-page";
import { MyRequestsPage } from "@/components/sidesa/my-requests-page";
import { NewRequestPage } from "@/components/sidesa/new-request-page";
import { RequestDetailPage } from "@/components/sidesa/request-detail-page";
import { AdminDashboardPage } from "@/components/sidesa/admin-dashboard-page";
import { AdminRequestsPage } from "@/components/sidesa/admin-requests-page";
import { AdminUsersPage } from "@/components/sidesa/admin-users-page";
import { AdminAnnouncementsPage } from "@/components/sidesa/admin-announcements-page";
import { AdminProfilePage } from "@/components/sidesa/admin-profile-page";
import { AdminServiceTypesPage } from "@/components/sidesa/admin-service-types-page";
import { VillageProfileProvider } from "@/lib/village-profile-context";

const ADMIN_PAGES = [
  "admin-dashboard",
  "admin-requests",
  "admin-users",
  "admin-announcements",
  "admin-service-types",
  "admin-profile",
];

function PageRouter() {
  const { currentPage, navigate } = useAppStore();
  const { data: session, status } = useSession();

  // Show loading while session is being fetched
  if (status === "loading") {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="h-12 w-12 bg-amber-200 rounded-xl" />
          <div className="h-4 w-32 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  const isLoggedIn = !!session?.user;
  const isAdmin = session?.user?.role === "admin";

  // Redirect unauthenticated users trying to access protected pages
  if (
    !isLoggedIn &&
    [...ADMIN_PAGES, "dashboard", "my-requests", "new-request", "request-detail"].includes(currentPage)
  ) {
    return <LoginForm />;
  }

  // Redirect non-admin users trying to access admin pages
  if (!isAdmin && ADMIN_PAGES.includes(currentPage)) {
    return <DashboardPage />;
  }

  // ⭐ Admin can ONLY access admin pages — redirect all public/citizen pages to admin dashboard
  const PUBLIC_PAGES = ["home", "login", "register", "profile", "announcements", "announcement-detail", "dashboard", "my-requests", "new-request", "request-detail"];
  if (isAdmin && PUBLIC_PAGES.includes(currentPage)) {
    setTimeout(() => navigate("admin-dashboard"), 0);
    return <AdminDashboardPage />;
  }

  switch (currentPage) {
    case "home":
      return <LandingPage />;
    case "login":
      return <LoginForm />;
    case "register":
      return <RegisterForm />;
    case "profile":
      return <VillageProfilePage />;
    case "announcements":
      return <AnnouncementsPage />;
    case "announcement-detail":
      return <AnnouncementDetail />;
    case "dashboard":
      return <DashboardPage />;
    case "my-requests":
      return <MyRequestsPage />;
    case "new-request":
      return <NewRequestPage />;
    case "request-detail":
      return <RequestDetailPage />;
    case "admin-dashboard":
      return <AdminDashboardPage />;
    case "admin-requests":
      return <AdminRequestsPage />;
    case "admin-users":
      return <AdminUsersPage />;
    case "admin-announcements":
      return <AdminAnnouncementsPage />;
    case "admin-service-types":
      return <AdminServiceTypesPage />;
    case "admin-profile":
      return <AdminProfilePage />;
    default:
      if (isAdmin) {
        setTimeout(() => navigate("admin-dashboard"), 0);
        return <AdminDashboardPage />;
      }
      return <LandingPage />;
  }
}

export default function Home() {
  const { currentPage } = useAppStore();
  const { data: session, status } = useSession();
  const isAdmin = session?.user?.role === "admin";

  // ⭐ Admin layout: ALWAYS show sidebar + topbar for logged-in admin
  if (isAdmin) {
    return (
      <VillageProfileProvider>
        <div className="min-h-screen bg-gray-50">
          <AdminSidebar />
          <AdminTopBar />
          <main className="lg:pl-64 pt-14">
            <div className="p-4 md:p-6 lg:p-8">
              <PageRouter />
            </div>
          </main>
        </div>
      </VillageProfileProvider>
    );
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="h-12 w-12 bg-amber-200 rounded-xl" />
          <div className="h-4 w-32 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  // Public/Citizen layout: navbar + footer
  return (
    <VillageProfileProvider>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-16">
          <PageRouter />
        </main>
        <Footer />
      </div>
    </VillageProfileProvider>
  );
}
