const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseEnv } = require('node:util');
const { spawnSync } = require('node:child_process');
const { EventEmitter } = require('node:events');
const { loadDemoValues, validateHost, appEnvironment } = require('./config.cjs');
const { loadAccounts } = require('./seed-demo.cjs');
const { appPlan, launchApps } = require('./start-app.cjs');

test('reading a config file does not load its passwords into the shell environment', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ihms-demo-config-'));
  const file = path.join(dir, '.env.demo');
  const before = process.env.DEMO_ADMIN_PASSWORD;
  try {
    fs.writeFileSync(file, 'DEMO_WEB_HOST=127.0.0.1\nDEMO_ADMIN_PASSWORD=local-test-only\n');
    assert.equal(loadDemoValues(file).DEMO_WEB_HOST, '127.0.0.1');
    assert.equal(process.env.DEMO_ADMIN_PASSWORD, before);
  } finally {
    fs.unlinkSync(file);
    fs.rmdirSync(dir);
  }
});

test('missing config gives the central template path rather than using live settings', () => {
  assert.throws(() => loadDemoValues(path.join(__dirname, 'missing-config-for-test')), /Copy scripts\/emulator\/\.env.demo.example/);
});

test('host validation accepts local device addresses and rejects incomplete or remote settings', () => {
  for (const host of ['127.0.0.1', '192.168.0.205', '10.0.2.2', '172.16.0.10']) {
    assert.equal(validateHost(host, 'DEMO_MOBILE_HOST'), host);
  }
  for (const host of ['', 'replace-with-pc-ip', 'https://192.168.0.205', '192.168.0.205:9399', '0.0.0.0', '8.8.8.8', '999.1.1.1']) {
    assert.throws(() => validateHost(host, 'DEMO_MOBILE_HOST'), /DEMO_MOBILE_HOST must be a local IPv4 address/);
  }
});

test('Demo children receive only their host, without account values or stale emulator overrides', () => {
  const values = { DEMO_WEB_HOST: '127.0.0.1', DEMO_MOBILE_HOST: '192.168.0.205', DEMO_ADMIN_PASSWORD: 'local-test-only' };
  const parent = { PATH: 'preserve-path', DEMO_ADMIN_PASSWORD: 'inherited-test-only', VITE_FIREBASE_EMULATOR_HOST: '10.0.0.1', EXPO_PUBLIC_FIREBASE_EMULATOR_HOST: '10.0.0.2' };
  const original = { ...parent };
  const web = appEnvironment('web', values, parent).env;
  const mobile = appEnvironment('mobile', values, parent).env;
  assert.deepEqual(web, { PATH: 'preserve-path', VITE_FIREBASE_EMULATOR_HOST: '127.0.0.1' });
  assert.deepEqual(mobile, { PATH: 'preserve-path', EXPO_PUBLIC_FIREBASE_EMULATOR_HOST: '192.168.0.205' });
  assert.deepEqual(parent, original);
  assert.throws(() => appEnvironment('mobile', { DEMO_WEB_HOST: '127.0.0.1' }, parent), /DEMO_MOBILE_HOST/);
});

test('a real child process sees the chosen host without the Demo password', () => {
  const { env } = appEnvironment('mobile', { DEMO_MOBILE_HOST: '10.0.2.2', DEMO_ADMIN_PASSWORD: 'local-test-only' });
  const result = spawnSync(process.execPath, ['-e', 'process.stdout.write(JSON.stringify({host:process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST,hasPassword:process.env.DEMO_ADMIN_PASSWORD!==undefined}))'], { env, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), { host: '10.0.2.2', hasPassword: false });
});

test('template placeholders must be replaced before seeding; populated settings cover all five roles', () => {
  const values = parseEnv(fs.readFileSync(path.join(__dirname, '.env.demo.example'), 'utf8'));
  assert.throws(() => loadAccounts(values), /DEMO_ADMIN_PASSWORD must be replaced/);
  for (const key of Object.keys(values)) if (key.endsWith('_PASSWORD')) values[key] = 'local-test-only';
  const accounts = loadAccounts(values);
  assert.deepEqual(accounts.map(account => account.role), ['ADMIN', 'MANAGER', 'SALES_REP', 'INVENTORY_CLERK', 'SUPPLIER_COORDINATOR']);
  assert.equal(new Set(accounts.map(account => account.email)).size, 5);
});

function launcherFixture(failSecondSpawn = false) {
  const signals = new EventEmitter();
  const children = [];
  const plans = ['web', 'mobile'].map(target => ({ target, cli: 'test-cli', args: [], env: {}, cwd: __dirname }));
  const spawnProcess = (_node, _args, options) => {
    if (failSecondSpawn && children.length === 1) throw new Error('test spawn failure');
    const child = new EventEmitter();
    child.stdioOption = options.stdio;
    child.killedWith = [];
    child.kill = signal => { child.killedWith.push(signal); return true; };
    children.push(child);
    return child;
  };
  launchApps(plans, spawnProcess, signals, { log() {}, error() {} });
  return { signals, children };
}

test('the combined launcher reserves keyboard input for Expo and Ctrl+C stops both apps', () => {
  const { signals, children } = launcherFixture();
  assert.deepEqual(children[0].stdioOption, ['ignore', 'inherit', 'inherit']);
  assert.equal(children[1].stdioOption, 'inherit');
  signals.emit('SIGINT');
  for (const child of children) {
    assert.deepEqual(child.killedWith, ['SIGINT']);
    child.emit('close', null, 'SIGINT');
  }
  assert.equal(signals.exitCode, 0);
  assert.equal(signals.listenerCount('SIGINT'), 0);
  assert.equal(signals.listenerCount('SIGTERM'), 0);
});

test('if one app exits with an error the combined launcher stops the other and reports failure', () => {
  const { signals, children } = launcherFixture();
  children[0].emit('close', 1, null);
  assert.deepEqual(children[1].killedWith, ['SIGTERM']);
  children[1].emit('close', null, 'SIGTERM');
  assert.equal(signals.exitCode, 1);
  assert.equal(signals.listenerCount('SIGINT'), 0);
});

test('a failed second spawn cleans up the app already started', () => {
  const { signals, children } = launcherFixture(true);
  assert.equal(children.length, 1);
  assert.deepEqual(children[0].killedWith, ['SIGTERM']);
  children[0].emit('close', null, 'SIGTERM');
  assert.equal(signals.exitCode, 1);
  assert.equal(signals.listenerCount('SIGTERM'), 0);
});

test('the combined launcher builds separate CLI plans and applies offline only to mobile', () => {
  const values = { DEMO_WEB_HOST: '127.0.0.1', DEMO_MOBILE_HOST: '10.0.2.2' };
  const web = appPlan('web', values, true);
  const mobile = appPlan('mobile', values, true);
  assert.equal(web.args.includes('--offline'), false);
  assert.equal(mobile.args.includes('--offline'), true);
  assert.equal(path.basename(web.cwd), 'Web_UI');
  assert.equal(path.basename(mobile.cwd), 'Mobile_UI');
  assert.equal(web.env.VITE_FIREBASE_EMULATOR_HOST, '127.0.0.1');
  assert.equal(mobile.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST, '10.0.2.2');
});
