const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { prisma } = require('../../config/prisma');
const { env } = require('../../config/env');
const { AppError } = require('../../errors/AppError');

async function login(email, password) {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    throw new AppError('Invalid credentials', 401);
  }

  if (user.status === 'INACTIVE') {
    throw new AppError('User account is inactive', 403);
  }

  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn,
    }
  );

  const { passwordHash, ...safeUser } = user;

  return {
    token,
    user: safeUser,
  };
}

module.exports = { login };