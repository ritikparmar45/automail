const mongoose = require('mongoose');

const startupSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    website: { type: String, default: '', trim: true },
    industry: {
      type: String,
      required: [true, 'Industry is required'],
      trim: true,
    },
    description: { type: String, default: '', trim: true },
    location: { type: String, default: 'Unknown', trim: true },
    companySize: { type: String, default: 'Unknown', trim: true },
    careersPage: { type: String, default: '', trim: true },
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

startupSchema.index({ companyName: 1 });
startupSchema.index({ industry: 1, location: 1 });

module.exports = mongoose.model('Startup', startupSchema);
