const { z } = require('zod');

const { AppError } = require('../../errors/AppError');
const {
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getRecentActivity,
  getCategoryList,
} = require('./dashboard.service');

const dateFilterSchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

const recentQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

function parseDateFilters(query) {
  const parsed = dateFilterSchema.safeParse(query);

  if (!parsed.success) {
    const error = new AppError('Validation failed', 422);
    error.errors = parsed.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    throw error;
  }

  return parsed.data;
}

function parseRecentQuery(query) {
  const parsed = recentQuerySchema.safeParse(query);

  if (!parsed.success) {
    const error = new AppError('Validation failed', 422);
    error.errors = parsed.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    throw error;
  }

  return parsed.data;
}

async function summaryController(req, res) {
  const filters = parseDateFilters(req.query);
  const summary = await getSummary(filters);

  return res.status(200).json({
    status: 'success',
    data: summary,
  });
}

async function categoriesController(req, res) {
  const filters = parseDateFilters(req.query);
  const breakdown = await getCategoryBreakdown(filters);

  return res.status(200).json({
    status: 'success',
    data: breakdown,
  });
}

async function trendsController(req, res) {
  const filters = parseDateFilters(req.query);
  const trends = await getMonthlyTrends(filters);

  return res.status(200).json({
    status: 'success',
    data: trends,
  });
}

async function recentController(req, res) {
  const { limit } = parseRecentQuery(req.query);
  const recentActivity = await getRecentActivity(limit);

  return res.status(200).json({
    status: 'success',
    data: recentActivity,
  });
}

async function categoryListController(req, res) {
  const categories = await getCategoryList();

  return res.status(200).json({
    status: 'success',
    data: categories,
  });
}

module.exports = {
  summaryController,
  categoriesController,
  trendsController,
  recentController,
  categoryListController,
};