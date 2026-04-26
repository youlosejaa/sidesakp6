import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";

export async function POST(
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
        { success: false, error: "Hanya admin yang dapat membuat PDF" },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Get service request with all details
    const serviceRequest = await db.serviceRequest.findUnique({
      where: { id },
      include: {
        user: true,
        serviceType: true,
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

    // Get village profile for header
    const villageProfile = await db.villageProfile.findFirst();

    // Parse form data
    let formDataParsed: Record<string, unknown> = {};
    try {
      formDataParsed = JSON.parse(serviceRequest.formData);
    } catch {
      formDataParsed = {};
    }

    // Generate simple HTML-based PDF content
    const villageName = villageProfile?.villageName || "Desa/Kelurahan";
    const district = villageProfile?.district || "";
    const regency = villageProfile?.regency || "";
    const province = villageProfile?.province || "";
    const headName = villageProfile?.headName || "";
    const headNip = villageProfile?.headNip || "";

    // Format form data as rows
    const formRows = Object.entries(formDataParsed)
      .map(
        ([key, value]) =>
          `<tr><td style="padding:4px 12px;font-weight:500;vertical-align:top;width:200px">${key}</td><td style="padding:4px 12px">: ${value || "-"}</td></tr>`
      )
      .join("");

    const htmlContent = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${serviceRequest.serviceType.name}</title>
<style>
  body { font-family: 'Times New Roman', serif; margin: 40px; font-size: 14px; }
  .header { text-align: center; margin-bottom: 30px; border-bottom: 3px double #000; padding-bottom: 15px; }
  .header h2 { margin: 0; font-size: 18px; letter-spacing: 2px; }
  .header h3 { margin: 4px 0; font-size: 14px; }
  .header p { margin: 2px 0; font-size: 12px; }
  .title { text-align: center; margin: 20px 0; }
  .title h2 { text-decoration: underline; margin: 0; }
  .content { margin: 20px 0; line-height: 1.8; }
  table { border-collapse: collapse; }
  .signature { margin-top: 50px; text-align: right; }
  .signature .name { text-decoration: underline; font-weight: bold; }
</style>
</head>
<body>
  <div class="header">
    <h2>PEMERINTAH ${regency.toUpperCase()}</h2>
    <h2>KECAMATAN ${district.toUpperCase()}</h2>
    <h3 style="font-size:20px; font-weight:bold;">KANTOR ${villageName.toUpperCase()}</h3>
    <p>${villageProfile?.address || ""}</p>
  </div>
  
  <div class="title">
    <h2>${serviceRequest.serviceType.name.toUpperCase()}</h2>
    <p>Nomor: ${serviceRequest.documentNumber || serviceRequest.requestId}</p>
  </div>

  <div class="content">
    <p>Yang bertanda tangan di bawah ini, Kepala ${villageName}, Kecamatan ${district}, ${regency}, Provinsi ${province}, menerangkan bahwa:</p>
    <table>
      <tr><td style="padding:4px 12px;font-weight:500;width:200px">Nama</td><td style="padding:4px 12px">: ${serviceRequest.user.name}</td></tr>
      <tr><td style="padding:4px 12px;font-weight:500">NIK</td><td style="padding:4px 12px">: ${serviceRequest.user.nik || "-"}</td></tr>
      <tr><td style="padding:4px 12px;font-weight:500">Alamat</td><td style="padding:4px 12px">: ${serviceRequest.user.address || "-"}</td></tr>
      ${formRows}
    </table>
    <br>
    <p>Demikian surat ini dibuat untuk dapat dipergunakan sebagaimana mestinya.</p>
  </div>

  <div class="signature">
    <p>${villageName}, ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>
    <p>Kepala ${villageName}</p>
    <br><br><br>
    <p class="name">${headName || "........................"}</p>
    ${headNip ? `<p>NIP. ${headNip}</p>` : ""}
  </div>
</body>
</html>`;

    // Save as a document record (we store as HTML that can be rendered as PDF)
    const { writeFile, mkdir } = await import("fs/promises");
    const uploadDir = "/home/z/my-project/upload";
    await mkdir(uploadDir, { recursive: true });

    const fileName = `doc-${serviceRequest.requestId}-${Date.now()}.html`;
    const filePath = `${uploadDir}/${fileName}`;

    await writeFile(filePath, htmlContent, "utf-8");

    // Create document record
    const document = await db.document.create({
      data: {
        serviceRequestId: id,
        fileName,
        originalName: `${serviceRequest.serviceType.code}-${serviceRequest.requestId}.html`,
        filePath,
        fileType: "result",
        mimeType: "text/html",
        fileSize: Buffer.byteLength(htmlContent),
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        document,
        htmlContent,
      },
    });
  } catch (error) {
    console.error("Generate PDF error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat membuat dokumen" },
      { status: 500 }
    );
  }
}
