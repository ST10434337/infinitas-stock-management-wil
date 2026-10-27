import { GS1_SYMBOLOGY_PREFIXES, interpretBarcode, isValidGTIN, normalizeGTIN } from '@ihms/barcode'

// Rules for Mobile Capture: one scan session per item, merged readings, validation and the receipt to save

// The form's starting values, also used by Clear Form and after a save
export const EMPTY_CAPTURE_FORM = {
  productName: '',
  sku: '',
  manufacturerReference: '',
  gtin: '',
  manufacturerId: null,
  category: '',
  batchNumber: '',
  serialNumber: '',
  expiryDate: '',
  manufactureDate: '',
  supplierId: null,
  locationId: null,
  quantity: '',
  purchasePrice: '',
}

// One item's capture session: its id groups the item's barcode history, notices are messages shown in this camera run, readings are its distinct camera payloads
export function newScanSession(id) {
  return { id, notices: [], readings: [] }
}

// GS1 Application Identifier meanings determine these barcode-to-form mappings (GS1, 2024).
// The form fields a barcode can fill, the parser field each comes from, and its name in messages
const LABEL_FIELDS = [
  { field: 'gtin', from: 'gtin', name: 'GTIN' },
  { field: 'batchNumber', from: 'lot', name: 'batch' },
  { field: 'expiryDate', from: 'expiry', name: 'expiry' },
  { field: 'serialNumber', from: 'serial', name: 'serial' },
  { field: 'manufactureDate', from: 'manufactureDate', name: 'manufacture date' },
  { field: 'manufacturerReference', from: 'manufacturerReference', name: 'REF' },
]

// What the Ankura labels carry, so the camera closes by itself once these are in (manufacture date isn't on them)
const LABEL_COMPLETE_FIELDS = ['gtin', 'batchNumber', 'expiryDate', 'serialNumber']

const NOTHING_CHANGED = 'Nothing was changed.'

// Frames of a barcode accepted moments ago stay quiet for this long, so its capture message can be read or heard first
const DUPLICATE_QUIET_MS = 3000
const WHOLE_NUMBER = /^\d+$/
const AMOUNT = /^\d+(\.\d{1,2})?$/

// "a", "a and b", "a, b and c"
function joinList(items) {
  return items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

function capitalise(text) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// GTINs match when they are the same number, even if one is written in a shorter form
function sameValue(field, a, b) {
  if (field === 'gtin' && isValidGTIN(a) && isValidGTIN(b)) return normalizeGTIN(a) === normalizeGTIN(b)
  return a.trim() === b.trim()
}

export function isLabelComplete(form) {
  return LABEL_COMPLETE_FIELDS.every((field) => form[field].trim() !== '')
}

export function progressMessage(form) {
  const missing = LABEL_FIELDS.filter(({ field }) => LABEL_COMPLETE_FIELDS.includes(field) && form[field].trim() === '')
  if (missing.length === 0) return 'Label captured—review details below.'
  return `Still needed: ${joinList(missing.map(({ name }) => name))}.`
}

// GS1 symbology identifiers and group separators are encoding metadata (GS1, 2024).
// A camera string as compared by barcodeText, without a leading GS1 symbology identifier or any GS1 separators
function withoutGs1Markers(value) {
  const prefix = GS1_SYMBOLOGY_PREFIXES.find((identifier) => value.startsWith(identifier))
  return (prefix ? value.slice(prefix.length) : value).replace(/\u001D/g, '')
}

// Android also reports raw text, which may keep GS1 separators (and a ]C1-style identifier) that data drops, so raw is used only when those are the one difference
export function barcodeText({ data, raw }) {
  const text = String(data ?? '')
  if (typeof raw === 'string' && raw !== text && raw.includes('\u001D') && withoutGs1Markers(raw) === withoutGs1Markers(text)) {
    return raw
  }
  return text
}

// A new camera run forgets the messages it showed, so each one can appear again
export function restartCameraRun(session) {
  return { ...session, notices: [] }
}

// Identifies a message by barcode type, text and the form's label values, so it is only held back while all three are the same
function noticeKey(kind, symbology, text, form) {
  return JSON.stringify([kind, symbology ?? null, text, LABEL_FIELDS.map(({ field }) => form[field].trim())])
}

// The label values a successful interpretation holds, in message order
function labelValues(interpretation) {
  if (interpretation.status !== 'complete' && interpretation.status !== 'partial') return []
  return LABEL_FIELDS.filter(({ from }) => interpretation.data[from] !== undefined).map((label) => ({
    ...label,
    value: interpretation.data[label.from],
  }))
}

// A camera payload's history entry; successful says whether it could be interpreted, not whether it was saved
function newReading(key, id, data, raw, symbology, interpretation, values) {
  const successful = interpretation.status === 'complete' || interpretation.status === 'partial'
  return {
    key,
    id,
    status: 'recording',
    // The decoded data exactly as received, plus Android's raw value only when that differs
    rawBarcode: data,
    rawValue: typeof raw === 'string' && raw !== data ? raw : null,
    symbology: symbology ?? null,
    successful,
    parseError: successful ? null : interpretation.error,
    gtin: successful ? interpretation.data.gtin ?? null : null,
    lot: successful ? interpretation.data.lot ?? null : null,
    serial: successful ? interpretation.data.serial ?? null : null,
    contentKey: values.length > 0 ? JSON.stringify(values.map(({ field, value }) => [field, value])) : null,
    accepted: false,
    acceptedAt: null,
  }
}

// Works out what one reading would do to the form, before deciding whether its message has already been shown
function judgeReading(form, session, reading, interpretation, values, now) {
  if (interpretation.status === 'invalid') {
    return { kind: 'invalid', message: `Couldn't read this barcode (${interpretation.error}) ${NOTHING_CHANGED}` }
  }
  if (interpretation.status === 'unsupported') {
    return { kind: 'unsupported', message: `${interpretation.error} ${NOTHING_CHANGED}` }
  }
  if (values.length === 0) {
    return {
      kind: 'unsupported',
      message: `This barcode has no GTIN, batch, expiry, serial, manufacture date or REF. ${NOTHING_CHANGED}`,
    }
  }

  // The same values as a reading already on the form, for example a later frame or the label's second printed copy
  const captured = session.readings.find((other) => other.accepted && other.contentKey === reading.contentKey)
  if (captured) {
    if (now - captured.acceptedAt < DUPLICATE_QUIET_MS) return { kind: 'repeat' }
    const details = joinList(values.map(({ name, value }) => `${name} ${value}`))
    return { kind: 'duplicate', message: `Already captured for this form: ${details}.` }
  }

  // Never overwrite a value on the form, as a different value means a different box or a typing mistake
  const conflicts = values.filter(({ field, value }) => form[field].trim() !== '' && !sameValue(field, form[field], value))
  if (conflicts.length > 0) {
    const details = conflicts.map(({ field, name, value }) => `${name} ${value} doesn't match ${form[field].trim()}`)
    return {
      kind: 'conflict',
      message: `Not added: this barcode's ${details.join('; ')} on the form. ${NOTHING_CHANGED} Scan one box at a time. To start another item, use Clear Form.`,
    }
  }

  return { kind: 'accepted' }
}

// What one camera payload does: record is a new history entry to save, and kind says what happened to the form
export function readBarcode(form, session, { data, raw, symbology }, { now = Date.now(), createId }) {
  const decoded = String(data ?? '')
  const interpretation = interpretBarcode(barcodeText({ data: decoded, raw }), symbology)
  const values = labelValues(interpretation)

  // Each distinct payload (type, data and raw) gets one history entry per session, however often the camera reports it
  const key = JSON.stringify([symbology ?? null, decoded, raw ?? null])
  let reading = session.readings.find((existing) => existing.key === key)
  let record
  let next = session
  if (!reading) {
    reading = newReading(key, createId(), decoded, raw, symbology, interpretation, values)
    record = reading
    next = { ...session, readings: [...session.readings, reading] }
  }

  const judged = judgeReading(form, next, reading, interpretation, values, now)
  if (judged.kind === 'repeat') return { kind: 'repeat', session: next, record }

  // Every reading is judged first, so a rejection shown earlier can never hold back a later valid reading
  if (judged.kind !== 'accepted') {
    const notice = noticeKey(judged.kind, symbology, decoded, form)
    if (next.notices.includes(notice)) return { kind: 'repeat', session: next, record }
    return { ...judged, session: { ...next, notices: [...next.notices, notice] }, record }
  }

  // Only empty fields are filled, so earlier values are never blanked
  const added = values.filter(({ field }) => form[field].trim() === '')
  const nextForm = { ...form }
  added.forEach(({ field, value }) => {
    nextForm[field] = value
  })

  // An accepted reading is the one linked to the saved batch
  const accepted = updateReading(next, key, { accepted: true, acceptedAt: now })

  let message = added.length > 0
    ? `${capitalise(joinList(added.map(({ name }) => name)))} captured.`
    : 'Barcode matches the details already entered.'
  if (interpretation.status === 'partial') message += " Some of this barcode wasn't recognised."

  return { kind: 'accepted', form: nextForm, session: accepted, record, message }
}

// Changes one reading's history entry, leaving the others alone
export function updateReading(session, key, changes) {
  return { ...session, readings: session.readings.map((reading) => (reading.key === key ? { ...reading, ...changes } : reading)) }
}

// The ids of the readings whose values are on the form, which the save links to the new batch
export function acceptedReadingIds(session) {
  return session.readings.filter((reading) => reading.accepted).map((reading) => reading.id)
}

// The RecordCaptureScan input for a reading; GS1 has one batch/lot field (AI 10), saved as both
export function scanRecordVariables(reading, captureSessionId, deviceName) {
  return {
    id: reading.id,
    captureSessionId,
    rawBarcode: reading.rawBarcode,
    rawValue: reading.rawValue,
    symbology: reading.symbology,
    successful: reading.successful,
    parseError: reading.parseError,
    gtin: reading.gtin,
    batchNumber: reading.lot,
    lotNumber: reading.lot,
    serialNumber: reading.serial,
    deviceName,
  }
}

// Local Date components avoid the UTC conversion performed by toISOString (MDN Web Docs, n.d.).
// A picked date as YYYY-MM-DD from its local day, as toISOString would give the UTC day instead
export function toDateOnly(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// A YYYY-MM-DD value as a local date at noon, so no timezone or daylight-saving change moves it to another day
export function fromDateOnly(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day, 12)
}

// A real calendar date written as YYYY-MM-DD, so 2028-02-30 is turned away
export function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  return toDateOnly(fromDateOnly(value)) === value
}

// The quantity to save: a serialised box is always one unit
function quantityOf(form) {
  return form.serialNumber.trim() ? '1' : form.quantity.trim()
}

// The first problem with the form, in the order the fields appear, or null when it can be saved
export function findCaptureProblem(form, today) {
  const required = [
    ['Product name', form.productName.trim()],
    ['SKU', form.sku.trim()],
    ['GTIN', form.gtin.trim()],
    ['Manufacturer', form.manufacturerId],
    ['Batch / lot number', form.batchNumber.trim()],
  ]
  const missing = required.find(([, value]) => !value)
  if (missing) return `${missing[0]} is required.`

  if (!isValidGTIN(form.gtin.trim())) return 'GTIN must be 8, 12, 13 or 14 digits with a valid check digit.'

  if (form.expiryDate && !isRealDate(form.expiryDate)) return 'Expiry date must be a real date.'
  if (form.manufactureDate && !isRealDate(form.manufactureDate)) return 'Manufacture date must be a real date.'
  // Date-only values written as YYYY-MM-DD compare correctly as text
  if (form.manufactureDate && form.manufactureDate > today) return "Manufacture date can't be in the future."
  if (form.manufactureDate && form.expiryDate && form.manufactureDate > form.expiryDate) {
    return "Manufacture date can't be after the expiry date."
  }

  if (!form.supplierId) return 'Supplier is required.'
  if (!form.locationId) return 'Warehouse is required.'

  const quantity = quantityOf(form)
  if (!WHOLE_NUMBER.test(quantity) || Number(quantity) < 1) return 'Quantity Received must be a whole number of at least 1.'

  if (!form.purchasePrice.trim()) return 'Purchase price is required.'
  if (!AMOUNT.test(form.purchasePrice.trim())) {
    return 'Purchase price must be a number of 0 or more, with at most 2 decimals.'
  }
  return null
}

// The CreateCapturedInventoryReceipt input, with blank optional text sent as null
export function buildReceiptVariables(form, scanIds) {
  return {
    name: form.productName.trim(),
    sku: form.sku.trim(),
    manufacturerId: form.manufacturerId,
    gtin: normalizeGTIN(form.gtin.trim()),
    manufacturerReference: form.manufacturerReference.trim() || null,
    category: form.category.trim() || null,
    supplierId: form.supplierId,
    locationId: form.locationId,
    batchNumber: form.batchNumber.trim(),
    serialNumber: form.serialNumber.trim() || null,
    manufactureDate: form.manufactureDate || null,
    expiryDate: form.expiryDate || null,
    quantityReceived: Number(quantityOf(form)),
    purchasePrice: Number(form.purchasePrice.trim()),
    scanIds,
  }
}

// The 14-digit GTIN plus the shorter forms (13, 12 and 8 digits) older records may have been saved with
export function gtinLookupValues(gtin) {
  if (!isValidGTIN(gtin)) return []
  const full = normalizeGTIN(gtin)
  return [full, ...[13, 12, 8].filter((length) => /^0+$/.test(full.slice(0, 14 - length))).map((length) => full.slice(14 - length))]
}

// One message per kind of duplicate FindCaptureDuplicates found, naming the record that already has it
export function describeDuplicates({ gtinMatches = [], skuMatches = [], serialMatches = [] }) {
  const messages = {}
  if (gtinMatches[0]) {
    const { name, sku } = gtinMatches[0]
    messages.gtin = `Product already exists in inventory: ${name} (SKU ${sku}). Capture only adds new products, so this one can't be saved here.`
  }
  if (skuMatches[0]) {
    messages.sku = `SKU ${skuMatches[0].sku} is already used by ${skuMatches[0].name}.`
  }
  if (serialMatches[0]) {
    const { serialNumber, product } = serialMatches[0]
    messages.serial = `Serial ${serialNumber} is already recorded for ${product.name} (SKU ${product.sku}).`
  }
  return messages
}

// Server rule messages that are already clear sentences, shown as they are
const SERVER_MESSAGES = [
  'Only active administrators and inventory clerks can capture inventory.',
  "Some scan records couldn't be linked to this item.",
  "Product name, SKU and batch number can't be blank.",
  'The GTIN must be saved as 14 digits.',
  'Quantity received must be at least 1, and exactly 1 for a serialised item.',
  "Purchase price can't be negative.",
  "The manufacture date can't be after the expiry date.",
]

// A failed save explained for the user; the transaction means nothing was saved whatever went wrong
export function describeSaveError(error) {
  const text = String(error?.message ?? '')
  if (text.includes('product_gtin_uidx')) return 'A product with this GTIN already exists. Nothing was saved.'
  if (text.includes('product_sku_uidx')) return 'This SKU is already used by another product. Nothing was saved.'
  if (text.includes('serialNumber_uidx')) return 'This serial number is already recorded. Nothing was saved.'

  const known = SERVER_MESSAGES.find((message) => text.includes(message))
  if (known) return `${known} Nothing was saved.`

  if (/unauthenticated/i.test(text)) return "You're signed out. Sign in again, then try again. Nothing was saved."
  return 'Could not save the product. Nothing was saved, so please try again.'
}

// GS1, 2024. GS1 General Specifications, Release 24.0. [pdf] [s.l.]: GS1. Available at: <https://www.gs1.org/docs/barcodes/GS1_General_Specifications.pdf> [Accessed 25 October 2026].
// MDN Web Docs, n.d. Date. [online] Available at: <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date> [Accessed 25 October 2026].
