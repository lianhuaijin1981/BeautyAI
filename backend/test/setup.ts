import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/beautyai_test',
    },
  },
});

// Global test timeout
jest.setTimeout(30000);

beforeAll(async () => {
  // Connect to test database
  await prisma.$connect();
  console.log('✅ Test database connected');
});

afterAll(async () => {
  // Clean up and disconnect
  await prisma.$disconnect();
  console.log('✅ Test database disconnected');
});

beforeEach(async () => {
  // Clean all tables before each test using transaction
  await prisma.$transaction(async (tx) => {
    // Delete in correct order to respect foreign keys
    await tx.appointment.deleteMany({});
    await tx.order.deleteMany({});
    await tx.activity.deleteMany({});
    await tx.coupon.deleteMany({});
    await tx.performance.deleteMany({});
    await tx.attendance.deleteMany({});
    await tx.payroll.deleteMany({});
    await tx.service.deleteMany({});
    await tx.beautician.deleteMany({});
    await tx.customer.deleteMany({});
    await tx.user.deleteMany({});
  });
});

afterEach(async () => {
  // Additional cleanup if needed
});

// Global test utilities
declare global {
  var testPrisma: PrismaClient;
}

global.testPrisma = prisma;

export { prisma };
