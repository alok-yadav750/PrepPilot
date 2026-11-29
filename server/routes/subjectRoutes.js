const express = require('express');
const { body, param } = require('express-validator');
const c = require('../controllers/subjectController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(protect); // is file ke saare routes private hain

const idRule = param('id').isMongoId().withMessage('Invalid subject ID');
const colorRule = body('color').optional().matches(/^#[0-9a-fA-F]{6}$/).withMessage('Color must be hex like #6366f1');

router.route('/')
  .get(c.getSubjects)
  .post([body('name').trim().notEmpty().withMessage('Subject name is required'), colorRule], validate, c.createSubject);

router.route('/:id')
  .get([idRule], validate, c.getSubject)
  .put([idRule, body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'), colorRule], validate, c.updateSubject)
  .delete([idRule], validate, c.deleteSubject);

router.post('/:id/topics', [idRule, body('name').trim().notEmpty().withMessage('Topic name is required')], validate, c.addTopic);

router.route('/:id/topics/:topicId')
  .patch([idRule, param('topicId').isMongoId().withMessage('Invalid topic ID'),
    body('name').optional().trim().notEmpty().withMessage('Topic name cannot be empty'),
    body('completed').optional().isBoolean().withMessage('completed must be true or false')], validate, c.updateTopic)
  .delete([idRule, param('topicId').isMongoId().withMessage('Invalid topic ID')], validate, c.deleteTopic);

module.exports = router;
