require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");

async function deleteAmb004() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const pr = new PrismaClient({ adapter: new PrismaPg(pool) });

  const amb = await pr.ambulance.findFirst({ where: { vehicleNo: "MH-18-AMB-004" } });
  if (!amb) { console.log("Not found"); return; }

  // Delete dispatch + status history first
  const dispatches = await pr.dispatch.findMany({ where: { ambulanceId: amb.id }, select: { id: true } });
  for (const d of dispatches) {
    await pr.statusHistory.deleteMany({ where: { dispatchId: d.id } });
    await pr.dispatch.delete({ where: { id: d.id } });
  }

  // Delete operator linked to this ambulance
  await pr.operator.deleteMany({ where: { vehicleId: amb.id } });

  // Delete the ambulance
  await pr.ambulance.delete({ where: { id: amb.id } });

  console.log("✅ Deleted MH-18-AMB-004 and all linked records");

  await pr.$disconnect();
  await pool.end();
}
deleteAmb004().catch(console.error);
