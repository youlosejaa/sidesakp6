import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const category = searchParams.get("category") || "";

    const skip = (page - 1) * limit;

    const session = await getAuthSession();
    const isAdmin = session?.user && (session.user as { role: string }).role === "admin";
    const includeDrafts = searchParams.get("includeDrafts") === "true";

    const where: Record<string, unknown> = {};

    // Only filter by isPublished for non-admin or when not explicitly including drafts
    if (!isAdmin || !includeDrafts) {
      where.isPublished = true;
    }

    if (category) {
      where.category = category;
    }

    const [announcements, total] = await Promise.all([
      db.announcement.findMany({
        where,
        include: {
          author: {
            select: { id: true, name: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      db.announcement.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: announcements,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get announcements error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengambil pengumuman" },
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

    const userRole = (session.user as { role: string }).role;
    const userId = (session.user as { id: string }).id;

    if (userRole !== "admin") {
      return NextResponse.json(
        { success: false, error: "Hanya admin yang dapat membuat pengumuman" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, content, category, isPublished } = body;

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: "Judul dan konten harus diisi" },
        { status: 400 }
      );
    }

    const announcement = await db.announcement.create({
      data: {
        title,
        content,
        category: category || "info",
        isPublished: isPublished !== undefined ? isPublished : true,
        authorId: userId,
      },
      include: {
        author: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json(
      { success: true, data: announcement },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create announcement error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat membuat pengumuman" },
      { status: 500 }
    );
  }
}
