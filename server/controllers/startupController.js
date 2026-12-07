const { parse } = require('csv-parse/sync');
const Startup = require('../models/Startup');
const Founder = require('../models/Founder');
const { isValidEmail, isValidHttpUrl, normalizeStringArray, sanitizeText } = require('../utils/validation');

const getStartups = async (req, res, next) => {
  try {
    const search = sanitizeText(req.query.search);
    const industry = sanitizeText(req.query.industry);
    const location = sanitizeText(req.query.location);
    const recordType = sanitizeText(req.query.recordType);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));

    const query = {};
    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { industry: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }
    if (industry) query.industry = { $regex: `^${industry}$`, $options: 'i' };
    if (location) query.location = { $regex: location, $options: 'i' };
    if (recordType && ['verified', 'demo'].includes(recordType)) {
      query.recordType = recordType;
    }

    const total = await Startup.countDocuments(query);
    const startups = await Startup.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.json({
      startups,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    return next(error);
  }
};

const createStartup = async (req, res, next) => {
  try {
    const companyName = sanitizeText(req.body.companyName);
    const industry = sanitizeText(req.body.industry);
    const sourceUrl = sanitizeText(req.body.sourceUrl);
    const website = sanitizeText(req.body.website);
    const careersPage = sanitizeText(req.body.careersPage);
    const recordType = req.body.recordType === 'demo' ? 'demo' : 'verified';

    if (!companyName || !industry || !sourceUrl) {
      return res.status(400).json({
        message: 'Company name, industry, and source URL are required',
      });
    }
    if (!isValidHttpUrl(sourceUrl)) {
      return res.status(400).json({ message: 'Please provide a valid http(s) source URL' });
    }
    if (website && !isValidHttpUrl(website)) {
      return res.status(400).json({ message: 'Website must be a valid http(s) URL' });
    }
    if (careersPage && !isValidHttpUrl(careersPage)) {
      return res.status(400).json({ message: 'Careers page must be a valid http(s) URL' });
    }

    const startup = await Startup.create({
      companyName,
      website,
      industry,
      description: sanitizeText(req.body.description),
      location: sanitizeText(req.body.location) || 'Unknown',
      companySize: sanitizeText(req.body.companySize) || 'Unknown',
      careersPage,
      sourceUrl,
      recordType,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      message: 'Startup added successfully',
      startup,
    });
  } catch (error) {
    return next(error);
  }
};

const importStartupsCsv = async (req, res, next) => {
  try {
    let csvContent = '';
    if (req.file && req.file.buffer) {
      csvContent = req.file.buffer.toString('utf8');
    } else if (typeof req.body.csvText === 'string') {
      csvContent = req.body.csvText;
    }

    if (!csvContent.trim()) {
      return res.status(400).json({ message: 'Please provide a CSV file or CSV text to import' });
    }

    let records;
    try {
      records = parse(csvContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } catch (parseErr) {
      return res.status(400).json({ message: `Invalid CSV format: ${parseErr.message}` });
    }

    if (!records.length) {
      return res.status(400).json({ message: 'CSV contains no data rows' });
    }

    let startupsCreated = 0;
    let foundersCreated = 0;
    const errors = [];

    for (let index = 0; index < records.length; index += 1) {
      const row = records[index];
      const rowNum = index + 2;

      const companyName = sanitizeText(row.companyName || row.company);
      const industry = sanitizeText(row.industry);
      const sourceUrl = sanitizeText(row.sourceUrl || row.source_url);

      if (!companyName || !industry || !sourceUrl || !isValidHttpUrl(sourceUrl)) {
        errors.push(`Row ${rowNum}: missing or invalid companyName, industry, or sourceUrl`);
        continue;
      }

      const recordType = sanitizeText(row.recordType).toLowerCase() === 'demo' ? 'demo' : 'verified';

      let startup = await Startup.findOne({
        companyName: { $regex: `^${companyName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
      });

      if (!startup) {
        startup = await Startup.create({
          companyName,
          website: isValidHttpUrl(row.website) ? sanitizeText(row.website) : '',
          industry,
          description: sanitizeText(row.description),
          location: sanitizeText(row.location) || 'Unknown',
          companySize: sanitizeText(row.companySize) || 'Unknown',
          careersPage: isValidHttpUrl(row.careersPage) ? sanitizeText(row.careersPage) : '',
          sourceUrl,
          recordType,
          createdBy: req.user._id,
        });
        startupsCreated += 1;
      }

      const founderName = sanitizeText(row.founderName || row.fullName);
      if (founderName) {
        const existingFounder = await Founder.findOne({
          fullName: { $regex: `^${founderName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
          company: { $regex: `^${companyName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
        });

        if (!existingFounder) {
          const rawEmail = sanitizeText(row.email).toLowerCase();
          const email = isValidEmail(rawEmail) ? rawEmail : '';
          const rawStatus = sanitizeText(row.emailVerificationStatus).toLowerCase();
          const emailVerificationStatus = ['verified', 'unverified', 'unknown'].includes(rawStatus)
            ? rawStatus
            : email
            ? 'unverified'
            : 'unknown';

          await Founder.create({
            fullName: founderName,
            designation: sanitizeText(row.designation) || 'Founder',
            company: startup.companyName,
            startupId: startup._id,
            linkedinUrl: isValidHttpUrl(row.linkedinUrl) ? sanitizeText(row.linkedinUrl) : '',
            email,
            emailVerificationStatus,
            professionalBackground: sanitizeText(row.professionalBackground),
            skills: normalizeStringArray(row.skills),
            sourceUrl,
            recordType,
            createdBy: req.user._id,
          });
          foundersCreated += 1;
        }
      }
    }

    return res.status(201).json({
      message: `Import completed: ${startupsCreated} startups and ${foundersCreated} founders added.`,
      startupsCreated,
      foundersCreated,
      skippedCount: errors.length,
      errors: errors.slice(0, 10),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getStartups, createStartup, importStartupsCsv };
