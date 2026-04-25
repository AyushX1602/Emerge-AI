require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");

async function check() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

  // Find the ambulance
  const amb = await prisma.ambulance.findFirst({ where: { vehicleNo: "MH-18-AMB-004" } });
  console.log("AMB-004:", JSON.stringify(amb, null, 2));

  // Find its dispatch
  if (amb) {
    const dispatch = await prisma.dispatch.findFirst({
      where: { ambulanceId: amb.id },
      include: { hospital: true, accident: true }
    });
    console.log("\nDispatch:", JSON.stringify(dispatch, null, 2));
  }

  // List all hospitals with coords
  const hospitals = await prisma.hospital.findMany({ select: { name: true, latitude: true, longitude: true, beds: true } });
  console.log("\nAll hospitals:");
  hospitals.forEach(h => console.log(`  ${h.name}: [${h.latitude}, ${h.longitude}] beds=${h.beds}`));

  await prisma.$disconnect();
  await pool.end();
}
check().catch(console.error);
