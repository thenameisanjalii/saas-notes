const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

// Use DIRECT_URL for seeding to avoid connection pooling issues
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DIRECT_URL || process.env.DATABASE_URL,
    },
  },
});

async function main() {
  try {
    console.log('🌱 Starting database seed...');
    
    // Hash the password
    const hashedPassword = await bcrypt.hash("password", 10);
    console.log('✅ Password hashed successfully');

    // Create exactly 2 tenants as required by assignment: Acme and Globex
    console.log('🏢 Creating tenants...');
    
    const acme = await prisma.tenant.upsert({
      where: { slug: "acme" },
      update: {}, // Don't update plan on re-run
      create: { name: "Acme", slug: "acme", plan: "FREE" }, // Start with FREE
    });
    console.log('✅ Acme tenant created/updated');

    const globex = await prisma.tenant.upsert({
      where: { slug: "globex" },
      update: {}, // Don't update plan on re-run
      create: { name: "Globex", slug: "globex", plan: "FREE" }, // Start with FREE
    });
    console.log('✅ Globex tenant created/updated');

    // Create users with hashed passwords
    console.log('👤 Creating users...');
    
    const users = [
      // Acme tenant users (both admin and member in same tenant)
      {
        email: "admin@acme.test",
        password: hashedPassword,
        role: "ADMIN",
        tenantId: acme.id,
      },
      {
        email: "user@acme.test",
        password: hashedPassword,
        role: "MEMBER",
        tenantId: acme.id, // SAME TENANT as admin
      },
      // Globex tenant users (both admin and member in same tenant)
      {
        email: "admin@globex.test",
        password: hashedPassword,
        role: "ADMIN",
        tenantId: globex.id,
      },
      {
        email: "user@globex.test",
        password: hashedPassword,
        role: "MEMBER",
        tenantId: globex.id, // SAME TENANT as admin
      },
    ];

    for (const userData of users) {
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email }
      });
      
      if (!existingUser) {
        await prisma.user.create({ data: userData });
        console.log(`✅ Created user: ${userData.email}`);
      } else {
        console.log(`⏭️  User already exists: ${userData.email}`);
      }
    }

    console.log("✅ Database seeded successfully with 2 tenants and 4 users!");
    console.log("🔑 Admin logins: admin@acme.test / password and admin@globex.test / password");
    console.log("🔑 Member logins: user@acme.test / password and user@globex.test / password");
    console.log("💡 All tenants start with FREE plan. Admins can upgrade to PRO using the upgrade endpoint.");
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });