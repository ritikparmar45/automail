const { calculateFounderMatch } = require('./matchingService');

function buildGroundedContext({ profile, founder, startup, customRole }) {
  const userName = profile?.fullName || 'Candidate';
  const educationLine = [profile?.degree, profile?.college, profile?.graduationYear]
    .filter(Boolean)
    .join(', ');
  const skills = (profile?.technicalSkills || []).slice(0, 6);
  const projects = (profile?.projects || []).slice(0, 2);
  const experience = (profile?.workExperience || []).slice(0, 2);
  const targetRole =
    customRole || (profile?.preferredJobRoles || [])[0] || 'engineering / product role';

  const match = calculateFounderMatch(profile, founder, startup);
  return {
    userName,
    educationLine,
    skills,
    projects,
    experience,
    targetRole,
    matchReasons: match.matchReasons,
  };
}

function generateTemplateEmail({ profile, founder, startup, customRole, fallbackReason = '' }) {
  const ctx = buildGroundedContext({ profile, founder, startup, customRole });
  const founderFirstName = (founder.fullName || 'there').split(/\s+/)[0];
  const companyName = founder.company || startup?.companyName || 'your team';

  const subjectRole = customRole || (profile?.preferredJobRoles || [])[0] || 'Software / Startup Role';
  const subject = `${subjectRole} inquiry — ${ctx.userName} (${skillsPreview(ctx.skills)})`;

  const introParts = [];
  if (ctx.educationLine) {
    introParts.push(`I am ${ctx.userName} (${ctx.educationLine}).`);
  } else {
    introParts.push(`I am ${ctx.userName}.`);
  }

  if (ctx.skills.length > 0) {
    introParts.push(`I work primarily with ${ctx.skills.slice(0, 4).join(', ')}.`);
  }

  const groundLines = [];
  if (startup?.industry) {
    groundLines.push(
      `I have been following ${companyName}'s work in ${startup.industry}${
        startup.location && startup.location !== 'Unknown' ? ` (${startup.location})` : ''
      } and wanted to reach out directly.`
    );
  } else {
    groundLines.push(`I have been exploring ${companyName} and wanted to reach out directly.`);
  }

  if (ctx.projects.length > 0) {
    groundLines.push(`Recently, I worked on: ${ctx.projects[0]}.`);
  } else if (ctx.experience.length > 0) {
    groundLines.push(`In my recent experience: ${ctx.experience[0]}.`);
  }

  const relevantNote =
    ctx.matchReasons.length > 0 &&
    !ctx.matchReasons[0].startsWith('Complete your skills') &&
    !ctx.matchReasons[0].startsWith('No direct keyword')
      ? `\n${ctx.matchReasons[0]}`
      : '';

  const body = `Hi ${founderFirstName},

${introParts.join(' ')}

${groundLines.join(' ')}${relevantNote}

I am currently exploring ${ctx.targetRole} opportunities and would love to know if ${companyName} has any openings or if you might spare 10 minutes for a brief chat.

Thank you for your time and consideration.

Best regards,
${ctx.userName}${profile?.email ? `\n${profile.email}` : ''}`;

  return {
    subject,
    emailBody: body,
    generationMethod: 'template',
    modelUsed: 'template-fallback',
    fallbackReason,
  };
}

function skillsPreview(skills) {
  if (!skills || skills.length === 0) return 'Candidate';
  return skills.slice(0, 2).join(' & ');
}

function parseOllamaJsonResponse(rawText) {
  const trimmed = String(rawText || '').trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.subject && parsed.body) {
        return {
          subject: String(parsed.subject).trim(),
          emailBody: String(parsed.body).trim(),
        };
      }
    } catch {
      // Fall through to plain-text parsing
    }
  }

  const subjectLineMatch = trimmed.match(/^Subject:\s*(.+)$/im);
  if (subjectLineMatch) {
    const subject = subjectLineMatch[1].trim();
    const emailBody = trimmed.replace(/^Subject:\s*.+$/im, '').trim();
    if (subject && emailBody) {
      return { subject, emailBody };
    }
  }

  return null;
}

async function generateColdEmail({ profile, founder, startup, customRole, userSettings }) {
  const ollamaUrl = (
    userSettings?.ollamaUrl ||
    process.env.OLLAMA_URL ||
    'http://127.0.0.1:11434'
  ).replace(/\/+$/, '');
  const ollamaModel =
    userSettings?.ollamaModel || process.env.OLLAMA_MODEL || 'llama3.2';

  const ctx = buildGroundedContext({ profile, founder, startup, customRole });

  const prompt = `Write a concise, friendly, professional cold email (120-160 words) from a job seeker in India to a startup founder.
STRICT RULES:
- Use ONLY the facts provided below. Do NOT invent achievements, shared interests, metrics, or company facts.
- Keep the tone natural, respectful, and not salesy or robotic.
- Output ONLY valid JSON with two string fields: "subject" and "body".

CANDIDATE FACTS:
- Name: ${ctx.userName}
- Education: ${ctx.educationLine || 'Not specified'}
- Technical Skills: ${ctx.skills.join(', ') || 'Not specified'}
- Projects: ${ctx.projects.join(' | ') || 'Not specified'}
- Work Experience: ${ctx.experience.join(' | ') || 'Not specified'}
- Target Role: ${ctx.targetRole}

FOUNDER & COMPANY FACTS:
- Founder Name: ${founder.fullName}
- Designation: ${founder.designation || 'Founder'}
- Company: ${founder.company}
- Industry: ${startup?.industry || 'Not specified'}
- Location: ${startup?.location || 'Not specified'}
- Company Description: ${startup?.description || 'Not specified'}
- Founder Background: ${founder.professionalBackground || 'Not specified'}
- Match Context: ${ctx.matchReasons.join(' ')}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: ollamaModel,
        prompt,
        stream: false,
        options: { temperature: 0.4 },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return generateTemplateEmail({
        profile,
        founder,
        startup,
        customRole,
        fallbackReason: `Ollama returned HTTP ${response.status}; used grounded template fallback.`,
      });
    }

    const data = await response.json();
    const parsed = parseOllamaJsonResponse(data.response);
    if (!parsed) {
      return generateTemplateEmail({
        profile,
        founder,
        startup,
        customRole,
        fallbackReason: 'Ollama response format was not structured; used grounded template fallback.',
      });
    }

    return {
      subject: parsed.subject,
      emailBody: parsed.emailBody,
      generationMethod: 'ollama',
      modelUsed: ollamaModel,
      fallbackReason: '',
    };
  } catch (error) {
    clearTimeout(timeout);
    const reason =
      error.name === 'AbortError'
        ? 'Local Ollama request timed out; used grounded template fallback.'
        : 'Local Ollama service is unavailable; used grounded template fallback.';

    return generateTemplateEmail({
      profile,
      founder,
      startup,
      customRole,
      fallbackReason: reason,
    });
  }
}

module.exports = { generateColdEmail };
