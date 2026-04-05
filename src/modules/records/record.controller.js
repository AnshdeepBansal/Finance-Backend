const { AppError } = require('../../errors/AppError');
const { filterSchema, createRecordSchema, updateRecordSchema } = require('./record.schema');
const { getRecords, getRecordById, createRecord, updateRecord, deleteRecord } = require('./record.service');

function parseRecordFilters(query) {
  const parsed = filterSchema.safeParse(query);

  if (!parsed.success) {
    const errors = parsed.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));

    const error = new AppError('Validation failed', 422);
    error.errors = errors;
    throw error;
  }

  return parsed.data;
}

async function listRecordsController(req, res) {
  const filters = parseRecordFilters(req.query);
  const records = await getRecords(filters);

  return res.status(200).json({
    status: 'success',
    data: records,
  });
}

async function getRecordByIdController(req, res) {
  const record = await getRecordById(req.params.id);

  return res.status(200).json({
    status: 'success',
    data: record,
  });
}

async function createRecordController(req, res) {
  const record = await createRecord(req.body, req.user.id);

  return res.status(201).json({
    status: 'success',
    data: record,
  });
}

async function updateRecordController(req, res) {
  const record = await updateRecord(req.params.id, req.body);

  return res.status(200).json({
    status: 'success',
    data: record,
  });
}

async function deleteRecordController(req, res) {
  const record = await deleteRecord(req.params.id);

  return res.status(200).json({
    status: 'success',
    data: record,
  });
}

module.exports = {
  listRecordsController,
  getRecordByIdController,
  createRecordController,
  updateRecordController,
  deleteRecordController,
};