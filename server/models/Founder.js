const mongoose = require('mongoose');

const founderSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Founder full name is required'],
      trim: true,
    },
    designation: { type: String, default: 'Founder', trim: true },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    startupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Startup',
      default: null,
    },
    linkedinUrl: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    emailVerificationStatus: {
      type: String,
      enum: ['verified', 'unverified', 'unknown'],
      default: 'unknown',
    },
    professionalBackground: { type: String, default: '', trim: true },
    skills: [{ type: String, trim: true }],
    sourceUrl: {
      type: String,
      required: [true, 'Source URL is required for data verification'],
      trim: true,
    },
    recordType: {
      type: String,
      enum: ['verified', 'demo'],
      default: 'verified',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

founderSchema.index({ fullName: 1, company: 1 });
founderSchema.index({ emailVerificationStatus: 1 });
founderSchema.index({ skills: 1 });
founderSchema.index({ startupId: 1 });

module.exports = mongoose.model('Founder', founderSchema);
