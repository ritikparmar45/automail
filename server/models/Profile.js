const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    fullName: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    education: { type: String, default: '', trim: true },
    college: { type: String, default: '', trim: true },
    degree: { type: String, default: '', trim: true },
    graduationYear: { type: String, default: '', trim: true },
    technicalSkills: [{ type: String, trim: true }],
    workExperience: [{ type: String, trim: true }],
    projects: [{ type: String, trim: true }],
    interests: [{ type: String, trim: true }],
    preferredJobRoles: [{ type: String, trim: true }],
    preferredLocations: [{ type: String, trim: true }],
    resumeFileName: { type: String, default: '', trim: true },
    resumeExtractedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);
