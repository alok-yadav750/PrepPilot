const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  stage: Number,
  completedAt: { type: Date, default: Date.now },
});

const revisionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    topic: { type: String, required: true, trim: true, maxlength: 100 },
    studiedOn: { type: Date, default: Date.now },
    stage: { type: Number, default: 0 }, // kitni revisions ho chuki hain
    nextRevisionDate: { type: Date, required: true },
    status: { type: String, enum: ['Active', 'Mastered'], default: 'Active' },
    postponeCount: { type: Number, default: 0 },
    history: [historySchema],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

revisionSchema.virtual('isDue').get(function () {
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  return this.status === 'Active' && this.nextRevisionDate <= endOfToday;
});

// 3 ya zyada baar postpone = baar-baar taal raha hai
revisionSchema.virtual('oftenPostponed').get(function () {
  return this.postponeCount >= 3;
});

module.exports = mongoose.model('Revision', revisionSchema);
