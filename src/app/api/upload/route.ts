import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const serviceRequestId = formData.get("serviceRequestId") as string | null;
    const fileType = formData.get("fileType") as string | null; // "requirement" | "result"

    if (!file) {
      return NextResponse.json(
        { success: false, error: "File harus diupload" },
        { status: 400 }
      );
    }

    if (!serviceRequestId) {
      return NextResponse.json(
        { success: false, error: "ID permohonan harus diisi" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: "Format file tidak didukung. Hanya PDF, JPG, dan PNG yang diperbolehkan" },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: "Ukuran file maksimal 10MB" },
        { status: 400 }
      );
    }

    // Verify service request exists
    const serviceRequest = await db.serviceRequest.findUnique({
      where: { id: serviceRequestId },
    });

    if (!serviceRequest) {
      return NextResponse.json(
        { success: false, error: "Permohonan tidak ditemukan" },
        { status: 404 }
      );
    }

    // Ensure upload directory exists
    const uploadDir = "/home/z/my-project/upload";
    await mkdir(uploadDir, { recursive: true });

    // Generate unique filename
    const ext = path.extname(file.name) || (file.type === "application/pdf" ? ".pdf" : ".jpg");
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
    const filePath = path.join(uploadDir, fileName);

    // Write file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Save document record
    const document = await db.document.create({
      data: {
        serviceRequestId,
        fileName,
        originalName: file.name,
        filePath,
        fileType: fileType || "requirement",
        mimeType: file.type,
        fileSize: file.size,
      },
    });

    return NextResponse.json(
      { success: true, data: document },
      { status: 201 }
    );
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengupload file" },
      { status: 500 }
    );
  }
}
