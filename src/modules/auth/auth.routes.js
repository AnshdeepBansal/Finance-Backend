const { Router } = require('express');

const { asyncHandler } = require('../../middleware/asyncHandler');
const { validate } = require('../../middleware/validate');
const { loginSchema } = require('./auth.schema');
const { loginController } = require('./auth.controller');

const authRouter = Router();

authRouter.post('/login', validate(loginSchema), asyncHandler(loginController));

module.exports = { authRouter };