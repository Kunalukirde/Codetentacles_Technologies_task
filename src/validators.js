import { body, validationResult } from 'express-validator';

export const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation error', errors: errors.array() });
  }
  next();
};

export const adminLoginRules = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

export const createSellerRules = [
  body('name').trim().notEmpty().withMessage('Name required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('mobile').matches(/^[0-9]{7,15}$/).withMessage('Mobile must be 7-15 digits'),
  body('country').notEmpty().withMessage('Country required'),
  body('state').notEmpty().withMessage('State required'),
  body('skills').isArray({ min: 1 }).withMessage('Skills must be a non-empty array'),
  body('password').isStrongPassword({ minLength: 6, minLowercase: 1, minUppercase: 0, minSymbols: 0 }).withMessage('Password must be strong (min 6 chars, include a number)')
];

export const sellerLoginRules = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];
