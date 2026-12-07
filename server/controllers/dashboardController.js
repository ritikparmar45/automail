const Founder = require('../models/Founder');
const Startup = require('../models/Startup');
const Outreach = require('../models/Outreach');
const { OUTREACH_STATUSES } = require('../models/Outreach');
const Profile = require('../models/Profile');
const User = require('../models/User');
const { calculateFounderMatch } = require('../services/matchingService');

const getPublicOverview = async (req, res, next) => {
  try {
    const [totalStartups, totalFounders, founders] = await Promise.all([
      Startup.countDocuments(),
      Founder.countDocuments(),
      Founder.find({})
        .populate('startupId', 'companyName industry location companySize website')
        .sort({ createdAt: -1 })
        .limit(12),
    ]);

    const verifiedCount = founders.filter((f) => f.recordType === 'verified').length;

    const publicFounders = founders.map((founder) => ({
      _id: founder._id,
      fullName: founder.fullName,
      designation: founder.designation,
      company: founder.company,
      industry: founder.startupId?.industry || 'Startup',
      location: founder.startupId?.location || 'Unknown',
      emailVerificationStatus: founder.emailVerificationStatus,
      recordType: founder.recordType,
      skills: (founder.skills || []).slice(0, 4),
    }));

    return res.json({
      stats: {
        totalStartups,
        totalFounders,
        verifiedCount,
      },
      founders: publicFounders,
    });
  } catch (error) {
    return next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [totalFounders, user, profile, allOutreach, founders] = await Promise.all([
      Founder.countDocuments(),
      User.findById(userId).select('savedFounders'),
      Profile.findOne({ userId }),
      Outreach.find({ userId })
        .populate('founderId', 'fullName company designation emailVerificationStatus')
        .sort({ updatedAt: -1 }),
      Founder.find({}).populate('startupId'),
    ]);

    const savedSet = new Set((user?.savedFounders || []).map((id) => id.toString()));

    const statusDistribution = OUTREACH_STATUSES.reduce((acc, status) => {
      acc[status] = 0;
      return acc;
    }, {});

    for (const item of allOutreach) {
      if (statusDistribution[item.status] !== undefined) {
        statusDistribution[item.status] += 1;
      }
    }

    const emailsDrafted =
      (statusDistribution['Draft'] || 0) + (statusDistribution['Ready to Send'] || 0);
    const testEmailsSent = statusDistribution['Test Sent'] || 0;
    const actualEmailsSent =
      (statusDistribution['Sent'] || 0) +
      (statusDistribution['Replied'] || 0) +
      (statusDistribution['Follow-up'] || 0) +
      (statusDistribution['Closed'] || 0);

    const recommendedFounders = founders
      .map((founder) => {
        const match = calculateFounderMatch(profile, founder, founder.startupId);
        return {
          _id: founder._id,
          fullName: founder.fullName,
          designation: founder.designation,
          company: founder.company,
          emailVerificationStatus: founder.emailVerificationStatus,
          recordType: founder.recordType,
          industry: founder.startupId?.industry || 'Startup',
          location: founder.startupId?.location || 'Unknown',
          isSaved: savedSet.has(founder._id.toString()),
          matchScore: match.matchScore,
          matchReasons: match.matchReasons,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 4);

    const recentDrafts = allOutreach
      .filter((item) => ['Draft', 'Ready to Send'].includes(item.status))
      .slice(0, 4);

    const recentActivity = allOutreach.slice(0, 6).map((item) => ({
      _id: item._id,
      founderName: item.founderId?.fullName || 'Unknown Founder',
      company: item.founderId?.company || 'Startup',
      subject: item.subject,
      status: item.status,
      updatedAt: item.updatedAt,
    }));

    return res.json({
      stats: {
        totalFounders,
        savedFounders: savedSet.size,
        emailsDrafted,
        testEmailsSent,
        actualEmailsSent,
        totalOutreach: allOutreach.length,
      },
      statusDistribution,
      recommendedFounders,
      recentDrafts,
      recentActivity,
      profileCompleted: Boolean(
        profile &&
          ((profile.technicalSkills || []).length > 0 ||
            (profile.projects || []).length > 0 ||
            profile.college)
      ),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getPublicOverview, getDashboardStats };
