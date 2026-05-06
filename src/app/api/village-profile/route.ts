import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Force dynamic rendering - prevent caching in production build
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const villageProfile = await db.villageProfile.findFirst();

    if (!villageProfile) {
      return NextResponse.json({
        success: true,
        data: null,
        message: "Profil desa belum diatur",
      });
    }

    return NextResponse.json({
      success: true,
      data: villageProfile,
    });
  } catch (error) {
    console.error("Get village profile error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengambil profil desa" },
      { status: 500 }
    );
  }
}
