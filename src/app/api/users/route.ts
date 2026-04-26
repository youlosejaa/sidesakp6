import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { hash } from "bcryptjs";

export async function GET(request: NextRequest) {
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
        { success: false, error: "Hanya admin yang dapat melihat daftar pengguna" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "";

    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { nik: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    if (role) {
      where.role = role;
    }

    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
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
          _count: {
            select: { serviceRequests: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      db.user.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengambil data pengguna" },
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
    if (userRole !== "admin") {
      return NextResponse.json(
        { success: false, error: "Hanya admin yang dapat membuat pengguna" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, email, password, role, nik, phone, address } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: "Nama, email, dan password harus diisi" },
        { status: 400 }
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

    // Check email uniqueness
    const existingEmail = await db.user.findUnique({ where: { email } });
    if (existingEmail) {
      return NextResponse.json(
        { success: false, error: "Email sudah terdaftar" },
        { status: 409 }
      );
    }

    // Check NIK uniqueness if provided
    if (nik) {
      const existingNik = await db.user.findUnique({ where: { nik } });
      if (existingNik) {
        return NextResponse.json(
          { success: false, error: "NIK sudah terdaftar" },
          { status: 409 }
        );
      }
    }

    const hashedPassword = await hash(password, 12);

    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || "citizen",
        nik: nik || null,
        phone: phone || null,
        address: address || null,
      },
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
      },
    });

    return NextResponse.json(
      { success: true, data: user },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create user error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat membuat pengguna" },
      { status: 500 }
    );
  }
}
