"use client";

import { useSession } from "next-auth/react";
import { useAppStore } from "@/lib/store";
import { Navbar } from "@/components/sidesa/navbar";
import { Footer } from "@/components/sidesa/footer";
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

function PageRouter() {
  const { currentPage } = useAppStore();
  const { data: session, status } = useSession();

  // Show loading while session is being fetched
  if (status === "loading") {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="h-12 w-12 bg-green-200 rounded-xl" />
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
    [
      "dashboard",
      "my-requests",
      "new-request",
      "request-detail",
      "admin-dashboard",
      "admin-requests",
      "admin-users",
      "admin-announcements",
      "admin-profile",
    ].includes(currentPage)
  ) {
    return <LoginForm />;
  }

  // Redirect non-admin users trying to access admin pages
  if (
    !isAdmin &&
    [
      "admin-dashboard",
      "admin-requests",
      "admin-users",
      "admin-announcements",
      "admin-profile",
    ].includes(currentPage)
  ) {
    return <DashboardPage />;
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
    case "admin-profile":
      return <AdminProfilePage />;
    default:
      return <LandingPage />;
  }
}

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        <PageRouter />
      </main>
      <Footer />
    </div>
  );
}
