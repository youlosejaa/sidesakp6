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
    const userId = (session.user as { id: string }).id;
    const userRole = (session.user as { role: string }).role;

    const serviceRequest = await db.serviceRequest.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true, nik: true, phone: true, address: true },
        },
        serviceType: true,
        documents: true,
        statusLogs: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!serviceRequest) {
      return NextResponse.json(
        { success: false, error: "Permohonan tidak ditemukan" },
        { status: 404 }
      );
    }

    // If citizen, only allow viewing own requests
    if (userRole !== "admin" && serviceRequest.userId !== userId) {
      return NextResponse.json(
        { success: false, error: "Anda tidak memiliki akses" },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      data: serviceRequest,
    });
  } catch (error) {
    console.error("Get service request error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengambil permohonan" },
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

    const userId = (session.user as { id: string }).id;
    const userRole = (session.user as { role: string }).role;

    // Only admin can update requests
    if (userRole !== "admin") {
      return NextResponse.json(
        { success: false, error: "Hanya admin yang dapat mengubah permohonan" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { status, notes, rejectionReason } = body;

    // Check if request exists
    const existingRequest = await db.serviceRequest.findUnique({
      where: { id },
    });

    if (!existingRequest) {
      return NextResponse.json(
        { success: false, error: "Permohonan tidak ditemukan" },
        { status: 404 }
      );
    }

    // Build update data
    const updateData: Record<string, unknown> = {};

    if (status && status !== existingRequest.status) {
      // Validate status transition
      const validTransitions: Record<string, string[]> = {
        submitted: ["verified", "rejected"],
        verified: ["in_process", "rejected"],
        in_process: ["completed", "rejected"],
        completed: ["collected"],
        collected: [],
        rejected: [],
      };

      const allowed = validTransitions[existingRequest.status] || [];
      if (!allowed.includes(status)) {
        return NextResponse.json(
          { success: false, error: `Transisi status dari "${existingRequest.status}" ke "${status}" tidak valid` },
          { status: 400 }
        );
      }

      updateData.status = status;

      // When status changes to completed, auto-generate documentNumber
      if (status === "completed") {
        const now = new Date();
        const year = now.getFullYear();
        const month = (now.getMonth() + 1).toString().padStart(2, "0");

        const lastDoc = await db.serviceRequest.findFirst({
          where: {
            documentNumber: { startsWith: `DOC/${year}/${month}/` },
          },
          orderBy: { documentNumber: "desc" },
        });

        let sequence = 1;
        if (lastDoc?.documentNumber) {
          const parts = lastDoc.documentNumber.split("/");
          const lastSeq = parseInt(parts[3]);
          sequence = lastSeq + 1;
        }

        updateData.documentNumber = `DOC/${year}/${month}/${sequence.toString().padStart(4, "0")}`;
      }

      // When rejected, require rejection reason
      if (status === "rejected" && !rejectionReason) {
        return NextResponse.json(
          { success: false, error: "Alasan penolakan harus diisi" },
          { status: 400 }
        );
      }

      if (rejectionReason) {
        updateData.rejectionReason = rejectionReason;
      }
    }

    if (notes !== undefined) {
      updateData.notes = notes;
    }

    // Update the request
    const updatedRequest = await db.serviceRequest.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        serviceType: true,
      },
    });

    // Create status log entry if status changed
    if (status && status !== existingRequest.status) {
      await db.statusLog.create({
        data: {
          serviceRequestId: id,
          fromStatus: existingRequest.status,
          toStatus: status,
          notes: notes || (status === "rejected" ? rejectionReason : null),
          changedBy: userId,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: updatedRequest,
    });
  } catch (error) {
    console.error("Update service request error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mengubah permohonan" },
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

    // Only admin can delete
    if (userRole !== "admin") {
      return NextResponse.json(
        { success: false, error: "Hanya admin yang dapat menghapus permohonan" },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Check if request exists
    const existingRequest = await db.serviceRequest.findUnique({
      where: { id },
    });

    if (!existingRequest) {
      return NextResponse.json(
        { success: false, error: "Permohonan tidak ditemukan" },
        { status: 404 }
      );
    }

    // Delete related records first, then the request
    await db.statusLog.deleteMany({ where: { serviceRequestId: id } });
    await db.document.deleteMany({ where: { serviceRequestId: id } });
    await db.serviceRequest.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      data: { message: "Permohonan berhasil dihapus" },
    });
  } catch (error) {
    console.error("Delete service request error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat menghapus permohonan" },
      { status: 500 }
    );
  }
}
