import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    // Total service requests (all)
    const totalRequests = await db.serviceRequest.count();

    // Total users with role "citizen"
    const totalUsers = await db.user.count({
      where: { role: "citizen" },
    });

    // Status counts across all service requests
    const statusCounts = await db.serviceRequest.groupBy({
      by: ["status"],
      _count: { status: true },
    });

    const defaultStatusMap: Record<string, number> = {
      submitted: 0,
      verified: 0,
      rejected: 0,
      in_process: 0,
      completed: 0,
      collected: 0,
    };

    const statusMap = { ...defaultStatusMap };

    if (Array.isArray(statusCounts)) {
      statusCounts.forEach((item) => {
        if (item.status in statusMap) {
          statusMap[item.status] = item._count.status;
        }
      });
    }

    // Total published announcements
    const totalAnnouncements = await db.announcement.count({
      where: { isPublished: true },
    });

    // ============ MONTHLY STATS - Last 12 months ============
    const now = new Date();
    const allRequests = await db.serviceRequest.findMany({
      select: {
        createdAt: true,
        status: true,
      },
      orderBy: { createdAt: "asc" },
    });

    // Group by month - last 12 months
    const monthlyStats = Array.from({ length: 12 }, (_, i) => {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
      const year = monthDate.getFullYear();
      const month = monthDate.getMonth();
      const monthName = monthDate.toLocaleDateString("id-ID", { month: "long" });

      const monthRequests = allRequests.filter(
        (r) => r.createdAt.getFullYear() === year && r.createdAt.getMonth() === month
      );

      return {
        month: monthName,
        monthIndex: i,
        total: monthRequests.length,
        submitted: monthRequests.filter((r) => r.status === "submitted").length,
        verified: monthRequests.filter((r) => r.status === "verified").length,
        in_process: monthRequests.filter((r) => r.status === "in_process").length,
        completed: monthRequests.filter((r) => r.status === "completed").length,
        rejected: monthRequests.filter((r) => r.status === "rejected").length,
        collected: monthRequests.filter((r) => r.status === "collected").length,
      };
    });

    // Service type breakdown
    const serviceTypeStats = await db.serviceRequest.groupBy({
      by: ["serviceTypeId"],
      _count: { serviceTypeId: true },
    });

    const serviceTypes = await db.serviceType.findMany({
      select: { id: true, name: true, code: true },
    });

    const serviceTypeIdMap = new Map(
      serviceTypes.map((st) => [st.id, { name: st.name, code: st.code }])
    );

    const serviceTypeBreakdown = serviceTypeStats.map((item) => ({
      serviceTypeId: item.serviceTypeId,
      name: serviceTypeIdMap.get(item.serviceTypeId)?.name || "Unknown",
      code: serviceTypeIdMap.get(item.serviceTypeId)?.code || "???",
      count: item._count.serviceTypeId,
    }));

    // Recent activity - last 10 status logs
    const recentActivity = await db.statusLog.findMany({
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

    const formattedActivity = recentActivity.map((log) => ({
      id: log.id,
      toStatus: log.toStatus,
      notes: log.notes,
      createdAt: log.createdAt.toISOString(),
      serviceRequest: {
        requestId: log.serviceRequest.requestId,
        serviceType: log.serviceRequest.serviceType,
        user: log.serviceRequest.user,
      },
    }));

    return NextResponse.json({
      success: true,
      data: {
        totalRequests,
        totalUsers,
        statusMap,
        totalAnnouncements,
        monthlyStats,
        serviceTypeBreakdown,
        recentActivity: formattedActivity,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch dashboard statistics" },
      { status: 500 }
    );
  }
}
