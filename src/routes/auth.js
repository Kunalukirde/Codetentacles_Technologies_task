import express from 'express';
import RefreshToken from '../models/RefreshToken.js';
import { rotateRefreshToken, revokeRefreshToken, signAccessToken } from '../utils_auth.js';

const router = express.Router();

router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ message: 'refreshToken required' });
    const doc = await RefreshToken.findOne({ token: refreshToken, revoked: false });
    if (!doc || doc.expiresAt < new Date()) return res.status(401).json({ message: 'Invalid refresh token' });
    const newAccessToken = signAccessToken({ id: doc.user, role: doc.role });
    const rotated = await rotateRefreshToken(refreshToken);
    res.json({ accessToken: newAccessToken, refreshToken: rotated.token });
  } catch (err) { next(err); }
});

router.post('/logout', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) await revokeRefreshToken(refreshToken);
    res.json({ message: 'Logged out' });
  } catch (err) { next(err); }
});

export default router;
