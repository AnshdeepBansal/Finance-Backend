const { prisma } = require('../../config/prisma');
const { AppError } = require('../../errors/AppError');
const { paginate } = require('../../utils/pagination');

function buildRecordWhere(filters = {}) {
  const where = {
    deletedAt: null,
  };

  if (filters.type) {
    where.type = filters.type;
  }

  if (filters.category) {
    where.category = filters.category;
  }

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

async function getRecords(filters = {}) {
  const { skip, take } = paginate(filters.page, filters.limit);
  const where = buildRecordWhere(filters);

  const [data, total] = await Promise.all([
    prisma.financialRecord.findMany({
      where,
      orderBy: { date: 'desc' },
      skip,
      take,
    }),
    prisma.financialRecord.count({ where }),
  ]);

  return {
    data,
    total,
    page: Number(filters.page) || 1,
    limit: Number(filters.limit) || 20,
    totalPages: total === 0 ? 0 : Math.ceil(total / (Number(filters.limit) || 20)),
  };
}

async function getRecordById(id) {
  const record = await prisma.financialRecord.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!record) {
    throw new AppError('Record not found', 404);
  }

  return record;
}

async function createRecord(data, userId) {
  return prisma.financialRecord.create({
    data: {
      userId,
      amount: data.amount,
      type: data.type,
      category: data.category,
      date: data.date,
      notes: data.notes,
    },
  });
}

async function updateRecord(id, data) {
  const record = await prisma.financialRecord.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!record) {
    throw new AppError('Record not found', 404);
  }

  return prisma.financialRecord.update({
    where: { id },
    data,
  });
}

async function deleteRecord(id) {
  const record = await prisma.financialRecord.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!record) {
    throw new AppError('Record not found', 404);
  }

  return prisma.financialRecord.update({
    where: { id },
    data: {
      deletedAt: new Date(),
    },
  });
}

module.exports = {
  getRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
  buildRecordWhere,
};