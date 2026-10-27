import { describe, it, expect } from 'vitest'
import { quotationNumber, suggestedQuotationPrice } from './quotation'

const batch = (purchasePrice: number, currency: string | null = 'ZAR', landedCost: number | null = null) => ({ purchasePrice, landedCost, supplier: { currency } })
describe('Quotation price suggestions', () => {
  it.each([
    [{ landedCost: 25, productBatches: [batch(10)] }, 25],
    [{ landedCost: 0, productBatches: [batch(10)] }, 0],
    [{ landedCost: null, productBatches: [batch(32.5)] }, 32.5],
    [{ productBatches: [batch(20, 'USD', 35)] }, 35],
    [{ productBatches: [batch(10), batch(10)] }, 10],
    [{ productBatches: [batch(0)] }, 0],
    [{ productBatches: [batch(10), batch(20)] }, null],
    [{ productBatches: [batch(10, 'USD')] }, null],
    [{ productBatches: [batch(10, null)] }, null],
    [{ landedCost: null, productBatches: [] }, null],
  ])('uses a consistent recorded rand cost for %j', (product, expected) => {
    expect(suggestedQuotationPrice(product)).toBe(expected)
  })
  it('uses the saved quotation number and retains a fallback for older records', () => {
    expect(quotationNumber({ id: 'abcdef12-rest', quoteNumber: 'QUO-2026-0042' })).toBe('QUO-2026-0042')
    expect(quotationNumber({ id: 'abcdef12-rest', quoteNumber: null })).toBe('Quote abcdef12')
  })
})
