const fs = require('node:fs');
const path = require('node:path');
const { isIPv4 } = require('node:net');
const { parseEnv } = require('node:util');

const ROOT = path.resolve(__dirname, '../..');
const ENV_FILE = path.join(__dirname, '.env.demo');
const CLIENT_HOST_KEYS = ['VITE_FIREBASE_EMULATOR_HOST', 'EXPO_PUBLIC_FIREBASE_EMULATOR_HOST'];

class SetupError extends Error {}

// Read the central file without adding account passwords to process.env (Node.js, n.d.).
function loadDemoValues(file = ENV_FILE) {
  if (!fs.existsSync(file)) {
    throw new SetupError('Missing scripts/emulator/.env.demo. Copy scripts/emulator/.env.demo.example to scripts/emulator/.env.demo and fill in the settings.');
  }
  try {
    return parseEnv(fs.readFileSync(file, 'utf8'));
  } catch {
    throw new SetupError('Could not read scripts/emulator/.env.demo. Check its NAME=value lines.');
  }
}

function validateHost(value, key) {
  const host = (value ?? '').trim();
  const parts = host.split('.').map(Number);
  const local = parts[0] === 127 || parts[0] === 10
    || (parts[0] === 192 && parts[1] === 168)
    || (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31);
  if (!isIPv4(host) || !local) {
    throw new SetupError(`${key} must be a local IPv4 address without http:// or a port. For a phone, use the PC's Wi-Fi IPv4 address from ipconfig; for an Android virtual device, use 10.0.2.2.`);
  }
  return host;
}

function appEnvironment(target, values, inherited = process.env) {
  if (!['web', 'mobile'].includes(target)) throw new SetupError('Choose web or mobile.');
  const setting = target === 'web' ? 'DEMO_WEB_HOST' : 'DEMO_MOBILE_HOST';
  const host = validateHost(values[setting], setting);
  const env = {};
  for (const [key, value] of Object.entries(inherited)) {
    const upper = key.toUpperCase();
    // Pass normal shell settings through; account settings stay in the seed process.
    if (!upper.startsWith('DEMO_') && !CLIENT_HOST_KEYS.includes(upper)) env[key] = value;
  }
  env[target === 'web' ? CLIENT_HOST_KEYS[0] : CLIENT_HOST_KEYS[1]] = host;
  return { host, env };
}

module.exports = { ROOT, ENV_FILE, SetupError, loadDemoValues, validateHost, appEnvironment };

// Node.js, n.d. Util: util.parseEnv(content). [online] Available at: <https://nodejs.org/api/util.html#utilparseenvcontent> [Accessed 26 October 2026].
