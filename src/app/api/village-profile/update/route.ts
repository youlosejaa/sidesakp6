import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";

export async function PUT(request: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userRole = (session.user as { role: string }).role;
    if (userRole !== "admin") {
      return NextResponse.json(
        { success: false, error: "Hanya admin yang dapat mengubah profil desa" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      villageName,
      district,
      regency,
      province,
      vision,
      mission,
      history,
      organizationChart,
      address,
      phone,
      email,
      logo,
      headName,
      headNip,
    } = body;

    // Check if profile exists
    const existing = await db.villageProfile.findFirst();

    let villageProfile;

    if (existing) {
      // Update existing profile
      const updateData: Record<string, unknown> = {};
      if (villageName !== undefined) updateData.villageName = villageName;
      if (district !== undefined) updateData.district = district;
      if (regency !== undefined) updateData.regency = regency;
      if (province !== undefined) updateData.province = province;
      if (vision !== undefined) updateData.vision = vision;
      if (mission !== undefined) updateData.mission = typeof mission === "object" ? JSON.stringify(mission) : mission;
      if (history !== undefined) updateData.history = history;
      if (organizationChart !== undefined) updateData.organizationChart = typeof organizationChart === "object" ? JSON.stringify(organizationChart) : organizationChart;
      if (address !== undefined) updateData.address = address;
      if (phone !== undefined) updateData.phone = phone;
      if (email !== undefined) updateData.email = email;
      if (logo !== undefined) updateData.logo = logo;
      if (headName !== undefined) updateData.headName = headName;
      if (headNip !== undefined) updateData.headNip = headNip;

      villageProfile = await db.villageProfile.update({
        where: { id: existing.id },
        data: updateData,
      });
    } else {
      // Create new profile
      villageProfile = await db.villageProfile.create({
        data: {
          villageName: villageName || "Desa/Kelurahan",
          district: district || "",
          regency: regency || "",
          province: province || "",
          vision: vision || null,
          mission: mission ? (typeof mission === "object" ? JSON.stringify(mission) : mission) : null,
          history: history || null,
          organizationChart: organizationChart ? (typeof organizationChart === "object" ? JSON.stringify(organizationChart) : organizationChart) : null,
          address: address || null,
          phone: phone || null,
          email: email || null,
          logo: logo || null,
          headName: headName || null,
          headNip: headNip || null,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: villageProfile,
    });
  } catch (error) {
    console.error("Update village profile error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengubah profil desa" },
      { status: 500 }
    );
  }
}
