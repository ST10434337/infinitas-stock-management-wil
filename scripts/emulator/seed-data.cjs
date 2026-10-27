const { SetupError } = require('./config.cjs');
const { BASE_IDS, executeGraphql } = require('./client.cjs');

const stableId = (kind, index) => `d${kind}000000-0000-4000-8000-${index.toString(16).padStart(12, '0')}`;
const sameId = (a, b) => String(a).replaceAll('-', '').toLowerCase() === String(b).replaceAll('-', '').toLowerCase();

function loadFixtures(values) {
  const problems = [];
  const read = key => String(values[key] ?? '').trim();
  const required = key => {
    const value = read(key);
    if (!value) problems.push(`${key} is required`);
    return value;
  };
  const count = key => {
    const value = read(key);
    if (!/^\d+$/.test(value) || Number(value) > 50) {
      problems.push(`${key} must be 0 to 50; copy the fixture settings from scripts/emulator/.env.demo.example`);
      return 0;
    }
    return Number(value);
  };
  const date = key => {
    const value = required(key);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value) {
      problems.push(`${key} must be a real YYYY-MM-DD date`);
    }
    return value;
  };
  const unique = (records, field, label) => {
    const seen = new Set();
    for (const record of records) {
      const value = record[field];
      if (!value) continue;
      if (seen.has(value.toLowerCase())) problems.push(`${label} values must be unique`);
      seen.add(value.toLowerCase());
    }
  };

  const hospitals = Array.from({ length: count('DEMO_HOSPITAL_COUNT') }, (_, i) => {
    const prefix = `DEMO_HOSPITAL_${i + 1}`;
    return {
      id: stableId(1, i + 1),
      customerCode: required(`${prefix}_CUSTOMER_CODE`), name: required(`${prefix}_NAME`),
      address: read(`${prefix}_ADDRESS`) || null, phone: read(`${prefix}_PHONE`) || null, email: read(`${prefix}_EMAIL`) || null,
    };
  });
  const products = Array.from({ length: count('DEMO_PRODUCT_COUNT') }, (_, i) => {
    const prefix = `DEMO_PRODUCT_${i + 1}`;
    const costText = required(`${prefix}_UNIT_COST`);
    const quantityText = required(`${prefix}_QUANTITY`);
    const cost = Number(costText), quantity = Number(quantityText);
    if (!/^\d+(\.\d{1,2})?$/.test(costText) || !Number.isFinite(cost) || !Number.isSafeInteger(Math.round(cost * 100))) {
      problems.push(`${prefix}_UNIT_COST must be nonnegative with at most 2 decimals`);
    }
    if (!/^\d+$/.test(quantityText) || !Number.isInteger(quantity) || quantity < 1 || quantity > 2147483647) {
      problems.push(`${prefix}_QUANTITY must be a positive whole number`);
    }
    const gtin = read(`${prefix}_GTIN`) || null;
    if (gtin) {
      const sum = [...gtin.slice(0, 13)].reduce((total, digit, j) => total + Number(digit) * (j % 2 === 0 ? 3 : 1), 0);
      if (!/^\d{14}$/.test(gtin) || (10 - sum % 10) % 10 !== Number(gtin[13])) problems.push(`${prefix}_GTIN must have 14 digits and a valid check digit, or be blank`);
    }
    const serialNumber = read(`${prefix}_SERIAL_NUMBER`) || null;
    if (serialNumber && quantity !== 1) problems.push(`${prefix}_QUANTITY must be 1 when SERIAL_NUMBER is set`);
    const manufactureDate = date(`${prefix}_MANUFACTURE_DATE`), expiryDate = date(`${prefix}_EXPIRY_DATE`), receivedDate = date(`${prefix}_RECEIVED_DATE`);
    if (manufactureDate > expiryDate) problems.push(`${prefix}_MANUFACTURE_DATE must not be after EXPIRY_DATE`);
    return {
      id: stableId(2, i + 1), batchId: stableId(3, i + 1), movementId: stableId(4, i + 1),
      name: required(`${prefix}_NAME`), sku: required(`${prefix}_SKU`), gtin,
      manufacturerReference: read(`${prefix}_REF`) || null, nappiCode: read(`${prefix}_NAPPI`) || null,
      description: read(`${prefix}_DESCRIPTION`) || null, category: read(`${prefix}_CATEGORY`) || null,
      unit: required(`${prefix}_UNIT`), batchNumber: required(`${prefix}_BATCH`), serialNumber,
      quantity, cost, manufactureDate, expiryDate, receivedDate,
    };
  });
  unique(hospitals, 'customerCode', 'Hospital customer code');
  for (const field of ['sku', 'gtin', 'nappiCode', 'serialNumber']) unique(products, field, `Product ${field}`);
  if (problems.length) throw new SetupError(`Fix Demo fixture settings:\n  - ${problems.join('\n  - ')}`);
  return { hospitals, products };
}

// Stable slots make reruns idempotent. Existing inventory is never reset or restocked.
function planFixtures(fixtures, state) {
  const admin = state.users.find(user => user.email === 'emu@test.com' && user.active && user.role === 'ADMIN');
  if (!admin) throw new SetupError('Run npm run seed:emu-simple before seeding Demo records.');
  const operations = [];
  const add = (alias, table, fields) => operations.push({ alias, table, fields });
  for (const [i, hospital] of fixtures.hospitals.entries()) {
    if (state.hospitals.some(row => sameId(row.id, hospital.id))) continue;
    if (state.hospitals.some(row => row.customerCode.toLowerCase() === hospital.customerCode.toLowerCase())) {
      throw new SetupError(`Hospital slot ${i + 1} uses a customer code already present on a different record. Choose an unused code.`);
    }
    add(`h${i + 1}`, 'hospital', Object.fromEntries(Object.entries(hospital).map(([key, value]) => [key, [key === 'id' ? 'UUID!' : ['customerCode', 'name'].includes(key) ? 'String!' : 'String', value]])));
  }
  for (const [i, product] of fixtures.products.entries()) {
    const exists = state.products.some(row => sameId(row.id, product.id));
    if (!exists) {
      for (const field of ['sku', 'gtin', 'nappiCode']) {
        if (product[field] && state.products.some(row => row[field] === product[field])) {
          throw new SetupError(`Product slot ${i + 1} has a ${field} already used by another product. Choose an unused identifier.`);
        }
      }
      add(`p${i + 1}`, 'product', {
        id: ['UUID!', product.id], manufacturerId: ['UUID!', BASE_IDS.manufacturer], sku: ['String!', product.sku],
        gtin: ['String', product.gtin], nappiCode: ['String', product.nappiCode], manufacturerReference: ['String', product.manufacturerReference],
        name: ['String!', product.name], description: ['String', product.description], category: ['String', product.category],
        unit: ['String!', product.unit], landedCost: ['Float!', product.cost], active: ['Boolean!', true],
      });
    }
    if (state.productBatches.some(row => sameId(row.id, product.batchId))) {
      if (!state.inventories.some(row => sameId(row.batch.id, product.batchId) && sameId(row.location.id, BASE_IDS.warehouse))) {
        throw new SetupError(`Demo batch ${i + 1} has no stock record. Existing stock will not be recreated automatically; inspect it or start a fresh emulator.`);
      }
      continue;
    }
    if (product.serialNumber && state.productBatches.some(row => row.serialNumber === product.serialNumber)) {
      throw new SetupError(`Product slot ${i + 1} uses a serial number already recorded on another batch.`);
    }
    add(`b${i + 1}`, 'productBatch', {
      id: ['UUID!', product.batchId], productId: ['UUID!', product.id], supplierId: ['UUID!', BASE_IDS.supplier],
      batchNumber: ['String!', product.batchNumber], lotNumber: ['String!', product.batchNumber], serialNumber: ['String', product.serialNumber],
      status: ['BatchStatus!', 'AVAILABLE'], manufactureDate: ['Date!', product.manufactureDate], expiryDate: ['Date!', product.expiryDate],
      receivedDate: ['Date!', product.receivedDate], quantityReceived: ['Int!', product.quantity],
      purchasePrice: ['Float!', product.cost], landedCost: ['Float!', product.cost],
    });
    add(`i${i + 1}`, 'inventory', {
      batchId: ['UUID!', product.batchId], locationId: ['UUID!', BASE_IDS.warehouse], quantity: ['Int!', product.quantity],
    });
    add(`m${i + 1}`, 'stockMovement', {
      id: ['UUID!', product.movementId], batchId: ['UUID!', product.batchId], locationId: ['UUID!', BASE_IDS.warehouse],
      userId: ['String!', admin.id], movementType: ['MovementType!', 'INTAKE'], quantity: ['Int!', product.quantity],
      notes: ['String!', 'Initial stock created by the local Demo seed.'],
    });
  }
  return operations;
}

// Pass configurable text as variables, never as executable GraphQL source (Firebase, n.d.).
function fixtureMutation(operations) {
  const declarations = [], fields = [], variables = {};
  for (const { alias, table, fields: data } of operations) {
    const inputs = [];
    for (const [field, [type, value]] of Object.entries(data)) {
      const variable = `${alias}${field[0].toUpperCase()}${field.slice(1)}`;
      declarations.push(`$${variable}: ${type}`);
      variables[variable] = value;
      inputs.push(`${field}: $${variable}`);
    }
    const updated = ['product', 'productBatch'].includes(table) ? ', updatedAt_expr: "request.time"' : '';
    fields.push(`${alias}: ${table}_insert(data: { ${inputs.join(', ')}${updated} })`);
  }
  return { query: `mutation SeedDemoFixtures(${declarations.join(', ')}) @transaction { ${fields.join('\n')} }`, variables };
}

async function seedFixtures(fixtures, graphql = executeGraphql) {
  const state = await graphql(`query DemoSeedState(
    $hospitalIds: [UUID!]!, $hospitalCodes: [String!]!, $productIds: [UUID!]!,
    $skus: [String!]!, $gtins: [String!]!, $nappis: [String!]!, $batchIds: [UUID!]!, $serials: [String!]!
  ) {
    users(where: {email: {eq: "emu@test.com"}}) { id email role active }
    hospitals(where: {_or: [{id: {in: $hospitalIds}}, {customerCode: {in: $hospitalCodes}}]}, limit: 1000) { id customerCode }
    products(where: {_or: [{id: {in: $productIds}}, {sku: {in: $skus}}, {gtin: {in: $gtins}}, {nappiCode: {in: $nappis}}]}, limit: 1000) { id sku gtin nappiCode }
    productBatches(where: {_or: [{id: {in: $batchIds}}, {serialNumber: {in: $serials}}]}, limit: 1000) { id serialNumber }
    inventories(where: {batchId: {in: $batchIds}}, limit: 1000) { batch { id } location { id } quantity }
  }`, {
    hospitalIds: fixtures.hospitals.map(row => row.id), hospitalCodes: fixtures.hospitals.map(row => row.customerCode),
    productIds: fixtures.products.map(row => row.id), skus: fixtures.products.map(row => row.sku),
    gtins: fixtures.products.map(row => row.gtin).filter(Boolean), nappis: fixtures.products.map(row => row.nappiCode).filter(Boolean),
    batchIds: fixtures.products.map(row => row.batchId), serials: fixtures.products.map(row => row.serialNumber).filter(Boolean),
  });
  const operations = planFixtures(fixtures, state);
  if (operations.length) {
    const { query, variables } = fixtureMutation(operations);
    await graphql(query, variables);
  }
  return {
    hospitalsCreated: operations.filter(op => op.table === 'hospital').length,
    productsCreated: operations.filter(op => op.table === 'product').length,
    batchesCreated: operations.filter(op => op.table === 'productBatch').length,
  };
}

module.exports = { loadFixtures, stableId, sameId, planFixtures, fixtureMutation, seedFixtures };

// Firebase, n.d. Implement SQL Connect mutations. [online] Available at: <https://firebase.google.com/docs/sql-connect/mutations-guide> [Accessed 26 October 2026].
