import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Sample users data
  const usersData = [
    {
      email: 'john.doe@example.com',
      name: 'John Doe',
    },
    {
      email: 'jane.smith@example.com',
      name: 'Jane Smith',
    },
    {
      email: 'alice.johnson@example.com',
      name: 'Alice Johnson',
    },
    {
      email: 'bob.wilson@example.com',
      name: 'Bob Wilson',
    },
    {
      email: 'carol.brown@example.com',
      name: 'Carol Brown',
    },
    {
      email: 'david.davis@example.com',
      name: 'David Davis',
    },
    {
      email: 'eva.miller@example.com',
      name: 'Eva Miller',
    },
    {
      email: 'frank.moore@example.com',
      name: 'Frank Moore',
    },
    {
      email: 'grace.taylor@example.com',
      name: 'Grace Taylor',
    },
    {
      email: 'henry.anderson@example.com',
      name: 'Henry Anderson',
    },
    {
      email: 'test.user@example.com',
      name: null, // Test user without name
    },
  ];

  console.log(`📝 Creating ${usersData.length} sample users...`);

  // Create users one by one to handle potential conflicts gracefully
  let createdCount = 0;
  let skippedCount = 0;

  for (const userData of usersData) {
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email },
      });

      if (existingUser) {
        console.log(`⏭️  User ${userData.email} already exists, skipping...`);
        skippedCount++;
        continue;
      }

      // Create new user
      const user = await prisma.user.create({
        data: userData,
      });

      console.log(`✅ Created user: ${user.email} (ID: ${user.id})`);
      createdCount++;
    } catch (error) {
      console.error(`❌ Failed to create user ${userData.email}:`, error);
      // Continue with next user instead of failing completely
    }
  }

  console.log('🎉 Seeding completed!');
  console.log(`   - Created: ${createdCount} users`);
  console.log(`   - Skipped: ${skippedCount} users (already existed)`);
  console.log(`   - Total users in database: ${await prisma.user.count()}`);
}

main()
  .catch(e => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log('🔌 Database connection closed');
  });
