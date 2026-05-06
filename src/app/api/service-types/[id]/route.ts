import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthSession();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const serviceType = await db.serviceType.findUnique({
      where: { id },
    });

    if (!serviceType) {
      return NextResponse.json(
        { success: false, error: "Jenis layanan tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: serviceType,
    });
  } catch (error) {
    console.error("Get service type error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengambil jenis layanan" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
        { success: false, error: "Hanya admin yang dapat mengubah jenis layanan" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { name, code, description, requirements, template, isActive } = body;

    // Check if service type exists
    const existing = await db.serviceType.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Jenis layanan tidak ditemukan" },
        { status: 404 }
      );
    }

    // Check code uniqueness if changing
    if (code && code !== existing.code) {
      const codeExists = await db.serviceType.findUnique({ where: { code } });
      if (codeExists) {
        return NextResponse.json(
          { success: false, error: "Kode jenis layanan sudah digunakan" },
          { status: 400 }
        );
      }
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (code !== undefined) updateData.code = code;
    if (description !== undefined) updateData.description = description;
    if (requirements !== undefined) updateData.requirements = typeof requirements === "string" ? requirements : JSON.stringify(requirements);
    if (template !== undefined) updateData.template = typeof template === "string" ? template : JSON.stringify(template);
    if (isActive !== undefined) updateData.isActive = isActive;

    const serviceType = await db.serviceType.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: serviceType,
    });
  } catch (error) {
    console.error("Update service type error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengubah jenis layanan" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
        { success: false, error: "Hanya admin yang dapat menghapus jenis layanan" },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Check if service type has requests
    const requestCount = await db.serviceRequest.count({
      where: { serviceTypeId: id },
    });

    if (requestCount > 0) {
      // Soft delete - just deactivate
      await db.serviceType.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({
        success: true,
        data: { message: "Jenis layanan dinonaktifkan karena masih memiliki permohonan" },
      });
    }

    await db.serviceType.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      data: { message: "Jenis layanan berhasil dihapus" },
    });
  } catch (error) {
    console.error("Delete service type error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat menghapus jenis layanan" },
      { status: 500 }
    );
  }
}
