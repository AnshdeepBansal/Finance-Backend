const { Prisma } = require('@prisma/client');

const { prisma } = require('../../config/prisma');

function buildDateWhere(filters = {}) {
  const where = {
    deletedAt: null,
  };

  if (filters.startDate || filters.endDate) {
    where.date = {};

    if (filters.startDate) {
      where.date.gte = filters.startDate;
    }

    if (filters.endDate) {
      where.date.lte = filters.endDate;
    }
  }

  return where;
}

async function getSummary(filters = {}) {
  const where = buildDateWhere(filters);

  const [incomeAggregate, expenseAggregate, recordCount] = await Promise.all([
    prisma.financialRecord.aggregate({
      where: { ...where, type: 'INCOME' },
      _sum: { amount: true },
    }),
    prisma.financialRecord.aggregate({
      where: { ...where, type: 'EXPENSE' },
      _sum: { amount: true },
    }),
    prisma.financialRecord.count({ where }),
  ]);

  const totalIncome = Number(incomeAggregate._sum.amount || 0);
  const totalExpenses = Number(expenseAggregate._sum.amount || 0);

  return {
    totalIncome,
    totalExpenses,
    netBalance: totalIncome - totalExpenses,
    recordCount,
  };
}

async function getCategoryBreakdown(filters = {}) {
  const where = buildDateWhere(filters);

  const results = await prisma.financialRecord.groupBy({
    by: ['category', 'type'],
    where,
    _sum: { amount: true },
    _count: { id: true },
    orderBy: {
      _sum: {
        amount: 'desc',
      },
    },
  });

  return results.map((entry) => ({
    category: entry.category,
    type: entry.type,
    total: Number(entry._sum.amount || 0),
    count: entry._count.id,
  }));
}

async function getMonthlyTrends(filters = {}) {
  const conditions = [Prisma.sql`"deletedAt" IS NULL`];

  if (filters.startDate) {
    conditions.push(Prisma.sql`"date" >= ${filters.startDate}`);
  }

  if (filters.endDate) {
    conditions.push(Prisma.sql`"date" <= ${filters.endDate}`);
  }

  const rows = await prisma.$queryRaw(Prisma.sql`
    SELECT
      strftime('%Y-%m', "date") AS month,
      "type" AS type,
      SUM("amount") AS total
    FROM "FinancialRecord"
    WHERE ${Prisma.join(conditions, Prisma.sql` AND `)}
    GROUP BY month, "type"
    ORDER BY month ASC
  `);

  const monthlyMap = new Map();

  for (const row of rows) {
    const month = row.month;
    const total = Number(row.total || 0);
    const existing = monthlyMap.get(month) || {
      month,
      income: 0,
      expenses: 0,
      net: 0,
    };

    if (row.type === 'INCOME') {
      existing.income = total;
    } else {
      existing.expenses = total;
    }

    existing.net = existing.income - existing.expenses;
    monthlyMap.set(month, existing);
  }

  return Array.from(monthlyMap.values()).sort((left, right) =>
    left.month.localeCompare(right.month)
  );
}

async function getRecentActivity(limit = 10) {
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);

  return prisma.financialRecord.findMany({
    where: {
      deletedAt: null,
    },
    orderBy: { date: 'desc' },
    take: safeLimit,
    select: {
      id: true,
      amount: true,
      type: true,
      category: true,
      date: true,
      notes: true,
      createdAt: true,
      updatedAt: true,
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });
}

async function getCategoryList() {
  const categories = await prisma.financialRecord.groupBy({
    by: ['category'],
    where: {
      deletedAt: null,
    },
    orderBy: {
      category: 'asc',
    },
  });

  return categories.map((entry) => entry.category);
}

module.exports = {
  buildDateWhere,
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getRecentActivity,
  getCategoryList,
};