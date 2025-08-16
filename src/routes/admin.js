import express from 'express';
import Admin from '../models/Admin.js';
import Seller from '../models/Seller.js';
import { adminLoginRules, createSellerRules, handleValidation } from '../validators.js';
import { auth, authorize } from '../middleware/auth.js';
import { signAccessToken, signRefreshToken } from '../utils_auth.js';

const router = express.Router();

// Admin Login
router.post('/login', adminLoginRules, handleValidation, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(401).json({ message: 'Invalid credentials' });
    const match = await admin.comparePassword(password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    const accessToken = signAccessToken({ id: admin._id, role: 'ADMIN' });
    const refreshToken = await signRefreshToken(admin._id, 'ADMIN');
    res.json({ accessToken, refreshToken, role: 'ADMIN' });
  } catch (err) {
    next(err);
  }
});

// Create Seller (Admin only)
router.post('/sellers', auth, authorize('ADMIN'), createSellerRules, handleValidation, async (req, res, next) => {
  try {
    const { name, email, mobile, country, state, skills, password } = req.body;
    const exists = await Seller.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Seller with this email already exists' });
    const seller = await Seller.create({ name, email, mobile, country, state, skills, password });
    res.status(201).json({ message: 'Seller created', seller: { id: seller._id, email: seller.email } });
  } catch (err) {
    next(err);
  }
});

// List Sellers with pagination (Admin only)
router.get('/sellers', auth, authorize('ADMIN'), async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Seller.find().sort({ createdAt: -1 }).skip(skip).limit(limit).select('-password'),
      Seller.countDocuments()
    ]);

    res.json({ page, limit, total, pages: Math.ceil(total / limit), sellers: items });
  } catch (err) {
    next(err);
  }
});

export default router;
