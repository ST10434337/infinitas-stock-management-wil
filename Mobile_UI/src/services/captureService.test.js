import {
  EMPTY_CAPTURE_FORM,
  barcodeText,
  buildReceiptVariables,
  describeDuplicates,
  describeSaveError,
  findCaptureProblem,
  fromDateOnly,
  gtinLookupValues,
  isLabelComplete,
  isRealDate,
  newScanSession,
  progressMessage,
  readBarcode,
  restartCameraRun,
  scanRecordVariables,
  acceptedReadingIds,
  toDateOnly,
} from './captureService'

// Assertions use Jest matchers (Jest, n.d.).
// The two barcodes on the left Ankura box, and the GTIN barcode from the right box
const TOP = { data: '0106938370140238', symbology: 'code128' }
const BOTTOM = { data: '1728072910253113\u001D212531130376', symbology: 'code128' }
const BOTTOM_NO_SEPARATOR = { data: '1728072910253113212531130376', symbology: 'code128' }
const RIGHT_BOX_TOP = { data: '0106938370140047', symbology: 'code128' }

// Reading ids handed out in order, so tests can tell which history entry each payload got
let idCount
const createId = () => `reading-${++idCount}`
beforeEach(() => {
  idCount = 0
})

const SESSION = newScanSession('session-1')

// Reads each payload in turn at the same moment, carrying the form and session forward like the screen does
function readAll(readings, form = EMPTY_CAPTURE_FORM, session = SESSION, now = 0) {
  const results = []
  for (const reading of readings) {
    const result = readBarcode(form, session, reading, { now, createId })
    if (result.form) form = result.form
    if (result.session) session = result.session
    results.push(result)
  }
  return { form, session, results }
}

const LABEL = { gtin: '06938370140238', batchNumber: '253113', expiryDate: '2028-07-29', serialNumber: '2531130376' }

describe('readBarcode', () => {
  it.each([
    ['top then bottom', [TOP, BOTTOM]],
    ['bottom then top', [BOTTOM, TOP]],
  ])('captures the whole Ankura label when read %s', (_, readings) => {
    const { form, session } = readAll(readings)

    expect(form).toMatchObject(LABEL)
    expect(form.manufactureDate).toBe('')
    expect(isLabelComplete(form)).toBe(true)
    expect(session.readings.map((reading) => reading.rawBarcode)).toEqual(readings.map((r) => r.data))
    expect(acceptedReadingIds(session)).toEqual(['reading-1', 'reading-2'])
  })

  it('says what each barcode added and what is still needed', () => {
    const { form: afterTop, results: [top] } = readAll([TOP])
    expect(top.message).toBe('GTIN captured.')
    expect(progressMessage(afterTop)).toBe('Still needed: batch, expiry and serial.')

    const { form: afterBoth, results: [, bottom] } = readAll([TOP, BOTTOM])
    expect(bottom.message).toBe('Batch, expiry and serial captured.')
    expect(progressMessage(afterBoth)).toBe('Label captured—review details below.')
  })

  it('keeps every earlier value when a later barcode only holds some fields', () => {
    const typed = { ...EMPTY_CAPTURE_FORM, productName: 'Ankura TAA', sku: 'ANK-0238', manufacturerReference: 'TAA38368160' }

    const { form } = readAll([TOP, BOTTOM], typed)

    expect(form).toMatchObject({ ...LABEL, productName: 'Ankura TAA', sku: 'ANK-0238', manufacturerReference: 'TAA38368160' })
  })

  it('ignores repeated camera frames of the same barcode and gives each payload one history entry', () => {
    const { session, results } = readAll([TOP, TOP, TOP, BOTTOM, BOTTOM])

    expect(results.map((r) => r.kind)).toEqual(['accepted', 'repeat', 'repeat', 'accepted', 'repeat'])
    expect(results.map((r) => r.record?.id ?? null)).toEqual(['reading-1', null, null, 'reading-2', null])
    expect(session.readings).toHaveLength(2)
  })

  it('records a reading that fails to parse, with its raw payload and error, without touching the form', () => {
    const generatedLabelWithoutSeparator = { data: '1728072910TESTA00121TESTA000001', symbology: 'code128' }

    const { form, results } = readAll([TOP, generatedLabelWithoutSeparator, generatedLabelWithoutSeparator])

    expect(results.map((r) => r.kind)).toEqual(['accepted', 'invalid', 'repeat'])
    expect(results[1].record).toMatchObject({
      rawBarcode: '1728072910TESTA00121TESTA000001',
      symbology: 'code128',
      successful: false,
      parseError: 'Value for AI (10) exceeds maximum allowed length of 20 characters.',
      lot: null,
      serial: null,
      accepted: false,
    })
    expect(results[2].record).toBeUndefined()
    expect(form.batchNumber).toBe('')
  })

  it('records a conflicting reading as read successfully but never links it', () => {
    const { session, results } = readAll([TOP, RIGHT_BOX_TOP])

    expect(results[1].kind).toBe('conflict')
    expect(results[1].record).toMatchObject({ gtin: '06938370140047', successful: true, parseError: null, accepted: false })
    expect(acceptedReadingIds(session)).toEqual(['reading-1'])
  })

  it("keeps the decoded data as received and Android's raw value separately when it differs", () => {
    const androidReading = { data: BOTTOM_NO_SEPARATOR.data, raw: BOTTOM.data, symbology: 'code128' }

    const { form, results } = readAll([androidReading])

    // The raw value's separator is used to read the fields, but the stored data is untouched
    expect(results[0].record).toMatchObject({ rawBarcode: BOTTOM_NO_SEPARATOR.data, rawValue: BOTTOM.data, serial: '2531130376' })
    expect(form.serialNumber).toBe('2531130376')
  })

  it('says once that a barcode is already captured when it is still being read a few seconds later', () => {
    const { form, session } = readAll([TOP], EMPTY_CAPTURE_FORM, SESSION, 0)

    // Frames straight after the capture stay quiet so its message can be read first
    expect(readAll([TOP], form, session, 2000).results[0].kind).toBe('repeat')

    const { results, session: after } = readAll([TOP, TOP], form, session, 4000)
    expect(results.map((r) => r.kind)).toEqual(['duplicate', 'repeat'])
    expect(results[0].message).toBe('Already captured for this form: GTIN 06938370140238.')
    expect(after.readings).toHaveLength(1)
  })

  it('names every field of the lower barcode when it is already captured, for example from the second printed copy', () => {
    const { form, session } = readAll([TOP, BOTTOM], EMPTY_CAPTURE_FORM, SESSION, 0)

    const { results } = readAll([BOTTOM], form, restartCameraRun(session), 60000)

    expect(results[0].message).toBe('Already captured for this form: batch 253113, expiry 2028-07-29 and serial 2531130376.')
  })

  it('accepts a reading rejected for its barcode type once the same text arrives with the right type', () => {
    const misread = { ...BOTTOM, symbology: 'ean13' }

    const { form, session, results } = readAll([misread, misread, BOTTOM])

    expect(results.map((r) => r.kind)).toEqual(['invalid', 'repeat', 'accepted'])
    // Each type is a distinct payload in the history, and only the accepted one is linked
    expect(session.readings.map((r) => [r.symbology, r.successful])).toEqual([['ean13', false], ['code128', true]])
    expect(acceptedReadingIds(session)).toEqual(['reading-2'])
    expect(form).toMatchObject({ batchNumber: '253113', expiryDate: '2028-07-29', serialNumber: '2531130376' })
  })

  it('reconsiders a conflicting reading once the form has changed', () => {
    const { form, session, results } = readAll([RIGHT_BOX_TOP, TOP, TOP])
    expect(results.map((r) => r.kind)).toEqual(['accepted', 'conflict', 'repeat'])

    // The user empties the wrong GTIN while the camera keeps running
    const { form: after, session: corrected, results: again } = readAll([TOP], { ...form, gtin: '' }, session)

    expect(again[0].kind).toBe('accepted')
    expect(after.gtin).toBe('06938370140238')
    // The earlier history entry is reused, so correcting the form adds no second row for the same payload
    expect(again[0].record).toBeUndefined()
    expect(acceptedReadingIds(corrected)).toEqual(['reading-1', 'reading-2'])
  })

  it('rejects a barcode from another box instead of overwriting the GTIN', () => {
    const { form, results } = readAll([TOP, BOTTOM, RIGHT_BOX_TOP])

    expect(results[2].kind).toBe('conflict')
    expect(results[2].message).toBe(
      "Not added: this barcode's GTIN 06938370140047 doesn't match 06938370140238 on the form. Nothing was changed. Scan one box at a time. To start another item, use Clear Form."
    )
    expect(results[2].form).toBeUndefined()
    expect(form.gtin).toBe('06938370140238')
  })

  it('lists every conflicting field', () => {
    const { results } = readAll([BOTTOM, { data: '1728080110999999\u001D219999999999', symbology: 'code128' }])

    expect(results[1].kind).toBe('conflict')
    expect(results[1].message).toContain("batch 999999 doesn't match 253113")
    expect(results[1].message).toContain("expiry 2028-08-01 doesn't match 2028-07-29")
    expect(results[1].message).toContain("serial 9999999999 doesn't match 2531130376")
  })

  it('treats a GTIN typed in its 13-digit form as the same GTIN', () => {
    const typed = { ...EMPTY_CAPTURE_FORM, gtin: '6938370140238' }

    const { results } = readAll([TOP], typed)

    expect(results[0].kind).toBe('accepted')
    expect(results[0].message).toBe('Barcode matches the details already entered.')
  })

  it.each([
    ['an invalid check digit', { data: '0106938370140239', symbology: 'code128' }, 'invalid', /^Couldn't read this barcode/],
    ['an impossible date', { data: '17281332', symbology: 'code128' }, 'invalid', /^Couldn't read this barcode/],
    ['a web link', { data: 'https://example.com/product', symbology: 'qr' }, 'unsupported', /web link/],
    ['only unknown identifiers', { data: '(9999)ABC', symbology: 'code128' }, 'unsupported', /No product details/],
  ])('leaves the form alone for %s', (_, reading, kind, message) => {
    const { form, results } = readAll([TOP, reading])

    expect(results[1].kind).toBe(kind)
    expect(results[1].message).toMatch(message)
    expect(results[1].message).toMatch(/Nothing was changed\.$/)
    expect(form.gtin).toBe('06938370140238')
  })

  it('reads a plain EAN-13 as the GTIN', () => {
    const { form } = readAll([{ data: '9780306406157', symbology: 'ean13' }])

    expect(form.gtin).toBe('09780306406157')
  })

  it('keeps run-on batch digits and invents no serial when the separator is missing', () => {
    const { form } = readAll([TOP, BOTTOM_NO_SEPARATOR])

    expect(form.batchNumber).toBe('253113212531130376')
    expect(form.serialNumber).toBe('')
    expect(isLabelComplete(form)).toBe(false)
    expect(progressMessage(form)).toBe('Still needed: serial.')
  })

  it('notes content it accepted only partly', () => {
    const { form, results } = readAll([{ data: '01069383701402389912345', symbology: 'datamatrix' }])

    expect(form.gtin).toBe('06938370140238')
    expect(results[0].message).toBe("GTIN captured. Some of this barcode wasn't recognised.")
  })

  it('shows a rejection again after the camera restarts', () => {
    const { form, session, results } = readAll([TOP, RIGHT_BOX_TOP, RIGHT_BOX_TOP])
    expect(results.map((r) => r.kind)).toEqual(['accepted', 'conflict', 'repeat'])

    const { results: again } = readAll([RIGHT_BOX_TOP], form, restartCameraRun(session))
    expect(again[0].kind).toBe('conflict')
  })
})

// What the Android phone's camera passed on for the generated test label's lower barcode
const PHONE_LOWER = { type: 'code128', data: '1729031510TESTB00221TESTB000001', raw: ']C11729031510TESTB002\u001d21TESTB000001' }

describe('barcodeText', () => {
  it('uses the raw text when it only adds the GS1 separators', () => {
    expect(barcodeText({ data: BOTTOM_NO_SEPARATOR.data, raw: BOTTOM.data })).toBe(BOTTOM.data)
  })

  it("uses the phone's raw text, which adds a GS1-128 symbology identifier as well as the separator", () => {
    expect(barcodeText(PHONE_LOWER)).toBe(PHONE_LOWER.raw)
  })

  it.each([
    ['there is no raw text (iOS)', { data: BOTTOM.data }],
    ['the raw text is the same', { data: BOTTOM.data, raw: BOTTOM.data }],
    ['the raw text holds something else', { data: TOP.data, raw: 'null' }],
    ['the raw text has the identifier and a separator but different content', { data: PHONE_LOWER.data, raw: ']C11729031510TESTB002\u001d21TESTB000002' }],
  ])('uses the data when %s', (_, callback) => {
    expect(barcodeText(callback)).toBe(callback.data)
  })
})

describe("the phone's lower barcode", () => {
  it('fills expiry, batch and serial, and keeps both camera strings in the history', () => {
    const { form, results } = readAll([{ data: PHONE_LOWER.data, raw: PHONE_LOWER.raw, symbology: PHONE_LOWER.type }])

    expect(results[0].kind).toBe('accepted')
    expect(form).toMatchObject({ expiryDate: '2029-03-15', batchNumber: 'TESTB002', serialNumber: 'TESTB000001' })
    expect(results[0].record).toMatchObject({
      rawBarcode: PHONE_LOWER.data,
      rawValue: PHONE_LOWER.raw,
      symbology: 'code128',
      successful: true,
      parseError: null,
      lot: 'TESTB002',
      serial: 'TESTB000001',
    })
  })

  it('is still refused, not split at "21", when only the data without its separator is available', () => {
    const { form, results } = readAll([{ data: PHONE_LOWER.data, symbology: PHONE_LOWER.type }])

    // "TESTB00221TESTB000001" is 21 characters, too long for AI (10), and isn't guessed into batch and serial
    expect(results[0].kind).toBe('invalid')
    expect(results[0].record).toMatchObject({ successful: false, parseError: 'Value for AI (10) exceeds maximum allowed length of 20 characters.' })
    expect(form.batchNumber).toBe('')
  })
})

describe('scanRecordVariables', () => {
  it('saves the reading with its id, session and type, and GS1 batch/lot as both batch and lot number', () => {
    const { session } = readAll([BOTTOM])

    expect(scanRecordVariables(session.readings[0], 'session-1', 'android 34')).toEqual({
      id: 'reading-1',
      captureSessionId: 'session-1',
      rawBarcode: BOTTOM.data,
      rawValue: null,
      symbology: 'code128',
      successful: true,
      parseError: null,
      gtin: null,
      batchNumber: '253113',
      lotNumber: '253113',
      serialNumber: '2531130376',
      deviceName: 'android 34',
    })
  })
})

describe('dates', () => {
  it('turns a picked local date into a date-only value without moving the day', () => {
    // Just after local midnight, which is still the previous day in UTC here (UTC+2)
    expect(toDateOnly(new Date(2028, 6, 29, 0, 30))).toBe('2028-07-29')
    expect(toDateOnly(new Date(2028, 6, 29, 23, 30))).toBe('2028-07-29')
  })

  it('turns a date-only value into a picker date on the same local day', () => {
    const date = fromDateOnly('2028-07-29')

    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2028, 6, 29])
    expect(toDateOnly(date)).toBe('2028-07-29')
  })

  it.each(['2028-02-30', '2027-02-29', '2028-13-01', '28-07-29', ''])('rejects %j as a calendar date', (value) => {
    expect(isRealDate(value)).toBe(false)
  })

  it('accepts a leap day', () => {
    expect(isRealDate('2028-02-29')).toBe(true)
  })
})

const COMPLETE_FORM = {
  ...EMPTY_CAPTURE_FORM,
  ...LABEL,
  productName: '  Ankura TAA Stent Graft ',
  sku: ' ANK-0238 ',
  manufacturerReference: ' TAA38368160 ',
  category: '',
  manufacturerId: 'manufacturer-1',
  supplierId: 'supplier-1',
  locationId: 'location-1',
  quantity: '',
  purchasePrice: '15000.50',
}

describe('findCaptureProblem', () => {
  const TODAY = '2026-10-23'

  it('accepts a complete serialised box without a quantity, as it is always 1', () => {
    expect(findCaptureProblem(COMPLETE_FORM, TODAY)).toBeNull()
  })

  it.each([
    ['productName', '  ', 'Product name is required.'],
    ['sku', '', 'SKU is required.'],
    ['gtin', '', 'GTIN is required.'],
    ['gtin', '06938370140239', 'GTIN must be 8, 12, 13 or 14 digits with a valid check digit.'],
    ['manufacturerId', null, 'Manufacturer is required.'],
    ['batchNumber', ' ', 'Batch / lot number is required.'],
    ['supplierId', null, 'Supplier is required.'],
    ['locationId', null, 'Warehouse is required.'],
    ['purchasePrice', '', 'Purchase price is required.'],
    ['purchasePrice', '-1', 'Purchase price must be a number of 0 or more, with at most 2 decimals.'],
    ['manufactureDate', '2026-10-24', "Manufacture date can't be in the future."],
    ['expiryDate', '2028-02-30', 'Expiry date must be a real date.'],
  ])('reports %s %j', (field, value, message) => {
    expect(findCaptureProblem({ ...COMPLETE_FORM, [field]: value }, TODAY)).toBe(message)
  })

  it('reports a manufacture date after the expiry date', () => {
    const form = { ...COMPLETE_FORM, manufactureDate: '2026-01-01', expiryDate: '2025-12-31' }

    expect(findCaptureProblem(form, TODAY)).toBe("Manufacture date can't be after the expiry date.")
  })

  it.each(['', '0', '1.5', '-3'])('needs a whole quantity of at least 1 without a serial (%j)', (quantity) => {
    const form = { ...COMPLETE_FORM, serialNumber: '', quantity }

    expect(findCaptureProblem(form, TODAY)).toBe('Quantity Received must be a whole number of at least 1.')
  })

  it('accepts several units without a serial', () => {
    expect(findCaptureProblem({ ...COMPLETE_FORM, serialNumber: '', quantity: '12' }, TODAY)).toBeNull()
  })

  it('accepts a form without dates', () => {
    expect(findCaptureProblem({ ...COMPLETE_FORM, expiryDate: '' }, TODAY)).toBeNull()
  })
})

describe('buildReceiptVariables', () => {
  it('sends trimmed values, the 14-digit GTIN, quantity 1 for a serial, and the scan ids', () => {
    expect(buildReceiptVariables({ ...COMPLETE_FORM, gtin: '6938370140238', quantity: '7' }, ['scan-1', 'scan-2'])).toEqual({
      name: 'Ankura TAA Stent Graft',
      sku: 'ANK-0238',
      manufacturerId: 'manufacturer-1',
      gtin: '06938370140238',
      manufacturerReference: 'TAA38368160',
      category: null,
      supplierId: 'supplier-1',
      locationId: 'location-1',
      batchNumber: '253113',
      serialNumber: '2531130376',
      manufactureDate: null,
      expiryDate: '2028-07-29',
      quantityReceived: 1,
      purchasePrice: 15000.5,
      scanIds: ['scan-1', 'scan-2'],
    })
  })

  it('sends the typed quantity and no serial for an unserialised item', () => {
    const variables = buildReceiptVariables({ ...COMPLETE_FORM, serialNumber: ' ', quantity: '12' }, [])

    expect(variables).toMatchObject({ serialNumber: null, quantityReceived: 12, scanIds: [] })
  })
})

describe('duplicate checks', () => {
  it('looks a GTIN up in its 14-digit form and the shorter forms older records may hold', () => {
    expect(gtinLookupValues('06938370140238')).toEqual(['06938370140238', '6938370140238'])
    expect(gtinLookupValues('00036000291452')).toEqual(['00036000291452', '0036000291452', '036000291452'])
    expect(gtinLookupValues('00000096385074')).toEqual([
      '00000096385074', '0000096385074', '000096385074', '96385074',
    ])
    expect(gtinLookupValues('not a gtin')).toEqual([])
  })

  it('names the existing product for each kind of duplicate', () => {
    const found = {
      gtinMatches: [{ id: 'p1', name: 'Ankura TAA', sku: 'ANK-0238', gtin: '06938370140238' }],
      skuMatches: [{ id: 'p2', name: 'Other Graft', sku: 'ANK-0238' }],
      serialMatches: [{ id: 'b1', serialNumber: '2531130376', batchNumber: '253113', product: { id: 'p1', name: 'Ankura TAA', sku: 'ANK-0238' } }],
    }

    expect(describeDuplicates(found)).toEqual({
      gtin: "Product already exists in inventory: Ankura TAA (SKU ANK-0238). Capture only adds new products, so this one can't be saved here.",
      sku: 'SKU ANK-0238 is already used by Other Graft.',
      serial: 'Serial 2531130376 is already recorded for Ankura TAA (SKU ANK-0238).',
    })
  })

  it('reports nothing when there are no matches', () => {
    expect(describeDuplicates({ gtinMatches: [], skuMatches: [], serialMatches: [] })).toEqual({})
  })
})

describe('describeSaveError', () => {
  it.each([
    ['violates SQL unique constraint: product_gtin_uidx (rolled back)', 'A product with this GTIN already exists. Nothing was saved.'],
    ['violates SQL unique constraint: product_sku_uidx (rolled back)', 'This SKU is already used by another product. Nothing was saved.'],
    ['violates SQL unique constraint: product_batch_serialNumber_uidx (rolled back)', 'This serial number is already recorded. Nothing was saved.'],
    ['Only active administrators and inventory clerks can capture inventory. (aborted)', 'Only active administrators and inventory clerks can capture inventory. Nothing was saved.'],
    ["Some scan records couldn't be linked to this item. (aborted)", "Some scan records couldn't be linked to this item. Nothing was saved."],
    ['unauthenticated: this operation requires a signed-in user', "You're signed out. Sign in again, then try again. Nothing was saved."],
    ['Network request failed', 'Could not save the product. Nothing was saved, so please try again.'],
  ])('explains %j', (message, explanation) => {
    expect(describeSaveError(new Error(message))).toBe(explanation)
  })
})

// References (alphabetical; suffixes apply within this file)
// Jest, n.d. Expect. [online] Available at: <https://jestjs.io/docs/29.7/expect> [Accessed 25 October 2026].
