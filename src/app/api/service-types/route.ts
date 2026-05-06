import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const includeInactive = searchParams.get("includeInactive") === "true";

    const where: Record<string, unknown> = {};

    if (!includeInactive) {
      where.isActive = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { code: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const serviceTypes = await db.serviceType.findMany({
      where,
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { serviceRequests: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: serviceTypes,
    });
  } catch (error) {
    console.error("Get service types error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengambil jenis layanan" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user || (session.user as { role: string }).role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, code, description, requirements, template, isActive } = body;

    if (!name || !code) {
      return NextResponse.json(
        { success: false, error: "Nama dan kode layanan wajib diisi" },
        { status: 400 }
      );
    }

    const existing = await db.serviceType.findUnique({ where: { code } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: "Kode layanan sudah digunakan" },
        { status: 400 }
      );
    }

    const serviceType = await db.serviceType.create({
      data: {
        name,
        code,
        description: description || null,
        requirements: requirements || null,
        template: template || null,
        isActive: isActive !== false,
      },
    });

    return NextResponse.json({
      success: true,
      data: serviceType,
    });
  } catch (error) {
    console.error("Create service type error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat membuat layanan" },
      { status: 500 }
    );
  }
}

