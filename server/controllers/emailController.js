const Founder = require('../models/Founder');
const Profile = require('../models/Profile');
const User = require('../models/User');
const Outreach = require('../models/Outreach');
const { generateColdEmail } = require('../services/aiEmailService');
const { sendTestEmailToSelf } = require('../services/emailService');
const { sanitizeText } = require('../utils/validation');

const generateEmail = async (req, res, next) => {
  try {
    const founderId = req.body.founderId;
    const customRole = sanitizeText(req.body.customRole);

    if (!founderId) {
      return res.status(400).json({ message: 'Founder ID is required to generate an email' });
    }

    const founder = await Founder.findById(founderId).populate('startupId');
    if (!founder) {
      return res.status(404).json({ message: 'Founder not found' });
    }

    const profile = await Profile.findOne({ userId: req.user._id });
    const user = await User.findById(req.user._id).select('settings');

    const result = await generateColdEmail({
      profile,
      founder,
      startup: founder.startupId,
      customRole,
      userSettings: user?.settings || {},
    });

    return res.json({
      ...result,
      founder: {
        _id: founder._id,
        fullName: founder.fullName,
        designation: founder.designation,
        company: founder.company,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const saveDraft = async (req, res, next) => {
  try {
    const { founderId, outreachId } = req.body;
    const subject = sanitizeText(req.body.subject);
    const emailBody = typeof req.body.emailBody === 'string' ? req.body.emailBody.trim() : '';
    const notes = sanitizeText(req.body.notes);
    const status = req.body.status === 'Ready to Send' ? 'Ready to Send' : 'Draft';
    const generationMethod = ['ollama', 'template', 'manual'].includes(req.body.generationMethod)
      ? req.body.generationMethod
      : 'manual';
    const modelUsed = sanitizeText(req.body.modelUsed);

    if (!founderId || !subject || !emailBody) {
      return res.status(400).json({ message: 'Founder, subject, and email body are required' });
    }

    const founder = await Founder.findById(founderId);
    if (!founder) {
      return res.status(404).json({ message: 'Founder not found' });
    }

    let outreach;
    if (outreachId) {
      outreach = await Outreach.findOne({ _id: outreachId, userId: req.user._id });
      if (!outreach) {
        return res.status(404).json({ message: 'Draft record not found' });
      }
      outreach.subject = subject;
      outreach.emailBody = emailBody;
      outreach.status = status;
      outreach.generationMethod = generationMethod;
      outreach.modelUsed = modelUsed;
      if (notes !== undefined) outreach.notes = notes;
      await outreach.save();
    } else {
      outreach = await Outreach.create({
        userId: req.user._id,
        founderId,
        subject,
        emailBody,
        status,
        generationMethod,
        modelUsed,
        notes,
      });
    }

    const populated = await Outreach.findById(outreach._id).populate({
      path: 'founderId',
      populate: { path: 'startupId' },
    });

    return res.status(outreachId ? 200 : 201).json({
      message: 'Draft saved successfully',
      outreach: populated,
    });
  } catch (error) {
    return next(error);
  }
};

const testSendEmail = async (req, res, next) => {
  try {
    const { founderId, outreachId } = req.body;
    const subject = sanitizeText(req.body.subject);
    const emailBody = typeof req.body.emailBody === 'string' ? req.body.emailBody.trim() : '';

    if (!subject || !emailBody) {
      return res.status(400).json({ message: 'Subject and email body are required' });
    }

    // Safety guardrail: test emails can ONLY be sent to the logged-in user's own email address.
    const recipientEmail = req.user.email;
    let founder = null;
    if (founderId) {
      founder = await Founder.findById(founderId);
    }

    const userWithSecrets = await User.findById(req.user._id).select('+settings.smtpPass');

    const sendResult = await sendTestEmailToSelf({
      recipientEmail,
      subject,
      emailBody,
      userSettings: userWithSecrets?.settings || {},
      founderName: founder?.fullName || '',
      companyName: founder?.company || '',
    });

    let outreach = null;
    if (outreachId) {
      outreach = await Outreach.findOneAndUpdate(
        { _id: outreachId, userId: req.user._id },
        {
          $set: {
            subject,
            emailBody,
            status: 'Test Sent',
            sentAt: new Date(),
          },
        },
        { new: true }
      ).populate('founderId');
    } else if (founder) {
      outreach = await Outreach.create({
        userId: req.user._id,
        founderId: founder._id,
        subject,
        emailBody,
        status: 'Test Sent',
        generationMethod: ['ollama', 'template', 'manual'].includes(req.body.generationMethod)
          ? req.body.generationMethod
          : 'manual',
        modelUsed: sanitizeText(req.body.modelUsed),
        sentAt: new Date(),
        notes: `Test email sent to ${recipientEmail}`,
      });
      outreach = await Outreach.findById(outreach._id).populate('founderId');
    }

    return res.json({
      message: `Test email sent to your verified email (${recipientEmail})`,
      sentTo: sendResult.sentTo,
      messageId: sendResult.messageId,
      outreach,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message,
        code: error.code || 'EMAIL_ERROR',
      });
    }
    return res.status(502).json({
      message: `Failed to send test email: ${error.message}`,
    });
  }
};

module.exports = { generateEmail, saveDraft, testSendEmail };
