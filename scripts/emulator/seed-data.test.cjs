const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseEnv } = require('node:util');
const { loadFixtures, planFixtures, fixtureMutation, seedFixtures } = require('./seed-data.cjs');
const { BASE_IDS, localRequest } = require('./client.cjs');

const settings = () => parseEnv(fs.readFileSync(path.join(__dirname, '.env.demo.example'), 'utf8'));
const emptyState = () => ({
  users: [{ id: 'base-admin-uid', email: 'emu@test.com', active: true, role: 'ADMIN' }],
  hospitals: [], products: [], productBatches: [], inventories: [],
});

test('the template gives two hospitals and three stocked, correctly identified products', () => {
  const fixtures = loadFixtures(settings());
  assert.equal(fixtures.hospitals.length, 2);
  assert.equal(fixtures.products.length, 3);
  assert.deepEqual(fixtures.products.map(row => row.quantity), [50, 30, 10]);
  assert.equal(new Set(fixtures.products.map(row => row.id)).size, 3);
  assert.equal(new Set(fixtures.products.map(row => row.gtin)).size, 3);
});

test('fixture values and counts can be customised or disabled independently', () => {
  const values = settings();
  Object.assign(values, { DEMO_HOSPITAL_COUNT: '1', DEMO_PRODUCT_COUNT: '1', DEMO_HOSPITAL_1_NAME: 'My Test Hospital', DEMO_PRODUCT_1_NAME: 'My Test Product', DEMO_PRODUCT_1_UNIT_COST: '12.34', DEMO_PRODUCT_1_QUANTITY: '7' });
  const fixtures = loadFixtures(values);
  assert.equal(fixtures.hospitals[0].name, 'My Test Hospital');
  assert.equal(fixtures.products[0].name, 'My Test Product');
  assert.equal(fixtures.products[0].cost, 12.34);
  assert.equal(fixtures.products[0].quantity, 7);
  assert.deepEqual(loadFixtures({ DEMO_HOSPITAL_COUNT: '0', DEMO_PRODUCT_COUNT: '0' }), { hospitals: [], products: [] });
});

test('invalid quantity, money, dates, identifiers and serialised quantities fail before seeding', () => {
  for (const changes of [
    { DEMO_PRODUCT_COUNT: '51' }, { DEMO_HOSPITAL_COUNT: '' },
    { DEMO_PRODUCT_1_QUANTITY: '0' }, { DEMO_PRODUCT_1_QUANTITY: '1.5' },
    { DEMO_PRODUCT_1_UNIT_COST: '-1' }, { DEMO_PRODUCT_1_UNIT_COST: '12.345' },
    { DEMO_PRODUCT_1_EXPIRY_DATE: '2029-02-30' }, { DEMO_PRODUCT_1_EXPIRY_DATE: '2025-01-01' },
    { DEMO_PRODUCT_1_SERIAL_NUMBER: 'SERIAL-1', DEMO_PRODUCT_1_QUANTITY: '2' },
    { DEMO_PRODUCT_1_GTIN: '12345678901234' }, { DEMO_PRODUCT_2_SKU: 'DEMO-STOCK-001' },
    { DEMO_HOSPITAL_2_CUSTOMER_CODE: 'DEMO-H001' },
  ]) assert.throws(() => loadFixtures({ ...settings(), ...changes }), /Fix Demo fixture settings/);
});

test('initial stock includes the product, batch, warehouse balance and one intake movement', () => {
  const fixtures = loadFixtures(settings());
  const operations = planFixtures(fixtures, emptyState());
  assert.equal(operations.length, 14);
  for (const [i, product] of fixtures.products.entries()) {
    const find = table => operations.find(op => op.alias === `${table}${i + 1}`);
    assert.equal(find('p').fields.landedCost[1], product.cost);
    assert.equal(find('b').fields.purchasePrice[1], product.cost);
    assert.equal(find('b').fields.status[1], 'AVAILABLE');
    assert.equal(find('i').fields.locationId[1], BASE_IDS.warehouse);
    assert.equal(find('i').fields.quantity[1], product.quantity);
    assert.equal(find('m').fields.userId[1], 'base-admin-uid');
    assert.equal(find('m').fields.movementType[1], 'INTAKE');
  }
});

test('configurable strings stay in variables and all fixture inserts share a transaction', () => {
  const values = settings();
  values.DEMO_PRODUCT_1_NAME = 'Name "with quotes" and { braces }';
  const operations = planFixtures(loadFixtures(values), emptyState());
  const mutation = fixtureMutation(operations);
  assert.match(mutation.query, /@transaction/);
  assert.equal(mutation.query.includes(values.DEMO_PRODUCT_1_NAME), false);
  assert.equal(mutation.variables.p1Name, values.DEMO_PRODUCT_1_NAME);
  assert.equal(mutation.variables.i1Quantity, 50);
  assert.equal(Object.keys(mutation.variables).some(key => key.includes('_')), false);
});

test('rerunning after stock is used preserves balances and never writes the existing fixtures again', async () => {
  const fixtures = loadFixtures(settings());
  const state = emptyState();
  const initial = planFixtures(fixtures, state);
  // Model the already-created records after an order used three boxes.
  state.hospitals = fixtures.hospitals;
  state.products = fixtures.products;
  state.productBatches = fixtures.products.map(row => ({ id: row.batchId, serialNumber: row.serialNumber }));
  state.inventories = fixtures.products.map((row, i) => ({ batch: { id: row.batchId }, location: { id: BASE_IDS.warehouse }, quantity: row.quantity - (i === 0 ? 3 : 0) }));
  let requests = 0;
  const result = await seedFixtures(fixtures, async query => {
    requests++;
    assert.match(query, /^query DemoSeedState/);
    return state;
  });
  assert.equal(initial.filter(op => op.table === 'stockMovement').length, 3);
  assert.deepEqual(result, { hospitalsCreated: 0, productsCreated: 0, batchesCreated: 0 });
  assert.equal(state.inventories[0].quantity, 47);
  assert.equal(requests, 1);
  const changed = loadFixtures({ ...settings(), DEMO_PRODUCT_1_QUANTITY: '100', DEMO_PRODUCT_1_UNIT_COST: '999' });
  assert.deepEqual(planFixtures(changed, state), []);
  assert.equal(state.inventories[0].quantity, 47);
});

test('conflicting user-created identifiers and a missing base administrator are refused', () => {
  const fixtures = loadFixtures(settings());
  const missingAdmin = emptyState();
  missingAdmin.users = [];
  assert.throws(() => planFixtures(fixtures, missingAdmin), /seed:emu-simple/);
  const state = emptyState();
  state.products = [{ id: 'unrelated-product', sku: fixtures.products[0].sku }];
  assert.throws(() => planFixtures(fixtures, state), /already used by another product/);
});

test('all seed HTTP requests retain the loopback-only endpoint guard', async () => {
  for (const url of ['https://example.com', 'http://localhost:9099', 'http://127.0.0.1:8080', 'https://127.0.0.1:9399']) {
    await assert.rejects(localRequest(url), /Refusing to contact a non-emulator endpoint/);
  }
});
