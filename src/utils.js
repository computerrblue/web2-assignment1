class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers,
  });
  res.end(JSON.stringify(body));
}

function sendError(res, status, message, details) {
  const error = { status, message };
  if (details) {
    error.details = details;
  }
  sendJson(res, status, { error });
}

function sendNoContent(res) {
  res.writeHead(204);
  res.end();
}

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function parseBody(req) {
  const raw = await readRawBody(req);

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    throw new HttpError(400, 'Invalid JSON');
  }

  const isPlainObject = body !== null && typeof body === 'object' && !Array.isArray(body);
  if (!isPlainObject) {
    throw new HttpError(400, 'Request body must be a JSON object');
  }

  return body;
}

module.exports = { HttpError, sendJson, sendError, sendNoContent, parseBody };
