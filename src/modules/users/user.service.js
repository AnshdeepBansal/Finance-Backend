const bcrypt = require('bcryptjs');

const { prisma } = require('../../config/prisma');
const { AppError } = require('../../errors/AppError');

const safeUserSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
};

async function listUsers() {
  return prisma.user.findMany({
    select: safeUserSelect,
    orderBy: { createdAt: 'asc' },
  });
}

async function getUserById(id) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: safeUserSelect,
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
}

async function createUser(data) {
  const passwordHash = await bcrypt.hash(data.password, 10);

  return prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      name: data.name,
      role: data.role || 'VIEWER',
      status: 'ACTIVE',
    },
    select: safeUserSelect,
  });
}

async function updateUser(id, data) {
  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return prisma.user.update({
    where: { id },
    data,
    select: safeUserSelect,
  });
}

async function updateRole(id, role) {
  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return prisma.user.update({
    where: { id },
    data: { role },
    select: safeUserSelect,
  });
}

async function deactivateUser(id, requestingUserId) {
  if (id === requestingUserId) {
    throw new AppError('Cannot deactivate yourself', 403);
  }

  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return prisma.user.update({
    where: { id },
    data: { status: 'INACTIVE' },
    select: safeUserSelect,
  });
}

module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  updateRole,
  deactivateUser,
};