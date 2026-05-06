import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const status = searchParams.get("status") || "";
    const search = searchParams.get("search") || "";

    const skip = (page - 1) * limit;

    // Build where clause
    const where: Record<string, unknown> = {};

    // If citizen, only show their own requests
    if (userRole !== "admin") {
      where.userId = userId;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { requestId: { contains: search } },
        { documentNumber: { contains: search } },
        { notes: { contains: search } },
        { user: { name: { contains: search } } },
      ];
    }

    const [requests, total] = await Promise.all([
      db.serviceRequest.findMany({
        where,
        include: {
          user: {
            select: { id: true, name: true, email: true, nik: true, phone: true },
          },
          serviceType: true,
          documents: {
            select: {
              id: true,
              originalName: true,
              fileType: true,
              fileName: true,
              fileSize: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      db.serviceRequest.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: requests,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get service requests error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengambil permohonan" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = (session.user as { id: string }).id;
    const body = await request.json();
    const { serviceTypeId, formData, notes } = body;

    // Validate required fields
    if (!serviceTypeId) {
      return NextResponse.json(
        { success: false, error: "Jenis layanan harus dipilih" },
        { status: 400 }
      );
    }

    if (!formData) {
      return NextResponse.json(
        { success: false, error: "Data formulir harus diisi" },
        { status: 400 }
      );
    }

    // Verify service type exists
    const serviceType = await db.serviceType.findUnique({
      where: { id: serviceTypeId },
    });

    if (!serviceType || !serviceType.isActive) {
      return NextResponse.json(
        { success: false, error: "Jenis layanan tidak valid" },
        { status: 400 }
      );
    }

    // Generate requestId: REQ-YYYY-XXXX
    const currentYear = new Date().getFullYear();
    const lastRequest = await db.serviceRequest.findFirst({
      where: {
        requestId: { startsWith: `REQ-${currentYear}-` },
      },
      orderBy: { requestId: "desc" },
    });

    let sequence = 1;
    if (lastRequest) {
      const lastSequence = parseInt(lastRequest.requestId.split("-")[2]);
      sequence = lastSequence + 1;
    }

    const requestId = `REQ-${currentYear}-${sequence.toString().padStart(4, "0")}`;

    // Create service request
    const serviceRequest = await db.serviceRequest.create({
      data: {
        requestId,
        userId,
        serviceTypeId,
        status: "submitted",
        formData: typeof formData === "string" ? formData : JSON.stringify(formData),
        notes: notes || null,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        serviceType: true,
      },
    });

    // Create initial status log
    await db.statusLog.create({
      data: {
        serviceRequestId: serviceRequest.id,
        fromStatus: null,
        toStatus: "submitted",
        notes: "Permohonan berhasil dibuat",
        changedBy: userId,
      },
    });

    return NextResponse.json(
      { success: true, data: serviceRequest },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create service request error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat membuat permohonan" },
      { status: 500 }
    );
  }
}
