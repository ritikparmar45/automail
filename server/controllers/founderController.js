const Founder = require('../models/Founder');
const Startup = require('../models/Startup');
const Profile = require('../models/Profile');
const User = require('../models/User');
const { calculateFounderMatch } = require('../services/matchingService');
const { isValidEmail, isValidHttpUrl, normalizeStringArray, sanitizeText } = require('../utils/validation');

const getFounders = async (req, res, next) => {
  try {
    const search = sanitizeText(req.query.search);
    const industry = sanitizeText(req.query.industry);
    const location = sanitizeText(req.query.location);
    const companySize = sanitizeText(req.query.companySize);
    const skill = sanitizeText(req.query.skill);
    const emailStatus = sanitizeText(req.query.emailVerificationStatus);
    const recordType = sanitizeText(req.query.recordType);
    const minMatchScore = parseInt(req.query.minMatchScore, 10) || 0;
    const savedOnly = req.query.savedOnly === 'true';
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));

    const user = await User.findById(req.user._id).select('savedFounders');
    const savedSet = new Set((user?.savedFounders || []).map((id) => id.toString()));
    const profile = await Profile.findOne({ userId: req.user._id });

    const founderQuery = {};
    if (search) {
      founderQuery.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { designation: { $regex: search, $options: 'i' } },
        { professionalBackground: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } },
      ];
    }
    if (skill) {
      founderQuery.skills = { $regex: skill, $options: 'i' };
    }
    if (emailStatus && ['verified', 'unverified', 'unknown'].includes(emailStatus)) {
      founderQuery.emailVerificationStatus = emailStatus;
    }
    if (recordType && ['verified', 'demo'].includes(recordType)) {
      founderQuery.recordType = recordType;
    }
    if (savedOnly) {
      founderQuery._id = { $in: [...savedSet] };
    }

    const allMatchingFounders = await Founder.find(founderQuery)
      .populate('startupId')
      .sort({ createdAt: -1 });

    // Filter by startup properties and match score cleanly
    const enriched = [];
    for (const founder of allMatchingFounders) {
      const startup = founder.startupId;

      if (industry && (!startup || !new RegExp(`^${industry}$`, 'i').test(startup.industry))) {
        continue;
      }
      if (location && (!startup || !new RegExp(location, 'i').test(startup.location))) {
        continue;
      }
      if (
        companySize &&
        (!startup || !new RegExp(`^${companySize}$`, 'i').test(startup.companySize))
      ) {
        continue;
      }

      const match = calculateFounderMatch(profile, founder, startup);
      if (match.matchScore < minMatchScore) {
        continue;
      }

      enriched.push({
        ...founder.toObject(),
        startup: startup ? startup.toObject() : null,
        isSaved: savedSet.has(founder._id.toString()),
        matchScore: match.matchScore,
        scoreBreakdown: match.scoreBreakdown,
        matchReasons: match.matchReasons,
      });
    }

    enriched.sort((a, b) => b.matchScore - a.matchScore);

    const total = enriched.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const startIdx = (page - 1) * limit;
    const paginated = enriched.slice(startIdx, startIdx + limit);

    // Also return available filter options from all startups for dropdowns
    const allStartups = await Startup.find({}).select('industry location companySize');
    const industries = [...new Set(allStartups.map((s) => s.industry).filter(Boolean))].sort();
    const locations = [...new Set(allStartups.map((s) => s.location).filter(Boolean))].sort();
    const companySizes = [...new Set(allStartups.map((s) => s.companySize).filter(Boolean))].sort();

    return res.json({
      founders: paginated,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
      filterOptions: {
        industries,
        locations,
        companySizes,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const getFounderById = async (req, res, next) => {
  try {
    const founder = await Founder.findById(req.params.id).populate('startupId');
    if (!founder) {
      return res.status(404).json({ message: 'Founder not found' });
    }

    const user = await User.findById(req.user._id).select('savedFounders');
    const profile = await Profile.findOne({ userId: req.user._id });
    const isSaved = (user?.savedFounders || []).some(
      (id) => id.toString() === founder._id.toString()
    );
    const match = calculateFounderMatch(profile, founder, founder.startupId);

    return res.json({
      founder: {
        ...founder.toObject(),
        startup: founder.startupId ? founder.startupId.toObject() : null,
        isSaved,
        matchScore: match.matchScore,
        scoreBreakdown: match.scoreBreakdown,
        matchReasons: match.matchReasons,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const createFounder = async (req, res, next) => {
  try {
    const fullName = sanitizeText(req.body.fullName);
    const company = sanitizeText(req.body.company);
    const sourceUrl = sanitizeText(req.body.sourceUrl);
    const linkedinUrl = sanitizeText(req.body.linkedinUrl);
    const email = sanitizeText(req.body.email).toLowerCase();
    const recordType = req.body.recordType === 'demo' ? 'demo' : 'verified';

    if (!fullName || !company || !sourceUrl) {
      return res.status(400).json({
        message: 'Founder full name, company, and source URL are required',
      });
    }
    if (!isValidHttpUrl(sourceUrl)) {
      return res.status(400).json({ message: 'Please provide a valid http(s) source URL' });
    }
    if (linkedinUrl && !isValidHttpUrl(linkedinUrl)) {
      return res.status(400).json({ message: 'LinkedIn URL must be a valid http(s) URL' });
    }
    if (email && !isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    let startupId = req.body.startupId || null;
    if (!startupId) {
      const matchedStartup = await Startup.findOne({
        companyName: { $regex: `^${company.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
      });
      if (matchedStartup) {
        startupId = matchedStartup._id;
      }
    }

    const emailVerificationStatus = ['verified', 'unverified', 'unknown'].includes(
      req.body.emailVerificationStatus
    )
      ? req.body.emailVerificationStatus
      : email
      ? 'unverified'
      : 'unknown';

    const founder = await Founder.create({
      fullName,
      designation: sanitizeText(req.body.designation) || 'Founder',
      company,
      startupId,
      linkedinUrl,
      email,
      emailVerificationStatus,
      professionalBackground: sanitizeText(req.body.professionalBackground),
      skills: normalizeStringArray(req.body.skills),
      sourceUrl,
      recordType,
      createdBy: req.user._id,
    });

    const populated = await Founder.findById(founder._id).populate('startupId');
    return res.status(201).json({
      message: 'Founder added successfully',
      founder: populated,
    });
  } catch (error) {
    return next(error);
  }
};

const toggleSaveFounder = async (req, res, next) => {
  try {
    const founder = await Founder.findById(req.params.id);
    if (!founder) {
      return res.status(404).json({ message: 'Founder not found' });
    }

    const user = await User.findById(req.user._id).select('savedFounders');
    const existingIdx = (user.savedFounders || []).findIndex(
      (id) => id.toString() === founder._id.toString()
    );

    let isSaved;
    if (existingIdx >= 0) {
      user.savedFounders.splice(existingIdx, 1);
      isSaved = false;
    } else {
      user.savedFounders.push(founder._id);
      isSaved = true;
    }

    await user.save();

    return res.json({
      message: isSaved ? 'Founder saved to shortlist' : 'Founder removed from shortlist',
      isSaved,
      savedFounders: user.savedFounders,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getFounders,
  getFounderById,
  createFounder,
  toggleSaveFounder,
};
