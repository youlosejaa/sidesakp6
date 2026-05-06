import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = (session.user as { id: string }).id;
    const userRole = (session.user as { role: string }).role;

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const serviceRequestId = formData.get("serviceRequestId") as string | null;
    const fileType = formData.get("fileType") as string | null; // "requirement" or "result"

    if (!file) {
      return NextResponse.json(
        { success: false, error: "File harus diunggah" },
        { status: 400 }
      );
    }

    if (!serviceRequestId) {
      return NextResponse.json(
        { success: false, error: "ID permohonan harus diisi" },
        { status: 400 }
      );
    }

    if (!fileType || !["requirement", "result"].includes(fileType)) {
      return NextResponse.json(
        { success: false, error: "Tipe file tidak valid" },
        { status: 400 }
      );
    }

    // Only admin can upload "result" type documents
    if (fileType === "result" && userRole !== "admin") {
      return NextResponse.json(
        { success: false, error: "Hanya admin yang dapat mengunggah dokumen hasil" },
        { status: 403 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: `File "${file.name}" melebihi batas 2MB` },
        { status: 400 }
      );
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: "Tipe file tidak didukung. Gunakan PDF, JPG, PNG, atau DOC" },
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

    // If citizen, only allow uploading to own requests
    if (userRole !== "admin" && serviceRequest.userId !== userId) {
      return NextResponse.json(
        { success: false, error: "Anda tidak memiliki akses" },
        { status: 403 }
      );
    }

    // Generate unique filename
    const ext = path.extname(file.name) || ".pdf";
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;

    // Ensure upload directory exists
    const uploadDir = path.join(process.cwd(), "upload", "documents");
    await mkdir(uploadDir, { recursive: true });

    // Save file
    const filePath = path.join(uploadDir, uniqueName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);

    // Save document record in database
    const document = await db.document.create({
      data: {
        serviceRequestId,
        fileName: uniqueName,
        originalName: file.name,
        filePath,
        fileType,
        mimeType: file.type,
        fileSize: file.size,
      },
    });

    return NextResponse.json({
      success: true,
      data: document,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengunggah file" },
      { status: 500 }
    );
  }
}
