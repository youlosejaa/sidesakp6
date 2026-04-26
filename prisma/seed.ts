import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Mulai seeding database...");

  // Clean existing data
  console.log("🧹 Membersihkan data lama...");
  await prisma.statusLog.deleteMany();
  await prisma.document.deleteMany();
  await prisma.serviceRequest.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.villageProfile.deleteMany();
  await prisma.serviceType.deleteMany();
  await prisma.user.deleteMany();

  // ============================================
  // SEED USERS
  // ============================================
  console.log("👤 Membuat data pengguna...");

  const adminPassword = await hash("admin123", 12);
  const citizenPassword = await hash("warga123", 12);

  const admin = await prisma.user.create({
    data: {
      name: "Admin Kelurahan",
      email: "admin@kelurahan.id",
      password: adminPassword,
      role: "admin",
      phone: "0551-123456",
      address: "Jl. Yos Sudarso, Kec. Tarakan Timur, Kota Tarakan, Kalimantan Utara 77123",
      isActive: true,
    },
  });

  const citizen1 = await prisma.user.create({
    data: {
      name: "Budi Santoso",
      email: "warga1@email.com",
      password: citizenPassword,
      role: "citizen",
      nik: "6471030101080001",
      phone: "081234567890",
      address: "Jl. Merpati No. 45, RT 03/RW 05, Tarakan Timur, Kota Tarakan",
      isActive: true,
    },
  });

  const citizen2 = await prisma.user.create({
    data: {
      name: "Siti Aminah",
      email: "warga2@email.com",
      password: citizenPassword,
      role: "citizen",
      nik: "6471030101080002",
      phone: "082345678901",
      address: "Jl. Kenanga No. 12, RT 01/RW 03, Tarakan Timur, Kota Tarakan",
      isActive: true,
    },
  });

  const citizen3 = await prisma.user.create({
    data: {
      name: "Ahmad Hidayat",
      email: "warga3@email.com",
      password: citizenPassword,
      role: "citizen",
      nik: "6471030101080003",
      phone: "083456789012",
      address: "Jl. Anggrek No. 78, RT 07/RW 02, Tarakan Timur, Kota Tarakan",
      isActive: true,
    },
  });

  console.log("✅ 4 pengguna berhasil dibuat");

  // ============================================
  // SEED SERVICE TYPES
  // ============================================
  console.log("📋 Membuat jenis pelayanan...");

  const serviceTypes = await Promise.all([
    prisma.serviceType.create({
      data: {
        name: "Surat Keterangan Usaha",
        code: "SKU",
        description:
          "Surat keterangan yang diterbitkan oleh Kelurahan untuk menerangkan bahwa pemohon memiliki usaha di wilayah kelurahan. Surat ini biasanya diperlukan untuk mengajukan pinjaman ke bank, mengikuti tender, atau keperluan administrasi lainnya.",
        requirements: JSON.stringify([
          "Fotokopi KTP pemohon",
          "Fotokopi Kartu Keluarga",
          "Pas foto 3x4 (2 lembar)",
          "Surat pengantar dari RT/RW",
          "Fotokopi surat izin usaha (jika ada)",
          "Dokumen pendukung usaha (foto tempat usaha, dsb)",
        ]),
        template:
          "SURAT KETERANGAN USAHA\n\nNomor: {documentNumber}\n\nYang bertanda tangan di bawah ini, Lurah {villageName}, Kecamatan {district}, {regency}, Provinsi {province}, dengan ini menerangkan bahwa:\n\nNama: {nama}\nNIK: {nik}\nAlamat: {alamat}\n\nTelah menjalankan usaha {jenisUsaha} yang beralamat di {alamatUsaha} sejak tanggal {tanggalMulai}.\n\nDemikian surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.\n\n{villageName}, {tanggal}\nLurah {villageName}\n\n{headName}\nNIP. {headNip}",
      },
    }),
    prisma.serviceType.create({
      data: {
        name: "Surat Keterangan Domisili",
        code: "SKD",
        description:
          "Surat keterangan yang diterbitkan oleh Kelurahan untuk menerangkan domisili atau tempat tinggal pemohon di wilayah kelurahan. Diperlukan untuk keperluan administrasi seperti pendaftaran sekolah, pembukaan rekening bank, dan lain-lain.",
        requirements: JSON.stringify([
          "Fotokopi KTP pemohon",
          "Fotokopi Kartu Keluarga",
          "Surat pengantar dari RT/RW",
          "Pas foto 3x4 (1 lembar)",
          "Bukti kepemilikan tempat tinggal (foto kwartir, kontrak, dsb)",
        ]),
        template:
          "SURAT KETERANGAN DOMISILI\n\nNomor: {documentNumber}\n\nYang bertanda tangan di bawah ini, Lurah {villageName}, Kecamatan {district}, {regency}, Provinsi {province}, dengan ini menerangkan bahwa:\n\nNama: {nama}\nNIK: {nik}\nTempat/Tgl Lahir: {tempatLahir}, {tanggalLahir}\nAlamat: {alamat}\n\nBenar-benar berdomisili di alamat tersebut di atas sejak tanggal {tanggalDomisili}.\n\nDemikian surat keterangan ini dibuat dengan sebenarnya.\n\n{villageName}, {tanggal}\nLurah {villageName}\n\n{headName}\nNIP. {headNip}",
      },
    }),
    prisma.serviceType.create({
      data: {
        name: "Surat Keterangan Tidak Mampu",
        code: "SKTM",
        description:
          "Surat keterangan yang diterbitkan oleh Kelurahan untuk menerangkan bahwa pemohon termasuk keluarga tidak mampu. Surat ini digunakan untuk mendapatkan keringanan biaya pendidikan, kesehatan, dan bantuan sosial dari pemerintah.",
        requirements: JSON.stringify([
          "Fotokopi KTP pemohon",
          "Fotokopi Kartu Keluarga",
          "Surat pengantar dari RT/RW",
          "Pas foto 3x4 (2 lembar)",
          "Surat pernyataan tidak mampu bermaterai",
          "Fotokopi KTP kepala keluarga",
          "Dokumen pendukung (slip gaji, surat keterangan penghasilan, dsb)",
        ]),
        template:
          "SURAT KETERANGAN TIDAK MAMPU\n\nNomor: {documentNumber}\n\nYang bertanda tangan di bawah ini, Lurah {villageName}, Kecamatan {district}, {regency}, Provinsi {province}, dengan ini menerangkan bahwa:\n\nNama: {nama}\nNIK: {nik}\nTempat/Tgl Lahir: {tempatLahir}, {tanggalLahir}\nPekerjaan: {pekerjaan}\nPenghasilan: {penghasilan}\nAlamat: {alamat}\n\nAdalah benar warga kami yang termasuk keluarga tidak mampu (Kurang Mampu) di wilayah {villageName}.\n\nDemikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.\n\n{villageName}, {tanggal}\nLurah {villageName}\n\n{headName}\nNIP. {headNip}",
      },
    }),
    prisma.serviceType.create({
      data: {
        name: "Surat Keterangan Catatan Kepolisian",
        code: "SKCK",
        description:
          "Surat pengantar dari Kelurahan untuk mengurus Surat Keterangan Catatan Kepolisian (SKCK) di Polsek/Polres. Diperlukan untuk melamar pekerjaan, mengikuti seleksi CPNS, dan keperluan lainnya.",
        requirements: JSON.stringify([
          "Fotokopi KTP pemohon",
          "Fotokopi Kartu Keluarga",
          "Surat pengantar dari RT/RW",
          "Pas foto 4x6 (6 lembar) latar merah",
          "Fotokopi akta kelahiran",
          "Fotokopi ijazah terakhir",
        ]),
        template:
          "SURAT PENGANTAR SKCK\n\nNomor: {documentNumber}\n\nYang bertanda tangan di bawah ini, Lurah {villageName}, Kecamatan {district}, {regency}, Provinsi {province}, dengan ini memberikan surat pengantar kepada:\n\nNama: {nama}\nNIK: {nik}\nTempat/Tgl Lahir: {tempatLahir}, {tanggalLahir}\nJenis Kelamin: {jenisKelamin}\nAlamat: {alamat}\n\nUntuk mengurus Surat Keterangan Catatan Kepolisian (SKCK) di Kantor Polisi.\n\nDemikian surat pengantar ini dibuat untuk dapat dipergunakan sebagaimana mestinya.\n\n{villageName}, {tanggal}\nLurah {villageName}\n\n{headName}\nNIP. {headNip}",
      },
    }),
    prisma.serviceType.create({
      data: {
        name: "Surat Keterangan Pindah",
        code: "SKP",
        description:
          "Surat keterangan yang diterbitkan oleh Kelurahan untuk warga yang akan pindah domisili ke kelurahan lain. Diperlukan sebagai salah satu syarat administrasi kepindahan penduduk.",
        requirements: JSON.stringify([
          "Fotokopi KTP kepala keluarga",
          "Fotokopi KTP pemohon",
          "Fotokopi Kartu Keluarga",
          "Surat pengantar dari RT/RW asal",
          "Surat keterangan pindah dari RT/RW tujuan",
          "Pas foto 3x4 (2 lembar)",
          "Alasan kepindahan tertulis",
        ]),
        template:
          "SURAT KETERANGAN PINDAH\n\nNomor: {documentNumber}\n\nYang bertanda tangan di bawah ini, Lurah {villageName}, Kecamatan {district}, {regency}, Provinsi {province}, dengan ini menerangkan bahwa:\n\nNama: {nama}\nNIK: {nik}\nAlamat Asal: {alamatAsal}\nAkan pindah ke: {alamatTujuan}\nAlasan Pindah: {alasanPindah}\nJumlah Anggota Pindah: {jumlahAnggota}\n\nDemikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.\n\n{villageName}, {tanggal}\nLurah {villageName}\n\n{headName}\nNIP. {headNip}",
      },
    }),
    prisma.serviceType.create({
      data: {
        name: "Surat Keterangan Lahir",
        code: "SKL",
        description:
          "Surat keterangan yang diterbitkan oleh Kelurahan untuk menerangkan kelahiran seseorang. Digunakan sebagai salah satu syarat pembuatan akta kelahiran di Dinas Kependudukan.",
        requirements: JSON.stringify([
          "Surat keterangan kelahiran dari rumah sakit/bidan",
          "Fotokopi KTP ayah",
          "Fotokopi KTP ibu",
          "Fotokopi Kartu Keluarga",
          "Fotokopi buku nikah/akta perkawinan",
          "Surat pengantar dari RT/RW",
          "Pas foto bayi (2 lembar)",
        ]),
        template:
          "SURAT KETERANGAN LAHIR\n\nNomor: {documentNumber}\n\nYang bertanda tangan di bawah ini, Lurah {villageName}, Kecamatan {district}, {regency}, Provinsi {province}, dengan ini menerangkan bahwa:\n\nTelah lahir seorang bayi:\nNama: {namaBayi}\nJenis Kelamin: {jenisKelaminBayi}\nTempat/Tgl Lahir: {tempatLahirBayi}, {tanggalLahirBayi}\n\nAyah: {namaAyah}\nIbu: {namaIbu}\nAlamat: {alamat}\n\nDemikian surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.\n\n{villageName}, {tanggal}\nLurah {villageName}\n\n{headName}\nNIP. {headNip}",
      },
    }),
    prisma.serviceType.create({
      data: {
        name: "Surat Keterangan Kematian",
        code: "SKKM",
        description:
          "Surat keterangan yang diterbitkan oleh Kelurahan untuk menerangkan kematian seseorang. Digunakan sebagai salah satu syarat pembuatan akta kematian di Dinas Kependudukan dan keperluan administrasi lainnya.",
        requirements: JSON.stringify([
          "Surat keterangan kematian dari rumah sakit/dokter",
          "Fotokopi KTP almarhum/almarhumah",
          "Fotokopi Kartu Keluarga",
          "Fotokopi KTP pelapor",
          "Surat pengantar dari RT/RW",
          "Keterangan saksi 2 orang",
        ]),
        template:
          "SURAT KETERANGAN KEMATIAN\n\nNomor: {documentNumber}\n\nYang bertanda tangan di bawah ini, Lurah {villageName}, Kecamatan {district}, {regency}, Provinsi {province}, dengan ini menerangkan bahwa:\n\nNama: {namaAlmarhum}\nNIK: {nikAlmarhum}\nTempat/Tgl Lahir: {tempatLahir}, {tanggalLahir}\nJenis Kelamin: {jenisKelamin}\nAgama: {agama}\nAlamat: {alamat}\n\nTelah meninggal dunia pada:\nHari/Tanggal: {hariMeninggal}, {tanggalMeninggal}\nTempat: {tempatMeninggal}\nSebab: {sebabKematian}\n\nDemikian surat keterangan ini dibuat dengan sebenarnya.\n\n{villageName}, {tanggal}\nLurah {villageName}\n\n{headName}\nNIP. {headNip}",
      },
    }),
    prisma.serviceType.create({
      data: {
        name: "Surat Pengantar KTP",
        code: "SPK",
        description:
          "Surat pengantar dari Kelurahan untuk mengurus pembuatan atau perpanjangan KTP di Dinas Kependudukan. Diperlukan untuk warga yang akan membuat KTP baru, memperpanjang, atau mengganti KTP yang hilang.",
        requirements: JSON.stringify([
          "Fotokopi KTP lama (untuk perpanjangan/pergantian)",
          "Fotokopi Kartu Keluarga",
          "Surat pengantar dari RT/RW",
          "Pas foto 3x4 (2 lembar)",
          "Surat kehilangan dari kepolisian (jika KTP hilang)",
          "Akta kelahiran (untuk pembuatan KTP baru)",
        ]),
        template:
          "SURAT PENGANTAR KTP\n\nNomor: {documentNumber}\n\nYang bertanda tangan di bawah ini, Lurah {villageName}, Kecamatan {district}, {regency}, Provinsi {province}, dengan ini memberikan surat pengantar kepada:\n\nNama: {nama}\nNIK: {nik}\nTempat/Tgl Lahir: {tempatLahir}, {tanggalLahir}\nJenis Kelamin: {jenisKelamin}\nAlamat: {alamat}\n\nUntuk mengurus {jenisPengurusan} KTP di Dinas Kependudukan.\n\nDemikian surat pengantar ini dibuat untuk dapat dipergunakan sebagaimana mestinya.\n\n{villageName}, {tanggal}\nLurah {villageName}\n\n{headName}\nNIP. {headNip}",
      },
    }),
  ]);

  console.log(`✅ ${serviceTypes.length} jenis pelayanan berhasil dibuat`);

  // ============================================
  // SEED VILLAGE PROFILE
  // ============================================
  console.log("🏘️ Membuat profil kelurahan...");

  const villageProfile = await prisma.villageProfile.create({
    data: {
      villageName: "Kelurahan Kampung 6",
      district: "Kecamatan Tarakan Timur",
      regency: "Kota Tarakan",
      province: "Kalimantan Utara",
      vision:
        "Mewujudkan Kelurahan Kampung 6 yang Maju, Sejahtera, dan Berbudaya melalui Pelayanan Prima kepada Masyarakat",
      mission: JSON.stringify([
        "Meningkatkan kualitas pelayanan publik yang cepat, tepat, dan transparan bagi seluruh masyarakat",
        "Mendorong partisipasi aktif masyarakat dalam pembangunan dan pemerintahan kelurahan",
        "Mengembangkan potensi ekonomi lokal untuk meningkatkan kesejahteraan masyarakat",
        "Melestarikan nilai-nilai budaya dan kearifan lokal dalam kehidupan bermasyarakat",
        "Mewujudkan tata kelola pemerintahan kelurahan yang bersih, akuntabel, dan profesional",
      ]),
      history:
        "Kelurahan Kampung 6 merupakan salah satu kelurahan yang terletak di Kecamatan Tarakan Timur, Kota Tarakan, Provinsi Kalimantan Utara. Kelurahan ini memiliki sejarah panjang sebagai salah satu kawasan tertua di Kota Tarakan. Nama Kampung 6 berasal dari sistem penomoran kampung yang digunakan pada masa kolonial Belanda, di mana kawasan ini merupakan kampung keenam yang dibangun di sekitar pusat kota Tarakan. Seiring perkembangan waktu, Kampung 6 berkembang menjadi kawasan pemukiman dan perdagangan yang ramai. Sejak berdiri, Kelurahan Kampung 6 terus berupaya meningkatkan kualitas pelayanan kepada masyarakat melalui berbagai program inovasi dan digitalisasi layanan administrasi.",
      address: "Jl. Yos Sudarso, Kec. Tarakan Timur, Kota Tarakan, Kalimantan Utara 77123",
      phone: "0551-123456",
      email: "kelurahan.kampung6@tarakankota.go.id",
      headName: "H. Abdullah Mufid, S.Sos",
      headNip: "198005152005011001",
    },
  });

  console.log("✅ Profil kelurahan berhasil dibuat");

  // ============================================
  // SEED ANNOUNCEMENTS
  // ============================================
  console.log("📢 Membuat pengumuman...");

  const announcements = await Promise.all([
    prisma.announcement.create({
      data: {
        title: "Pembukaan Layanan Administrasi Digital Kelurahan Kampung 6",
        content:
          "Dengan bangga kami informasikan bahwa Kelurahan Kampung 6 Kota Tarakan kini telah menyediakan layanan administrasi secara digital melalui Sistem Informasi Pelayanan Administrasi Desa/Kelurahan (SIDESA). Masyarakat dapat mengajukan permohonan surat keterangan secara online tanpa perlu datang ke kantor kelurahan. Silakan daftar dan login ke sistem untuk mulai menggunakan layanan ini. Untuk informasi lebih lanjut, hubungi petugas kelurahan di jam kerja.",
        category: "announcement",
        isPublished: true,
        authorId: admin.id,
      },
    }),
    prisma.announcement.create({
      data: {
        title: "Jadwal Pelayanan Kelurahan selama Bulan Ramadhan",
        content:
          "Diberitahukan kepada seluruh masyarakat Kelurahan Kampung 6 Kota Tarakan bahwa selama bulan Ramadhan, jam pelayanan kelurahan diubah menjadi: Senin - Jumat pukul 08.00 - 14.00 WITA dan Sabtu pukul 08.00 - 11.00 WITA. Kami mohon maaf atas ketidaknyamanan ini dan terima kasih atas pengertiannya.",
        category: "info",
        isPublished: true,
        authorId: admin.id,
      },
    }),
    prisma.announcement.create({
      data: {
        title: "Program Bantuan Sosial PKH Tahap II Tahun 2025",
        content:
          "Diberitahukan kepada masyarakat Kelurahan Kampung 6 Kota Tarakan bahwa penyaluran Program Keluarga Harapan (PKH) Tahap II Tahun 2025 akan dilaksanakan pada bulan Maret 2025. Bagi warga yang telah terdata sebagai penerima manfaat PKH, diharapkan untuk mengecek kelayakan di kantor kelurahan atau melalui sistem online. Bagi warga yang belum terdata namun memenuhi kriteria, silakan ajukan Surat Keterangan Tidak Mampu (SKTM) melalui layanan administrasi kelurahan.",
        category: "news",
        isPublished: true,
        authorId: admin.id,
      },
    }),
    prisma.announcement.create({
      data: {
        title: "Musrenbang Kelurahan Kampung 6 Tahun 2025",
        content:
          "Dalam rangka penyusunan Rencana Pembangunan Tahun 2026, Kelurahan Kampung 6 Kota Tarakan akan mengadakan Musyawarah Perencanaan Pembangunan (Musrenbang) Kelurahan pada hari Sabtu, 15 Maret 2025, pukul 09.00 - 12.00 WITA di Aula Kelurahan Kampung 6. Seluruh elemen masyarakat diundang untuk berpartisipasi menyampaikan aspirasi dan usulan program pembangunan. Harap hadir tepat waktu.",
        category: "announcement",
        isPublished: true,
        authorId: admin.id,
      },
    }),
    prisma.announcement.create({
      data: {
        title: "Vaksinasi COVID-19 Booster di Kelurahan Kampung 6",
        content:
          "Dinas Kesehatan Kota Tarakan bekerja sama dengan Kelurahan Kampung 6 akan menyelenggarakan kegiatan vaksinasi COVID-19 booster pada hari Minggu, 23 Maret 2025, pukul 08.00 - 14.00 WITA di Balai Warga Kelurahan Kampung 6. Persyaratan: membawa KTP asli dan kartu vaksinasi sebelumnya. Vaksinasi gratis untuk seluruh warga. Mari bersama-sama meningkatkan kekebalan tubuh kita.",
        category: "news",
        isPublished: true,
        authorId: admin.id,
      },
    }),
  ]);

  console.log(`✅ ${announcements.length} pengumuman berhasil dibuat`);

  // ============================================
  // SEED SERVICE REQUESTS
  // ============================================
  console.log("📝 Membuat permohonan layanan...");

  // Request 1: Budi - SKU - completed
  const request1 = await prisma.serviceRequest.create({
    data: {
      requestId: "REQ-2025-0001",
      documentNumber: "SKU/2025/001",
      userId: citizen1.id,
      serviceTypeId: serviceTypes[0].id, // SKU
      status: "completed",
      formData: JSON.stringify({
        nama: "Budi Santoso",
        nik: "6471030101080001",
        alamat: "Jl. Merpati No. 45, RT 03/RW 05, Tarakan Timur, Kota Tarakan",
        jenisUsaha: "Toko Kelontong",
        namaUsaha: "Toko Berkah Jaya",
        alamatUsaha: "Jl. Merpati No. 46, RT 03/RW 05, Tarakan Timur, Kota Tarakan",
        tanggalMulai: "2020-01-15",
      }),
      createdAt: new Date("2025-01-10T08:30:00"),
      updatedAt: new Date("2025-01-14T10:00:00"),
    },
  });

  await prisma.statusLog.createMany({
    data: [
      {
        serviceRequestId: request1.id,
        fromStatus: null,
        toStatus: "submitted",
        notes: "Permohonan berhasil diajukan",
        changedBy: citizen1.id,
        createdAt: new Date("2025-01-10T08:30:00"),
      },
      {
        serviceRequestId: request1.id,
        fromStatus: "submitted",
        toStatus: "verified",
        notes: "Dokumen lengkap, permohonan diverifikasi",
        changedBy: admin.id,
        createdAt: new Date("2025-01-11T09:00:00"),
      },
      {
        serviceRequestId: request1.id,
        fromStatus: "verified",
        toStatus: "in_process",
        notes: "Surat sedang dalam proses pembuatan",
        changedBy: admin.id,
        createdAt: new Date("2025-01-12T10:00:00"),
      },
      {
        serviceRequestId: request1.id,
        fromStatus: "in_process",
        toStatus: "completed",
        notes: "Surat Keterangan Usaha telah selesai dibuat",
        changedBy: admin.id,
        createdAt: new Date("2025-01-14T10:00:00"),
      },
    ],
  });

  // Request 2: Siti - SKTM - in_process
  const request2 = await prisma.serviceRequest.create({
    data: {
      requestId: "REQ-2025-0002",
      userId: citizen2.id,
      serviceTypeId: serviceTypes[2].id, // SKTM
      status: "in_process",
      formData: JSON.stringify({
        nama: "Siti Aminah",
        nik: "6471030101080002",
        tempatLahir: "Tarakan",
        tanggalLahir: "1990-05-20",
        pekerjaan: "Buruh Harian Lepas",
        penghasilan: "Rp 1.500.000/bulan",
        alamat: "Jl. Kenanga No. 12, RT 01/RW 03, Tarakan Timur, Kota Tarakan",
        jumlahTanggungan: "4 orang",
      }),
      createdAt: new Date("2025-02-05T10:15:00"),
      updatedAt: new Date("2025-02-07T14:00:00"),
    },
  });

  await prisma.statusLog.createMany({
    data: [
      {
        serviceRequestId: request2.id,
        fromStatus: null,
        toStatus: "submitted",
        notes: "Permohonan berhasil diajukan",
        changedBy: citizen2.id,
        createdAt: new Date("2025-02-05T10:15:00"),
      },
      {
        serviceRequestId: request2.id,
        fromStatus: "submitted",
        toStatus: "verified",
        notes: "Dokumen persyaratan lengkap",
        changedBy: admin.id,
        createdAt: new Date("2025-02-06T09:30:00"),
      },
      {
        serviceRequestId: request2.id,
        fromStatus: "verified",
        toStatus: "in_process",
        notes: "Sedang menunggu verifikasi lapangan oleh petugas",
        changedBy: admin.id,
        createdAt: new Date("2025-02-07T14:00:00"),
      },
    ],
  });

  // Request 3: Ahmad - SKCK - verified
  const request3 = await prisma.serviceRequest.create({
    data: {
      requestId: "REQ-2025-0003",
      userId: citizen3.id,
      serviceTypeId: serviceTypes[3].id, // SKCK
      status: "verified",
      formData: JSON.stringify({
        nama: "Ahmad Hidayat",
        nik: "6471030101080003",
        tempatLahir: "Tarakan",
        tanggalLahir: "1995-08-12",
        jenisKelamin: "Laki-laki",
        alamat: "Jl. Anggrek No. 78, RT 07/RW 02, Tarakan Timur, Kota Tarakan",
        keperluan: "Melamar pekerjaan di PT Maju Bersama",
      }),
      createdAt: new Date("2025-02-10T13:45:00"),
      updatedAt: new Date("2025-02-11T11:00:00"),
    },
  });

  await prisma.statusLog.createMany({
    data: [
      {
        serviceRequestId: request3.id,
        fromStatus: null,
        toStatus: "submitted",
        notes: "Permohonan berhasil diajukan",
        changedBy: citizen3.id,
        createdAt: new Date("2025-02-10T13:45:00"),
      },
      {
        serviceRequestId: request3.id,
        fromStatus: "submitted",
        toStatus: "verified",
        notes: "Semua persyaratan terpenuhi, dokumen terverifikasi",
        changedBy: admin.id,
        createdAt: new Date("2025-02-11T11:00:00"),
      },
    ],
  });

  // Request 4: Budi - SKD - submitted
  const request4 = await prisma.serviceRequest.create({
    data: {
      requestId: "REQ-2025-0004",
      userId: citizen1.id,
      serviceTypeId: serviceTypes[1].id, // SKD
      status: "submitted",
      formData: JSON.stringify({
        nama: "Budi Santoso",
        nik: "6471030101080001",
        tempatLahir: "Tarakan",
        tanggalLahir: "1985-03-10",
        alamat: "Jl. Merpati No. 45, RT 03/RW 05, Tarakan Timur, Kota Tarakan",
        tanggalDomisili: "2018-06-01",
        keperluan: "Pendaftaran sekolah anak",
      }),
      createdAt: new Date("2025-02-15T09:20:00"),
      updatedAt: new Date("2025-02-15T09:20:00"),
    },
  });

  await prisma.statusLog.createMany({
    data: [
      {
        serviceRequestId: request4.id,
        fromStatus: null,
        toStatus: "submitted",
        notes: "Permohonan berhasil diajukan, menunggu verifikasi",
        changedBy: citizen1.id,
        createdAt: new Date("2025-02-15T09:20:00"),
      },
    ],
  });

  // Request 5: Siti - SKU - rejected
  const request5 = await prisma.serviceRequest.create({
    data: {
      requestId: "REQ-2025-0005",
      userId: citizen2.id,
      serviceTypeId: serviceTypes[0].id, // SKU
      status: "rejected",
      rejectionReason:
        "Dokumen persyaratan tidak lengkap. Fotokopi KTP dan surat pengantar RT/RW belum dilampirkan. Silakan ajukan kembali dengan melengkapi seluruh dokumen yang diperlukan.",
      formData: JSON.stringify({
        nama: "Siti Aminah",
        nik: "6471030101080002",
        alamat: "Jl. Kenanga No. 12, RT 01/RW 03, Tarakan Timur, Kota Tarakan",
        jenisUsaha: "Usaha Katering Rumahan",
        namaUsaha: "Katering Bu Siti",
        alamatUsaha: "Jl. Kenanga No. 12, RT 01/RW 03, Tarakan Timur, Kota Tarakan",
        tanggalMulai: "2023-03-01",
      }),
      createdAt: new Date("2025-02-08T14:30:00"),
      updatedAt: new Date("2025-02-09T10:00:00"),
    },
  });

  await prisma.statusLog.createMany({
    data: [
      {
        serviceRequestId: request5.id,
        fromStatus: null,
        toStatus: "submitted",
        notes: "Permohonan berhasil diajukan",
        changedBy: citizen2.id,
        createdAt: new Date("2025-02-08T14:30:00"),
      },
      {
        serviceRequestId: request5.id,
        fromStatus: "submitted",
        toStatus: "rejected",
        notes:
          "Dokumen tidak lengkap: fotokopi KTP dan surat pengantar RT/RW belum dilampirkan",
        changedBy: admin.id,
        createdAt: new Date("2025-02-09T10:00:00"),
      },
    ],
  });

  // Request 6: Ahmad - SKP - collected
  const request6 = await prisma.serviceRequest.create({
    data: {
      requestId: "REQ-2025-0006",
      documentNumber: "SKP/2025/001",
      userId: citizen3.id,
      serviceTypeId: serviceTypes[4].id, // SKP
      status: "collected",
      formData: JSON.stringify({
        nama: "Ahmad Hidayat",
        nik: "6471030101080003",
        alamatAsal:
          "Jl. Anggrek No. 78, RT 07/RW 02, Tarakan Timur, Kota Tarakan",
        alamatTujuan:
          "Jl. Melati No. 55, RT 04/RW 01, Kec. Tarakan Tengah, Kota Tarakan",
        alasanPindah: "Pindah kerja",
        jumlahAnggota: "3 orang",
      }),
      createdAt: new Date("2025-01-20T11:00:00"),
      updatedAt: new Date("2025-01-28T09:30:00"),
    },
  });

  await prisma.statusLog.createMany({
    data: [
      {
        serviceRequestId: request6.id,
        fromStatus: null,
        toStatus: "submitted",
        notes: "Permohonan berhasil diajukan",
        changedBy: citizen3.id,
        createdAt: new Date("2025-01-20T11:00:00"),
      },
      {
        serviceRequestId: request6.id,
        fromStatus: "submitted",
        toStatus: "verified",
        notes: "Dokumen terverifikasi, dilanjutkan ke proses pembuatan surat",
        changedBy: admin.id,
        createdAt: new Date("2025-01-21T10:00:00"),
      },
      {
        serviceRequestId: request6.id,
        fromStatus: "verified",
        toStatus: "in_process",
        notes: "Surat keterangan pindah sedang diproses",
        changedBy: admin.id,
        createdAt: new Date("2025-01-22T09:00:00"),
      },
      {
        serviceRequestId: request6.id,
        fromStatus: "in_process",
        toStatus: "completed",
        notes: "Surat Keterangan Pindah telah selesai dibuat",
        changedBy: admin.id,
        createdAt: new Date("2025-01-25T14:00:00"),
      },
      {
        serviceRequestId: request6.id,
        fromStatus: "completed",
        toStatus: "collected",
        notes: "Surat telah diambil oleh pemohon",
        changedBy: citizen3.id,
        createdAt: new Date("2025-01-28T09:30:00"),
      },
    ],
  });

  // Request 7: Budi - SKL - completed
  const request7 = await prisma.serviceRequest.create({
    data: {
      requestId: "REQ-2025-0007",
      documentNumber: "SKL/2025/001",
      userId: citizen1.id,
      serviceTypeId: serviceTypes[5].id, // SKL
      status: "completed",
      formData: JSON.stringify({
        namaBayi: "Dewi Santoso",
        jenisKelaminBayi: "Perempuan",
        tempatLahirBayi: "Tarakan",
        tanggalLahirBayi: "2025-02-01",
        namaAyah: "Budi Santoso",
        namaIbu: "Rina Wulandari",
        alamat: "Jl. Merpati No. 45, RT 03/RW 05, Tarakan Timur, Kota Tarakan",
      }),
      createdAt: new Date("2025-02-03T08:00:00"),
      updatedAt: new Date("2025-02-07T16:00:00"),
    },
  });

  await prisma.statusLog.createMany({
    data: [
      {
        serviceRequestId: request7.id,
        fromStatus: null,
        toStatus: "submitted",
        notes: "Permohonan berhasil diajukan",
        changedBy: citizen1.id,
        createdAt: new Date("2025-02-03T08:00:00"),
      },
      {
        serviceRequestId: request7.id,
        fromStatus: "submitted",
        toStatus: "verified",
        notes: "Surat keterangan dari bidan dan dokumen lain terverifikasi",
        changedBy: admin.id,
        createdAt: new Date("2025-02-04T09:30:00"),
      },
      {
        serviceRequestId: request7.id,
        fromStatus: "verified",
        toStatus: "in_process",
        notes: "Surat sedang diproses",
        changedBy: admin.id,
        createdAt: new Date("2025-02-05T10:00:00"),
      },
      {
        serviceRequestId: request7.id,
        fromStatus: "in_process",
        toStatus: "completed",
        notes: "Surat Keterangan Lahir telah selesai, siap diambil di kantor kelurahan",
        changedBy: admin.id,
        createdAt: new Date("2025-02-07T16:00:00"),
      },
    ],
  });

  // Request 8: Siti - SPK - in_process
  const request8 = await prisma.serviceRequest.create({
    data: {
      requestId: "REQ-2025-0008",
      userId: citizen2.id,
      serviceTypeId: serviceTypes[7].id, // SPK
      status: "in_process",
      formData: JSON.stringify({
        nama: "Siti Aminah",
        nik: "6471030101080002",
        tempatLahir: "Tarakan",
        tanggalLahir: "1990-05-20",
        jenisKelamin: "Perempuan",
        alamat: "Jl. Kenanga No. 12, RT 01/RW 03, Tarakan Timur, Kota Tarakan",
        jenisPengurusan: "Perpanjangan KTP-el",
      }),
      createdAt: new Date("2025-02-12T15:00:00"),
      updatedAt: new Date("2025-02-14T11:00:00"),
    },
  });

  await prisma.statusLog.createMany({
    data: [
      {
        serviceRequestId: request8.id,
        fromStatus: null,
        toStatus: "submitted",
        notes: "Permohonan berhasil diajukan",
        changedBy: citizen2.id,
        createdAt: new Date("2025-02-12T15:00:00"),
      },
      {
        serviceRequestId: request8.id,
        fromStatus: "submitted",
        toStatus: "verified",
        notes: "Dokumen terverifikasi",
        changedBy: admin.id,
        createdAt: new Date("2025-02-13T09:00:00"),
      },
      {
        serviceRequestId: request8.id,
        fromStatus: "verified",
        toStatus: "in_process",
        notes: "Surat pengantar sedang diproses",
        changedBy: admin.id,
        createdAt: new Date("2025-02-14T11:00:00"),
      },
    ],
  });

  console.log("✅ 8 permohonan layanan berhasil dibuat");

  console.log("\n🎉 Seeding selesai!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("📧 Akun Admin:");
  console.log("   Email: admin@kelurahan.id");
  console.log("   Password: admin123");
  console.log("");
  console.log("📧 Akun Warga 1:");
  console.log("   Email: warga1@email.com");
  console.log("   Password: warga123");
  console.log("");
  console.log("📧 Akun Warga 2:");
  console.log("   Email: warga2@email.com");
  console.log("   Password: warga123");
  console.log("");
  console.log("📧 Akun Warga 3:");
  console.log("   Email: warga3@email.com");
  console.log("   Password: warga123");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

main()
  .catch((e) => {
    console.error("❌ Error saat seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
