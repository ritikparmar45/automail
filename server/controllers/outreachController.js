const Outreach = require('../models/Outreach');
const Founder = require('../models/Founder');
const { OUTREACH_STATUSES } = require('../models/Outreach');
const { sanitizeText } = require('../utils/validation');

const getOutreachList = async (req, res, next) => {
  try {
    const statusFilter = sanitizeText(req.query.status);
    const search = sanitizeText(req.query.search).toLowerCase();

    const query = { userId: req.user._id };
    if (statusFilter && OUTREACH_STATUSES.includes(statusFilter)) {
      query.status = statusFilter;
    }

    let records = await Outreach.find(query)
      .populate({
        path: 'founderId',
        populate: { path: 'startupId' },
      })
      .sort({ updatedAt: -1 });

    if (search) {
      records = records.filter((item) => {
        const founderName = (item.founderId?.fullName || '').toLowerCase();
        const company = (item.founderId?.company || '').toLowerCase();
        const subject = (item.subject || '').toLowerCase();
        return (
          founderName.includes(search) ||
          company.includes(search) ||
          subject.includes(search)
        );
      });
    }

    return res.json({ outreach: records });
  } catch (error) {
    return next(error);
  }
};

const createOutreach = async (req, res, next) => {
  try {
    const { founderId } = req.body;
    const subject = sanitizeText(req.body.subject);
    const emailBody = typeof req.body.emailBody === 'string' ? req.body.emailBody.trim() : '';
    const status = OUTREACH_STATUSES.includes(req.body.status) ? req.body.status : 'Draft';
    const notes = sanitizeText(req.body.notes);

    if (!founderId || !subject || !emailBody) {
      return res.status(400).json({ message: 'Founder, subject, and email body are required' });
    }

    const founder = await Founder.findById(founderId);
    if (!founder) {
      return res.status(404).json({ message: 'Founder not found' });
    }

    const outreach = await Outreach.create({
      userId: req.user._id,
      founderId,
      subject,
      emailBody,
      status,
      generationMethod: ['ollama', 'template', 'manual'].includes(req.body.generationMethod)
        ? req.body.generationMethod
        : 'manual',
      modelUsed: sanitizeText(req.body.modelUsed),
      notes,
      sentAt: ['Test Sent', 'Sent'].includes(status) ? new Date() : null,
    });

    const populated = await Outreach.findById(outreach._id).populate({
      path: 'founderId',
      populate: { path: 'startupId' },
    });

    return res.status(201).json({
      message: 'Outreach record created',
      outreach: populated,
    });
  } catch (error) {
    return next(error);
  }
};

const updateOutreach = async (req, res, next) => {
  try {
    const outreach = await Outreach.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!outreach) {
      return res.status(404).json({ message: 'Outreach record not found' });
    }

    if (req.body.subject !== undefined) {
      const subject = sanitizeText(req.body.subject);
      if (!subject) {
        return res.status(400).json({ message: 'Subject cannot be empty' });
      }
      outreach.subject = subject;
    }

    if (req.body.emailBody !== undefined) {
      const emailBody = String(req.body.emailBody).trim();
      if (!emailBody) {
        return res.status(400).json({ message: 'Email body cannot be empty' });
      }
      outreach.emailBody = emailBody;
    }

    if (req.body.status !== undefined) {
      if (!OUTREACH_STATUSES.includes(req.body.status)) {
        return res.status(400).json({ message: 'Invalid outreach status' });
      }
      outreach.status = req.body.status;
      if (['Sent', 'Test Sent'].includes(req.body.status) && !outreach.sentAt) {
        outreach.sentAt = new Date();
      }
    }

    if (req.body.notes !== undefined) {
      outreach.notes = sanitizeText(req.body.notes);
    }

    await outreach.save();

    const populated = await Outreach.findById(outreach._id).populate({
      path: 'founderId',
      populate: { path: 'startupId' },
    });

    return res.json({
      message: 'Outreach record updated',
      outreach: populated,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteOutreach = async (req, res, next) => {
  try {
    const deleted = await Outreach.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Outreach record not found' });
    }

    return res.json({ message: 'Outreach record deleted' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getOutreachList,
  createOutreach,
  updateOutreach,
  deleteOutreach,
};
