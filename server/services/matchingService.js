const LOCATION_ALIASES = {
  bengaluru: ['bengaluru', 'bangalore'],
  bangalore: ['bengaluru', 'bangalore'],
  ncr: ['delhi', 'new delhi', 'gurugram', 'gurgaon', 'noida', 'delhi ncr'],
  delhi: ['delhi', 'new delhi', 'gurugram', 'gurgaon', 'noida', 'delhi ncr'],
  gurugram: ['gurugram', 'gurgaon', 'delhi ncr', 'delhi'],
  mumbai: ['mumbai', 'navi mumbai', 'thane'],
  pune: ['pune'],
  chennai: ['chennai'],
  hyderabad: ['hyderabad'],
  remote: ['remote', 'india', 'anywhere'],
};

const normalizeToken = (str) => String(str || '').trim().toLowerCase();

const tokenizeWords = (text) => {
  return normalizeToken(text)
    .split(/[^a-z0-9.+#]+/)
    .filter((word) => word.length >= 2);
};

const locationMatches = (preferredLocations, startupLocation) => {
  if (!preferredLocations.length || !startupLocation) return null;
  const target = normalizeToken(startupLocation);
  if (!target || target === 'unknown') return null;

  for (const prefRaw of preferredLocations) {
    const pref = normalizeToken(prefRaw);
    if (!pref) continue;
    if (target.includes(pref) || pref.includes(target)) {
      return prefRaw;
    }
    const aliases = LOCATION_ALIASES[pref] || [pref];
    if (aliases.some((alias) => target.includes(alias))) {
      return prefRaw;
    }
  }
  return null;
};

function calculateFounderMatch(profile, founder, startup) {
  const userSkills = (profile?.technicalSkills || []).filter(Boolean);
  const userInterests = (profile?.interests || []).filter(Boolean);
  const userRoles = (profile?.preferredJobRoles || []).filter(Boolean);
  const userLocations = (profile?.preferredLocations || []).filter(Boolean);
  const userExperienceText = [
    profile?.education || '',
    profile?.degree || '',
    ...(profile?.workExperience || []),
    ...(profile?.projects || []),
  ]
    .join(' ')
    .toLowerCase();

  const founderSkills = (founder?.skills || []).filter(Boolean);
  const founderBg = (founder?.professionalBackground || '').toLowerCase();
  const startupIndustry = (startup?.industry || '').trim();
  const startupDesc = (startup?.description || '').toLowerCase();
  const startupLocation = (startup?.location || '').trim();
  const startupText = `${startupIndustry.toLowerCase()} ${startupDesc} ${founderBg}`;

  const reasons = [];

  // 1. Skills relevance (40%)
  let skillsScore = 0;
  if (userSkills.length > 0) {
    const matchedSkills = [];
    for (const skill of userSkills) {
      const normalized = normalizeToken(skill);
      const inFounderSkills = founderSkills.some(
        (fs) =>
          normalizeToken(fs) === normalized ||
          normalizeToken(fs).includes(normalized) ||
          normalized.includes(normalizeToken(fs))
      );
      const inContext = normalized.length >= 2 && startupText.includes(normalized);
      if (inFounderSkills || inContext) {
        matchedSkills.push(skill);
      }
    }

    if (matchedSkills.length > 0) {
      const denominator = Math.max(1, Math.min(founderSkills.length || 3, 4));
      skillsScore = Math.min(40, Math.round((matchedSkills.length / denominator) * 40));
      reasons.push(
        `Your ${matchedSkills.slice(0, 4).join(', ')} ${
          matchedSkills.length === 1 ? 'skill aligns' : 'skills align'
        } with ${founder.company}'s technical profile.`
      );
    }
  }

  // 2. Industry relevance (25%)
  let industryScore = 0;
  if (startupIndustry) {
    const industryTokens = tokenizeWords(startupIndustry);
    const interestAndRoleText = [...userInterests, ...userRoles].join(' ').toLowerCase();
    const matchedInPrefs = industryTokens.filter((token) => interestAndRoleText.includes(token));
    const matchedInExp = industryTokens.filter((token) => userExperienceText.includes(token));

    if (matchedInPrefs.length > 0) {
      industryScore = 25;
      reasons.push(
        `${founder.company} operates in ${startupIndustry}, matching your stated interests or preferred roles.`
      );
    } else if (matchedInExp.length > 0) {
      industryScore = 15;
      reasons.push(
        `Your background or projects reference ${startupIndustry}-related work.`
      );
    }
  }

  // 3. Education & experience relevance (15%)
  let experienceScore = 0;
  const hasEduOrExp =
    Boolean(profile?.degree || profile?.education) ||
    (profile?.workExperience || []).length > 0 ||
    (profile?.projects || []).length > 0;

  if (hasEduOrExp) {
    const founderTokens = tokenizeWords(`${founderBg} ${startupDesc}`);
    const userTokens = new Set(tokenizeWords(userExperienceText));
    const sharedKeywords = [...new Set(founderTokens)].filter(
      (word) =>
        word.length >= 4 &&
        userTokens.has(word) &&
        !['with', 'from', 'that', 'this', 'have', 'india', 'indian', 'startup'].includes(word)
    );

    if (sharedKeywords.length >= 2) {
      experienceScore = 15;
      reasons.push(
        `Your education or project experience overlaps with keywords in this profile (${sharedKeywords
          .slice(0, 3)
          .join(', ')}).`
      );
    } else if (sharedKeywords.length === 1) {
      experienceScore = 10;
      reasons.push(
        `Your experience shares context (${sharedKeywords[0]}) with ${founder.company}.`
      );
    } else if ((profile?.projects || []).length > 0 || (profile?.workExperience || []).length > 0) {
      experienceScore = 5;
    }
  }

  // 4. Interests & Role alignment (10%)
  let interestsScore = 0;
  const combinedPrefs = [...userInterests, ...userRoles];
  if (combinedPrefs.length > 0) {
    const matchedPrefs = combinedPrefs.filter((pref) => {
      const tokens = tokenizeWords(pref);
      return tokens.some((token) => token.length >= 3 && startupText.includes(token));
    });

    if (matchedPrefs.length > 0) {
      interestsScore = 10;
      reasons.push(
        `Aligns with your stated interest/role in ${matchedPrefs.slice(0, 2).join(' and ')}.`
      );
    }
  }

  // 5. Preferred location (10%)
  let locationScore = 0;
  const matchedLoc = locationMatches(userLocations, startupLocation);
  if (matchedLoc) {
    locationScore = 10;
    reasons.push(
      `${founder.company} is based in ${startupLocation}, matching your preferred location (${matchedLoc}).`
    );
  }

  const totalScore = Math.min(
    100,
    skillsScore + industryScore + experienceScore + interestsScore + locationScore
  );

  if (reasons.length === 0) {
    if (
      userSkills.length === 0 &&
      combinedPrefs.length === 0 &&
      userLocations.length === 0
    ) {
      reasons.push(
        'Complete your skills, interests, and preferred locations in My Profile to unlock personalized matching.'
      );
    } else {
      reasons.push(
        'No direct keyword overlap found between your current profile and this founder’s recorded data.'
      );
    }
  }

  return {
    matchScore: totalScore,
    scoreBreakdown: {
      skills: skillsScore,
      industry: industryScore,
      experience: experienceScore,
      interests: interestsScore,
      location: locationScore,
    },
    matchReasons: reasons,
  };
}

module.exports = { calculateFounderMatch };
