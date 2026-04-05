const { ZodError } = require('zod');
const { AppError } = require('../errors/AppError');

function formatZodErrors(error) {
  return error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));
}

function validate(schema) {
  return function validateRequest(req, res, next) {
    try {
      const parsedBody = schema.parse(req.body);
      req.body = parsedBody;
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        const appError = new AppError('Validation failed', 422);
        appError.errors = formatZodErrors(error);
        return next(appError);
      }

      return next(error);
    }
  };
}

module.exports = { validate };