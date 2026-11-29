const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe, updateMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

router.get('/me', protect, getMe);

router.put(
  '/me',
  protect,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('theme').optional().isIn(['light', 'dark']).withMessage('Theme must be light or dark'),
    body('dailyGoalHours').optional().isFloat({ min: 0.5, max: 16 }).withMessage('Goal must be 0.5 to 16 hours'),
    body('revisionIntervals').optional().isArray({ min: 1 }).withMessage('Intervals must be an array'),
    body('revisionIntervals.*').optional().isInt({ min: 1 }).withMessage('Each interval must be 1 or more days'),
    body('newPassword').optional().isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  validate,
  updateMe
);

module.exports = router;
