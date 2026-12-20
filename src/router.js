const { BASE_PATH } = require('./config');
const handlers = require('./handlers');
const { HttpError } = require('./utils');

const routes = [
  {
    pattern: '/',
    methods: { GET: handlers.getInfo },
  },
  {
    pattern: BASE_PATH,
    methods: { GET: handlers.listRecords, POST: handlers.createRecord },
  },
  {
    pattern: `${BASE_PATH}/:id`,
    methods: {
      GET: handlers.getRecord,
      PUT: handlers.replaceRecord,
      PATCH: handlers.updateRecord,
      DELETE: handlers.deleteRecord,
    },
  },
];

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    throw new HttpError(400, 'Malformed URL');
  }
}

function splitPath(pathname) {
  return pathname.split('/').filter(Boolean);
}

// Compares '/api/events/:id' with '/api/events/abc' segment by segment.
// Returns { id: 'abc' } on a match, or null if the path does not match.
function matchPath(pattern, pathname) {
  const patternParts = splitPath(pattern);
  const pathParts = splitPath(pathname);

  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    const patternPart = patternParts[i];
    const pathPart = pathParts[i];

    if (patternPart.startsWith(':')) {
      params[patternPart.slice(1)] = safeDecode(pathPart);
    } else if (patternPart !== pathPart) {
      return null;
    }
  }
  return params;
}

async function route(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  for (const { pattern, methods } of routes) {
    const params = matchPath(pattern, url.pathname);
    if (!params) {
      continue;
    }

    const handler = methods[req.method];
    if (!handler) {
      const allowed = Object.keys(methods).join(', ');
      res.setHeader('Allow', allowed);
      throw new HttpError(405, `Method ${req.method} not allowed. Allowed: ${allowed}`);
    }

    await handler({ req, res, params, query: url.searchParams });
    return;
  }

  throw new HttpError(404, `Route ${url.pathname} not found`);
}

module.exports = { route };
