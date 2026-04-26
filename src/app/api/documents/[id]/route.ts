import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { readFile, stat } from "fs/promises";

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

    const document = await db.document.findUnique({
      where: { id },
      include: {
        serviceRequest: {
          select: { userId: true },
        },
      },
    });

    if (!document) {
      return NextResponse.json(
        { success: false, error: "Dokumen tidak ditemukan" },
        { status: 404 }
      );
    }

    // If citizen, only allow downloading documents for own requests
    const userId = (session.user as { id: string }).id;
    const userRole = (session.user as { role: string }).role;
    if (userRole !== "admin" && document.serviceRequest.userId !== userId) {
      return NextResponse.json(
        { success: false, error: "Anda tidak memiliki akses" },
        { status: 403 }
      );
    }

    // Read file
    const fileBuffer = await readFile(document.filePath);
    const fileStat = await stat(document.filePath);

    // Return file with appropriate headers
    const headers = new Headers();
    headers.set("Content-Type", document.mimeType);
    headers.set("Content-Length", fileStat.size.toString());
    headers.set(
      "Content-Disposition",
      `attachment; filename="${document.originalName}"`
    );

    return new NextResponse(fileBuffer, { headers });
  } catch (error) {
    console.error("Download document error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengunduh dokumen" },
      { status: 500 }
    );
  }
}
