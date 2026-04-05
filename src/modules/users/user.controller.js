const {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  updateRole,
  deactivateUser,
} = require('./user.service');

async function listUsersController(req, res) {
  const users = await listUsers();

  return res.status(200).json({
    status: 'success',
    data: users,
  });
}

async function getUserByIdController(req, res) {
  const user = await getUserById(req.params.id);

  return res.status(200).json({
    status: 'success',
    data: user,
  });
}

async function createUserController(req, res) {
  const user = await createUser(req.body);

  return res.status(201).json({
    status: 'success',
    data: user,
  });
}

async function updateUserController(req, res) {
  const user = await updateUser(req.params.id, req.body);

  return res.status(200).json({
    status: 'success',
    data: user,
  });
}

async function updateRoleController(req, res) {
  const user = await updateRole(req.params.id, req.body.role);

  return res.status(200).json({
    status: 'success',
    data: user,
  });
}

async function deactivateUserController(req, res) {
  const user = await deactivateUser(req.params.id, req.user.id);

  return res.status(200).json({
    status: 'success',
    data: user,
  });
}

module.exports = {
  listUsersController,
  getUserByIdController,
  createUserController,
  updateUserController,
  updateRoleController,
  deactivateUserController,
};