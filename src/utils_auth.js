import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import RefreshToken from './models/RefreshToken.js';

export const signAccessToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
};

export const signRefreshToken = async (userId, role) => {
  const token = crypto.randomBytes(40).toString('hex');
  const expiresAt = new Date(Date.now() + 1000*60*60*24*7); // 7 days
  await RefreshToken.create({ user: userId, role, token, expiresAt });
  return token;
};

export const rotateRefreshToken = async (oldToken) => {
  const doc = await RefreshToken.findOne({ token: oldToken, revoked: false });
  if (!doc || doc.expiresAt < new Date()) throw new Error('Invalid refresh token');
  doc.revoked = true;
  await doc.save();
  const newToken = await signRefreshToken(doc.user, doc.role);
  return { role: doc.role, user: doc.user, token: newToken };
};

export const revokeRefreshToken = async (token) => {
  const doc = await RefreshToken.findOne({ token });
  if (doc) { doc.revoked = true; await doc.save(); }
};
