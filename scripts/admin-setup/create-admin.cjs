const fs = require('node:fs');
const path = require('node:path');
const { parseEnv } = require('node:util');
const { parse: parseYaml } = require('yaml');

const ROOT = path.resolve(__dirname, '../..');
const ENV_FILE = path.join(__dirname, '.env');
const HOST_KEYS = ['FIREBASE_AUTH_EMULATOR_HOST', 'DATA_CONNECT_EMULATOR_HOST'];
const EXISTS_MESSAGE = 'A user with this email or username already exists. No changes were made. Update ADMIN_EMAIL and, if supplied, ADMIN_USERNAME in scripts/admin-setup/.env to create a different administrator.';
class SetupError extends Error {}

function loadFirebaseConfig(root = ROOT) {
  let projectId;
  let service;
  try {
    projectId = JSON.parse(fs.readFileSync(path.join(root, '.firebaserc'), 'utf8')).projects?.default;
    // The SQL Connect service ID and location come from dataconnect.yaml (YAML, n.d.)
    service = parseYaml(fs.readFileSync(path.join(root, 'dataconnect/dataconnect.yaml'), 'utf8'));
  } catch {
    throw new SetupError('Could not read .firebaserc and dataconnect/dataconnect.yaml. Check the repository Firebase configuration.');
  }
  if (!projectId || !service?.serviceId || !service?.location) {
    throw new SetupError('Configure projects.default in .firebaserc and serviceId/location in dataconnect/dataconnect.yaml.');
  }
  return { projectId, serviceId: service.serviceId, location: service.location };
}

function loadConfig(file = ENV_FILE, inherited = process.env) {
  if (!fs.existsSync(file)) {
    throw new SetupError('Missing scripts/admin-setup/.env. Copy scripts/admin-setup/.env.example to scripts/admin-setup/.env and fill in the settings.');
  }
  return { ...loadFirebaseConfig(), ...validateConfig(parseEnv(fs.readFileSync(file, 'utf8')), inherited) };
}

function validateConfig(values, inherited = process.env) {
  const read = key => (values[key] ?? '').trim();
  // Refuse stale local routing instead of silently changing the destination.
  if (read('SETUP_TARGET') === 'local') throw new SetupError('Admin setup is now live-only. Use the separate local seed scripts and remove the obsolete SETUP_TARGET setting.');
  for (const key of HOST_KEYS) {
    if (read(key) || inherited[key]?.trim()) {
      throw new SetupError(`Admin setup is live-only. Clear ${key} in scripts/admin-setup/.env and the shell before running it.`);
    }
  }

  const config = {
    account: {
      firstName: read('ADMIN_FIRST_NAME'), lastName: read('ADMIN_LAST_NAME'),
      username: read('ADMIN_USERNAME') || null, email: read('ADMIN_EMAIL').toLowerCase(),
      password: values.ADMIN_PASSWORD ?? '',
    },
  };
  if (!config.account.firstName || !config.account.lastName) {
    throw new SetupError('Set ADMIN_FIRST_NAME and ADMIN_LAST_NAME in scripts/admin-setup/.env.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.account.email)) throw new SetupError('Set a valid ADMIN_EMAIL in scripts/admin-setup/.env.');
  if (config.account.password.length < 6 || config.account.password.startsWith('replace-with')) {
    throw new SetupError('Set ADMIN_PASSWORD to your own password of at least 6 characters in scripts/admin-setup/.env.');
  }

  return config;
}

// Admin SDK operations work on an empty user table; no existing app admin is needed (Firebase, n.d.)c.
async function createAdmin(config, { auth, dataConnect }) {
  const account = config.account;
  // A missing Auth user is the only lookup error that lets setup continue (Firebase, n.d.)b
  try {
    await auth.getUserByEmail(account.email);
    throw new SetupError(EXISTS_MESSAGE);
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
  }

  // Check the database before creating an Auth account, including orphaned profiles (Firebase, n.d.)c.
  const existing = await dataConnect.executeGraphqlRead(`
    query CheckAdminCredentials($email: String!, $username: String!) {
      emailMatches: users(where: { email: { eq: $email } }, limit: 1) { id }
      usernameMatches: users(where: { username: { eq: $username } }, limit: 1) { id }
    }
  `, { variables: { email: account.email, username: account.username ?? '' } });
  if (existing.errors?.length || !Array.isArray(existing.data?.emailMatches) || !Array.isArray(existing.data?.usernameMatches)) {
    throw new SetupError('Could not check existing profiles. Check the Data Connect target, schema and permissions.');
  }
  if (existing.data.emailMatches?.length || (account.username && existing.data.usernameMatches?.length)) {
    throw new SetupError(EXISTS_MESSAGE);
  }

  let user;
  try {
    user = await auth.createUser({ email: account.email, password: account.password, displayName: `${account.firstName} ${account.lastName}` });
  } catch (error) {
    // Also handle an email claimed by someone else after the duplicate check (Firebase, n.d.)b.
    if (error.code === 'auth/email-already-exists') throw new SetupError(EXISTS_MESSAGE);
    throw error;
  }

  try {
    // Insert the active ADMIN profile with the Admin SDK under the new Auth UID (Firebase, n.d.)c
    const { password: _password, ...profile } = account;
    const result = await dataConnect.executeGraphql(`
      mutation SetupAdministrator(
        $id: String!, $firstName: String!, $lastName: String!, $username: String, $email: String!
      ) {
        user_insert(data: {
          id: $id, firstName: $firstName, lastName: $lastName, username: $username,
          email: $email, role: ADMIN, active: true, updatedAt_expr: "request.time"
        })
      }
    `, { variables: { id: user.uid, ...profile } });
    if (result.errors?.length || result.data?.user_insert?.id !== user.uid) throw new Error('Profile was not created.');
  } catch {
    try {
      await auth.deleteUser(user.uid);
    } catch {
      throw new SetupError('Could not save the admin profile and could not remove the new Auth account. Check Firebase Authentication before retrying.');
    }
    throw new SetupError('Could not save the admin profile. The new Auth account was removed. Check the Data Connect target, schema and permissions, then retry.');
  }
  return { id: user.uid, email: account.email };
}

async function main() {
  const config = loadConfig();
  // Lazy imports keep the test file entirely independent of the SDK and network.
  const { initializeApp, applicationDefault, deleteApp } = require('firebase-admin/app');
  const { getAuth } = require('firebase-admin/auth');
  const { getDataConnect } = require('firebase-admin/data-connect');
  // The Admin SDK signs in with Application Default Credentials (Firebase, n.d.)a
  const app = initializeApp({ projectId: config.projectId, credential: applicationDefault() }, 'admin-setup');
  console.log(`Live admin setup project: ${config.projectId}; Data Connect: ${config.location}/${config.serviceId}`);
  try {
    const result = await createAdmin(config, {
      auth: getAuth(app),
      // Connect to the configured SQL Connect service and location (Firebase, n.d.)c
      dataConnect: getDataConnect({ serviceId: config.serviceId, location: config.location }, app),
    });
    console.log(`Created active administrator ${result.email} (UID: ${result.id}). Sign in with the email and password configured in scripts/admin-setup/.env.`);
  } finally {
    await deleteApp(app).catch(() => {});
  }
}

// Run only when called directly, so the tests can import these functions (Node.js, n.d.)
if (require.main === module) {
  main().catch(error => {
    // Do not print raw SDK errors, request bodies, passwords or credential contents.
    const code = typeof error.code === 'string' && /^[a-z0-9/_-]{1,80}$/i.test(error.code) ? ` (${error.code})` : '';
    console.error(error instanceof SetupError ? error.message : `Admin setup failed${code}. Check the configured target, credentials, permissions and password requirements.`);
    process.exitCode = 1;
  });
}

module.exports = { loadConfig, loadFirebaseConfig, validateConfig, createAdmin, SetupError, EXISTS_MESSAGE };

// Firebase, n.d.a. Add the Firebase Admin SDK to your server. [online] Available at: <https://firebase.google.com/docs/admin/setup> [Accessed 26 October 2026].
// Firebase, n.d.b. Admin Authentication API Errors. [online] Available at: <https://firebase.google.com/docs/auth/admin/errors> [Accessed 26 October 2026].
// Firebase, n.d.c. Use the Admin SDK with SQL Connect. [online] Available at: <https://firebase.google.com/docs/sql-connect/admin-sdk> [Accessed 26 October 2026].
// Node.js, n.d. Modules: CommonJS modules: Accessing the main module. [online] Available at: <https://nodejs.org/api/modules.html#accessing-the-main-module> [Accessed 26 October 2026].
// YAML, n.d. Parse & Stringify: YAML.parse. [online] Available at: <https://eemeli.org/yaml/> [Accessed 26 October 2026].
