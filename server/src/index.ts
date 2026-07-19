import 'dotenv/config';
import express from 'express';
import http from 'http';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import morgan from 'morgan';
import path from 'path';
import { Server } from 'socket.io';
import swaggerUi from 'swagger-ui-express';

import auth from './routes/auth.js';
import dashboard from './routes/dashboard.js';
import beneficiaries from './routes/beneficiaries.js';
import operations from './routes/operations.js';
import riskRules from './routes/risk-rules.js';
import pregnancy from './routes/pregnancy.js';
import education from './routes/education.js';
import maps from './routes/maps.js';
import users from './routes/users.js';
import { errorHandler } from './middleware/error.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || '*' } });

app.use(
  (helmet as any)({ crossOriginResourcePolicy: false }),
  cors({ origin: process.env.CLIENT_URL || true, credentials: true }),
  compression(),
  morgan('dev'),
  (rateLimit as any)({ windowMs: 15 * 60 * 1000, limit: 500 }),
  express.json({ limit: '2mb' })
);

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'Care Connect API', time: new Date() }));

app.use('/api/auth', auth);
app.use('/api/dashboard', dashboard);
app.use('/api/beneficiaries', beneficiaries);
app.use('/api/risk-rules', riskRules);
app.use('/api/pregnancy', pregnancy);
app.use('/api/education', education);
app.use('/api/maps', maps);
app.use('/api/users', users);
app.use('/api', operations);

app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup({
    openapi: '3.0.0',
    info: { title: 'Care Connect API', version: '1.0.0', description: 'Smart Anganwadi Monitoring and Decision Support System' },
    paths: {
      '/api/auth/login': { post: { summary: 'Sign in to Care Connect' } },
      '/api/beneficiaries': { get: { summary: 'List beneficiaries' }, post: { summary: 'Create beneficiary' } },
      '/api/dashboard': { get: { summary: 'Dashboard KPIs and statistics' } },
      '/api/risk-rules': { get: { summary: 'Risk Decision Engine rules' } },
      '/api/maps/centres': { get: { summary: 'GIS Anganwadi centers & map data' } }
    }
  })
);

const publicPath = path.resolve('public');
app.use(express.static(publicPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(publicPath, 'index.html'), (err) => {
    if (err) next();
  });
});

app.use(errorHandler);

io.on('connection', (socket) => {
  socket.emit('connected', { message: 'Care Connect live socket connected' });
});

const PORT = Number(process.env.PORT) || 10000;
server.listen(PORT, '0.0.0.0', () => console.log(`Care Connect API listening on 0.0.0.0:${PORT}`));
