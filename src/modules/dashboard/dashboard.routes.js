const { Router } = require('express');

const { asyncHandler } = require('../../middleware/asyncHandler');
const { authenticate } = require('../../middleware/authenticate');
const { authorize } = require('../../middleware/authorize');
const {
	summaryController,
	categoriesController,
	trendsController,
	recentController,
	categoryListController,
} = require('./dashboard.controller');

const dashboardRouter = Router();

dashboardRouter.use(authenticate);
dashboardRouter.use(authorize('ANALYST', 'ADMIN'));

dashboardRouter.get('/summary', asyncHandler(summaryController));
dashboardRouter.get('/categories', asyncHandler(categoriesController));
dashboardRouter.get('/trends', asyncHandler(trendsController));
dashboardRouter.get('/recent', asyncHandler(recentController));
dashboardRouter.get('/category-list', asyncHandler(categoryListController));

module.exports = { dashboardRouter };