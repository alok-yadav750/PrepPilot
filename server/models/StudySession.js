const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    topic: { type: String, trim: true, default: '' },
    // 'planned' = planner se, 'focus' = Focus Mode timer se
    type: { type: String, enum: ['planned', 'focus'], default: 'planned' },
    plannedStart: { type: Date },
    plannedEnd: { type: Date },
    plannedMinutes: { type: Number, min: 0, default: 0 },
    actualMinutes: { type: Number, min: 0, default: 0 },
    status: { type: String, enum: ['Scheduled', 'Completed', 'Missed'], default: 'Scheduled' },
    completedAt: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StudySession', studySessionSchema);
