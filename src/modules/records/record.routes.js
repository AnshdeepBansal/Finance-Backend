const { Router } = require('express');

const { asyncHandler } = require('../../middleware/asyncHandler');
const { authenticate } = require('../../middleware/authenticate');
const { authorize } = require('../../middleware/authorize');
const { validate } = require('../../middleware/validate');
const { createRecordSchema, updateRecordSchema } = require('./record.schema');
const {
	listRecordsController,
	getRecordByIdController,
	createRecordController,
	updateRecordController,
	deleteRecordController,
} = require('./record.controller');

const recordRouter = Router();

recordRouter.use(authenticate);

recordRouter.get('/', authorize('ANALYST', 'ADMIN'), asyncHandler(listRecordsController));
recordRouter.get('/:id', authorize('ANALYST', 'ADMIN'), asyncHandler(getRecordByIdController));
recordRouter.post('/', authorize('ADMIN'), validate(createRecordSchema), asyncHandler(createRecordController));
recordRouter.patch('/:id', authorize('ADMIN'), validate(updateRecordSchema), asyncHandler(updateRecordController));
recordRouter.delete('/:id', authorize('ADMIN'), asyncHandler(deleteRecordController));

module.exports = { recordRouter };