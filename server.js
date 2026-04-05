const processExit = (error) => {
  console.error(error);
  process.exit(1);
};

process.on('unhandledRejection', processExit);
process.on('uncaughtException', processExit);

const { app } = require('./src/app');
const { env } = require('./src/config/env');

app.listen(env.port, () => {
  console.log(`Server is listening on port ${env.port}`);
});