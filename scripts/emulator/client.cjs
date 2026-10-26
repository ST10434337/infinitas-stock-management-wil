const PROJECT = 'infinitas-health';
const AUTH_ORIGIN = 'http://127.0.0.1:9099';
const DATA_ORIGIN = 'http://127.0.0.1:9399';
const BASE_IDS = {
  manufacturer: 'a1000000-0000-4000-8000-000000000001',
  supplier: 'a1000000-0000-4000-8000-000000000002',
  warehouse: 'a1000000-0000-4000-8000-000000000003',
};

// The seed's owner access is restricted to these local emulator ports.
async function localRequest(url, options = {}) {
  const target = new URL(url);
  if (target.protocol !== 'http:' || target.hostname !== '127.0.0.1' || !['9099', '9399'].includes(target.port)) {
    throw new Error('Refusing to contact a non-emulator endpoint.');
  }
  const response = await fetch(target, { ...options, redirect: 'error', signal: AbortSignal.timeout(15000) });
  const body = await response.json();
  if (!response.ok || body.errors?.length) {
    if (body.errors?.length) {
      const messages = body.errors.slice(0, 4).map(error => error.message).join('\n');
      throw new Error(`${messages}${body.errors.length > 4 ? `\n(${body.errors.length - 4} more diagnostics)` : ''}`);
    }
    throw new Error(JSON.stringify(body.error ?? body.errors ?? { status: response.status }));
  }
  return body;
}

async function executeGraphql(query, variables = {}) {
  const result = await localRequest(`${DATA_ORIGIN}/v1/projects/${PROJECT}/locations/europe-west1/services/infinitas-health-service:executeGraphql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' },
    body: JSON.stringify({ query, variables }),
  });
  return result.data;
}

module.exports = { PROJECT, AUTH_ORIGIN, DATA_ORIGIN, BASE_IDS, localRequest, executeGraphql };
