const { Router } = require('express');

const { asyncHandler } = require('../../middleware/asyncHandler');
const { authenticate } = require('../../middleware/authenticate');
const { authorize } = require('../../middleware/authorize');
const { validate } = require('../../middleware/validate');
const { AppError } = require('../../errors/AppError');
const {
	createUserSchema,
	updateUserSchema,
	updateRoleSchema,
} = require('./user.schema');
const {
	listUsersController,
	getUserByIdController,
	createUserController,
	updateUserController,
	updateRoleController,
	deactivateUserController,
} = require('./user.controller');

const userRouter = Router();

function allowSelfOrAdmin(req, res, next) {
	if (req.user.role === 'ADMIN' || req.user.id === req.params.id) {
		return next();
	}

	throw new AppError('Insufficient permissions', 403);
}

userRouter.use(authenticate);

userRouter.get('/', authorize('ADMIN'), asyncHandler(listUsersController));
userRouter.post('/', authorize('ADMIN'), validate(createUserSchema), asyncHandler(createUserController));
userRouter.get('/:id', allowSelfOrAdmin, asyncHandler(getUserByIdController));
userRouter.patch('/:id', authorize('ADMIN'), validate(updateUserSchema), asyncHandler(updateUserController));
userRouter.delete('/:id', authorize('ADMIN'), asyncHandler(deactivateUserController));
userRouter.patch('/:id/role', authorize('ADMIN'), validate(updateRoleSchema), asyncHandler(updateRoleController));

module.exports = { userRouter };