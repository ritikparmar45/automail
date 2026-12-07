const Founder = require('../models/Founder');
const Profile = require('../models/Profile');
const User = require('../models/User');
const { calculateFounderMatch } = require('../services/matchingService');

const getRecommendations = async (req, res, next) => {
  try {
    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const user = await User.findById(req.user._id).select('savedFounders');
    const savedSet = new Set((user?.savedFounders || []).map((id) => id.toString()));
    const profile = await Profile.findOne({ userId: req.user._id });

    const founders = await Founder.find({}).populate('startupId');
    const scored = founders
      .map((founder) => {
        const match = calculateFounderMatch(profile, founder, founder.startupId);
        return {
          ...founder.toObject(),
          startup: founder.startupId ? founder.startupId.toObject() : null,
          isSaved: savedSet.has(founder._id.toString()),
          matchScore: match.matchScore,
          scoreBreakdown: match.scoreBreakdown,
          matchReasons: match.matchReasons,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);

    return res.json({ recommendations: scored });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getRecommendations };
