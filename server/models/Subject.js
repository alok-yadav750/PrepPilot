const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  completed: { type: Boolean, default: false },
});

const subjectSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Subject name is required'], trim: true, maxlength: 80 },
    color: { type: String, default: '#6366f1' },
    topics: [topicSchema],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Completion percentage = completed topics / total topics
// NOTE: Jab subject ko populate('subject', 'name color') se load karte hain to 'topics'
// field aata hi nahi. Tab percentage nikalna possible nahi, isliye us case mein skip karte hain.
subjectSchema.virtual('completionPercent').get(function () {
  if (!this.isSelected('topics')) return undefined;
  if (!this.topics.length) return 0;
  const done = this.topics.filter((t) => t.completed).length;
  return Math.round((done / this.topics.length) * 100);
});

module.exports = mongoose.model('Subject', subjectSchema);
