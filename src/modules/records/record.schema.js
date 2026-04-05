const { z } = require('zod');

const recordTypeValues = ['INCOME', 'EXPENSE'];

const createRecordSchema = z.object({
  amount: z.coerce.number().positive(),
  type: z.enum(recordTypeValues),
  category: z.string().trim().min(1),
  date: z.coerce.date(),
  notes: z.string().optional(),
});

const updateRecordSchema = z
  .object({
    amount: z.coerce.number().positive(),
    type: z.enum(recordTypeValues),
    category: z.string().trim().min(1),
    date: z.coerce.date(),
    notes: z.string().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

const filterSchema = z.object({
  type: z.enum(recordTypeValues).optional(),
  category: z.string().trim().min(1).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

module.exports = {
  createRecordSchema,
  updateRecordSchema,
  filterSchema,
  recordTypeValues,
};