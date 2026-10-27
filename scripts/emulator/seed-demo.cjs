// Emulator connection APIs follow Firebase guidance (Firebase, n.d.)a (Firebase, n.d.)d
// Provisions Demo accounts, hospitals and stocked products after the base emulator seed
// Local Auth + Data Connect only: no production endpoint or fallback is permitted
const { SetupError, loadDemoValues } = require('./config.cjs');
const { PROJECT, AUTH_ORIGIN, DATA_ORIGIN, BASE_IDS, localRequest } = require('./client.cjs');
const { loadFixtures, seedFixtures, sameId } = require('./seed-data.cjs');
const { initializeApp, deleteApp } = require('firebase/app');
const {
  getAuth, connectAuthEmulator, createUserWithEmailAndPassword, signInWithEmailAndPassword,
} = require('firebase/auth');
const { getDataConnect, connectDataConnectEmulator, terminate, QueryFetchPolicy } = require('firebase/data-connect');
const mobileSdk = require('../../Mobile_UI/src/dataconnect-generated');
const webSdk = require('../../Web_UI/src/dataconnect-generated');

const ADMIN_EMAIL = 'emu@test.com';
// DEMO_ADMIN is a second administrator; emu@test.com stays the seed-emulator.cjs account
const ROLES = [
  { role: 'ADMIN', prefix: 'DEMO_ADMIN' },
  { role: 'MANAGER', prefix: 'DEMO_MANAGER' },
  { role: 'SALES_REP', prefix: 'DEMO_SALES_REP' },
  { role: 'INVENTORY_CLERK', prefix: 'DEMO_INVENTORY_CLERK' },
  { role: 'SUPPLIER_COORDINATOR', prefix: 'DEMO_SUPPLIER_COORDINATOR' },
];

// Reads the ignored .env.demo file so passwords never live in source control or command history
function loadAccounts(values = loadDemoValues()) {
  const problems = [];
  const accounts = ROLES.map(({ role, prefix }) => {
    // An .env.demo made from an older template lacks whole account blocks
    if (!(`${prefix}_EMAIL` in values)) {
      problems.push(`${prefix}_* settings are missing; copy that block from scripts/emulator/.env.demo.example`);
      return null;
    }
    const read = (name) => (values[`${prefix}_${name}`] ?? '').trim();
    const account = {
      role,
      email: read('EMAIL').toLowerCase(),
      password: values[`${prefix}_PASSWORD`] ?? '',
      firstName: read('FIRST_NAME'),
      lastName: read('LAST_NAME'),
      username: read('USERNAME') || null,
    };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.email)) problems.push(`${prefix}_EMAIL must be an email address`);
    if (account.email === ADMIN_EMAIL) problems.push(`${prefix}_EMAIL must not reuse the ${ADMIN_EMAIL} administrator`);
    if (account.password.length < 6 || account.password.startsWith('replace-with')) {
      problems.push(`${prefix}_PASSWORD must be replaced with at least 6 characters`);
    }
    if (!account.firstName) problems.push(`${prefix}_FIRST_NAME is required`);
    if (!account.lastName) problems.push(`${prefix}_LAST_NAME is required`);
    return account;
  });
  const emails = accounts.filter(Boolean).map((account) => account.email);
  if (new Set(emails).size !== emails.length) problems.push('Each account needs a different email address');
  if (problems.length) throw new SetupError(`Fix scripts/emulator/.env.demo:\n  - ${problems.join('\n  - ')}`);
  return accounts;
}

// Reuses an existing Auth account, so reruns never duplicate users
async function signInOrCreate(auth, account) {
  try {
    return await createUserWithEmailAndPassword(auth, account.email, account.password);
  } catch (error) {
    if (error.code !== 'auth/email-already-in-use') throw error;
  }
  try {
    return await signInWithEmailAndPassword(auth, account.email, account.password);
  } catch (error) {
    if (['auth/invalid-credential', 'auth/wrong-password', 'auth/invalid-login-credentials'].includes(error.code)) {
      throw new SetupError(`${account.email} already exists with a different password. Restore its earlier .env.demo password, or restart the emulators and seed again.`);
    }
    throw error;
  }
}

// Seed records use Data Connect upsert mutations with the emulator-only owner token (Firebase, n.d.)b
// Only this account's User row is written; products, scans and sales documents are never touched
async function upsertProfile(uid, account) {
  const seeded = await localRequest(
    `${DATA_ORIGIN}/v1/projects/${PROJECT}/locations/europe-west1/services/infinitas-health-service:executeGraphql`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' },
      body: JSON.stringify({
        query: `mutation SeedDemoAccount(
          $uid: String!, $firstName: String!, $lastName: String!, $username: String, $email: String!, $role: UserRole!
        ) {
          user_upsert(data: {
            id: $uid, firstName: $firstName, lastName: $lastName, username: $username,
            email: $email, role: $role, active: true, updatedAt_expr: "request.time"
          })
        }`,
        variables: {
          uid,
          firstName: account.firstName,
          lastName: account.lastName,
          username: account.username,
          email: account.email,
          role: account.role,
        },
      }),
    },
  );
  if (!seeded.data?.user_upsert?.id) throw new Error(`The emulator did not return the ${account.role} profile.`);
}

// Generated SDK query calls follow Firebase client integration (Firebase, n.d.)c
// Checks the profile each app would load, using both apps' generated SDKs and the account's own Auth token
async function verifyProfile(app, uid, account) {
  const dc = getDataConnect(app, mobileSdk.connectorConfig);
  connectDataConnectEmulator(dc, '127.0.0.1', 9399);
  try {
    const options = { fetchPolicy: QueryFetchPolicy.SERVER_ONLY };
    for (const [label, sdk] of [['mobile', mobileSdk], ['web', webSdk]]) {
      const { data } = await sdk.getCurrentUser(dc, options);
      const [user] = data.users;
      if (data.users.length !== 1 || user.id !== uid || user.role !== account.role || !user.active || user.email !== account.email) {
        throw new Error(`The ${label} SDK did not return an active ${account.role} profile for ${account.email}.`);
      }
    }
  } finally {
    await terminate(dc);
  }
}

// Check the exact SDK queries the order forms use, signed in as the configured Sales Rep.
async function verifyOrderData(account, fixtures) {
  const app = initializeApp({ projectId: PROJECT, apiKey: 'emulator-only', appId: 'demo-data-check' }, 'demo-data-check');
  let dc;
  try {
    const auth = getAuth(app);
    connectAuthEmulator(auth, AUTH_ORIGIN, { disableWarnings: true });
    const credential = await signInWithEmailAndPassword(auth, account.email, account.password);
    dc = getDataConnect(app, mobileSdk.connectorConfig);
    connectDataConnectEmulator(dc, '127.0.0.1', 9399);
    const options = { fetchPolicy: QueryFetchPolicy.SERVER_ONLY };
    for (const [label, sdk] of [['mobile', mobileSdk], ['web', webSdk]]) {
      const [form, reps] = await Promise.all([sdk.getOrderFormData(dc, options), sdk.listSalesReps(dc, options)]);
      if (!reps.data.users.some(user => user.id === credential.user.uid && user.active)) {
        throw new Error(`The ${label} order form cannot select the configured active Sales Rep.`);
      }
      for (const hospital of fixtures.hospitals) {
        if (!form.data.hospitals.some(row => sameId(row.id, hospital.id))) throw new Error(`The ${label} order form is missing a Demo hospital.`);
      }
      for (const product of fixtures.products) {
        const row = form.data.products.find(entry => sameId(entry.id, product.id));
        const batch = row?.productBatches.find(entry => sameId(entry.id, product.batchId));
        const stock = batch?.inventory.find(entry => sameId(entry.location.id, BASE_IDS.warehouse));
        if (!stock || !Number.isInteger(stock.quantity) || stock.quantity < 0) {
          throw new Error(`The ${label} order form is missing the stock record for a Demo product.`);
        }
      }
    }
  } finally {
    if (dc) await terminate(dc);
    await deleteApp(app);
  }
}

async function main() {
  const values = loadDemoValues();
  const accounts = loadAccounts(values);
  const fixtures = loadFixtures(values);
  // Fail before creating a user if Data Connect is not available
  await localRequest(`${DATA_ORIGIN}/emulator/info`);

  for (const account of accounts) {
    const app = initializeApp(
      { projectId: PROJECT, apiKey: 'emulator-only', appId: 'demo-emulator-seed' },
      `demo-seed-${account.role}`,
    );
    try {
      const auth = getAuth(app);
      connectAuthEmulator(auth, AUTH_ORIGIN, { disableWarnings: true });
      const credential = await signInOrCreate(auth, account);
      await upsertProfile(credential.user.uid, account);
      await verifyProfile(app, credential.user.uid, account);
      console.log(`Verified ${account.role.padEnd(20)} ${account.email}`);
    } finally {
      await deleteApp(app);
    }
  }

  const result = await seedFixtures(fixtures);
  await verifyOrderData(accounts.find(account => account.role === 'SALES_REP'), fixtures);
  console.log(`Demo data: ${result.hospitalsCreated} hospitals, ${result.productsCreated} products and ${result.batchesCreated} stocked batches created.`);
  console.log(`Verified both order forms: ${fixtures.hospitals.length} configured hospitals, ${fixtures.products.length} products and the active Demo Sales Rep.`);
  console.log('Existing Demo records and remaining stock were preserved. Fixture edits take effect on a fresh emulator or a new numbered slot.');
  console.log('The base administrator is provided by npm run seed:emu-simple.');
  console.log('Passwords: scripts/emulator/.env.demo (admin: Docs/FIREBASE-EMULATOR-GUIDE.md). Rerun after every emulator restart.');
}

// The Firebase client may retain background timers; all writes and checks above are awaited before exiting this CLI
if (require.main === module) {
  main().then(() => {
    process.stdout.write('', () => process.exit(0));
  }).catch((error) => {
    console.error(`Demo account seed failed: ${error.message}`);
    if (!(error instanceof SetupError)) {
      console.error('Start Auth on 9099 and Data Connect on 9399 using emulators.json, run from the repository root, then retry.');
    }
    process.stderr.write('', () => process.exit(1));
  });
}

module.exports = { loadAccounts };

// Firebase, n.d.a. Connect your app to the Authentication Emulator. [online] Available at: <https://firebase.google.com/docs/emulator-suite/connect_auth> [Accessed 25 October 2026].
// Firebase, n.d.b. Implement SQL Connect mutations. [online] Available at: <https://firebase.google.com/docs/sql-connect/mutations-guide> [Accessed 25 October 2026].
// Firebase, n.d.c. Use generated web SDKs. [online] Available at: <https://firebase.google.com/docs/sql-connect/web-sdk> [Accessed 25 October 2026].
// Firebase, n.d.d. Use the SQL Connect emulator for CI/CD. [online] Available at: <https://firebase.google.com/docs/sql-connect/data-connect-emulator-suite> [Accessed 25 October 2026].
