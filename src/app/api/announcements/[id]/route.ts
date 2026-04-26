import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const announcement = await db.announcement.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, name: true },
        },
      },
    });

    if (!announcement) {
      return NextResponse.json(
        { success: false, error: "Pengumuman tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: announcement,
    });
  } catch (error) {
    console.error("Get announcement error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengambil pengumuman" },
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
        { success: false, error: "Hanya admin yang dapat mengubah pengumuman" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { title, content, category, isPublished } = body;

    const existing = await db.announcement.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Pengumuman tidak ditemukan" },
        { status: 404 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (category !== undefined) updateData.category = category;
    if (isPublished !== undefined) updateData.isPublished = isPublished;

    const announcement = await db.announcement.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: announcement,
    });
  } catch (error) {
    console.error("Update announcement error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengubah pengumuman" },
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
        { success: false, error: "Hanya admin yang dapat menghapus pengumuman" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const existing = await db.announcement.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Pengumuman tidak ditemukan" },
        { status: 404 }
      );
    }

    await db.announcement.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      data: { message: "Pengumuman berhasil dihapus" },
    });
  } catch (error) {
    console.error("Delete announcement error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat menghapus pengumuman" },
      { status: 500 }
    );
  }
}
