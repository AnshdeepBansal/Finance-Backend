const dotenv = require('dotenv');

dotenv.config();

function requiredString(name) {
  const value = process.env[name];

  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value.trim();
}

function validatePort(value) {
  const port = Number(value);

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('PORT must be a positive integer');
  }

  return port;
}

const nodeEnv = (process.env.NODE_ENV || 'development').trim();

if (!['development', 'test', 'production'].includes(nodeEnv)) {
  throw new Error('NODE_ENV must be one of development, test, or production');
}

const jwtSecret = requiredString('JWT_SECRET');

if (jwtSecret === 'change-this-to-a-long-random-secret') {
  throw new Error('JWT_SECRET must be changed from the placeholder value');
}

const env = Object.freeze({
  port: validatePort(requiredString('PORT')),
  databaseUrl: requiredString('DATABASE_URL'),
  jwtSecret,
  jwtExpiresIn: requiredString('JWT_EXPIRES_IN'),
  nodeEnv,
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173').trim(),
});

module.exports = { env };