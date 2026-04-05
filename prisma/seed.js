const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { env } = require('../src/config/env');

const prisma = new PrismaClient();

function monthsAgo(baseDate, months, dayOffset = 0) {
  const date = new Date(baseDate);
  date.setMonth(date.getMonth() - months);
  date.setDate(date.getDate() + dayOffset);
  return date;
}

async function main() {
  await prisma.financialRecord.deleteMany();
  await prisma.user.deleteMany();

  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const analystPasswordHash = await bcrypt.hash('analyst123', 10);
  const viewerPasswordHash = await bcrypt.hash('viewer123', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      passwordHash: adminPasswordHash,
      name: 'Admin User',
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  const analyst = await prisma.user.create({
    data: {
      email: 'analyst@example.com',
      passwordHash: analystPasswordHash,
      name: 'Analyst User',
      role: 'ANALYST',
      status: 'ACTIVE',
    },
  });

  const viewer = await prisma.user.create({
    data: {
      email: 'viewer@example.com',
      passwordHash: viewerPasswordHash,
      name: 'Viewer User',
      role: 'VIEWER',
      status: 'ACTIVE',
    },
  });

  const baseDate = new Date();
  const users = [admin, analyst, viewer];
  const records = [
    { userId: admin.id, amount: 9200, type: 'INCOME', category: 'salary', date: monthsAgo(baseDate, 0, -6), notes: 'Monthly salary' },
    { userId: analyst.id, amount: 1850, type: 'INCOME', category: 'freelance', date: monthsAgo(baseDate, 0, -18), notes: 'Design project' },
    { userId: admin.id, amount: 1450, type: 'EXPENSE', category: 'rent', date: monthsAgo(baseDate, 0, -12), notes: 'Apartment rent' },
    { userId: viewer.id, amount: 420, type: 'EXPENSE', category: 'groceries', date: monthsAgo(baseDate, 1, -4), notes: 'Weekly groceries' },
    { userId: admin.id, amount: 210, type: 'EXPENSE', category: 'utilities', date: monthsAgo(baseDate, 1, -9), notes: 'Electricity bill' },
    { userId: analyst.id, amount: 120, type: 'EXPENSE', category: 'transport', date: monthsAgo(baseDate, 1, -15), notes: 'Ride sharing' },
    { userId: viewer.id, amount: 600, type: 'EXPENSE', category: 'entertainment', date: monthsAgo(baseDate, 2, -3), notes: 'Concert tickets' },
    { userId: admin.id, amount: 3200, type: 'INCOME', category: 'investment', date: monthsAgo(baseDate, 2, -11), notes: 'Dividend payout' },
    { userId: analyst.id, amount: 95, type: 'EXPENSE', category: 'healthcare', date: monthsAgo(baseDate, 2, -19), notes: 'Pharmacy' },
    { userId: viewer.id, amount: 8800, type: 'INCOME', category: 'salary', date: monthsAgo(baseDate, 3, -7), notes: 'Bonus month salary' },
    { userId: admin.id, amount: 500, type: 'EXPENSE', category: 'rent', date: monthsAgo(baseDate, 3, -13), notes: 'Storage rent' },
    { userId: analyst.id, amount: 760, type: 'INCOME', category: 'freelance', date: monthsAgo(baseDate, 4, -8), notes: 'Consulting' },
    { userId: viewer.id, amount: 250, type: 'EXPENSE', category: 'groceries', date: monthsAgo(baseDate, 4, -16), notes: 'Bulk groceries' },
    { userId: admin.id, amount: 180, type: 'EXPENSE', category: 'utilities', date: monthsAgo(baseDate, 5, -5), notes: 'Internet bill' },
    { userId: analyst.id, amount: 1400, type: 'INCOME', category: 'investment', date: monthsAgo(baseDate, 5, -14), notes: 'Portfolio gains' },
  ];

  await prisma.financialRecord.createMany({
    data: records.map((record) => ({
      ...record,
      date: record.date,
    })),
  });

  console.log('Seed completed successfully');
  console.log({
    users: users.map((user) => user.email),
    records: records.length,
    database: env.databaseUrl,
  });
}

main()
  .catch((error) => {
    console.error('Seed failed');
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
