const http = require('http');
const { PORT } = require('./config');
const { route } = require('./router');
const { ensureDataFile } = require('./storage');
const { HttpError, sendError } = require('./utils');

function logRequest(req, res, startedAt) {
  res.on('finish', () => {
    const duration = Date.now() - startedAt.getTime();
    console.log(
      `[${startedAt.toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`
    );
  });
}

function handleError(res, err) {
  if (err instanceof HttpError) {
    sendError(res, err.status, err.message, err.details);
    return;
  }

  console.error('Unexpected error:', err);
  if (res.headersSent) {
    res.end();
    return;
  }
  sendError(res, 500, 'Internal Server Error');
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res, new Date());

  try {
    await route(req, res);
  } catch (err) {
    handleError(res, err);
  }
});

async function start() {
  await ensureDataFile();
  server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start the server:', err);
  process.exit(1);
});
