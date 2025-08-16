import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';
import adminRoutes from './routes/admin.js';
import sellerRoutes from './routes/seller.js';
import authRoutes from './routes/auth.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

dotenv.config();
await connectDB();

// Admin seeding on boot
import Admin from './models/Admin.js';
const ensureAdmin = async () => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
  const existing = await Admin.findOne({ email: ADMIN_EMAIL });
  if (!existing) {
    await Admin.create({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    console.log('Seeded default admin:', ADMIN_EMAIL);
  }
};
await ensureAdmin();

const app = express();
app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));

// rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300 });
app.use(limiter);

// static for uploads
app.use('/uploads', express.static('uploads'));

app.get('/', (req, res) => res.json({ status: 'OK', message: 'Marketplace API' }));

app.use('/api/admin', adminRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/auth', authRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
