const { z } = require('zod');

const roleValues = ['VIEWER', 'ANALYST', 'ADMIN'];
const statusValues = ['ACTIVE', 'INACTIVE'];

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().trim().min(1),
  role: z.enum(roleValues).optional().default('VIEWER'),
});

const updateUserSchema = z
  .object({
    name: z.string().trim().min(1),
    status: z.enum(statusValues),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

const updateRoleSchema = z.object({
  role: z.enum(roleValues),
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  updateRoleSchema,
  roleValues,
  statusValues,
};