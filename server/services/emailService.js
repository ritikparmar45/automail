const nodemailer = require('nodemailer');

function resolveSmtpConfig(userSettings) {
  const host = userSettings?.smtpHost || process.env.SMTP_HOST || '';
  const port = Number(userSettings?.smtpPort || process.env.SMTP_PORT || 587);
  const secure =
    typeof userSettings?.smtpSecure === 'boolean' && userSettings?.smtpHost
      ? userSettings.smtpSecure
      : String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true';
  const user = userSettings?.smtpUser || process.env.SMTP_USER || '';
  const pass = userSettings?.smtpPass || process.env.SMTP_PASS || '';
  const from = userSettings?.smtpFrom || process.env.SMTP_FROM || user;

  const isConfigured = Boolean(host && user && pass);
  return {
    isConfigured,
    host,
    port,
    secure,
    user,
    pass,
    from,
  };
}

async function sendTestEmailToSelf({ recipientEmail, subject, emailBody, userSettings, founderName, companyName }) {
  const smtp = resolveSmtpConfig(userSettings);
  if (!smtp.isConfigured) {
    const err = new Error(
      'SMTP is not configured. Add your SMTP host, username, and password in Settings (or server .env) to send test emails. Saving drafts and previews remain fully available.'
    );
    err.statusCode = 400;
    err.code = 'SMTP_NOT_CONFIGURED';
    throw err;
  }

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: {
      user: smtp.user,
      pass: smtp.pass,
    },
  });

  const safeSubject = `[TEST EMAIL - FounderReach AI] ${subject}`;
  const banner = [
    '------------------------------------------------------------',
    'TEST EMAIL PREVIEW (Sent only to your own verified address)',
    founderName ? `Intended Founder: ${founderName} (${companyName || 'Startup'})` : '',
    '------------------------------------------------------------',
    '',
  ]
    .filter(Boolean)
    .join('\n');

  const info = await transporter.sendMail({
    from: smtp.from,
    to: recipientEmail,
    subject: safeSubject,
    text: `${banner}\n${emailBody}`,
  });

  return {
    messageId: info.messageId,
    sentTo: recipientEmail,
  };
}

module.exports = { resolveSmtpConfig, sendTestEmailToSelf };
