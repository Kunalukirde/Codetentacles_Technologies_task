import express from 'express';
import Seller from '../models/Seller.js';
import Product from '../models/Product.js';
import { sellerLoginRules, handleValidation } from '../validators.js';
import { auth, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { signAccessToken, signRefreshToken } from '../utils_auth.js';

const router = express.Router();

// Seller Login
router.post('/login', sellerLoginRules, handleValidation, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const seller = await Seller.findOne({ email });
    if (!seller) return res.status(401).json({ message: 'Invalid credentials' });
    const match = await seller.comparePassword(password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    const accessToken = signAccessToken({ id: seller._id, role: 'SELLER' });
    const refreshToken = await signRefreshToken(seller._id, 'SELLER');
    res.json({ accessToken, refreshToken, role: 'SELLER' });
  } catch (err) {
    next(err);
  }
});

// Add Product (Seller only) with multipart images
router.post('/products', auth, authorize('SELLER'), upload.array('images', 20), async (req, res, next) => {
  try {
    const { name, description } = req.body;
    let brands = req.body.brands;
    try { if (typeof brands === 'string') brands = JSON.parse(brands); } catch (e) {}
    if (!name) return res.status(400).json({ message: 'Validation error', errors: [{ msg: 'Product name required', param: 'name' }] });
    if (!Array.isArray(brands) || brands.length === 0) {
      return res.status(400).json({ message: 'Validation error', errors: [{ msg: 'At least one brand is required', param: 'brands' }] });
    }
    const files = req.files || [];
    const mapped = brands.map((b, idx) => ({
      name: b.name,
      detail: b.detail || '',
      image: b.image || (files[idx] ? `/uploads/${files[idx].filename}` : ''),
      price: Number(b.price)
    }));
    const product = await Product.create({ seller: req.user.id, name, description: description || '', brands: mapped });
    res.status(201).json({ message: 'Product created', product });
  } catch (err) {
    next(err);
  }
});

// List own products with pagination
router.get('/products', auth, authorize('SELLER'), async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;
    const filter = { seller: req.user.id };
    const [items, total] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Product.countDocuments(filter)
    ]);
    res.json({ page, limit, total, pages: Math.ceil(total / limit), products: items });
  } catch (err) {
    next(err);
  }
});

// Delete own product
router.delete('/products/:id', auth, authorize('SELLER'), async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (String(product.seller) !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own product' });
    }
    await product.deleteOne();
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
