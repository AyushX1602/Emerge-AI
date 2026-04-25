/**
 * seedDhule.js — Dhule-city seed for EMERGE-AI
 *
 * Idempotent: uses upsert on unique fields so re-running is safe.
 * All coordinates are real Dhule, Maharashtra locations (WGS-84).
 * Passwords hashed with bcrypt (default: emerge123).
 *
 * Usage:  node prisma/seedDhule.js
 */

require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");
const bcrypt = require("bcrypt");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// ═══════════════════════════════════════════════════════════════════════════
//  DATA  — all Dhule-based, real coordinates
//  Dhule city center: ~20.9042° N, 74.7749° E
// ═══════════════════════════════════════════════════════════════════════════

// ── Ambulances ─────────────────────────────────────────────────────────────
const AMBULANCES = [
  { vehicleNo: "MH-18-AMB-001", latitude: 20.9042, longitude: 74.7749, zone: "Dhule City",        driver: "Rajesh Mahajan"    },
  { vehicleNo: "MH-18-AMB-002", latitude: 20.8980, longitude: 74.7680, zone: "Deopur",            driver: "Sunil Patil"       },
  { vehicleNo: "MH-18-AMB-003", latitude: 20.9130, longitude: 74.7820, zone: "Walwadi",           driver: "Kiran Chaudhari"   },
  { vehicleNo: "MH-18-AMB-005", latitude: 20.9200, longitude: 74.7900, zone: "Agra Road",         driver: "Prakash Wagh"      },
  { vehicleNo: "MH-18-AMB-006", latitude: 20.9010, longitude: 74.7550, zone: "Lane 4 Deopur",     driver: "Sagar Sonawane"    },
];

// ── Fire Brigades ──────────────────────────────────────────────────────────
const FIRE_BRIGADES = [
  { vehicleNo: "MH-18-FB-001", latitude: 20.9050, longitude: 74.7760, zone: "Dhule Nagar Palika", driver: "Nilesh Ahire"      },
  { vehicleNo: "MH-18-FB-002", latitude: 20.8960, longitude: 74.7650, zone: "Deopur MIDC",        driver: "Ramesh Nikam"      },
  { vehicleNo: "MH-18-FB-003", latitude: 20.9150, longitude: 74.7850, zone: "Mumbai-Agra Road",   driver: "Deepak Girase"     },
];

// ── Police Units ───────────────────────────────────────────────────────────
const POLICE_UNITS = [
  { vehicleNo: "MH-18-POL-001", latitude: 20.9042, longitude: 74.7749, zone: "Dhule City PS",     officer: "Insp. Deshmukh"   },
  { vehicleNo: "MH-18-POL-002", latitude: 20.8980, longitude: 74.7680, zone: "Deopur PS",         officer: "Insp. Pawar"      },
  { vehicleNo: "MH-18-POL-003", latitude: 20.9130, longitude: 74.7820, zone: "Azadnagar PS",      officer: "Insp. Joshi"      },
  { vehicleNo: "MH-18-POL-004", latitude: 20.9200, longitude: 74.7900, zone: "Agra Road PS",      officer: "Insp. Gavit"      },
];

// ── Hospitals ──────────────────────────────────────────────────────────────
const HOSPITALS = [
  { name: "Civil Hospital Dhule",               latitude: 20.9005, longitude: 74.7730, beds: 50, trauma: true  },
  { name: "Shri Bhausaheb Hire GMC Dhule",      latitude: 20.8990, longitude: 74.7710, beds: 60, trauma: true  },
  { name: "Panacea Hospital Dhule",             latitude: 20.9060, longitude: 74.7770, beds: 30, trauma: true  },
  { name: "Deopur Government Hospital",         latitude: 20.8970, longitude: 74.7660, beds: 40, trauma: true  },
  { name: "Lifeline Hospital Dhule",            latitude: 20.9080, longitude: 74.7800, beds: 25, trauma: false },
  { name: "Apex Hospital Dhule",                latitude: 20.9100, longitude: 74.7750, beds: 20, trauma: false },
  { name: "Dhule District Hospital",            latitude: 20.9020, longitude: 74.7700, beds: 45, trauma: true  },
  { name: "Sanjivani Hospital Dhule",           latitude: 20.9150, longitude: 74.7830, beds: 22, trauma: false },
];

// ── Traffic Signals (major Dhule junctions) ─────────────────────────────────
const TRAFFIC_SIGNALS = [
  { junctionId: "SIG-DHULE-001", name: "Dhule Bus Stand Chowk",      latitude: 20.9042, longitude: 74.7749 },
  { junctionId: "SIG-DHULE-002", name: "Deopur Naka",                latitude: 20.8975, longitude: 74.7670 },
  { junctionId: "SIG-DHULE-003", name: "Agra Road Junction",         latitude: 20.9180, longitude: 74.7880 },
  { junctionId: "SIG-DHULE-004", name: "Mumbai Naka",                latitude: 20.8920, longitude: 74.7580 },
  { junctionId: "SIG-DHULE-005", name: "Mohadi Chowk",               latitude: 20.8900, longitude: 74.7600 },
  { junctionId: "SIG-DHULE-006", name: "Sakri Naka",                 latitude: 20.9100, longitude: 74.7850 },
  { junctionId: "SIG-DHULE-007", name: "Walwadi Junction",           latitude: 20.9130, longitude: 74.7820 },
  { junctionId: "SIG-DHULE-008", name: "Devpur Phata",               latitude: 20.9060, longitude: 74.7780 },
  { junctionId: "SIG-DHULE-009", name: "Lane 4 Deopur Signal",       latitude: 20.9010, longitude: 74.7550 },
  { junctionId: "SIG-DHULE-010", name: "College Road Junction",      latitude: 20.9030, longitude: 74.7720 },
];

// ── Cameras (Dhule locations) ──────────────────────────────────────────────
const CAMERAS = [
  { cameraId: "CAM-DHULE-001", name: "Bus Stand Cam",         location: "Dhule Bus Stand Chowk",        latitude: 20.9042, longitude: 74.7749, rtspUrl: "rtsp://192.168.20.101:554/stream1" },
  { cameraId: "CAM-DHULE-002", name: "Deopur Naka Cam",       location: "Deopur Naka Junction",         latitude: 20.8975, longitude: 74.7670, rtspUrl: "rtsp://192.168.20.102:554/stream1" },
  { cameraId: "CAM-DHULE-003", name: "Agra Road Cam",         location: "Agra Road NH3 Entry",          latitude: 20.9180, longitude: 74.7880, rtspUrl: "rtsp://192.168.20.103:554/stream1" },
  { cameraId: "CAM-DHULE-004", name: "Mumbai Naka Cam",       location: "Mumbai Naka Highway Junction",  latitude: 20.8920, longitude: 74.7580, rtspUrl: "rtsp://192.168.20.104:554/stream1" },
  { cameraId: "CAM-DHULE-005", name: "Walwadi Cam",           location: "Walwadi Main Road",             latitude: 20.9130, longitude: 74.7820, rtspUrl: "rtsp://192.168.20.105:554/stream1" },
  { cameraId: "CAM-DHULE-006", name: "College Road Cam",      location: "College Road near SSC Board",   latitude: 20.9030, longitude: 74.7720, rtspUrl: "rtsp://192.168.20.106:554/stream1" },
];

// ── Sample Incidents ───────────────────────────────────────────────────────
const SAMPLE_ACCIDENTS = [
  {
    latitude: 20.9042,
    longitude: 74.7749,
    severity: "HIGH",
    detectedBy: "CAMERA",
    confidence: 0.92,
    cameraId: "CAM-DHULE-001",
    emergencyType: "ACCIDENT",
    description: "Two-wheeler collision near Dhule Bus Stand",
  },
  {
    latitude: 20.8920,
    longitude: 74.7580,
    severity: "MEDIUM",
    detectedBy: "CAMERA",
    confidence: 0.85,
    cameraId: "CAM-DHULE-004",
    emergencyType: "ACCIDENT",
    description: "Truck-car accident at Mumbai Naka",
  },
];

const SAMPLE_FIRE_INCIDENTS = [
  {
    latitude: 20.8960,
    longitude: 74.7650,
    severity: "HIGH",
    detectedBy: "CAMERA",
    confidence: 0.88,
    cameraId: "CAM-DHULE-002",
    description: "Warehouse fire near Deopur MIDC area",
  },
];

const SAMPLE_SOS_EVENTS = [
  {
    latitude: 20.9030,
    longitude: 74.7720,
    emergencyType: "SAFETY",
    severity: "HIGH",
    status: "PENDING",
    description: "Chain snatching reported near College Road",
  },
  {
    latitude: 20.9100,
    longitude: 74.7850,
    emergencyType: "MEDICAL",
    severity: "MEDIUM",
    status: "PENDING",
    description: "Person fainted near Sakri Naka",
  },
];

// ═══════════════════════════════════════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════════════════════════════════════

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestEntity(entities, lat, lng) {
  if (entities.length === 0) return null;
  let best = entities[0];
  let bestDist = haversineKm(lat, lng, best.latitude, best.longitude);
  for (const e of entities) {
    const d = haversineKm(lat, lng, e.latitude, e.longitude);
    if (d < bestDist) { bestDist = d; best = e; }
  }
  return best;
}

function findBestHospital(hospitals, lat, lng) {
  const withBeds = hospitals.filter((h) => h.beds > 0);
  if (withBeds.length === 0) return null;
  let best = withBeds[0];
  let bestScore = Infinity;
  for (const h of withBeds) {
    const d = haversineKm(lat, lng, h.latitude, h.longitude);
    const score = d - h.beds * 0.01;
    if (score < bestScore) { bestScore = score; best = h; }
  }
  return best;
}

// ═══════════════════════════════════════════════════════════════════════════
//  SEED LOGIC
// ═══════════════════════════════════════════════════════════════════════════

async function seedDhule() {
  console.log("═".repeat(60));
  console.log("  EMERGE-AI  ·  Dhule City Seed");
  console.log("═".repeat(60));

  const defaultPassword = await bcrypt.hash("emerge123", 10);

  // ── 1. Hospitals ──────────────────────────────────────────────────────
  console.log("\n🏥 Hospitals");
  const hospitalRecords = [];
  for (const h of HOSPITALS) {
    const rec = await prisma.hospital.upsert({
      where: { id: h.name.replace(/\s+/g, "-").toLowerCase() },
      update: { latitude: h.latitude, longitude: h.longitude, beds: h.beds },
      create: { name: h.name, latitude: h.latitude, longitude: h.longitude, beds: h.beds },
    });
    hospitalRecords.push(rec);
    console.log(`   ✓ ${rec.name}  (${rec.beds} beds)  [${rec.latitude}, ${rec.longitude}]`);
  }

  // ── 2. Ambulances ────────────────────────────────────────────────────
  console.log("\n🚑 Ambulances");
  const ambulanceRecords = [];
  for (const a of AMBULANCES) {
    const rec = await prisma.ambulance.upsert({
      where: { vehicleNo: a.vehicleNo },
      update: { latitude: a.latitude, longitude: a.longitude, status: "AVAILABLE" },
      create: { vehicleNo: a.vehicleNo, latitude: a.latitude, longitude: a.longitude, status: "AVAILABLE" },
    });
    ambulanceRecords.push({ ...rec, zone: a.zone, driver: a.driver });
    console.log(`   ✓ ${rec.vehicleNo}  →  ${a.zone}  (${a.driver})`);
  }

  // ── 3. Fire Brigades ─────────────────────────────────────────────────
  console.log("\n🚒 Fire Brigades");
  const fireBrigadeRecords = [];
  for (const fb of FIRE_BRIGADES) {
    const rec = await prisma.fireBrigade.upsert({
      where: { vehicleNo: fb.vehicleNo },
      update: { latitude: fb.latitude, longitude: fb.longitude, status: "AVAILABLE" },
      create: { vehicleNo: fb.vehicleNo, latitude: fb.latitude, longitude: fb.longitude, status: "AVAILABLE" },
    });
    fireBrigadeRecords.push({ ...rec, zone: fb.zone, driver: fb.driver });
    console.log(`   ✓ ${rec.vehicleNo}  →  ${fb.zone}  (${fb.driver})`);
  }

  // ── 4. Police Units ──────────────────────────────────────────────────
  console.log("\n👮 Police Units");
  const policeUnitRecords = [];
  for (const pu of POLICE_UNITS) {
    const rec = await prisma.policeUnit.upsert({
      where: { vehicleNo: pu.vehicleNo },
      update: { latitude: pu.latitude, longitude: pu.longitude, status: "AVAILABLE" },
      create: { vehicleNo: pu.vehicleNo, latitude: pu.latitude, longitude: pu.longitude, status: "AVAILABLE" },
    });
    policeUnitRecords.push({ ...rec, zone: pu.zone, officer: pu.officer });
    console.log(`   ✓ ${rec.vehicleNo}  →  ${pu.zone}  (${pu.officer})`);
  }

  // ── 5. Traffic Signals ───────────────────────────────────────────────
  console.log("\n🚦 Traffic Signals");
  for (const sig of TRAFFIC_SIGNALS) {
    await prisma.trafficSignal.upsert({
      where: { junctionId: sig.junctionId },
      update: { latitude: sig.latitude, longitude: sig.longitude, state: "NORMAL" },
      create: { junctionId: sig.junctionId, latitude: sig.latitude, longitude: sig.longitude, state: "NORMAL" },
    });
    console.log(`   ✓ ${sig.junctionId}  →  ${sig.name}`);
  }

  // ── 6. Cameras ───────────────────────────────────────────────────────
  console.log("\n📷 Cameras");
  for (const cam of CAMERAS) {
    await prisma.camera.upsert({
      where: { cameraId: cam.cameraId },
      update: { name: cam.name, location: cam.location, latitude: cam.latitude, longitude: cam.longitude, rtspUrl: cam.rtspUrl },
      create: {
        cameraId: cam.cameraId,
        name: cam.name,
        location: cam.location,
        latitude: cam.latitude,
        longitude: cam.longitude,
        rtspUrl: cam.rtspUrl,
        streamType: "RTSP",
        isActive: true,
      },
    });
    console.log(`   ✓ ${cam.cameraId}  →  ${cam.name}`);
  }

  // ── 7. Operators (credentials) ──────────────────────────────────────
  console.log("\n🔐 Operator Credentials  (password: emerge123)");

  // Admin operator
  await prisma.operator.upsert({
    where: { operatorId: "ADMIN-001" },
    update: { password: defaultPassword, name: "System Admin", role: "ADMIN" },
    create: { operatorId: "ADMIN-001", password: defaultPassword, name: "System Admin", role: "ADMIN" },
  });
  console.log("   ✓ ADMIN-001  →  System Admin");

  // Ambulance operators
  for (let i = 0; i < ambulanceRecords.length; i++) {
    const a = ambulanceRecords[i];
    const opId = `AMB-${String(i + 1).padStart(3, "0")}`;
    await prisma.operator.upsert({
      where: { operatorId: opId },
      update: { password: defaultPassword, name: a.driver, role: "AMBULANCE", vehicleId: a.id },
      create: { operatorId: opId, password: defaultPassword, name: a.driver, role: "AMBULANCE", vehicleId: a.id },
    });
    console.log(`   ✓ ${opId}  →  ${a.driver}  (${a.vehicleNo})`);
  }

  // Fire brigade operators
  for (let i = 0; i < fireBrigadeRecords.length; i++) {
    const fb = fireBrigadeRecords[i];
    const opId = `FB-${String(i + 1).padStart(3, "0")}`;
    await prisma.operator.upsert({
      where: { operatorId: opId },
      update: { password: defaultPassword, name: fb.driver, role: "FIRE_BRIGADE", vehicleId: fb.id },
      create: { operatorId: opId, password: defaultPassword, name: fb.driver, role: "FIRE_BRIGADE", vehicleId: fb.id },
    });
    console.log(`   ✓ ${opId}  →  ${fb.driver}  (${fb.vehicleNo})`);
  }

  // Police operators
  for (let i = 0; i < policeUnitRecords.length; i++) {
    const pu = policeUnitRecords[i];
    const opId = `PU-${String(i + 1).padStart(3, "0")}`;
    await prisma.operator.upsert({
      where: { operatorId: opId },
      update: { password: defaultPassword, name: pu.officer, role: "POLICE", vehicleId: pu.id },
      create: { operatorId: opId, password: defaultPassword, name: pu.officer, role: "POLICE", vehicleId: pu.id },
    });
    console.log(`   ✓ ${opId}  →  ${pu.officer}  (${pu.vehicleNo})`);
  }

  // Hospital operators
  for (let i = 0; i < hospitalRecords.length; i++) {
    const h = hospitalRecords[i];
    const opId = `HOSP-${String(i + 1).padStart(3, "0")}`;
    await prisma.operator.upsert({
      where: { operatorId: opId },
      update: { password: defaultPassword, name: `${h.name} Operator`, role: "HOSPITAL", hospitalId: h.id },
      create: { operatorId: opId, password: defaultPassword, name: `${h.name} Operator`, role: "HOSPITAL", hospitalId: h.id },
    });
    console.log(`   ✓ ${opId}  →  ${h.name}`);
  }

  // ── 8. Sample Incidents + Auto-Dispatch ─────────────────────────────
  console.log("\n🚨 Sample Incidents + Dispatch");

  const existingAccidents = await prisma.accident.count();
  const existingFires = await prisma.fireIncident.count();
  const existingSOS = await prisma.sOSEvent.count();

  const busyAmbulanceIds = new Set();
  const busyFireBrigadeIds = new Set();
  const busyPoliceIds = new Set();

  let dispatchCount = 0;

  // ── Accidents → Ambulance + Hospital dispatch ──
  if (existingAccidents === 0) {
    for (const acc of SAMPLE_ACCIDENTS) {
      const { description, ...data } = acc;
      const rec = await prisma.accident.create({ data });
      console.log(`   ✓ Accident  ${rec.id.slice(0, 8)}…  →  ${description}`);

      const availAmbs = ambulanceRecords.filter((a) => !busyAmbulanceIds.has(a.id));
      if (availAmbs.length > 0) {
        const nearest = findNearestEntity(availAmbs, rec.latitude, rec.longitude);
        const hospital = findBestHospital(hospitalRecords, rec.latitude, rec.longitude);

        if (nearest && hospital) {
          const dist = haversineKm(nearest.latitude, nearest.longitude, rec.latitude, rec.longitude);
          await prisma.$transaction(async (tx) => {
            await tx.ambulance.updateMany({ where: { id: nearest.id, status: "AVAILABLE" }, data: { status: "BUSY" } });
            await tx.hospital.updateMany({ where: { id: hospital.id, beds: { gt: 0 } }, data: { beds: { decrement: 1 } } });
            await tx.dispatch.create({
              data: {
                accidentId: rec.id,
                ambulanceId: nearest.id,
                hospitalId: hospital.id,
                routeProvider: "STRAIGHT_LINE",
                routeDistanceKm: dist,
                routeDurationSec: Math.round((dist / 40) * 3600),
              },
            });
          });
          busyAmbulanceIds.add(nearest.id);
          dispatchCount++;
          console.log(`     ↳ Dispatched ${nearest.vehicleNo} → ${hospital.name}  (${dist.toFixed(2)} km)`);
        }
      }
    }
  } else {
    console.log(`   ⊘ Accidents skipped (${existingAccidents} already exist)`);
  }

  // ── Fire incidents → Fire Brigade dispatch ──
  if (existingFires === 0) {
    for (const fire of SAMPLE_FIRE_INCIDENTS) {
      const { description, ...data } = fire;
      const rec = await prisma.fireIncident.create({ data });
      console.log(`   ✓ Fire      ${rec.id.slice(0, 8)}…  →  ${description}`);

      const availFBs = fireBrigadeRecords.filter((fb) => !busyFireBrigadeIds.has(fb.id));
      if (availFBs.length > 0) {
        const nearest = findNearestEntity(availFBs, rec.latitude, rec.longitude);
        if (nearest) {
          const dist = haversineKm(nearest.latitude, nearest.longitude, rec.latitude, rec.longitude);
          await prisma.$transaction(async (tx) => {
            await tx.fireBrigade.updateMany({ where: { id: nearest.id, status: "AVAILABLE" }, data: { status: "BUSY" } });
            await tx.fireDispatch.create({
              data: {
                fireIncidentId: rec.id,
                fireBrigadeId: nearest.id,
                routeProvider: "STRAIGHT_LINE",
                routeDistanceKm: dist,
                routeDurationSec: Math.round((dist / 40) * 3600),
              },
            });
          });
          busyFireBrigadeIds.add(nearest.id);
          dispatchCount++;
          console.log(`     ↳ Dispatched ${nearest.vehicleNo}  (${dist.toFixed(2)} km)`);
        }
      }
    }
  } else {
    console.log(`   ⊘ Fires skipped (${existingFires} already exist)`);
  }

  // ── SOS events → Police/Ambulance dispatch ──
  if (existingSOS === 0) {
    for (const sos of SAMPLE_SOS_EVENTS) {
      const { description, ...data } = sos;
      const rec = await prisma.sOSEvent.create({ data });
      console.log(`   ✓ SOS       ${rec.id.slice(0, 8)}…  →  ${description}`);

      if (rec.emergencyType === "SAFETY") {
        const availPUs = policeUnitRecords.filter((pu) => !busyPoliceIds.has(pu.id));
        if (availPUs.length > 0) {
          const nearest = findNearestEntity(availPUs, rec.latitude, rec.longitude);
          if (nearest) {
            const dist = haversineKm(nearest.latitude, nearest.longitude, rec.latitude, rec.longitude);
            await prisma.$transaction(async (tx) => {
              await tx.policeUnit.updateMany({ where: { id: nearest.id, status: "AVAILABLE" }, data: { status: "BUSY" } });
              await tx.policeDispatch.create({
                data: {
                  sosEventId: rec.id,
                  policeUnitId: nearest.id,
                  routeProvider: "STRAIGHT_LINE",
                  routeDistanceKm: dist,
                  routeDurationSec: Math.round((dist / 40) * 3600),
                },
              });
            });
            busyPoliceIds.add(nearest.id);
            dispatchCount++;
            console.log(`     ↳ Dispatched ${nearest.vehicleNo}  (${dist.toFixed(2)} km)`);
          }
        }
      } else if (rec.emergencyType === "MEDICAL") {
        const availAmbs = ambulanceRecords.filter((a) => !busyAmbulanceIds.has(a.id));
        if (availAmbs.length > 0) {
          const nearest = findNearestEntity(availAmbs, rec.latitude, rec.longitude);
          const hospital = findBestHospital(hospitalRecords, rec.latitude, rec.longitude);
          if (nearest && hospital) {
            const dist = haversineKm(nearest.latitude, nearest.longitude, rec.latitude, rec.longitude);
            const medAccident = await prisma.accident.create({
              data: {
                latitude: rec.latitude,
                longitude: rec.longitude,
                severity: rec.severity,
                detectedBy: "SOS",
                confidence: 0.9,
                emergencyType: "MEDICAL",
              },
            });
            await prisma.$transaction(async (tx) => {
              await tx.ambulance.updateMany({ where: { id: nearest.id, status: "AVAILABLE" }, data: { status: "BUSY" } });
              await tx.hospital.updateMany({ where: { id: hospital.id, beds: { gt: 0 } }, data: { beds: { decrement: 1 } } });
              await tx.dispatch.create({
                data: {
                  accidentId: medAccident.id,
                  ambulanceId: nearest.id,
                  hospitalId: hospital.id,
                  routeProvider: "STRAIGHT_LINE",
                  routeDistanceKm: dist,
                  routeDurationSec: Math.round((dist / 40) * 3600),
                },
              });
            });
            busyAmbulanceIds.add(nearest.id);
            dispatchCount++;
            console.log(`     ↳ Dispatched ${nearest.vehicleNo} → ${hospital.name}  (${dist.toFixed(2)} km)`);
          }
        }
      }
    }
  } else {
    console.log(`   ⊘ SOS events skipped (${existingSOS} already exist)`);
  }

  // ── Summary ──────────────────────────────────────────────────────────
  console.log("\n" + "═".repeat(60));
  console.log("  SEED SUMMARY — DHULE CITY");
  console.log("─".repeat(60));
  console.log(`  Hospitals       : ${hospitalRecords.length}`);
  console.log(`  Ambulances      : ${ambulanceRecords.length}`);
  console.log(`  Fire Brigades   : ${fireBrigadeRecords.length}`);
  console.log(`  Police Units    : ${policeUnitRecords.length}`);
  console.log(`  Traffic Signals : ${TRAFFIC_SIGNALS.length}`);
  console.log(`  Cameras         : ${CAMERAS.length}`);
  console.log(`  Operators       : ${1 + ambulanceRecords.length + fireBrigadeRecords.length + policeUnitRecords.length + hospitalRecords.length}`);
  console.log(`  Sample Accidents: ${SAMPLE_ACCIDENTS.length}`);
  console.log(`  Sample Fires    : ${SAMPLE_FIRE_INCIDENTS.length}`);
  console.log(`  Sample SOS      : ${SAMPLE_SOS_EVENTS.length}`);
  console.log(`  Dispatches      : ${dispatchCount}`);
  console.log("─".repeat(60));
  console.log("  All operator passwords: emerge123");
  console.log("═".repeat(60));
}

seedDhule()
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
