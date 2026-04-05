const jwt = require('jsonwebtoken');
const { prisma } = require('../config/prisma');
const { env } = require('../config/env');
const { AppError } = require('../errors/AppError');

async function authenticate(req, res, next) {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    throw new AppError('Invalid or expired token', 401);
  }

  const token = authorizationHeader.slice(7).trim();

  if (!token) {
    throw new AppError('Invalid or expired token', 401);
  }

  let payload;

  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch (error) {
    throw new AppError('Invalid or expired token', 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new AppError('Invalid or expired token', 401);
  }

  if (user.status === 'INACTIVE') {
    throw new AppError('User account is inactive', 403);
  }

  req.user = user;
  return next();
}

module.exports = { authenticate };