import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, nik, phone, address } = body;

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: "Nama, email, dan password harus diisi" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: "Format email tidak valid" },
        { status: 400 }
      );
    }

    // Validate NIK if provided (exactly 16 numeric digits)
    if (nik) {
      const nikRegex = /^\d{16}$/;
      if (!nikRegex.test(nik)) {
        return NextResponse.json(
          { success: false, error: "NIK harus terdiri dari 16 digit angka" },
          { status: 400 }
        );
      }
    }

    // Validate password length
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Password minimal 6 karakter" },
        { status: 400 }
      );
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

    // Hash password
    const hashedPassword = await hash(password, 12);

    // Create user
    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        nik: nik || null,
        phone: phone || null,
        address: address || null,
        role: "citizen",
      },
      select: {
        id: true,
        name: true,
        email: true,
        nik: true,
        phone: true,
        address: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      { success: true, data: user },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mendaftar" },
      { status: 500 }
    );
  }
}
