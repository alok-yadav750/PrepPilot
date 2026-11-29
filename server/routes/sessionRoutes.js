const express = require('express');
const { body, param } = require('express-validator');
const c = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(protect);

const idRule = param('id').isMongoId().withMessage('Invalid session ID');
const fields = [
  body('topic').optional().isLength({ max: 100 }).withMessage('Topic too long'),
  body('type').optional().isIn(['planned', 'focus']).withMessage('Invalid type'),
  body('plannedStart').optional().isISO8601().withMessage('Invalid start time'),
  body('plannedEnd').optional().isISO8601().withMessage('Invalid end time'),
  body('plannedMinutes').optional().isInt({ min: 0 }).withMessage('Invalid planned minutes'),
  body('actualMinutes').optional().isInt({ min: 0 }).withMessage('Invalid actual minutes'),
  body('status').optional().isIn(['Scheduled', 'Completed', 'Missed']).withMessage('Invalid status'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes too long'),
];

router.route('/')
  .get(c.getSessions)
  .post([body('subject').isMongoId().withMessage('Subject is required'), ...fields], validate, c.createSession);

router.route('/:id')
  .put([idRule, body('subject').optional().isMongoId().withMessage('Invalid subject'), ...fields], validate, c.updateSession)
  .delete([idRule], validate, c.deleteSession);

module.exports = router;
