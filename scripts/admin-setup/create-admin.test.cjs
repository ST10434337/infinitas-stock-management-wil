const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { loadConfig, loadFirebaseConfig, validateConfig, createAdmin, EXISTS_MESSAGE } = require('./create-admin.cjs');

const values = {
  ADMIN_FIRST_NAME: ' Ada ', ADMIN_LAST_NAME: ' Admin ', ADMIN_USERNAME: ' ada ',
  ADMIN_EMAIL: 'ADA@example.com', ADMIN_PASSWORD: 'test-only-password',
};
const config = () => validateConfig(values, {});

// Mock functions stand in for the Admin SDK and record each call (Node.js, n.d.)b
function fixture() {
  return {
    auth: {
      getUserByEmail: test.mock.fn(async () => { throw { code: 'auth/user-not-found' }; }),
      createUser: test.mock.fn(async () => ({ uid: 'new-admin' })),
      deleteUser: test.mock.fn(async () => {}),
    },
    dataConnect: {
      executeGraphqlRead: test.mock.fn(async () => ({ data: { emailMatches: [], usernameMatches: [] } })),
      executeGraphql: test.mock.fn(async () => ({ data: { user_insert: { id: 'new-admin' } } })),
    },
  };
}

test('validates only the account settings, preserves the password, and refuses local routing', () => {
  assert.throws(() => loadConfig(path.join(__dirname, 'missing-file'), {}), /Copy scripts\/admin-setup\/\.env.example/);
  for (const key of ['ADMIN_FIRST_NAME', 'ADMIN_LAST_NAME', 'ADMIN_EMAIL', 'ADMIN_PASSWORD']) {
    assert.throws(() => validateConfig({ ...values, [key]: '' }, {}));
  }
  assert.throws(() => validateConfig({ ...values, SETUP_TARGET: 'local' }, {}), /live-only/);
  assert.throws(() => validateConfig(values, { FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099' }), /live-only/);
  assert.throws(() => validateConfig({ ...values, DATA_CONNECT_EMULATOR_HOST: 'localhost:9399' }, {}), /live-only/);
  assert.equal(validateConfig({ ...values, ADMIN_PASSWORD: '  keep # spaces  ' }, {}).account.password, '  keep # spaces  ');
});

test('reads the destination from the repository Firebase configuration', () => {
  // A temporary folder stands in for the repository root (Node.js, n.d.)a
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ihms-admin-setup-'));
  try {
    fs.mkdirSync(path.join(root, 'dataconnect'));
    fs.writeFileSync(path.join(root, '.firebaserc'), JSON.stringify({ projects: { default: 'configured-project' } }));
    fs.writeFileSync(path.join(root, 'dataconnect/dataconnect.yaml'), 'serviceId: "configured-service"\nlocation: europe-west1 # existing Firebase location\n');
    assert.deepEqual(loadFirebaseConfig(root), { projectId: 'configured-project', serviceId: 'configured-service', location: 'europe-west1' });
    fs.writeFileSync(path.join(root, '.firebaserc'), '{}');
    assert.throws(() => loadFirebaseConfig(root), /projects.default/);
  } finally {
    fs.unlinkSync(path.join(root, '.firebaserc'));
    fs.unlinkSync(path.join(root, 'dataconnect/dataconnect.yaml'));
    fs.rmdirSync(path.join(root, 'dataconnect'));
    fs.rmdirSync(root);
  }
});

test('creates an Auth account and active ADMIN profile with the same UID, without storing the password in Data Connect', async () => {
  const services = fixture();
  const result = await createAdmin(config(), services);
  assert.deepEqual(result, { id: 'new-admin', email: 'ada@example.com' });
  assert.deepEqual(services.auth.createUser.mock.calls[0].arguments, [{ email: 'ada@example.com', password: 'test-only-password', displayName: 'Ada Admin' }]);
  const [query, options] = services.dataConnect.executeGraphql.mock.calls[0].arguments;
  assert.match(query, /role: ADMIN, active: true/);
  assert.deepEqual(options.variables, { id: 'new-admin', firstName: 'Ada', lastName: 'Admin', username: 'ada', email: 'ada@example.com' });
  assert.equal(services.auth.deleteUser.mock.callCount(), 0);
});

test('allows a blank optional username and ignores existing blank usernames', async () => {
  const services = fixture();
  services.dataConnect.executeGraphqlRead.mock.mockImplementation(async () => ({ data: { emailMatches: [], usernameMatches: [{ id: 'someone' }] } }));
  await createAdmin(validateConfig({ ...values, ADMIN_USERNAME: ' ' }, {}), services);
  assert.equal(services.dataConnect.executeGraphql.mock.calls[0].arguments[1].variables.username, null);
});

test('refuses existing Auth emails, profile emails or usernames without modifying any account', async () => {
  for (const duplicate of ['auth', 'email', 'username']) {
    const services = fixture();
    if (duplicate === 'auth') services.auth.getUserByEmail.mock.mockImplementation(async () => ({ uid: 'existing' }));
    else services.dataConnect.executeGraphqlRead.mock.mockImplementation(async () => ({ data: {
      emailMatches: duplicate === 'email' ? [{ id: 'existing' }] : [],
      usernameMatches: duplicate === 'username' ? [{ id: 'existing' }] : [],
    } }));
    await assert.rejects(createAdmin(config(), services), { message: EXISTS_MESSAGE });
    assert.equal(services.auth.createUser.mock.callCount(), 0);
    assert.equal(services.auth.deleteUser.mock.callCount(), 0);
    assert.equal(services.dataConnect.executeGraphql.mock.callCount(), 0);
  }
});

test('does not create an account when the initial database check fails', async () => {
  const services = fixture();
  services.dataConnect.executeGraphqlRead.mock.mockImplementation(async () => { throw new Error('Unavailable'); });
  await assert.rejects(createAdmin(config(), services), /Unavailable/);
  assert.equal(services.auth.createUser.mock.callCount(), 0);
  services.dataConnect.executeGraphqlRead.mock.mockImplementation(async () => ({ data: {} }));
  await assert.rejects(createAdmin(config(), services), /Could not check existing profiles/);
  assert.equal(services.auth.createUser.mock.callCount(), 0);
});

test('handles an email claimed during creation without saving or deleting an existing account', async () => {
  const services = fixture();
  services.auth.createUser.mock.mockImplementation(async () => { throw { code: 'auth/email-already-exists' }; });
  await assert.rejects(createAdmin(config(), services), { message: EXISTS_MESSAGE });
  assert.equal(services.auth.deleteUser.mock.callCount(), 0);
  assert.equal(services.dataConnect.executeGraphql.mock.callCount(), 0);
});

test('removes only the newly created Auth account if profile creation fails', async () => {
  const services = fixture();
  services.dataConnect.executeGraphql.mock.mockImplementation(async () => { throw new Error('Insert failed'); });
  await assert.rejects(createAdmin(config(), services), /new Auth account was removed/);
  assert.deepEqual(services.auth.deleteUser.mock.calls[0].arguments, ['new-admin']);
  services.auth.deleteUser.mock.mockImplementation(async () => { throw new Error('Cleanup failed'); });
  await assert.rejects(createAdmin(config(), services), /could not remove the new Auth account/);
});

// Node.js, n.d.a. File system: fs.mkdtempSync(prefix[, options]). [online] Available at: <https://nodejs.org/api/fs.html#fsmkdtempsyncprefix-options> [Accessed 26 October 2026].
// Node.js, n.d.b. Test runner: Mocking. [online] Available at: <https://nodejs.org/api/test.html#mocking> [Accessed 26 October 2026].
