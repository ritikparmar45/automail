const isValidEmail = (email) => {
  return typeof email === 'string' && /^\S+@\S+\.\S+$/.test(email.trim());
};

const isValidHttpUrl = (value) => {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.startsWith('demo://')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const normalizeStringArray = (value) => {
  if (Array.isArray(value)) {
    return [...new Set(value.map((item) => String(item).trim()).filter(Boolean))];
  }
  if (typeof value === 'string') {
    return [
      ...new Set(
        value
          .split(/[,;\n]/)
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ];
  }
  return [];
};

const normalizeLineArray = (value) => {
  if (Array.isArray(value)) {
    return [...new Set(value.map((item) => String(item).trim()).filter(Boolean))];
  }
  if (typeof value === 'string') {
    return [
      ...new Set(
        value
          .split(/\r?\n/)
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ];
  }
  return [];
};

const sanitizeText = (value) => {
  return typeof value === 'string' ? value.trim() : '';
};

module.exports = {
  isValidEmail,
  isValidHttpUrl,
  normalizeStringArray,
  normalizeLineArray,
  sanitizeText,
};
