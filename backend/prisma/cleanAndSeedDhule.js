/**
 * cleanAndSeedDhule.js — Wipes ALL existing data, then seeds only Dhule city.
 *
 * Usage:  node prisma/cleanAndSeedDhule.js
 */

require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function cleanAll() {
  console.log("\n🗑️  Cleaning ALL existing data...");

  // Delete in order of dependencies (children first)
  await prisma.statusHistory.deleteMany({});
  console.log("   ✓ StatusHistory cleared");

  await prisma.dispatch.deleteMany({});
  console.log("   ✓ Dispatches cleared");

  await prisma.fireDispatch.deleteMany({});
  console.log("   ✓ FireDispatches cleared");

  await prisma.policeDispatch.deleteMany({});
  console.log("   ✓ PoliceDispatches cleared");

  await prisma.accident.deleteMany({});
  console.log("   ✓ Accidents cleared");

  await prisma.fireIncident.deleteMany({});
  console.log("   ✓ FireIncidents cleared");

  await prisma.sOSEvent.deleteMany({});
  console.log("   ✓ SOSEvents cleared");

  await prisma.operator.deleteMany({});
  console.log("   ✓ Operators cleared");

  await prisma.ambulance.deleteMany({});
  console.log("   ✓ Ambulances cleared");

  await prisma.fireBrigade.deleteMany({});
  console.log("   ✓ FireBrigades cleared");

  await prisma.policeUnit.deleteMany({});
  console.log("   ✓ PoliceUnits cleared");

  await prisma.hospital.deleteMany({});
  console.log("   ✓ Hospitals cleared");

  await prisma.camera.deleteMany({});
  console.log("   ✓ Cameras cleared");

  await prisma.trafficSignal.deleteMany({});
  console.log("   ✓ TrafficSignals cleared");

  console.log("   ✅ All data cleared!\n");
}

async function main() {
  await cleanAll();

  // Now run the Dhule seed
  console.log("🌱 Running Dhule City seed...\n");
  require("./seedDhule.js");
}

main().catch((err) => {
  console.error("❌ Failed:", err);
  process.exit(1);
});
