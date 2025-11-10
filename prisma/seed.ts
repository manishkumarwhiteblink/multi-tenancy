import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create White Blink tenant
  const blinkTenant = await prisma.tenant.upsert({
    where: { subdomain: 'blink' },
    update: {},
    create: {
      name: 'White Blink',
      subdomain: 'blink',
      isActive: true,
      settings: {
        create: {
          primaryColor: '#3b82f6',
          allowSignup: true,
        },
      },
    },
  });

  // Create White Lambda tenant
  const lambdaTenant = await prisma.tenant.upsert({
    where: { subdomain: 'lambda' },
    update: {},
    create: {
      name: 'White Lambda',
      subdomain: 'lambda',
      isActive: true,
      settings: {
        create: {
          primaryColor: '#10b981',
          allowSignup: true,
        },
      },
    },
  });

  // Create sample users for White blink
  const blinkAdminPassword = await bcrypt.hash('password123', 12);
  await prisma.user.upsert({
    where: {
      email_tenantId: {
        email: 'admin@blink.com',
        tenantId: blinkTenant.id,
      },
    },
    update: {},
    create: {
      email: 'admin@blink.com',
      passwordHash: blinkAdminPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: 'owner',
      tenantId: blinkTenant.id,
    },
  });

  // Create sample users for White Lambda
  const lambdaAdminPassword = await bcrypt.hash('password123', 12);
  await prisma.user.upsert({
    where: {
      email_tenantId: {
        email: 'admin@lambda.com',
        tenantId: lambdaTenant.id,
      },
    },
    update: {},
    create: {
      email: 'admin@lambda.com',
      passwordHash: lambdaAdminPassword,
      firstName: 'Jane',
      lastName: 'Smith',
      role: 'owner',
      tenantId: lambdaTenant.id,
    },
  });

  console.log('Database seeded successfully!');
  console.log('\nTest Credentials:');
  console.log('------------------');
  console.log('White Blink (http://blink.localhost:3000)');
  console.log('  Email: admin@blink.com');
  console.log('  Password: password123');
  console.log('\nWhite Lambda (http://lambda.localhost:3000)');
  console.log('  Email: admin@lambda.com');
  console.log('  Password: password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });