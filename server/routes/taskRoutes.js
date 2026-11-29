const express = require('express');
const { body, param } = require('express-validator');
const c = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(protect);

const idRule = param('id').isMongoId().withMessage('Invalid task ID');

const optionalFields = [
  body('description').optional().isLength({ max: 1000 }).withMessage('Description too long'),
  body('subject').optional({ nullable: true }).isMongoId().withMessage('Invalid subject ID'),
  body('priority').optional().isIn(['High', 'Medium', 'Low']).withMessage('Priority must be High, Medium or Low'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Due date must be a valid date'),
  body('estimatedMinutes').optional().isInt({ min: 0 }).withMessage('Estimated time must be 0 or more'),
  body('actualMinutes').optional().isInt({ min: 0 }).withMessage('Actual time must be 0 or more'),
  body('status').optional().isIn(['Pending', 'In Progress', 'Completed']).withMessage('Invalid status'),
  body('category').optional().isIn(['Assignment', 'Exam Prep', 'Project', 'Reading', 'Practice', 'Other']).withMessage('Invalid category'),
];

router.route('/')
  .get(c.getTasks)
  .post([body('title').trim().notEmpty().withMessage('Task title is required'), ...optionalFields], validate, c.createTask);

router.route('/:id')
  .get([idRule], validate, c.getTask)
  .put([idRule, body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'), ...optionalFields], validate, c.updateTask)
  .delete([idRule], validate, c.deleteTask);

module.exports = router;
