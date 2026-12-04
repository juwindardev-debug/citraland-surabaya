/**
 * CitraLand Surabaya — synthetic demo seed.
 *
 * ALL DATA IS ILLUSTRATIVE/DEMO (synthetic). Cluster names, prices, availability,
 * testimonials and stats are fabricated for demonstration only and are NOT official.
 * No real customer PII is used.
 *
 * Demo accounts (password: Password123! — demo only, seeded explicitly):
 *   admin@citraland.test · agent@citraland.test · buyer@citraland.test
 */
import "dotenv/config";
import { sql } from "drizzle-orm";
import { db, client } from "../src/lib/db";
import { hashPassword } from "../src/lib/auth/password";
import {
  users,
  agents,
  clusters,
  houseTypes,
  houseTypeImages,
  facilities,
  clusterFacilities,
  visitSlots,
  leads,
  leadStatusHistory,
  visits,
  favorites,
  articles,
  testimonials,
  faqs,
  consents,
  auditLogs,
} from "../src/lib/db/schema";

const DEMO_PASSWORD = "Password123!";

/** A Date for "N days from now at HH:00 Asia/Jakarta" (UTC+7, no DST). */
function jakartaSlot(daysFromNow: number, hour: number): Date {
  const d = new Date();
  d.setUTCHours(hour - 7, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  return d;
}

async function main() {
  console.log("Seeding CitraLand (synthetic demo)…");
  await db.execute(sql`
    TRUNCATE TABLE
      audit_logs, consents, idempotency_keys,
      visits, visit_slots, lead_status_history, leads,
      favorites, house_type_images, house_types, cluster_facilities, facilities,
      clusters, articles, testimonials, faqs,
      agents, users
    RESTART IDENTITY CASCADE;
  `);

  const passwordHash = await hashPassword(DEMO_PASSWORD);

  /* ------------------------------- users -------------------------------- */
  const [admin, agentUser, agentUser2, buyer] = await db
    .insert(users)
    .values([
      { email: "admin@citraland.test", passwordHash, name: "Admin Demo", role: "admin" },
      { email: "agent@citraland.test", passwordHash, name: "Rani Agen", role: "agent", phone: "081200000011" },
      { email: "agent2@citraland.test", passwordHash, name: "Budi Agen", role: "agent", phone: "081200000012" },
      { email: "buyer@citraland.test", passwordHash, name: "Sinta Pembeli", role: "customer", phone: "081200000001" },
    ])
    .returning();

  const [agent1, agent2] = await db
    .insert(agents)
    .values([
      { userId: agentUser.id, title: "Senior Property Advisor", phone: "081200000011", bio: "Melayani kunjungan demo." },
      { userId: agentUser2.id, title: "Property Advisor", phone: "081200000012", bio: "Melayani kunjungan demo." },
    ])
    .returning();

  /* ------------------------------ facilities ---------------------------- */
  // [name, slug, imageId, description]  (all imagery/description = illustrative/demo)
  const facilitySeed = [
    ["Kesehatan", "health", "1519494026892-80bbd2d6fd0d", "Klinik & layanan kesehatan kawasan untuk kebutuhan keluarga."],
    ["Pendidikan", "education", "1580582932707-520aed937b7b", "Dekat sekolah & ruang belajar untuk generasi penerus."],
    ["Kebersihan", "cleanliness", "1532996122724-e3c354a0b15b", "Pengelolaan sampah & kebersihan terjadwal di seluruh kawasan."],
    ["Keamanan", "security", "1558002038-1055907df827", "Keamanan 24 jam dengan akses terkontrol & patroli."],
    ["Tempat Ibadah", "worship", "1512632578888-169bbbc64f33", "Ruang ibadah yang tenang & inklusif bagi penghuni."],
    ["Fresh Market", "market", "1542838132-92c53300491e", "Pasar segar harian untuk kebutuhan rumah tangga."],
    ["Rekreasi", "recreation", "1501785888041-af3ef285b470", "Ruang rekreasi & taman bermain untuk seluruh usia."],
    ["Perbankan", "banking", "1507003211169-0a1dd7228f2d", "Akses layanan perbankan & ATM di dalam kawasan."],
    ["Komunitas", "community", "1529156069898-49953e39b3ac", "Ruang komunitas untuk berkumpul, belajar, dan berkreasi."],
    ["Retail", "retail", "1441986300917-64674bd600d8", "Tenant retail & kebutuhan harian dalam jangkauan jalan kaki."],
    ["Showroom Mobil", "showroom", "1568605117036-5fe5e7bab0b7", "Showroom otomotif untuk kenyamanan penghuni."],
    ["Kuliner", "culinary", "1517248135467-4c7edcad34c4", "Pusat kuliner dengan beragam pilihan santapan."],
    ["Sports", "sports", "1461896836934-ffe607ba8211", "Fasilitas olahraga: lapangan, jogging track, dan gym."],
    ["Water Treatment Plant", "water", "1562774053-701939374585", "Instalasi pengolahan air untuk kualitas & keberlanjutan."],
    ["Club House", "clubhouse", "1600585154340-be6161a56a0c", "Club house sebagai jantung sosial & gaya hidup kawasan."],
    ["Hiburan", "entertainment", "1516450360452-9312f5e86fc7", "Ruang hiburan & gathering untuk momen kebersamaan."],
  ] as const;
  const fac = (id: string, w = 1200) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;
  // Masterplan positions (0-100 %, illustrative) + gallery interiors per facility.
  const facLayout: Record<string, { x: number; y: number; g: string[] }> = {
    health: { x: 18, y: 24, g: ["1519494026892-80bbd2d6fd0d", "1516549655169-df83a0774514"] },
    education: { x: 30, y: 16, g: ["1580582932707-520aed937b7b", "1503676260728-1c00da094a0b"] },
    cleanliness: { x: 12, y: 44, g: ["1532996122724-e3c354a0b15b"] },
    security: { x: 50, y: 8, g: ["1558002038-1055907df827"] },
    worship: { x: 68, y: 20, g: ["1512632578888-169bbbc64f33", "1519817650390-64a93db51149", "1585036156171-384164a8c675"] },
    market: { x: 42, y: 38, g: ["1542838132-92c53300491e", "1578916171728-46686eac8d58"] },
    recreation: { x: 60, y: 46, g: ["1501785888041-af3ef285b470", "1571902943202-507ec2618e8f"] },
    banking: { x: 76, y: 34, g: ["1507003211169-0a1dd7228f2d"] },
    community: { x: 34, y: 60, g: ["1529156069898-49953e39b3ac", "1497366216548-37526070297c"] },
    retail: { x: 84, y: 50, g: ["1441986300917-64674bd600d8", "1567401893414-76b7b1e5a7a5"] },
    showroom: { x: 88, y: 66, g: ["1568605117036-5fe5e7bab0b7"] },
    culinary: { x: 52, y: 72, g: ["1517248135467-4c7edcad34c4", "1414235077428-338989a2e8c0"] },
    sports: { x: 24, y: 78, g: ["1461896836934-ffe607ba8211", "1574680096145-d05b474e2155"] },
    water: { x: 10, y: 66, g: ["1562774053-701939374585", "1581092160562-40aa08e78837"] },
    clubhouse: { x: 48, y: 54, g: ["1600585154340-be6161a56a0c", "1600607687939-ce8a6c25118c", "1616486338812-3dadae4b4ace"] },
    entertainment: { x: 70, y: 62, g: ["1516450360452-9312f5e86fc7", "1492684223066-81342ee5ff30"] },
  };
  const facilityRows = await db
    .insert(facilities)
    .values(
      facilitySeed.map(([name, slug, img, description]) => {
        const layout = facLayout[slug];
        return {
          name,
          slug,
          category: name,
          description,
          icon: slug,
          imageUrl: fac(img),
          highlights: [
            "Akses mudah dari seluruh cluster",
            "Dikelola untuk kenyamanan penghuni",
            "Terintegrasi dengan tata kawasan",
          ],
          gallery: layout ? layout.g.map((g) => ({ url: fac(g), alt: `${name} (demo)` })) : [],
          mapX: layout ? String(layout.x) : null,
          mapY: layout ? String(layout.y) : null,
        };
      }),
    )
    .returning();

  /* ------------------------------- clusters ----------------------------- */
  // Synthetic demo clusters — NOT official names/prices/availability.
  // Curated, cohesive architecture photography — dusk / warm-glow exteriors set in
  // greenery, echoing the "warm architectural luxury" art direction (demo imagery).
  const u = (id: string, w = 1200) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;
  const clusterSeed = [
    { slug: "aria-residence", name: "Aria Residence", tagline: "Hunian taman yang tenang", status: "available" as const, price: 1_250_000_000, x: 28, y: 34, img: u("1600585154340-be6161a56a0c") },
    { slug: "banyu-park", name: "Banyu Park", tagline: "Dekat air, hijau, modern", status: "available" as const, price: 1_480_000_000, x: 46, y: 52, img: u("1613490493576-7fde63acd811") },
    { slug: "cendana-grove", name: "Cendana Grove", tagline: "Ketenangan di tengah kota", status: "coming_soon" as const, price: 1_100_000_000, x: 62, y: 30, img: u("1600607688969-a5bfcd646154") },
    { slug: "damai-terrace", name: "Damai Terrace", tagline: "Terasa lapang, tetap hangat", status: "available" as const, price: 1_650_000_000, x: 38, y: 68, img: u("1580587771525-78b9dba3b914") },
    { slug: "elora-heights", name: "Elora Heights", tagline: "Panorama & privasi", status: "available" as const, price: 2_100_000_000, x: 72, y: 58, img: u("1600585154526-990dced4db0d") },
    { slug: "fortuna-green", name: "Fortuna Green", tagline: "Investasi hijau keluarga", status: "sold_out" as const, price: 980_000_000, x: 20, y: 56, img: u("1512917774080-9991f1c4c750") },
  ];
  const clusterRows = await db
    .insert(clusters)
    .values(
      clusterSeed.map((c, i) => ({
        slug: c.slug,
        name: c.name,
        tagline: c.tagline,
        description: `${c.name} — cluster demo. Semua harga & ketersediaan bersifat ilustrasi/demo.`,
        status: c.status,
        locationNote: "Surabaya Barat (lokasi ilustrasi)",
        heroImageUrl: c.img,
        mapX: String(c.x),
        mapY: String(c.y),
        priceFromIdr: c.price,
        sortOrder: i,
      })),
    )
    .returning();
  const clusterBySlug = new Map(clusterRows.map((c) => [c.slug, c]));

  /* ------------------------------ house types --------------------------- */
  // House-type imagery: warm, natural-light interiors (living / dining / bedrooms)
  // so the detail galleries feel like real homes rather than stock exteriors.
  const ti = (id: string) => u(id, 1000);
  const typeDefs: { cluster: string; slug: string; name: string; bd: number; ba: number; land: number; build: number; floors: number; price: number; img: string }[] = [
    { cluster: "aria-residence", slug: "taman-36", name: "Taman 36", bd: 2, ba: 1, land: 72, build: 36, floors: 1, price: 1_250_000_000, img: ti("1600210492486-724fe5c67fb0") },
    { cluster: "aria-residence", slug: "taman-45", name: "Taman 45", bd: 3, ba: 2, land: 90, build: 45, floors: 2, price: 1_450_000_000, img: ti("1600607687920-4e2a09cf159d") },
    { cluster: "banyu-park", slug: "banyu-54", name: "Banyu 54", bd: 3, ba: 2, land: 105, build: 54, floors: 2, price: 1_480_000_000, img: ti("1600607687939-ce8a6c25118c") },
    { cluster: "banyu-park", slug: "banyu-70", name: "Banyu 70", bd: 4, ba: 3, land: 126, build: 70, floors: 2, price: 1_890_000_000, img: ti("1616486338812-3dadae4b4ace") },
    { cluster: "cendana-grove", slug: "cendana-40", name: "Cendana 40", bd: 3, ba: 2, land: 84, build: 40, floors: 1, price: 1_100_000_000, img: ti("1600566753086-00f18fb6b3ea") },
    { cluster: "damai-terrace", slug: "damai-60", name: "Damai 60", bd: 3, ba: 2, land: 120, build: 60, floors: 2, price: 1_650_000_000, img: ti("1618221195710-dd6b41faaea6") },
    { cluster: "damai-terrace", slug: "damai-80", name: "Damai 80", bd: 4, ba: 3, land: 144, build: 80, floors: 2, price: 2_050_000_000, img: ti("1616594039964-ae9021a400a0") },
    { cluster: "elora-heights", slug: "elora-90", name: "Elora 90", bd: 4, ba: 4, land: 160, build: 90, floors: 2, price: 2_100_000_000, img: ti("1615874959474-d609969a20ed") },
    { cluster: "elora-heights", slug: "elora-110", name: "Elora 110", bd: 5, ba: 4, land: 180, build: 110, floors: 3, price: 2_650_000_000, img: ti("1600585154340-be6161a56a0c") },
    { cluster: "fortuna-green", slug: "fortuna-38", name: "Fortuna 38", bd: 2, ba: 2, land: 76, build: 38, floors: 1, price: 980_000_000, img: ti("1600585154526-990dced4db0d") },
  ];
  const typeRows = await db
    .insert(houseTypes)
    .values(
      typeDefs.map((t) => ({
        clusterId: clusterBySlug.get(t.cluster)!.id,
        slug: t.slug,
        name: t.name,
        bedrooms: t.bd,
        bathrooms: t.ba,
        landAreaM2: t.land,
        buildAreaM2: t.build,
        floors: t.floors,
        priceFromIdr: t.price,
        description: `Tipe ${t.name} — data ilustrasi/demo.`,
        // NOTE: floorPlanUrl is reserved for a real architectural floor plan. We do NOT
        // have verified floor plans for the demo, so it stays null (rendered as a clearly
        // labelled placeholder) — never substitute a photo here (avoids misrepresentation).
        floorPlanUrl: null,
      })),
    )
    .returning();

  // Gallery images per type — primary (position 0) + one warm interior for every type,
  // so type cards always have a real photo (imageUrl comes from the gallery, NOT the floor plan).
  const galleryInteriors = ["1554995207-c18c203602cb", "1502672260266-1c1ef2d93688", "1616486338812-3dadae4b4ace", "1618221195710-dd6b41faaea6", "1616594039964-ae9021a400a0", "1600210492486-724fe5c67fb0"];
  await db.insert(houseTypeImages).values(
    typeRows.flatMap((t, i) => [
      { houseTypeId: t.id, url: typeDefs[i].img, alt: t.name, position: 0 },
      { houseTypeId: t.id, url: ti(galleryInteriors[i % galleryInteriors.length]), alt: `${t.name} interior`, position: 1 },
    ]),
  );

  // link some facilities to clusters
  const cfPairs = [
    ["aria-residence", "security"], ["aria-residence", "education"], ["aria-residence", "recreation"],
    ["banyu-park", "recreation"], ["banyu-park", "culinary"], ["damai-terrace", "clubhouse"],
    ["elora-heights", "sports"], ["elora-heights", "banking"],
  ] as const;
  await db.insert(clusterFacilities).values(
    cfPairs.map(([cSlug, fSlug]) => ({
      clusterId: clusterBySlug.get(cSlug)!.id,
      facilityId: facilityRows.find((f) => f.slug === fSlug)!.id,
      distanceNote: "±5 menit (ilustrasi)",
    })),
  );

  /* ------------------------------ visit slots --------------------------- */
  const slotValues: { startsAt: Date; endsAt: Date; capacity: number; locationNote: string }[] = [];
  for (const day of [1, 2, 3, 4, 5]) {
    for (const hour of [10, 14]) {
      const startsAt = jakartaSlot(day, hour);
      const endsAt = new Date(startsAt.getTime() + 60 * 60 * 1000);
      slotValues.push({ startsAt, endsAt, capacity: 1, locationNote: "Marketing Gallery (demo)" });
    }
  }
  const slotRows = await db.insert(visitSlots).values(slotValues).returning();

  /* -------------------------------- leads ------------------------------- */
  const leadSeed = [
    { name: "Dewi Demo", phone: "081300000001", email: "dewi.demo@example.test", status: "new" as const, source: "website" as const, agent: agent1.id, cluster: "aria-residence" },
    { name: "Fajar Demo", phone: "081300000002", email: "fajar.demo@example.test", status: "contacted" as const, source: "ads" as const, agent: agent1.id, cluster: "banyu-park" },
    { name: "Gita Demo", phone: "081300000003", email: "gita.demo@example.test", status: "visit_scheduled" as const, source: "brochure" as const, agent: agent2.id, cluster: "damai-terrace" },
    { name: "Hadi Demo", phone: "081300000004", email: "hadi.demo@example.test", status: "negotiating" as const, source: "referral" as const, agent: agent2.id, cluster: "elora-heights" },
    { name: "Indah Demo", phone: "081300000005", email: "indah.demo@example.test", status: "won" as const, source: "whatsapp" as const, agent: agent1.id, cluster: "aria-residence" },
  ];
  const leadRows = await db
    .insert(leads)
    .values(
      leadSeed.map((l, i) => ({
        code: `LD-2026-${String(1001 + i)}`,
        name: l.name,
        phone: l.phone,
        email: l.email,
        city: "Surabaya",
        clusterId: clusterBySlug.get(l.cluster)!.id,
        message: "Tertarik menjadwalkan kunjungan (demo).",
        source: l.source,
        status: l.status,
        assignedAgentId: l.agent,
        utmSource: l.source === "ads" ? "google" : "organic",
        utmMedium: l.source === "ads" ? "cpc" : "social",
        utmCampaign: "demo-campaign",
        landingPage: "/clusters",
        ...(l.status === "won" ? { wonAt: new Date() } : {}),
        ...(l.status === "contacted" || l.status === "visit_scheduled" || l.status === "negotiating" || l.status === "won"
          ? { firstContactedAt: new Date() }
          : {}),
      })),
    )
    .returning();

  // status history (best-effort, illustrative)
  await db.insert(leadStatusHistory).values(
    leadRows.flatMap((l) => {
      const rows = [{ leadId: l.id, oldStatus: null, newStatus: "new" as const, changedBy: admin.id, note: "Lead dibuat (demo)." }];
      if (l.status !== "new") {
        rows.push({ leadId: l.id, oldStatus: "new" as const, newStatus: l.status, changedBy: agentUser.id, note: "Update status (demo)." } as never);
      }
      return rows;
    }),
  );

  // one visit for the "visit_scheduled" lead, on an available slot
  const scheduledLead = leadRows.find((l) => l.status === "visit_scheduled")!;
  const slotForVisit = slotRows[0];
  await db.transaction(async (tx) => {
    await tx
      .update(visitSlots)
      .set({ bookedCount: sql`${visitSlots.bookedCount} + 1` })
      .where(sql`${visitSlots.id} = ${slotForVisit.id}`);
    await tx.insert(visits).values({
      leadId: scheduledLead.id,
      slotId: slotForVisit.id,
      status: "scheduled",
      notes: "Kunjungan demo.",
      createdBy: agentUser.id,
    });
  });

  /* ------------------------------ favorites ----------------------------- */
  await db.insert(favorites).values([
    { userId: buyer.id, clusterId: clusterBySlug.get("aria-residence")!.id },
    { userId: buyer.id, houseTypeId: typeRows[0].id },
  ]);

  /* ------------------------------ content ------------------------------- */
  await db.insert(articles).values([
    {
      slug: "open-house-demo",
      title: "Open House Akhir Pekan (Demo)",
      excerpt: "Contoh promo ilustrasi open house kawasan — suasana, agenda, dan cara berkunjung.",
      body:
        "Ini adalah contoh artikel promo untuk demonstrasi portofolio — bukan penawaran resmi.\n\n" +
        "Open house kawasan biasanya menampilkan unit contoh, area hijau, dan fasilitas utama. Pada versi demo ini, agenda, jadwal, dan lokasi bersifat ilustratif dan dibuat untuk menunjukkan bagaimana sebuah promo dapat disajikan secara editorial.\n\n" +
        "Jika Anda ingin merasakan alur lengkapnya, cukup tekan tombol Book a Visit untuk menjadwalkan kunjungan pada situs demo ini. Seluruh data (tanggal, slot, dan ketersediaan) adalah simulasi.",
      category: "promo",
      coverUrl: u("1600585154340-be6161a56a0c"),
      publishedAt: new Date(),
    },
    {
      slug: "progress-pembangunan-demo",
      title: "Menyusuri Progress Pembangunan Kawasan (Demo)",
      excerpt: "Contoh berita ilustrasi tentang tahapan pembangunan township.",
      body:
        "Artikel ini adalah contoh berita untuk demonstrasi — bukan laporan resmi proyek.\n\n" +
        "Dalam praktiknya, berita progres menampilkan tahapan pekerjaan: infrastruktur dasar, lansekap, hingga penyelesaian unit. Versi demo ini menggunakan foto dan narasi ilustratif untuk memperlihatkan bagaimana sebuah pembaruan pembangunan dapat dikomunikasikan secara jernih dan terpercaya.\n\n" +
        "Semua angka, tanggal, dan status pada artikel ini bersifat fiktif dan hanya untuk keperluan demonstrasi desain.",
      category: "news",
      coverUrl: u("1605276374104-dee2a0ed3cd6"),
      publishedAt: new Date(),
    },
    {
      slug: "tips-memilih-hunian",
      title: "Tips Memilih Hunian Keluarga",
      excerpt: "Panduan umum: pertimbangkan lokasi, tata ruang, dan konektivitas.",
      body:
        "Panduan ini bersifat edukasi umum (demo) dan tidak menggantikan saran profesional.\n\n" +
        "Pertama, pertimbangkan lokasi dan konektivitas: akses tol, sekolah, fasilitas kesehatan, dan ruang terbuka hijau. Kedua, perhatikan tata ruang dan sirkulasi harian keluarga — jumlah kamar, area servis, dan pencahayaan alami.\n\n" +
        "Ketiga, pikirkan jangka panjang: pertumbuhan kawasan, pengelolaan lingkungan, dan kepastian legalitas. Gunakan fitur Bandingkan pada situs ini untuk menyandingkan beberapa tipe secara berdampingan sebelum memutuskan.",
      category: "news",
      coverUrl: u("1554995207-c18c203602cb"),
      publishedAt: new Date(),
    },
    {
      slug: "promo-brosur-demo",
      title: "Unduh Brosur Kawasan (Demo)",
      excerpt: "Contoh penawaran ilustrasi — brosur digital kawasan.",
      body:
        "Contoh artikel promo untuk demonstrasi — bukan penawaran resmi.\n\n" +
        "Brosur digital umumnya merangkum master plan, tipe hunian, dan fasilitas kawasan. Pada versi demo ini, seluruh isi brosur bersifat ilustratif dan dibuat untuk menunjukkan penyajian materi pemasaran yang rapi dan konsisten dengan identitas visual.\n\n" +
        "Untuk data nyata, silakan hubungi pengembang resmi. Situs ini adalah proyek portofolio konsep independen.",
      category: "promo",
      coverUrl: u("1616486338812-3dadae4b4ace"),
      publishedAt: new Date(),
    },
    {
      slug: "menata-ruang-hijau-demo",
      title: "Menata Ruang Hijau di Kawasan Tertata (Demo)",
      excerpt: "Contoh editorial tentang pentingnya ruang terbuka hijau di township.",
      body:
        "Artikel editorial contoh (demo) — bukan publikasi resmi.\n\n" +
        "Ruang terbuka hijau berperan penting: menurunkan suhu, menyerap air, dan menyediakan ruang sosial bagi penghuni. Kawasan tertata biasanya memadukan taman, jalur pejalan kaki, dan area air sebagai bagian dari sistem lingkungan.\n\n" +
        "Pada situs demo ini, tata letak tersebut divisualisasikan lewat master plan interaktif dan halaman fasilitas agar pengunjung dapat memahami hubungan antar area secara intuitif.",
      category: "news",
      coverUrl: u("1501785888041-af3ef285b470"),
      publishedAt: new Date(),
    },
  ]);

  await db.insert(testimonials).values([
    { author: "Penghuni Demo A", role: "Keluarga muda", quote: "Suasana hijau dan tenang — data ilustrasi/demo.", rating: 5, sortOrder: 0 },
    { author: "Penghuni Demo B", role: "Investor", quote: "Lokasi strategis dan tertata — data ilustrasi/demo.", rating: 5, sortOrder: 1 },
    { author: "Pengunjung Demo C", role: "Calon pembeli", quote: "Tim marketing ramah — data ilustrasi/demo.", rating: 4, sortOrder: 2 },
  ]);

  await db.insert(faqs).values([
    { question: "Apakah data di situs ini resmi?", answer: "Tidak. Ini proyek portofolio konsep independen; semua data ilustrasi/demo.", position: 0 },
    { question: "Bagaimana cara menjadwalkan kunjungan?", answer: "Gunakan tombol Book a Visit untuk memilih slot dan menjadwalkan kunjungan pada situs demo ini.", position: 1 },
    { question: "Apakah harga yang tampil final?", answer: "Bukan. Harga bersifat ilustrasi/demo, bukan penawaran resmi.", position: 2 },
  ]);

  await db.insert(consents).values([
    { leadId: leadRows[0].id, type: "marketing", granted: true, policyVersion: "v1" },
  ]);

  await db.insert(auditLogs).values([
    { actorId: admin.id, action: "seed.run", entityType: "system", metadata: { note: "synthetic demo seed" } },
  ]);

  const counts = await db.execute(sql`
    select
      (select count(*) from users)::int users,
      (select count(*) from clusters)::int clusters,
      (select count(*) from house_types)::int house_types,
      (select count(*) from facilities)::int facilities,
      (select count(*) from visit_slots)::int slots,
      (select count(*) from leads)::int leads,
      (select count(*) from visits)::int visits
  `);
  console.log("Seeded (demo):", JSON.stringify((counts as unknown as { 0?: unknown })[0] ?? counts));
  console.log(`Demo accounts (password "${DEMO_PASSWORD}"): admin@citraland.test · agent@citraland.test · buyer@citraland.test`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });
