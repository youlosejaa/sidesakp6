import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { hash } from "bcryptjs";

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

    const userRole = (session.user as { role: string }).role;
    if (userRole !== "admin") {
      return NextResponse.json(
        { success: false, error: "Hanya admin yang dapat melihat detail pengguna" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const user = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        nik: true,
        phone: true,
        address: true,
        avatar: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            serviceRequests: true,
            announcements: true,
          },
        },
        serviceRequests: {
          take: 5,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            requestId: true,
            status: true,
            createdAt: true,
            serviceType: {
              select: { name: true, code: true },
            },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Pengguna tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengambil data pengguna" },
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
        { success: false, error: "Hanya admin yang dapat mengubah pengguna" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { name, email, password, role, nik, phone, address, isActive } = body;

    const existing = await db.user.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Pengguna tidak ditemukan" },
        { status: 404 }
      );
    }

    // Validate NIK if provided
    if (nik) {
      const nikRegex = /^\d{16}$/;
      if (!nikRegex.test(nik)) {
        return NextResponse.json(
          { success: false, error: "NIK harus terdiri dari 16 digit angka" },
          { status: 400 }
        );
      }
    }

    // Check email uniqueness if changing
    if (email && email !== existing.email) {
      const emailTaken = await db.user.findUnique({ where: { email } });
      if (emailTaken) {
        return NextResponse.json(
          { success: false, error: "Email sudah digunakan" },
          { status: 409 }
        );
      }
    }

    // Check NIK uniqueness if changing
    if (nik && nik !== existing.nik) {
      const nikTaken = await db.user.findUnique({ where: { nik } });
      if (nikTaken) {
        return NextResponse.json(
          { success: false, error: "NIK sudah digunakan" },
          { status: 409 }
        );
      }
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (role !== undefined) updateData.role = role;
    if (nik !== undefined) updateData.nik = nik;
    if (phone !== undefined) updateData.phone = phone;
    if (address !== undefined) updateData.address = address;
    if (isActive !== undefined) updateData.isActive = isActive;

    // Only update password if provided
    if (password) {
      updateData.password = await hash(password, 12);
    }

    const user = await db.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        nik: true,
        phone: true,
        address: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengubah pengguna" },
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

    const sessionUserId = (session.user as { id: string }).id;
    const userRole = (session.user as { role: string }).role;
    if (userRole !== "admin") {
      return NextResponse.json(
        { success: false, error: "Hanya admin yang dapat menghapus pengguna" },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Cannot delete self
    if (id === sessionUserId) {
      return NextResponse.json(
        { success: false, error: "Tidak dapat menghapus akun sendiri" },
        { status: 400 }
      );
    }

    const existing = await db.user.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Pengguna tidak ditemukan" },
        { status: 404 }
      );
    }

    // Soft delete - deactivate instead of hard delete
    const user = await db.user.update({
      where: { id },
      data: { isActive: false },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: user,
      message: "Pengguna berhasil dinonaktifkan",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat menghapus pengguna" },
      { status: 500 }
    );
  }
}
