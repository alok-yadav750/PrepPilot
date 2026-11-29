const express = require('express');
const { body, param } = require('express-validator');
const c = require('../controllers/revisionController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(protect);

const idRule = param('id').isMongoId().withMessage('Invalid revision ID');

router.route('/')
  .get(c.getRevisions)
  .post([
    body('subject').isMongoId().withMessage('Subject is required'),
    body('topic').trim().notEmpty().withMessage('Topic is required'),
    body('studiedOn').optional().isISO8601().withMessage('Invalid date'),
  ], validate, c.createRevision);

router.post('/:id/complete', [idRule], validate, c.completeRevision);
router.post('/:id/postpone', [idRule, body('days').optional().isInt({ min: 1, max: 30 }).withMessage('Days must be 1 to 30')], validate, c.postponeRevision);
router.delete('/:id', [idRule], validate, c.deleteRevision);

module.exports = router;
