import { AccessibilityInfo, Alert, AppState } from 'react-native'
import { act, fireEvent, screen, userEvent, within } from '@testing-library/react-native' // (Callstack, n.d.)
import CaptureScreen from './CaptureScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

const MANUFACTURER_ID = '0b9f6a52-3c1e-4d7a-9f10-2a6c1d8e4b01'
const SUPPLIER_ID = '5d2e8c71-9a4b-4f36-b8d2-7e1f0c3a6b02'
const LOCATION_ID = '9a7c3e15-6b2d-4c8f-a1e4-3f5b9d0c7e03'

// The option each test picks is listed second, so a form that always sent the first option would be caught
const mockLookups = {
  manufacturers: [
    { id: 'e2d4b6a8-1c3e-4f5a-9b7c-8d6e4f2a0c11', name: 'Acme Medical', country: null },
    { id: MANUFACTURER_ID, name: 'Lifetech', country: 'China' },
  ],
  suppliers: [
    { id: 'f3e5c7b9-2d4f-4a6b-8c9d-9e7f5a3b1d22', name: 'Acme Distribution' },
    { id: SUPPLIER_ID, name: 'MedSupply Co' },
  ],
  inventoryLocations: [
    { id: 'a4f6d8c0-3e5a-4b7c-9d0e-0f8a6b4c2e33', name: 'Main Warehouse' },
    { id: LOCATION_ID, name: 'Cold Room' },
  ],
}

// Mock functions isolate the SDK calls (Jest, n.d.)a; mutateAsync resolves to mutation data.
const mockRecordCaptureScan = jest.fn()
const mockCreateReceipt = jest.fn()
const mockFindCaptureDuplicates = jest.fn()

jest.mock('@dataconnect/generated/react', () => ({
  useListManufacturers: () => ({ data: { manufacturers: mockLookups.manufacturers } }),
  useListSuppliers: () => ({ data: { suppliers: mockLookups.suppliers } }),
  useListInventoryLocations: () => ({ data: { inventoryLocations: mockLookups.inventoryLocations } }),
  useRecordCaptureScan: () => ({ mutateAsync: (...args) => mockRecordCaptureScan(...args) }),
  useCreateCapturedInventoryReceipt: () => ({ mutateAsync: (...args) => mockCreateReceipt(...args) }),
}))

jest.mock('@dataconnect/generated', () => ({
  findCaptureDuplicates: (...args) => mockFindCaptureDuplicates(...args),
}))

// Ids handed out in order: id-1 is the first item's capture session, then each new reading or session takes the next
let mockIdCount = 0
jest.mock('expo-crypto', () => ({ randomUUID: () => `id-${++mockIdCount}` }))

// Mock the Firebase SDK boundary so this screen test supplies only QueryFetchPolicy (Firebase, n.d.).
jest.mock('firebase/data-connect', () => ({ QueryFetchPolicy: { SERVER_ONLY: 'SERVER_ONLY' } }))

// The camera stand-in keeps its latest props, so tests can send barcode readings through onBarcodeScanned
const mockCamera = { permission: null, props: null }
const mockRequestPermission = jest.fn()
jest.mock('expo-camera', () => {
  const { createElement } = require('react')
  const { View } = require('react-native')
  return {
    CameraView: (props) => {
      mockCamera.props = props
      return createElement(View, { accessibilityLabel: 'Camera preview' })
    },
    useCameraPermissions: () => [mockCamera.permission, mockRequestPermission],
  }
})

// The date picker stand-in keeps its props while it is open, so tests can pick or dismiss
const mockDatePicker = { props: null }
jest.mock('@react-native-community/datetimepicker', () => {
  const { createElement } = require('react')
  const { View } = require('react-native')
  return {
    __esModule: true,
    default: (props) => {
      mockDatePicker.props = props
      return createElement(View, { accessibilityLabel: 'Date picker' })
    },
  }
})

// The two barcodes on the left Ankura box, and the GTIN barcode on the right box
const TOP = '0106938370140238'
const BOTTOM = '1728072910253113\u001D212531130376'
const RIGHT_BOX_TOP = '0106938370140047'

const NO_DUPLICATES = { data: { gtinMatches: [], skuMatches: [], serialMatches: [] } }

let appStateListener
let user

beforeEach(() => {
  mockIdCount = 0
  mockRecordCaptureScan.mockReset().mockImplementation((variables) => Promise.resolve({ barcodeScan_upsert: { id: variables.id } }))
  mockCreateReceipt.mockReset().mockResolvedValue({ productBatch_insert: { id: 'batch-1' } })
  mockFindCaptureDuplicates.mockReset().mockResolvedValue(NO_DUPLICATES)
  mockCamera.permission = { granted: true }
  mockCamera.props = null
  mockDatePicker.props = null
  mockRequestPermission.mockReset().mockResolvedValue({ granted: true })
  // Fake timers let userEvent advance the clock during interactions (Jest, n.d.)b.
  jest.useFakeTimers()
  jest.setSystemTime(new Date(2026, 9, 23, 10, 0))
  user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime }) // (Callstack, n.d.)
  jest.spyOn(Alert, 'alert').mockImplementation(() => {})
  // React Native's Jest setup already makes this a mock, so its calls from earlier tests are cleared too
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockClear().mockImplementation(() => {})
  jest.spyOn(AppState, 'addEventListener').mockImplementation((type, listener) => {
    appStateListener = listener
    return { remove: jest.fn() }
  })
  // Each distinct reading is logged in development builds for checking real phones, which isn't needed here
  jest.spyOn(console, 'log').mockImplementation(() => {})
  jest.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
})

// Renders the screen with a navigation prop that keeps its focus and blur listeners
function renderScreen() {
  const listeners = {}
  const navigation = {
    ...createNavigation(),
    addListener: jest.fn((event, listener) => {
      listeners[event] = listener
      return jest.fn()
    }),
  }
  renderWithProviders(<CaptureScreen navigation={navigation} />)
  return { navigation, listeners }
}

function scanButton() {
  return screen.getByRole('button', { name: /^(Scan Product Barcode|Stop Scanning)$/ })
}

// The button's words, leaving out the icon glyph rendered beside them
function scanButtonText() {
  return within(scanButton()).getByText(/^(Scan Product Barcode|Stop Scanning)$/).props.children
}

async function startScanning() {
  await user.press(screen.getByRole('button', { name: 'Scan Product Barcode' }))
}

function cameraIsOpen() {
  return screen.queryByLabelText('Camera preview') !== null
}

// Sends one camera reading, then lets the scan record and duplicate lookup settle
async function scan(data, type = 'code128') {
  await act(async () => {
    mockCamera.props.onBarcodeScanned({ type, data })
  })
}

function valueOf(label) {
  return screen.getByLabelText(label).props.value
}

// The date or "Not set" shown inside a date field's button, leaving out the calendar icon glyph
function dateShown(label) {
  return within(screen.getByRole('button', { name: label })).getByText(/^(\d{4}-\d{2}-\d{2}|Not set)$/).props.children
}

async function choose(label, option) {
  await user.press(screen.getByRole('button', { name: label }))
  await user.press(screen.getByRole('button', { name: option }))
}

// Everything the barcodes don't hold, so the form can be saved
async function fillTypedFields() {
  await user.paste(screen.getByLabelText('Product Name'), 'Ankura TAA Stent Graft')
  await user.paste(screen.getByLabelText('SKU'), 'ANK-0238')
  await user.paste(screen.getByLabelText('Manufacturer REF'), 'TAA38368160')
  await choose('Manufacturer', 'Lifetech (China)')
  await choose('Supplier', 'MedSupply Co')
  await choose('Warehouse', 'Cold Room')
  await user.paste(screen.getByLabelText('Purchase Price'), '15000')
}

async function scanWholeLabel() {
  await startScanning()
  await scan(TOP)
  await scan(BOTTOM)
}

async function save() {
  await user.press(screen.getByRole('button', { name: 'Save Product' }))
}

function announcements() {
  return AccessibilityInfo.announceForAccessibility.mock.calls.map(([text]) => text)
}

describe('CaptureScreen', () => {
  describe('camera', () => {
    it('opens after permission is granted, becomes Stop Scanning, and stopping keeps the captured values', async () => {
      mockCamera.permission = { granted: false }
      renderScreen()

      await startScanning()
      expect(mockRequestPermission).toHaveBeenCalled()
      expect(cameraIsOpen()).toBe(true)
      expect(scanButtonText()).toBe('Stop Scanning')

      await scan(TOP)
      await user.press(scanButton())

      expect(cameraIsOpen()).toBe(false)
      expect(scanButtonText()).toBe('Scan Product Barcode')
      expect(valueOf('GTIN')).toBe('06938370140238')

      // Starting again carries on with the same item
      await startScanning()
      await scan(BOTTOM)
      expect(valueOf('GTIN')).toBe('06938370140238')
      expect(valueOf('Batch / Lot Number')).toBe('253113')
    })

    it('stays closed and explains when camera permission is refused', async () => {
      mockCamera.permission = { granted: false }
      mockRequestPermission.mockResolvedValue({ granted: false })
      renderScreen()

      await startScanning()

      expect(cameraIsOpen()).toBe(false)
      expect(screen.getByText('Camera access is needed to scan. You can still type the details in.')).toBeTruthy()
    })
  })

  describe('reading the label', () => {
    it.each([
      ['top then bottom', [TOP, BOTTOM]],
      ['bottom then top', [BOTTOM, TOP]],
    ])('fills GTIN, batch, expiry and serial from the two barcodes read %s, then closes the camera', async (_, readings) => {
      renderScreen()
      await startScanning()

      await scan(readings[0])
      expect(cameraIsOpen()).toBe(true)
      await scan(readings[1])

      expect(valueOf('GTIN')).toBe('06938370140238')
      expect(valueOf('Batch / Lot Number')).toBe('253113')
      expect(valueOf('Serial Number')).toBe('2531130376')
      expect(dateShown('Expiry Date')).toBe('2028-07-29')
      // The labels carry no manufacture date, so it is left empty rather than set to today
      expect(dateShown('Manufacture Date')).toBe('Not set')
      expect(screen.getByText('Label captured—review details below.')).toBeTruthy()
      expect(cameraIsOpen()).toBe(false)
    })

    it('shows and announces what each barcode added and what is still needed', async () => {
      renderScreen()
      await startScanning()

      await scan(TOP)
      expect(screen.getByText('GTIN captured.')).toBeTruthy()
      expect(screen.getByText('Still needed: batch, expiry and serial.')).toBeTruthy()

      await scan(BOTTOM)
      expect(screen.getByText('Batch, expiry and serial captured.')).toBeTruthy()

      expect(announcements()).toEqual([
        'GTIN captured. Still needed: batch, expiry and serial.',
        'Batch, expiry and serial captured. Label captured—review details below.',
      ])
    })

    it('records each distinct barcode once, ignoring repeated and overlapping frames', async () => {
      renderScreen()
      await startScanning()

      // Several frames arrive before the screen re-renders
      await act(async () => {
        mockCamera.props.onBarcodeScanned({ type: 'code128', data: TOP })
        mockCamera.props.onBarcodeScanned({ type: 'code128', data: TOP })
        mockCamera.props.onBarcodeScanned({ type: 'code128', data: TOP })
      })
      await scan(TOP)

      expect(mockRecordCaptureScan).toHaveBeenCalledTimes(1)
      expect(mockRecordCaptureScan).toHaveBeenCalledWith(expect.objectContaining({
        id: 'id-2',
        captureSessionId: 'id-1',
        rawBarcode: TOP,
        symbology: 'code128',
        gtin: '06938370140238',
        successful: true,
        parseError: null,
      }))
      expect(announcements()).toHaveLength(1)
    })

    it("doesn't record the label's second printed copy again", async () => {
      renderScreen()
      await startScanning()
      await scan(TOP)
      await user.press(scanButton())

      // The second copy of the label is read in a new camera run a little later
      await act(async () => jest.advanceTimersByTime(5000))
      await startScanning()
      await scan(TOP)

      expect(screen.getByText('Already captured for this form: GTIN 06938370140238.')).toBeTruthy()
      expect(mockRecordCaptureScan).toHaveBeenCalledTimes(1)
    })

    it('says once, on its own line, when the camera keeps reading a barcode that is already captured', async () => {
      renderScreen()
      await startScanning()
      await scan(TOP)

      // Straight after the capture, more frames of the same barcode change nothing
      await scan(TOP)
      expect(screen.queryByText(/^Already captured/)).toBeNull()

      await act(async () => jest.advanceTimersByTime(4000))
      await scan(TOP)
      await scan(TOP)

      // The capture message and what is still needed stay in view above the notice
      expect(screen.getByText('GTIN captured.')).toBeTruthy()
      expect(screen.getByText('Still needed: batch, expiry and serial.')).toBeTruthy()
      expect(screen.getByText('Already captured for this form: GTIN 06938370140238.')).toBeTruthy()
      expect(announcements()).toEqual([
        'GTIN captured. Still needed: batch, expiry and serial.',
        'Already captured for this form: GTIN 06938370140238.',
      ])

      // The lower barcode is still taken when it comes into view
      await scan(BOTTOM)
      expect(valueOf('Serial Number')).toBe('2531130376')
      expect(screen.queryByText(/^Already captured/)).toBeNull()
    })

    it('fills the lower barcode once it arrives with the right barcode type after being rejected for the wrong one', async () => {
      renderScreen()
      await startScanning()

      await scan(BOTTOM, 'ean13')
      expect(screen.getByText(/^Couldn't read this barcode/)).toBeTruthy()
      await scan(BOTTOM, 'code128')

      expect(valueOf('Batch / Lot Number')).toBe('253113')
      expect(dateShown('Expiry Date')).toBe('2028-07-29')
      expect(valueOf('Serial Number')).toBe('2531130376')
      // Both payloads are in the history: the misread one as failed, the corrected one as read
      expect(mockRecordCaptureScan.mock.calls.map(([v]) => [v.symbology, v.successful])).toEqual([['ean13', false], ['code128', true]])
    })

    it('records a lower barcode that fails to parse, with its raw payload and error, and leaves the form alone', async () => {
      // The generated test label as read without its separator, which runs batch and serial together
      const withoutSeparator = '1728072910TESTA00121TESTA000001'
      renderScreen()
      await startScanning()
      await scan(TOP)

      await scan(withoutSeparator)
      await scan(withoutSeparator)

      expect(screen.getByText(/^Couldn't read this barcode \(Value for AI \(10\) exceeds maximum allowed length of 20 characters\.\)/)).toBeTruthy()
      expect(valueOf('Batch / Lot Number')).toBe('')
      expect(dateShown('Expiry Date')).toBe('Not set')
      expect(mockRecordCaptureScan).toHaveBeenCalledTimes(2)
      expect(mockRecordCaptureScan).toHaveBeenLastCalledWith({
        id: 'id-3',
        captureSessionId: 'id-1',
        rawBarcode: withoutSeparator,
        rawValue: null,
        symbology: 'code128',
        successful: false,
        parseError: 'Value for AI (10) exceeds maximum allowed length of 20 characters.',
        gtin: null,
        batchNumber: null,
        lotNumber: null,
        serialNumber: null,
        deviceName: expect.any(String),
      })
    })

    it('logs each distinct camera payload once per camera run in development builds, including rejected ones', async () => {
      renderScreen()
      await startScanning()

      await scan(TOP)
      await scan(TOP)
      await scan(BOTTOM, 'ean13')
      await scan(BOTTOM, 'ean13')

      const logged = console.log.mock.calls.filter(([label]) => label === 'Capture barcode reading:')
      expect(logged.map(([, payload, , outcome]) => [JSON.parse(payload), outcome])).toEqual([
        [{ type: 'code128', data: TOP }, 'accepted'],
        [{ type: 'ean13', data: BOTTOM }, 'invalid'],
      ])
    })

    it('rejects a barcode from another box and keeps the captured GTIN', async () => {
      renderScreen()
      await startScanning()
      await scan(TOP)

      await scan(RIGHT_BOX_TOP)

      expect(screen.getByText(/^Not added: this barcode's GTIN 06938370140047 doesn't match 06938370140238/)).toBeTruthy()
      expect(valueOf('GTIN')).toBe('06938370140238')
      // The other box's barcode is still in the history, as a reading that was read but not used
      expect(mockRecordCaptureScan).toHaveBeenCalledTimes(2)
      expect(mockRecordCaptureScan).toHaveBeenLastCalledWith(expect.objectContaining({ gtin: '06938370140047', successful: true }))
      expect(cameraIsOpen()).toBe(true)
    })

    it.each([
      ['an unreadable barcode', '0106938370140239', 'code128', /^Couldn't read this barcode/],
      ['a QR web link', 'https://example.com/product', 'qr', /^This barcode is a web link, not a product label\./],
    ])('explains %s without changing the captured values', async (_, data, type, message) => {
      renderScreen()
      await startScanning()
      await scan(BOTTOM)

      await scan(data, type)

      expect(screen.getByText(message)).toBeTruthy()
      expect(valueOf('Batch / Lot Number')).toBe('253113')
      expect(valueOf('Serial Number')).toBe('2531130376')
      expect(mockRecordCaptureScan).toHaveBeenLastCalledWith(expect.objectContaining({ rawBarcode: data, successful: false }))
    })

    it("fills expiry, batch and serial from the Android phone's lower barcode payload", async () => {
      const phoneLower = { type: 'code128', data: '1729031510TESTB00221TESTB000001', raw: ']C11729031510TESTB002\u001d21TESTB000001' }
      renderScreen()
      await startScanning()

      await act(async () => mockCamera.props.onBarcodeScanned(phoneLower))

      expect(dateShown('Expiry Date')).toBe('2029-03-15')
      expect(valueOf('Batch / Lot Number')).toBe('TESTB002')
      expect(valueOf('Serial Number')).toBe('TESTB000001')
      expect(mockRecordCaptureScan).toHaveBeenCalledWith(expect.objectContaining({
        rawBarcode: phoneLower.data,
        rawValue: phoneLower.raw,
        successful: true,
        batchNumber: 'TESTB002',
        serialNumber: 'TESTB000001',
      }))
    })

    it('reads a plain EAN-13 as the GTIN', async () => {
      renderScreen()
      await startScanning()

      await scan('9780306406157', 'ean13')

      expect(valueOf('GTIN')).toBe('09780306406157')
    })
  })

  describe('form', () => {
    it('shows scanned dates, opens pickers on the same day, and keeps picked dates as date-only values', async () => {
      renderScreen()
      await startScanning()
      await scan(BOTTOM)

      await user.press(screen.getByRole('button', { name: 'Expiry Date' }))
      const shown = mockDatePicker.props.value
      expect([shown.getFullYear(), shown.getMonth(), shown.getDate()]).toEqual([2028, 6, 29])

      // Picked just after local midnight, which is still the previous day in UTC here
      await act(async () => mockDatePicker.props.onValueChange({ nativeEvent: {} }, new Date(2028, 7, 15, 0, 30)))
      expect(dateShown('Expiry Date')).toBe('2028-08-15')
      expect(screen.queryByLabelText('Date picker')).toBeNull()

      // An empty manufacture date opens on today, can't go past today, and stays empty when dismissed
      await user.press(screen.getByRole('button', { name: 'Manufacture Date' }))
      expect(mockDatePicker.props.value.getDate()).toBe(23)
      expect(mockDatePicker.props.maximumDate.getDate()).toBe(23)
      await act(async () => mockDatePicker.props.onDismiss())
      expect(dateShown('Manufacture Date')).toBe('Not set')

      await user.press(screen.getByRole('button', { name: 'Clear Expiry Date' }))
      expect(dateShown('Expiry Date')).toBe('Not set')
    })

    it('lets the manufacturer be searched for and picked from a pop-up list', async () => {
      renderScreen()

      await user.press(screen.getByRole('button', { name: 'Manufacturer' }))
      await user.type(screen.getByLabelText('Search manufacturers'), 'life')
      expect(screen.queryByRole('button', { name: 'Acme Medical' })).toBeNull()
      await user.press(screen.getByRole('button', { name: 'Lifetech (China)' }))

      expect(within(screen.getByRole('button', { name: 'Manufacturer' })).getByText('Lifetech (China)')).toBeTruthy()
    })

    it('fixes the quantity at 1 for a serialised box', async () => {
      renderScreen()
      await startScanning()
      await scan(BOTTOM)

      expect(valueOf('Quantity Received')).toBe('1')
      expect(screen.getByLabelText('Quantity Received').props.editable).toBe(false)
      expect(screen.getByText('Serialised box: the quantity is always 1.')).toBeTruthy()
    })
  })

  describe('duplicates', () => {
    it('shows the existing product for a GTIN already in the system and blocks the save', async () => {
      mockFindCaptureDuplicates.mockResolvedValue({
        data: {
          gtinMatches: [{ id: 'p-1', name: 'Ankura TAA (existing)', sku: 'ANK-OLD', gtin: '06938370140238' }],
          skuMatches: [],
          serialMatches: [],
        },
      })
      renderScreen()
      await scanWholeLabel()

      const message = "Product already exists in inventory: Ankura TAA (existing) (SKU ANK-OLD). Capture only adds new products, so this one can't be saved here."
      expect(screen.getByText(message)).toBeTruthy()
      // The lookup is fresh from the server and also finds GTINs saved in their shorter form
      expect(mockFindCaptureDuplicates).toHaveBeenCalledWith(
        { gtins: ['06938370140238', '6938370140238'], skus: [], serialNumbers: [] },
        { fetchPolicy: 'SERVER_ONLY' }
      )

      await fillTypedFields()
      await save()

      expect(screen.getByText(`${message} Nothing was saved.`)).toBeTruthy()
      expect(mockCreateReceipt).not.toHaveBeenCalled()
      // The product can't be added, but both readings are still in the barcode history
      expect(mockRecordCaptureScan.mock.calls.map(([v]) => v.rawBarcode)).toEqual([TOP, BOTTOM])
    })
  })

  describe('inventory lookup not available', () => {
    const UNAVAILABLE = 'Inventory duplicate check unavailable. You can continue scanning. Saving the product requires this check.'
    const NOT_DEPLOYED = new Error('DataConnect error: operation "FindCaptureDuplicates" not found')

    it('keeps scanning, filling the form and recording history when the operation is missing, with no request per frame', async () => {
      // What the live service answers while FindCaptureDuplicates isn't deployed
      mockFindCaptureDuplicates.mockRejectedValue(NOT_DEPLOYED)
      renderScreen()
      await startScanning()
      await scan(TOP)
      await scan(TOP)
      await scan(BOTTOM)

      expect(valueOf('GTIN')).toBe('06938370140238')
      expect(valueOf('Serial Number')).toBe('2531130376')
      expect(screen.getByText('Label captured—review details below.')).toBeTruthy()
      expect(screen.getByText(UNAVAILABLE)).toBeTruthy()
      expect(mockRecordCaptureScan).toHaveBeenCalledTimes(2)
      // One lookup for the GTIN, not one per camera frame
      expect(mockFindCaptureDuplicates).toHaveBeenCalledTimes(1)
    })

    it('runs the check again only when Retry duplicate check is pressed, and shows the result', async () => {
      mockFindCaptureDuplicates.mockRejectedValueOnce(NOT_DEPLOYED)
      renderScreen()
      await startScanning()
      await scan(TOP)
      expect(screen.getByText(UNAVAILABLE)).toBeTruthy()

      await user.press(screen.getByRole('button', { name: 'Retry duplicate check' }))

      expect(mockFindCaptureDuplicates).toHaveBeenCalledTimes(2)
      expect(screen.getByText("No duplicate found: this GTIN isn't in inventory yet.")).toBeTruthy()
      expect(screen.queryByRole('button', { name: 'Retry duplicate check' })).toBeNull()
    })

    it("refuses to save while the duplicate check can't be completed, keeping every detail", async () => {
      mockFindCaptureDuplicates.mockRejectedValue(NOT_DEPLOYED)
      renderScreen()
      await scanWholeLabel()
      await fillTypedFields()

      await save()

      expect(mockCreateReceipt).not.toHaveBeenCalled()
      expect(screen.getByText('Inventory duplicate check unavailable, so nothing was saved. The details are kept; try again once the check works.')).toBeTruthy()
      expect(valueOf('Batch / Lot Number')).toBe('253113')
      expect(valueOf('Product Name')).toBe('Ankura TAA Stent Graft')
    })
  })

  describe('saving', () => {
    it('saves the whole receipt with the scan ids, then resets for the next item with the camera off', async () => {
      renderScreen()
      await scanWholeLabel()
      await fillTypedFields()

      await save()

      expect(mockFindCaptureDuplicates).toHaveBeenLastCalledWith(
        { gtins: ['06938370140238', '6938370140238'], skus: ['ANK-0238'], serialNumbers: ['2531130376'] },
        { fetchPolicy: 'SERVER_ONLY' }
      )
      expect(mockCreateReceipt).toHaveBeenCalledTimes(1)
      expect(mockCreateReceipt).toHaveBeenCalledWith({
        name: 'Ankura TAA Stent Graft',
        sku: 'ANK-0238',
        manufacturerId: MANUFACTURER_ID,
        gtin: '06938370140238',
        manufacturerReference: 'TAA38368160',
        category: null,
        supplierId: SUPPLIER_ID,
        locationId: LOCATION_ID,
        batchNumber: '253113',
        serialNumber: '2531130376',
        manufactureDate: null,
        expiryDate: '2028-07-29',
        quantityReceived: 1,
        purchasePrice: 15000,
        // The two readings' own ids, after the session's id-1
        scanIds: ['id-2', 'id-3'],
      })

      expect(screen.getByText('Product saved: Ankura TAA Stent Graft (SKU ANK-0238), batch 253113, 1 unit at Cold Room.')).toBeTruthy()
      expect(valueOf('Product Name')).toBe('')
      expect(valueOf('GTIN')).toBe('')
      expect(dateShown('Expiry Date')).toBe('Not set')
      expect(screen.queryByText('Label captured—review details below.')).toBeNull()
      expect(cameraIsOpen()).toBe(false)
    })

    it('saves an unserialised item completed by hand, with the typed quantity and no scans', async () => {
      renderScreen()
      await fillTypedFields()
      await user.paste(screen.getByLabelText('GTIN'), '9780306406157')
      await user.paste(screen.getByLabelText('Batch / Lot Number'), 'B-77')
      expect(screen.getByLabelText('Quantity Received').props.editable).not.toBe(false)
      await user.paste(screen.getByLabelText('Quantity Received'), '12')

      await save()

      expect(mockCreateReceipt).toHaveBeenCalledWith(expect.objectContaining({
        gtin: '09780306406157',
        batchNumber: 'B-77',
        serialNumber: null,
        expiryDate: null,
        quantityReceived: 12,
        scanIds: [],
      }))
    })

    it('keeps everything after a failed save, explains it, and lets the user try again', async () => {
      mockCreateReceipt.mockRejectedValueOnce(new Error('violates SQL unique constraint: product_sku_uidx (rolled back)'))
      renderScreen()
      await scanWholeLabel()
      await fillTypedFields()

      await save()

      expect(screen.getByText('This SKU is already used by another product. Nothing was saved.')).toBeTruthy()
      expect(valueOf('Product Name')).toBe('Ankura TAA Stent Graft')
      expect(valueOf('Serial Number')).toBe('2531130376')
      expect(screen.getByRole('button', { name: 'Save Product' })).not.toBeDisabled()

      await user.clear(screen.getByLabelText('SKU'))
      await user.paste(screen.getByLabelText('SKU'), 'ANK-0238-B')
      await save()

      expect(mockCreateReceipt).toHaveBeenCalledTimes(2)
      expect(mockCreateReceipt.mock.calls[1][0]).toMatchObject({ sku: 'ANK-0238-B', scanIds: ['id-2', 'id-3'] })
      expect(screen.getByText(/^Product saved: Ankura TAA Stent Graft/)).toBeTruthy()
    })

    it('sends one save however often Save Product is pressed while saving', async () => {
      let finishSave
      mockCreateReceipt.mockImplementation(() => new Promise((resolve) => { finishSave = resolve }))
      renderScreen()
      await scanWholeLabel()
      await fillTypedFields()

      const button = screen.getByRole('button', { name: 'Save Product' })
      await act(async () => {
        fireEvent.press(button)
        fireEvent.press(button)
      })
      expect(screen.getByText('Saving...')).toBeTruthy()
      await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Saving...' })))

      await act(async () => finishSave({ productBatch_insert: { id: 'batch-1' } }))
      expect(mockCreateReceipt).toHaveBeenCalledTimes(1)
    })

    it('blocks the save until a reading that failed to record is retried with the same id, keeping the captured values', async () => {
      mockRecordCaptureScan.mockRejectedValueOnce(new Error('Network request failed'))
      renderScreen()
      await scanWholeLabel()
      await fillTypedFields()

      expect(screen.getByText("1 reading couldn't be added to the barcode history yet. They are kept on this phone only until you clear the form or close the app.")).toBeTruthy()
      expect(valueOf('GTIN')).toBe('06938370140238')

      await save()
      expect(screen.getByText(/^1 barcode used on this form isn't in the barcode history yet\./)).toBeTruthy()
      expect(mockCreateReceipt).not.toHaveBeenCalled()

      await user.press(screen.getByRole('button', { name: 'Retry barcode history' }))
      expect(screen.getByText('Barcode history recorded (2 readings). The product is saved only when you press Save Product.')).toBeTruthy()
      // The retry sends exactly the same row, so a write that did reach the server can't be added twice
      expect(mockRecordCaptureScan).toHaveBeenCalledTimes(3)
      expect(mockRecordCaptureScan.mock.calls[2][0]).toEqual(mockRecordCaptureScan.mock.calls[0][0])

      await save()
      expect(mockCreateReceipt).toHaveBeenCalledWith(expect.objectContaining({ scanIds: ['id-2', 'id-3'] }))
    })

    it('gives a reading a new id only when the server says its id belongs to a different record', async () => {
      mockRecordCaptureScan.mockRejectedValueOnce(new Error('This scan id belongs to a different barcode record. (aborted)'))
      renderScreen()
      await startScanning()
      await scan(TOP)

      await user.press(screen.getByRole('button', { name: 'Retry barcode history' }))

      expect(mockRecordCaptureScan.mock.calls.map(([v]) => v.id)).toEqual(['id-2', 'id-3'])
      expect(mockRecordCaptureScan.mock.calls[1][0]).toEqual({ ...mockRecordCaptureScan.mock.calls[0][0], id: 'id-3' })
    })

    it('links only the readings used on the form, not a conflicting one recorded in the history', async () => {
      renderScreen()
      await startScanning()
      await scan(TOP)
      await scan(RIGHT_BOX_TOP)
      await scan(BOTTOM)
      await fillTypedFields()

      await save()

      expect(mockRecordCaptureScan).toHaveBeenCalledTimes(3)
      expect(mockCreateReceipt).toHaveBeenCalledWith(expect.objectContaining({ scanIds: ['id-2', 'id-4'] }))
    })
  })

  describe('Clear Form', () => {
    it('asks first, keeps everything on Cancel, and resets the item on Clear', async () => {
      mockFindCaptureDuplicates.mockResolvedValue({
        data: { gtinMatches: [{ id: 'p-1', name: 'Existing', sku: 'EX-1', gtin: TOP.slice(2) }], skuMatches: [], serialMatches: [] },
      })
      renderScreen()
      await startScanning()
      await scan(TOP)
      await user.paste(screen.getByLabelText('Product Name'), 'Ankura')

      await user.press(screen.getByRole('button', { name: 'Clear Form' }))
      const [title, , buttons] = Alert.alert.mock.calls[0]
      expect(title).toBe('Clear all captured and entered details?')
      expect(buttons.map((b) => b.text)).toEqual(['Cancel', 'Clear'])

      // Cancel just closes the question
      await act(async () => buttons[0].onPress?.())
      expect(valueOf('Product Name')).toBe('Ankura')
      expect(cameraIsOpen()).toBe(true)

      await act(async () => buttons[1].onPress())
      expect(cameraIsOpen()).toBe(false)
      expect(valueOf('Product Name')).toBe('')
      expect(valueOf('GTIN')).toBe('')
      expect(screen.queryByText('GTIN captured.')).toBeNull()
      expect(screen.queryByText(/already exists in inventory: Existing/)).toBeNull()
      expect(screen.queryByText(/^Barcode history/)).toBeNull()

      // The saved scan record is left alone, and the same barcode starts a fresh item
      await startScanning()
      await scan(TOP)
      expect(valueOf('GTIN')).toBe('06938370140238')
      expect(mockRecordCaptureScan).toHaveBeenCalledTimes(2)
      // The new item has its own capture session
      expect(mockRecordCaptureScan.mock.calls.map(([v]) => v.captureSessionId)).toEqual(['id-1', 'id-3'])
    })

    it("doesn't ask when the form is already empty", async () => {
      renderScreen()

      await user.press(screen.getByRole('button', { name: 'Clear Form' }))

      expect(Alert.alert).not.toHaveBeenCalled()
    })
  })

  describe('leaving the screen', () => {
    it('stops the camera on blur, keeps the values, ignores late frames and does not reopen on focus', async () => {
      const { listeners } = renderScreen()
      await startScanning()
      await scan(TOP)
      const lateFrame = mockCamera.props.onBarcodeScanned

      await act(async () => listeners.blur())
      expect(cameraIsOpen()).toBe(false)

      await act(async () => lateFrame({ type: 'code128', data: BOTTOM }))
      expect(valueOf('Batch / Lot Number')).toBe('')

      await act(async () => listeners.focus())
      expect(cameraIsOpen()).toBe(false)
      expect(valueOf('GTIN')).toBe('06938370140238')
      expect(screen.getByText('GTIN captured.')).toBeTruthy()
    })

    it('stops the camera when the app goes into the background and keeps the values', async () => {
      renderScreen()
      await startScanning()
      await scan(TOP)

      await act(async () => appStateListener('background'))

      expect(cameraIsOpen()).toBe(false)
      expect(valueOf('GTIN')).toBe('06938370140238')
    })
  })
})

// Callstack, n.d. React Native Testing Library. [online] Available at: <https://oss.callstack.com/react-native-testing-library/> [Accessed 25 October 2026].
// Firebase, n.d. Use generated web SDKs. [online] Available at: <https://firebase.google.com/docs/sql-connect/web-sdk> [Accessed 25 October 2026].
// Jest, n.d.a. Mock Functions. [online] Available at: <https://jestjs.io/docs/29.7/mock-functions> [Accessed 25 October 2026].
// Jest, n.d.b. Timer Mocks. [online] Available at: <https://jestjs.io/docs/29.7/timer-mocks> [Accessed 25 October 2026].
