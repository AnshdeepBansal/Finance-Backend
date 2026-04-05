const { ZodError } = require('zod');

function formatZodErrors(error) {
  return error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));
}

function errorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid JSON payload',
    });
  }

  if (err.isOperational) {
    const response = {
      status: 'error',
      message: err.message,
    };

    if (err.errors) {
      response.errors = err.errors;
    }

    return res.status(err.statusCode || 500).json(response);
  }

  if (err.code === 'P2002') {
    return res.status(409).json({
      status: 'error',
      message: 'Already exists',
    });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({
      status: 'error',
      message: 'Record not found',
    });
  }

  if (err instanceof ZodError) {
    return res.status(422).json({
      status: 'error',
      message: 'Validation failed',
      errors: formatZodErrors(err),
    });
  }

  if (
    err.name === 'JsonWebTokenError' ||
    err.name === 'TokenExpiredError' ||
    err.name === 'NotBeforeError'
  ) {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid or expired token',
    });
  }

  console.error(err);

  return res.status(500).json({
    status: 'error',
    message: 'Something went wrong',
  });
}

module.exports = { errorHandler };