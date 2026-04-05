const { login } = require('./auth.service');

async function loginController(req, res) {
  const { email, password } = req.body;
  const result = await login(email, password);

  return res.status(200).json({
    status: 'success',
    data: result,
  });
}

module.exports = { loginController };