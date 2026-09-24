import { describe, it, expect, vi, afterEach } from 'vitest'
import type { GS1Data } from '@ihms/barcode'
import { toScanRecord } from './scanRecord'

const RAW = '010061414100003210BATCH12321SERIAL999'

const parsed: GS1Data = {
  raw: RAW,
  gtin: '00614141000032',
  lot: 'BATCH123',
  serial: 'SERIAL999',
  unknown: {},
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('toScanRecord', () => {
  it('maps a parsed GS1 scan to a scan record', () => {
    expect(toScanRecord(RAW, parsed, 'Test Device')).toEqual({
      rawBarcode: RAW,
      gtin: '00614141000032',
      batchNumber: 'BATCH123',
      serialNumber: 'SERIAL999',
      lotNumber: 'BATCH123',
      scanner: 'BROWSER_CAMERA',
      deviceName: 'Test Device',
      successful: true,
    })
  })

  it('stores the GS1 batch/lot (AI 10) as both batchNumber and lotNumber', () => {
    const record = toScanRecord(RAW, { raw: RAW, lot: 'L-42', unknown: {} }, 'Test Device')
    expect(record.batchNumber).toBe('L-42')
    expect(record.lotNumber).toBe('L-42')
  })

  it('leaves fields the barcode did not contain undefined, so the service stores null', () => {
    const record = toScanRecord(RAW, { raw: RAW, gtin: '00614141000032', unknown: {} }, 'Test Device')
    expect(record.batchNumber).toBeUndefined()
    expect(record.serialNumber).toBeUndefined()
    expect(record.lotNumber).toBeUndefined()
  })

  it("uses the browser's user agent as the device name by default", () => {
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (Test) Chrome/130' })
    expect(toScanRecord(RAW, parsed).deviceName).toBe('Mozilla/5.0 (Test) Chrome/130')
  })

  it('leaves the device name undefined when there is no browser navigator', () => {
    vi.stubGlobal('navigator', undefined)
    expect(toScanRecord(RAW, parsed).deviceName).toBeUndefined()
  })

  it('does not include batchId yet (linking a scan to its batch is a separate task)', () => {
    expect(toScanRecord(RAW, parsed, 'Test Device')).not.toHaveProperty('batchId')
  })
})
