import { timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { TextEncoder } from 'node:util';
import { createRealtime, rawSql } from '@neon/realtime/server';

const port = Number(process.env.REALTIME_SEALER_PORT || 8002);
const realtimeSecret = process.env.NEON_REALTIME_SECRET;
const databaseUrl = process.env.DATABASE_URL;

if (!realtimeSecret || !databaseUrl) {
  throw new Error('NEON_REALTIME_SECRET and DATABASE_URL are required.');
}

const database = new URL(databaseUrl).pathname.replace(/^\//, '');
if (!database) throw new Error('DATABASE_URL must include a database name.');

const realtime = createRealtime({
  secret: realtimeSecret,
  db: database,
});
const serviceSecret = new TextEncoder().encode(realtimeSecret);

function sendJson(response, status, value) {
  response.writeHead(status, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(value));
}

function authorized(request) {
  const header = request.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return false;
  const token = Buffer.from(header.slice(7));
  return token.length === serviceSecret.length && timingSafeEqual(token, serviceSecret);
}

async function readUserId(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk.toString('utf8');
    if (Buffer.byteLength(body) > 1024) throw new Error('Request body too large.');
  }
  const value = JSON.parse(body);
  if (typeof value.userId !== 'string' || !/^[0-9a-f-]{36}$/i.test(value.userId)) {
    throw new Error('Invalid user identifier.');
  }
  return value.userId;
}

const server = createServer(async (request, response) => {
  if (request.method === 'GET' && request.url === '/health') {
    return sendJson(response, 200, { status: 'running' });
  }

  if (request.method !== 'POST' || request.url !== '/seal') {
    return sendJson(response, 404, { detail: 'Not found' });
  }

  if (!authorized(request)) return sendJson(response, 401, { detail: 'Unauthorized.' });

  let userId;
  try {
    userId = await readUserId(request);
  } catch {
    return sendJson(response, 400, { detail: 'Invalid request.' });
  }

  try {
    const query = rawSql(
      'SELECT id, body, created_at FROM scamtrace_live_updates WHERE owner_id = $1 ORDER BY created_at DESC, id DESC LIMIT 50',
      [userId],
    );
    const sealedQuery = await realtime.seal({ query });
    return sendJson(response, 200, sealedQuery);
  } catch (error) {
    console.error('Unable to issue a Realtime query capability.', error);
    return sendJson(response, 500, { detail: 'Unable to prepare live updates.' });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Realtime sealing service listening on 127.0.0.1:${port}`);
});
