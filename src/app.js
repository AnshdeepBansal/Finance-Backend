const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { env } = require('./config/env');
const { AppError } = require('./errors/AppError');
const { errorHandler } = require('./middleware/errorHandler');
const { authRouter } = require('./modules/auth/auth.routes');
const { userRouter } = require('./modules/users/user.routes');
const { recordRouter } = require('./modules/records/record.routes');
const { dashboardRouter } = require('./modules/dashboard/dashboard.routes');

const app = express();

const allowedOrigins =
  env.nodeEnv === 'development' ? ['http://localhost:5173'] : [env.corsOrigin];

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Not allowed by CORS'));
    },
  })
);
app.use(morgan('dev'));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      status: 'ok',
    },
  });
});

app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/records', recordRouter);
app.use('/api/dashboard', dashboardRouter);

app.use((req, res, next) => {
  next(new AppError(`Route ${req.method} ${req.path} not found`, 404));
});

app.use(errorHandler);

module.exports = { app };