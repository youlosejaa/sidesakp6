import { NextResponse } from "next/server";
import { db } from "@/lib/db";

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
