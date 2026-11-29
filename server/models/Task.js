const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Task title is required'], trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', default: null },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    dueDate: { type: Date, default: null },
    estimatedMinutes: { type: Number, min: 0, default: 0 },
    actualMinutes: { type: Number, min: 0, default: 0 },
    status: { type: String, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' },
    category: {
      type: String,
      enum: ['Assignment', 'Exam Prep', 'Project', 'Reading', 'Practice', 'Other'],
      default: 'Other',
    },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Overdue = due date nikal chuki hai aur task complete nahi hua
taskSchema.virtual('isOverdue').get(function () {
  return !!this.dueDate && this.status !== 'Completed' && this.dueDate < new Date();
});

module.exports = mongoose.model('Task', taskSchema);
