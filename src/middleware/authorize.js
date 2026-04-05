const { AppError } = require('../errors/AppError');

function authorize(...roles) {
  return function authorizeRequest(req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError('Insufficient permissions', 403);
    }

    return next();
  };
}

module.exports = { authorize };