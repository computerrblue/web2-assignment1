const FIELDS = {
  title: { type: 'string', required: true },
  city: { type: 'string', required: true },
  date: { type: 'date', required: true },
  capacity: { type: 'integer', required: false, min: 1 },
};

const FIELD_NAMES = Object.keys(FIELDS);

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  // Rejects dates like 2027-02-30, which Date silently rolls over to March.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function checkField(name, value, rule) {
  switch (rule.type) {
    case 'string':
      if (typeof value !== 'string' || value.trim() === '') {
        return `${name} must be a non-empty string`;
      }
      return null;
    case 'date':
      if (!isValidDate(value)) {
        return `${name} must be a valid date in format YYYY-MM-DD`;
      }
      return null;
    case 'integer':
      if (!Number.isInteger(value)) {
        return `${name} must be an integer`;
      }
      if (rule.min !== undefined && value < rule.min) {
        return `${name} must be greater than ${rule.min - 1}`;
      }
      return null;
    default:
      return null;
  }
}

// partial = false for POST/PUT (every required field must be present),
// partial = true for PATCH (only the fields that were sent are checked).
function validate(body, { partial }) {
  const errors = [];

  for (const name of FIELD_NAMES) {
    const rule = FIELDS[name];
    const isMissing = body[name] === undefined;

    if (isMissing) {
      if (rule.required && !partial) {
        errors.push(`${name} is required`);
      }
      continue;
    }

    const error = checkField(name, body[name], rule);
    if (error) {
      errors.push(error);
    }
  }

  if (partial && Object.keys(pickFields(body)).length === 0) {
    errors.push(`body must contain at least one of: ${FIELD_NAMES.join(', ')}`);
  }

  return errors;
}

// Keeps only the fields of this variant. Server fields (id, createdAt, updatedAt)
// and any unknown fields sent by the client are dropped here.
function pickFields(body) {
  const result = {};
  for (const name of FIELD_NAMES) {
    if (body[name] !== undefined) {
      result[name] = body[name];
    }
  }
  return result;
}

module.exports = { validate, pickFields };
