const mongoose = require('mongoose');

const OUTREACH_STATUSES = [
  'Draft',
  'Ready to Send',
  'Test Sent',
  'Sent',
  'Replied',
  'Follow-up',
  'Closed',
];

const outreachSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    founderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Founder',
      required: true,
    },
    subject: {
      type: String,
      required: [true, 'Email subject is required'],
      trim: true,
    },
    emailBody: {
      type: String,
      required: [true, 'Email body is required'],
    },
    status: {
      type: String,
      enum: OUTREACH_STATUSES,
      default: 'Draft',
    },
    generationMethod: {
      type: String,
      enum: ['ollama', 'template', 'manual'],
      default: 'template',
    },
    modelUsed: {
      type: String,
      default: '',
      trim: true,
    },
    sentAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

outreachSchema.index({ userId: 1, status: 1 });
outreachSchema.index({ userId: 1, createdAt: -1 });
outreachSchema.index({ userId: 1, founderId: 1 });

module.exports = mongoose.model('Outreach', outreachSchema);
module.exports.OUTREACH_STATUSES = OUTREACH_STATUSES;
