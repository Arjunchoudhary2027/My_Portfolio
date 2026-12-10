import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import morgan from 'morgan';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { robots, sitemap } from './controllers/contentController.js';
import { notFound, errorHandler } from './middleware/error.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { LOCAL_DIR } from './services/uploadService.js';

const app = express();
app.set('trust proxy', 1); // Render sits behind a proxy

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || env.clientUrls.includes(origin)) return cb(null, true);
      cb(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  })
);
if (!env.isProd) app.use(morgan('dev'));
app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());
app.use(mongoSanitize()); // blocks $ and . operators in input (NoSQL injection)

app.get('/robots.txt', robots);
app.get('/sitemap.xml', sitemap);
app.use('/uploads', express.static(LOCAL_DIR, { maxAge: '7d' }));
app.use('/api', apiLimiter, routes);

app.use(notFound);
app.use(errorHandler);

export default app;
