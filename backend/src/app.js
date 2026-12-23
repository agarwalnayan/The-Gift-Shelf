import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import sitemapRoutes from './routes/sitemapRoutes.js';
import catalogMasterRoutes from "./routes/catalogMasterRoutes.js";

const app = express();

// Behind Render/Vercel/nginx the client IP arrives in X-Forwarded-For.
// Without this, express-rate-limit keys every visitor by the proxy IP
// (one shared quota for the whole site) and logs validation errors.
app.set('trust proxy', 1);

const corsOrigins = [env.clientUrl, env.adminUrl, env.accountsUrl];
if (env.nodeEnv === 'development') {
  corsOrigins.push(
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://localhost:5176',
    'http://localhost:5177',
    'http://localhost:5178',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
    'http://127.0.0.1:5175',
    'http://127.0.0.1:5176',
    'http://127.0.0.1:5177',
    'http://127.0.0.1:5178'
  );
}

app.use(helmet());
app.use(
  cors({
    origin: corsOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'tgs-backend' });
});

app.use('/', sitemapRoutes);

app.use("/api/v1/catalog-masters", catalogMasterRoutes);

app.use('/api/v1', apiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
