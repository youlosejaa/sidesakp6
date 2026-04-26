import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = (session.user as { id: string }).id;
    const userRole = (session.user as { role: string }).role;

    // Base filter: admin sees all, citizen sees own
    const baseFilter = userRole === "admin"
      ? {}
      : { userId };

    // Total requests
    const totalRequests = await db.serviceRequest.count({
      where: baseFilter,
    });

    // By status counts
    const statusCounts = await db.serviceRequest.groupBy({
      by: ["status"],
      where: baseFilter,
      _count: { status: true },
    });

    const statusMap: Record<string, number> = {
      submitted: 0,
      verified: 0,
      rejected: 0,
      in_process: 0,
      completed: 0,
      collected: 0,
    };

    statusCounts.forEach((item) => {
      statusMap[item.status] = item._count.status;
    });

    // Monthly statistics for the current year
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59);

    const monthlyData = await db.serviceRequest.findMany({
      where: {
        ...baseFilter,
        createdAt: {
          gte: startOfYear,
          lte: endOfYear,
        },
      },
      select: {
        status: true,
        createdAt: true,
      },
    });

    // Group by month
    const monthlyStats = Array.from({ length: 12 }, (_, i) => {
      const monthData = monthlyData.filter(
        (r) => r.createdAt.getMonth() === i
      );
      return {
        month: new Date(currentYear, i).toLocaleString("id-ID", { month: "long" }),
        monthIndex: i,
        total: monthData.length,
        submitted: monthData.filter((r) => r.status === "submitted").length,
        verified: monthData.filter((r) => r.status === "verified").length,
        in_process: monthData.filter((r) => r.status === "in_process").length,
        completed: monthData.filter((r) => r.status === "completed").length,
        rejected: monthData.filter((r) => r.status === "rejected").length,
        collected: monthData.filter((r) => r.status === "collected").length,
      };
    });

    // Service type breakdown
    const serviceTypeStats = await db.serviceRequest.groupBy({
      by: ["serviceTypeId"],
      where: baseFilter,
      _count: { serviceTypeId: true },
    });

    // Get service type names
    const serviceTypeIds = serviceTypeStats.map((s) => s.serviceTypeId);
    const serviceTypes = await db.serviceType.findMany({
      where: { id: { in: serviceTypeIds } },
      select: { id: true, name: true, code: true },
    });

    const serviceTypeBreakdown = serviceTypeStats.map((stat) => {
      const st = serviceTypes.find((s) => s.id === stat.serviceTypeId);
      return {
        serviceTypeId: stat.serviceTypeId,
        name: st?.name || "Unknown",
        code: st?.code || "Unknown",
        count: stat._count.serviceTypeId,
      };
    });

    // Recent activity (last 10 status changes)
    const recentActivity = await db.statusLog.findMany({
      where: userRole === "admin"
        ? {}
        : {
            serviceRequest: { userId },
          },
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        serviceRequest: {
          select: {
            requestId: true,
            serviceType: { select: { name: true, code: true } },
            user: { select: { name: true } },
          },
        },
      },
    });

    // Total users (admin only)
    const totalUsers = userRole === "admin"
      ? await db.user.count()
      : null;

    // Total announcements
    const totalAnnouncements = await db.announcement.count({
      where: { isPublished: true },
    });

    return NextResponse.json({
      success: true,
      data: {
        totalRequests,
        statusMap,
        monthlyStats,
        serviceTypeBreakdown,
        recentActivity,
        totalUsers,
        totalAnnouncements,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengambil statistik" },
      { status: 500 }
    );
  }
}
