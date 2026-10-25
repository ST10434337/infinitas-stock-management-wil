// Emulator connection APIs follow Firebase guidance (Firebase, n.d.)a (Firebase, n.d.)d.
// Seeds local Auth + Data Connect only. No production endpoint or fallback is permitted.
const { initializeApp, deleteApp } = require('firebase/app');
const {
  getAuth, connectAuthEmulator, createUserWithEmailAndPassword, signInWithEmailAndPassword,
} = require('firebase/auth');
const { getDataConnect, connectDataConnectEmulator, terminate, QueryFetchPolicy } = require('firebase/data-connect');
const sdk = require('../../Mobile_UI/src/dataconnect-generated');

const PROJECT = 'infinitas-health';
const AUTH_ORIGIN = 'http://127.0.0.1:9099';
const DATA_ORIGIN = 'http://127.0.0.1:9399';
const EMAIL = 'emu@test.com';
const PASSWORD = 'dev123';
const IDS = {
  manufacturer: 'a1000000-0000-4000-8000-000000000001',
  supplier: 'a1000000-0000-4000-8000-000000000002',
  warehouse: 'a1000000-0000-4000-8000-000000000003',
};

async function localRequest(url, options = {}) {
  const target = new URL(url);
  if (target.protocol !== 'http:' || target.hostname !== '127.0.0.1' || !['9099', '9399'].includes(target.port)) {
    throw new Error('Refusing to contact a non-emulator endpoint.');
  }
  const response = await fetch(target, { ...options, redirect: 'error', signal: AbortSignal.timeout(15000) });
  const body = await response.json();
  if (!response.ok || body.errors?.length) {
    throw new Error(JSON.stringify(body.error ?? body.errors ?? { status: response.status }));
  }
  return body;
}

async function main() {
  // Fail before creating a user if Data Connect is not available.
  await localRequest(`${DATA_ORIGIN}/emulator/info`);
  const app = initializeApp({ projectId: PROJECT, apiKey: 'emulator-only', appId: 'capture-emulator-seed' }, 'capture-emulator-seed');
  let dc;
  try {
    const auth = getAuth(app);
    connectAuthEmulator(auth, AUTH_ORIGIN, { disableWarnings: true });
    let credential;
    try {
      credential = await createUserWithEmailAndPassword(auth, EMAIL, PASSWORD);
    } catch (error) {
      if (error.code !== 'auth/email-already-in-use') throw error;
      credential = await signInWithEmailAndPassword(auth, EMAIL, PASSWORD);
    }

    // Seed records use Data Connect upsert mutations (Firebase, n.d.)b.
    const seeded = await localRequest(
      `${DATA_ORIGIN}/v1/projects/${PROJECT}/locations/europe-west1/services/infinitas-health-service:executeGraphql`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' },
        body: JSON.stringify({
          query: `mutation SeedCaptureEmulator($uid: String!) {
            user_upsert(data: {
              id: $uid, firstName: "Emulator", lastName: "Admin", username: "emu-admin",
              email: "emu@test.com", role: ADMIN, active: true, updatedAt_expr: "request.time"
            })
            manufacturer_upsert(data: {
              id: "${IDS.manufacturer}", name: "Emulator Test Manufacturer", country: "South Africa",
              updatedAt_expr: "request.time"
            })
            supplier_upsert(data: {
              id: "${IDS.supplier}", name: "Emulator Test Supplier", manufacturerId: "${IDS.manufacturer}",
              currency: "ZAR", updatedAt_expr: "request.time"
            })
            inventoryLocation_upsert(data: {
              id: "${IDS.warehouse}", name: "Emulator Test Warehouse", description: "Local Capture testing only"
            })
          }`,
          variables: { uid: credential.user.uid },
        }),
      },
    );
    if (!seeded.data?.user_upsert?.id) throw new Error('The emulator did not return the seeded user.');

    // Generated SDK query calls follow Firebase client integration (Firebase, n.d.)c.
    // Verify with the app's generated client SDK and the test user's actual Auth token.
    dc = getDataConnect(app, sdk.connectorConfig);
    connectDataConnectEmulator(dc, '127.0.0.1', 9399);
    const options = { fetchPolicy: QueryFetchPolicy.SERVER_ONLY };
    const profile = await sdk.getCurrentUser(dc, options);
    const user = profile.data.users.find((entry) => entry.id === credential.user.uid);
    if (!user || !user.active || user.role !== 'ADMIN') throw new Error('Admin profile verification failed.');
    await sdk.findCaptureDuplicates(dc, { gtins: ['20000000000103'], skus: [], serialNumbers: [] }, options);
    const [manufacturers, suppliers, locations] = await Promise.all([
      sdk.listManufacturers(dc, options), sdk.listSuppliers(dc, options), sdk.listInventoryLocations(dc, options),
    ]);
    const sameId = (actual, expected) => actual.replace(/-/g, '').toLowerCase() === expected.replace(/-/g, '').toLowerCase();
    if (!manufacturers.data.manufacturers.some((entry) => sameId(entry.id, IDS.manufacturer))
      || !suppliers.data.suppliers.some((entry) => sameId(entry.id, IDS.supplier))
      || !locations.data.inventoryLocations.some((entry) => sameId(entry.id, IDS.warehouse))) {
      throw new Error('Capture dropdown verification failed.');
    }

    console.log('Local emulator seed and authenticated duplicate lookup verified.');
    console.log(`Sign in: ${EMAIL} / ${PASSWORD}`);
    console.log('Verified ADMIN                emu@test.com');
    console.log('Role: ADMIN (active)');
    console.log('Select: Emulator Test Manufacturer / Emulator Test Supplier / Emulator Test Warehouse');
    console.log('No products were created. Rerun this script whenever the in-memory emulators restart.');
  } finally {
    if (dc) await terminate(dc);
    await deleteApp(app);
  }
}

// The Firebase client may retain background timers; all writes and checks above are awaited before exiting this CLI.
main().then(() => {
  process.stdout.write('', () => process.exit(0));
}).catch((error) => {
  console.error(`Emulator seed failed: ${error.message}`);
  console.error('Start Auth on 9099 and Data Connect on 9399 using emulators.json, then retry.');
  process.stderr.write('', () => process.exit(1));
});

// Firebase, n.d.a. Connect your app to the Authentication Emulator. [online] Available at: <https://firebase.google.com/docs/emulator-suite/connect_auth> [Accessed 25 October 2026].
// Firebase, n.d.b. Implement SQL Connect mutations. [online] Available at: <https://firebase.google.com/docs/sql-connect/mutations-guide> [Accessed 25 October 2026].
// Firebase, n.d.c. Use generated web SDKs. [online] Available at: <https://firebase.google.com/docs/sql-connect/web-sdk> [Accessed 25 October 2026].
// Firebase, n.d.d. Use the SQL Connect emulator for CI/CD. [online] Available at: <https://firebase.google.com/docs/sql-connect/data-connect-emulator-suite> [Accessed 25 October 2026].
