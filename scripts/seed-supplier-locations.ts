/**
 * Script to populate supplier location data
 *
 * This script updates existing suppliers with city, state, pincode, and coordinates
 * and creates ServiceableAreas for each supplier.
 *
 * Run with: npx tsx scripts/seed-supplier-locations.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Sample location data for Maharashtra cities
const locationData = {
  Nagpur: {
    state: "Maharashtra",
    pincode: "440001",
    latitude: 21.1458,
    longitude: 79.0882,
    serviceablePincodes: ["440001", "440010", "440012", "440013", "440022", "440024"],
  },
  Mumbai: {
    state: "Maharashtra",
    pincode: "400001",
    latitude: 19.0760,
    longitude: 72.8777,
    serviceablePincodes: ["400001", "400002", "400011", "400012", "400051", "400052"],
  },
  Pune: {
    state: "Maharashtra",
    pincode: "411001",
    latitude: 18.5204,
    longitude: 73.8567,
    serviceablePincodes: ["411001", "411002", "411003", "411004", "411005", "411006"],
  },
  Nashik: {
    state: "Maharashtra",
    pincode: "422001",
    latitude: 19.9975,
    longitude: 73.7898,
    serviceablePincodes: ["422001", "422002", "422003", "422004", "422005", "422006"],
  },
  Amravati: {
    state: "Maharashtra",
    pincode: "444601",
    latitude: 20.9333,
    longitude: 77.7500,
    serviceablePincodes: ["444601", "444602", "444603", "444604", "444605", "444606"],
  },
  Aurangabad: {
    state: "Maharashtra",
    pincode: "431001",
    latitude: 19.8762,
    longitude: 75.3433,
    serviceablePincodes: ["431001", "431002", "431003", "431004", "431005", "431006"],
  },
};

async function main() {
  console.log("🌍 Starting supplier location data seeding...\n");

  try {
    // Get all existing suppliers
    const suppliers = await prisma.supplier.findMany({
      select: {
        id: true,
        businessName: true,
        city: true,
        state: true,
        pincode: true,
      },
    });

    console.log(`Found ${suppliers.length} suppliers in database\n`);

    if (suppliers.length === 0) {
      console.log("⚠️  No suppliers found. Please create suppliers first.");
      return;
    }

    const cities = Object.keys(locationData);
    let updatedCount = 0;
    let serviceableAreasCreated = 0;

    for (let i = 0; i < suppliers.length; i++) {
      const supplier = suppliers[i];

      // Assign city in round-robin fashion
      const city = cities[i % cities.length];
      const location = locationData[city as keyof typeof locationData];

      console.log(`📍 Updating ${supplier.businessName}...`);
      console.log(`   Assigning to: ${city}, ${location.state} - ${location.pincode}`);

      // Update supplier with location data
      await prisma.supplier.update({
        where: { id: supplier.id },
        data: {
          city: city,
          state: location.state,
          pincode: location.pincode,
          latitude: location.latitude,
          longitude: location.longitude,
          deliveryRadius: 10, // 10 km default delivery radius
        },
      });

      updatedCount++;

      // Create ServiceableAreas for this supplier
      console.log(`   Creating ${location.serviceablePincodes.length} serviceable areas...`);

      for (const pincode of location.serviceablePincodes) {
        await prisma.serviceableArea.upsert({
          where: {
            supplierId_pincode: {
              supplierId: supplier.id,
              pincode: pincode,
            },
          },
          update: {
            isActive: true,
          },
          create: {
            supplierId: supplier.id,
            city: city,
            pincode: pincode,
            isActive: true,
          },
        });
        serviceableAreasCreated++;
      }

      console.log(`   ✅ Updated successfully\n`);
    }

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ Supplier location seeding completed!");
    console.log(`   Suppliers updated: ${updatedCount}`);
    console.log(`   Serviceable areas created: ${serviceableAreasCreated}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    console.log("📊 Location Distribution:");
    const distribution = await prisma.supplier.groupBy({
      by: ["city"],
      _count: {
        city: true,
      },
    });

    distribution.forEach((item) => {
      console.log(`   ${item.city}: ${item._count.city} supplier(s)`);
    });

  } catch (error) {
    console.error("❌ Error seeding supplier locations:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .then(() => {
    console.log("\n✨ Script completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Script failed:", error);
    process.exit(1);
  });
