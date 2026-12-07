const pdfParse = require('pdf-parse/lib/pdf-parse.js');

const KNOWN_SKILLS = [
  'JavaScript',
  'TypeScript',
  'React',
  'React.js',
  'Next.js',
  'Vue.js',
  'Angular',
  'Node.js',
  'Express.js',
  'Express',
  'MongoDB',
  'Mongoose',
  'PostgreSQL',
  'MySQL',
  'SQLite',
  'Redis',
  'Python',
  'Django',
  'Flask',
  'FastAPI',
  'Java',
  'Spring Boot',
  'C++',
  'C#',
  'Go',
  'Rust',
  'HTML',
  'CSS',
  'Tailwind CSS',
  'Bootstrap',
  'Redux',
  'GraphQL',
  'REST API',
  'Docker',
  'Kubernetes',
  'AWS',
  'GCP',
  'Azure',
  'Git',
  'GitHub',
  'CI/CD',
  'Linux',
  'Machine Learning',
  'Deep Learning',
  'NLP',
  'PyTorch',
  'TensorFlow',
  'Scikit-learn',
  'Pandas',
  'NumPy',
  'SQL',
  'Data Analysis',
  'Power BI',
  'Tableau',
  'Figma',
  'UI/UX',
  'Product Management',
  'React Native',
  'Flutter',
  'Firebase',
  'Supabase',
  'Prisma',
  'Jest',
  'Vitest',
  'Playwright',
];

const SECTION_HEADINGS = {
  education: /^(education|academic background|academics|qualifications)$/i,
  experience: /^(experience|work experience|employment|internships|professional experience)$/i,
  projects: /^(projects|personal projects|academic projects|key projects)$/i,
  skills: /^(skills|technical skills|core competencies|tech stack|technologies)$/i,
  interests: /^(interests|areas of interest|hobbies|extra[- ]curricular)$/i,
  other: /^(certifications|achievements|awards|publications|summary|objective|profile|links|contact)$/i,
};

function detectHeading(line) {
  const cleaned = line.replace(/[:\-–|]/g, '').trim();
  for (const [section, regex] of Object.entries(SECTION_HEADINGS)) {
    if (regex.test(cleaned)) {
      return section;
    }
  }
  return null;
}

function extractSections(lines) {
  const sections = {
    education: [],
    experience: [],
    projects: [],
    skills: [],
    interests: [],
  };

  let currentSection = null;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const heading = detectHeading(line);
    if (heading) {
      currentSection = heading === 'other' ? null : heading;
      continue;
    }

    if (currentSection && sections[currentSection]) {
      sections[currentSection].push(line);
    }
  }
  return sections;
}

function extractName(lines) {
  const ignoreWords = /^(resume|curriculum vitae|cv|profile|portfolio|summary|contact)$/i;
  for (const rawLine of lines.slice(0, 8)) {
    const line = rawLine.trim();
    if (!line || ignoreWords.test(line)) continue;
    if (line.includes('@') || /http|linkedin|github|\d{5,}/i.test(line)) continue;

    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 4 && /^[A-Za-z.\s'-]+$/.test(line)) {
      return line;
    }
  }
  return '';
}

function extractEmail(text) {
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0].toLowerCase() : '';
}

function extractEducationDetails(educationLines, fullText) {
  const sourceText = educationLines.length ? educationLines.join('\n') : fullText;
  const degreeMatch = sourceText.match(
    /\b(B\.?\s?Tech|B\.?\s?E\.?|M\.?\s?Tech|M\.?\s?E\.?|B\.?\s?Sc|M\.?\s?Sc|BCA|MCA|MBA|BBA|B\.?\s?Com|Bachelor(?:'s)?(?:\s+of\s+[A-Za-z\s]+)?|Master(?:'s)?(?:\s+of\s+[A-Za-z\s]+)?|Ph\.?D)\b/i
  );

  let college = '';
  for (const line of educationLines) {
    if (/(university|institute|college|school of|iit|nit|iiit|bits|vit|srm)/i.test(line)) {
      college = line.replace(/\b(19|20)\d{2}\b.*$/, '').replace(/[|,-]\s*$/, '').trim();
      break;
    }
  }

  const yearMatches = sourceText.match(/\b(20[1-3]\d)\b/g);
  const graduationYear = yearMatches ? yearMatches[yearMatches.length - 1] : '';
  const degree = degreeMatch ? degreeMatch[0].replace(/\s+/g, ' ').trim() : '';

  let education = '';
  if (educationLines.length > 0) {
    education = educationLines.slice(0, 3).join(' | ');
  } else if (degree || college) {
    education = [degree, college, graduationYear].filter(Boolean).join(', ');
  }

  return { education, college, degree, graduationYear };
}

function extractSkills(skillsLines, fullText) {
  const found = new Set();

  for (const skill of KNOWN_SKILLS) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-zA-Z0-9])${escaped}($|[^a-zA-Z0-9])`, 'i');
    if (regex.test(fullText)) {
      found.add(skill);
    }
  }

  for (const line of skillsLines) {
    const cleaned = line.replace(/^[•\-*\s]+/, '').replace(/^[^:]+:\s*/, '');
    const parts = cleaned.split(/[,|•/]/).map((p) => p.trim());
    for (const part of parts) {
      if (part.length >= 2 && part.length <= 32 && !/\d{4}/.test(part)) {
        const alreadyKnown = [...found].some(
          (item) => item.toLowerCase() === part.toLowerCase()
        );
        if (!alreadyKnown && /^[A-Za-z0-9.+#\-\s]+$/.test(part)) {
          found.add(part);
        }
      }
    }
  }

  return [...found].slice(0, 25);
}

function cleanEntryLines(lines, limit = 6) {
  return lines
    .map((line) => line.replace(/^[•\-–*\u2022\s]+/, '').trim())
    .filter((line) => line.length >= 6)
    .slice(0, limit);
}

function extractInterests(interestLines) {
  if (!interestLines.length) return [];
  const items = interestLines
    .join(',')
    .replace(/[•\-*\u2022]/g, ',')
    .split(/[,;|]/)
    .map((item) => item.trim())
    .filter((item) => item.length >= 2 && item.length <= 40);
  return [...new Set(items)].slice(0, 10);
}

async function parseResumePdf(buffer) {
  const parsed = await pdfParse(buffer);
  const rawText = (parsed.text || '').replace(/\r/g, '');
  const lines = rawText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    throw new Error(
      'Could not extract readable text from this PDF. If it is a scanned image PDF, please fill your profile manually.'
    );
  }

  const sections = extractSections(lines);
  const fullName = extractName(lines);
  const email = extractEmail(rawText);
  const { education, college, degree, graduationYear } = extractEducationDetails(
    sections.education,
    rawText
  );
  const technicalSkills = extractSkills(sections.skills, rawText);
  const workExperience = cleanEntryLines(sections.experience, 6);
  const projects = cleanEntryLines(sections.projects, 6);
  const interests = extractInterests(sections.interests);

  const warnings = [];
  if (!fullName) warnings.push('Full name was not clearly detected; please verify.');
  if (technicalSkills.length === 0) warnings.push('No technical skills matched automatically.');
  if (workExperience.length === 0) warnings.push('Work experience section was not detected.');
  if (projects.length === 0) warnings.push('Projects section was not detected.');

  return {
    extracted: {
      fullName,
      email,
      education,
      college,
      degree,
      graduationYear,
      technicalSkills,
      workExperience,
      projects,
      interests,
      preferredJobRoles: [],
      preferredLocations: [],
    },
    rawTextLength: rawText.length,
    warnings,
  };
}

module.exports = { parseResumePdf };
