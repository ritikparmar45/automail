const User = require('../models/User');
const { resolveSmtpConfig } = require('../services/emailService');
const { isValidEmail, isValidHttpUrl, sanitizeText } = require('../utils/validation');

function buildSafeSettingsResponse(user) {
  const settings = user.settings || {};
  const envSmtp = resolveSmtpConfig({});
  return {
    name: user.name,
    email: user.email,
    ollamaUrl: settings.ollamaUrl || '',
    ollamaModel: settings.ollamaModel || '',
    defaultOllamaUrl: process.env.OLLAMA_URL || 'http://127.0.0.1:11434',
    defaultOllamaModel: process.env.OLLAMA_MODEL || 'llama3.2',
    smtpHost: settings.smtpHost || '',
    smtpPort: settings.smtpPort || 587,
    smtpSecure: Boolean(settings.smtpSecure),
    smtpUser: settings.smtpUser || '',
    smtpFrom: settings.smtpFrom || '',
    hasSmtpPassword: Boolean(settings.smtpPass),
    envSmtpConfigured: envSmtp.isConfigured,
  };
}

const getSettings = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+settings.smtpPass');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json({ settings: buildSafeSettingsResponse(user) });
  } catch (error) {
    return next(error);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password +settings.smtpPass');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (req.body.name !== undefined) {
      const name = sanitizeText(req.body.name);
      if (name.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters' });
      }
      user.name = name;
    }

    const ollamaUrl = sanitizeText(req.body.ollamaUrl);
    if (ollamaUrl && !isValidHttpUrl(ollamaUrl)) {
      return res.status(400).json({ message: 'Ollama URL must be a valid http(s) URL' });
    }

    const smtpFrom = sanitizeText(req.body.smtpFrom);
    if (smtpFrom && !isValidEmail(smtpFrom)) {
      return res.status(400).json({ message: 'SMTP From address must be a valid email' });
    }

    if (!user.settings) user.settings = {};
    if (req.body.ollamaUrl !== undefined) user.settings.ollamaUrl = ollamaUrl;
    if (req.body.ollamaModel !== undefined) {
      user.settings.ollamaModel = sanitizeText(req.body.ollamaModel);
    }
    if (req.body.smtpHost !== undefined) {
      user.settings.smtpHost = sanitizeText(req.body.smtpHost);
    }
    if (req.body.smtpPort !== undefined) {
      const port = Number(req.body.smtpPort);
      if (Number.isNaN(port) || port < 1 || port > 65535) {
        return res.status(400).json({ message: 'SMTP Port must be between 1 and 65535' });
      }
      user.settings.smtpPort = port;
    }
    if (req.body.smtpSecure !== undefined) {
      user.settings.smtpSecure = Boolean(req.body.smtpSecure);
    }
    if (req.body.smtpUser !== undefined) {
      user.settings.smtpUser = sanitizeText(req.body.smtpUser);
    }
    if (req.body.smtpFrom !== undefined) {
      user.settings.smtpFrom = smtpFrom;
    }

    if (req.body.clearSmtpPass === true) {
      user.settings.smtpPass = '';
    } else if (typeof req.body.smtpPass === 'string' && req.body.smtpPass.trim() !== '') {
      user.settings.smtpPass = req.body.smtpPass;
    }

    // Optional password change
    if (req.body.newPassword) {
      const currentPassword = String(req.body.currentPassword || '');
      const newPassword = String(req.body.newPassword || '');
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required to set a new password' });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters' });
      }
      const matches = await user.comparePassword(currentPassword);
      if (!matches) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      user.password = newPassword;
    }

    await user.save();

    return res.json({
      message: 'Settings updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      settings: buildSafeSettingsResponse(user),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getSettings, updateSettings };
