const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    key: { type: String, required: true }, // e.g. FIRST_TASK, STREAK_7
    title: { type: String, required: true },
    description: { type: String, default: '' },
    unlockedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Ek user ko ek achievement sirf ek baar mile
achievementSchema.index({ user: 1, key: 1 }, { unique: true });

module.exports = mongoose.model('Achievement', achievementSchema);
