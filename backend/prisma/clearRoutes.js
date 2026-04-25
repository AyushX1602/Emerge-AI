require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");

async function clearRoutes() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const pr = new PrismaClient({ adapter: new PrismaPg(pool) });

  const r1 = await pr.dispatch.updateMany({
    data: { routeGeometry: null, hospitalRouteGeometry: null }
  });
  console.log("Cleared route geometry for", r1.count, "ambulance dispatches");

  const r2 = await pr.fireDispatch.updateMany({
    data: { routeGeometry: null }
  });
  console.log("Cleared route geometry for", r2.count, "fire dispatches");

  await pr.$disconnect();
  await pool.end();
}
clearRoutes().catch(console.error);
