const Profile = require('../models/Profile');
const { parseResumePdf } = require('../services/resumeParserService');
const {
  isValidEmail,
  normalizeLineArray,
  normalizeStringArray,
  sanitizeText,
} = require('../utils/validation');

const getProfile = async (req, res, next) => {
  try {
    let profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = await Profile.create({
        userId: req.user._id,
        fullName: req.user.name,
        email: req.user.email,
      });
    }
    return res.json({ profile });
  } catch (error) {
    return next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const email = sanitizeText(req.body.email).toLowerCase();
    if (email && !isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid profile email address' });
    }

    const updates = {
      fullName: sanitizeText(req.body.fullName),
      email,
      education: sanitizeText(req.body.education),
      college: sanitizeText(req.body.college),
      degree: sanitizeText(req.body.degree),
      graduationYear: sanitizeText(req.body.graduationYear),
      technicalSkills: normalizeStringArray(req.body.technicalSkills),
      workExperience: normalizeLineArray(req.body.workExperience),
      projects: normalizeLineArray(req.body.projects),
      interests: normalizeStringArray(req.body.interests),
      preferredJobRoles: normalizeStringArray(req.body.preferredJobRoles),
      preferredLocations: normalizeStringArray(req.body.preferredLocations),
    };

    if (req.body.resumeFileName !== undefined) {
      updates.resumeFileName = sanitizeText(req.body.resumeFileName);
      if (updates.resumeFileName) {
        updates.resumeExtractedAt = new Date();
      }
    }

    const profile = await Profile.findOneAndUpdate(
      { userId: req.user._id },
      { $set: updates, $setOnInsert: { userId: req.user._id } },
      { new: true, upsert: true, runValidators: true }
    );

    return res.json({
      message: 'Profile saved successfully',
      profile,
    });
  } catch (error) {
    return next(error);
  }
};

const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a PDF resume file to upload' });
    }

    const result = await parseResumePdf(req.file.buffer);
    return res.json({
      message: 'Resume parsed. Review and edit the extracted fields before saving.',
      resumeFileName: req.file.originalname,
      extracted: result.extracted,
      warnings: result.warnings,
      rawTextLength: result.rawTextLength,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to parse resume PDF' });
  }
};

module.exports = { getProfile, updateProfile, uploadResume };
