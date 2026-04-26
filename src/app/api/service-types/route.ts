import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";

    const where: Record<string, unknown> = {
      isActive: true,
    };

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
