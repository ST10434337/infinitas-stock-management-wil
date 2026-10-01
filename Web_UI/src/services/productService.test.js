import { describe, it, expect } from 'vitest'
import { cleanCode, validateDuplicateProduct, findProductByCode } from './productService'

const products = [
  { id: 'p1', name: 'Panado 500mg', gtin: '06001234567890', sku: 'PAN-500', nappiCode: '700123' },
  { id: 'p2', name: 'Voltaren Gel', gtin: '06009876543210', sku: 'VOL-GEL', nappiCode: '700456' },
]

describe('cleanCode', () => {
  it('trims surrounding whitespace', () => {
    expect(cleanCode('  PAN-500  ')).toBe('PAN-500')
  })

  it('converts numbers to strings', () => {
    expect(cleanCode(700123)).toBe('700123')
  })

  it.each([undefined, null, ''])('returns an empty string for %s', (value) => {
    expect(cleanCode(value)).toBe('')
  })
})

describe('validateDuplicateProduct', () => {
  it('is valid when there is no product to check', () => {
    expect(validateDuplicateProduct(null, products)).toEqual({ isValid: true, errors: {} })
  })

  it('is valid when no codes clash', () => {
    const newProduct = { gtin: '06000000000001', sku: 'NEW-1', nappiCode: '799999' }
    expect(validateDuplicateProduct(newProduct, products)).toEqual({ isValid: true, errors: {} })
  })

  it('flags a duplicate GTIN and names the existing product', () => {
    const result = validateDuplicateProduct({ gtin: '06001234567890' }, products)
    expect(result.isValid).toBe(false)
    expect(result.errors.gtin).toContain('Panado 500mg')
    expect(result.errors.sku).toBeUndefined()
  })

  it('flags a duplicate SKU', () => {
    const result = validateDuplicateProduct({ sku: 'VOL-GEL' }, products)
    expect(result.isValid).toBe(false)
    expect(result.errors.sku).toContain('Voltaren Gel')
  })

  it('flags a duplicate Nappi code', () => {
    const result = validateDuplicateProduct({ nappiCode: '700123' }, products)
    expect(result.isValid).toBe(false)
    expect(result.errors.nappiCode).toContain('Panado 500mg')
  })

  it('ignores surrounding whitespace when comparing codes', () => {
    const result = validateDuplicateProduct({ sku: '  PAN-500 ' }, products)
    expect(result.errors.sku).toBeDefined()
  })

  it('reports every clashing field at once', () => {
    const result = validateDuplicateProduct({ gtin: '06001234567890', sku: 'PAN-500', nappiCode: '700123' }, products)
    expect(Object.keys(result.errors).sort()).toEqual(['gtin', 'nappiCode', 'sku'])
  })

  it('does not flag a product against itself when editing', () => {
    const editing = { ...products[0], name: 'Panado 500mg (renamed)' }
    expect(validateDuplicateProduct(editing, products).isValid).toBe(true)
  })

  it('ignores empty codes on the new product', () => {
    const existing = [{ id: 'x', gtin: '', sku: '', nappiCode: '' }]
    expect(validateDuplicateProduct({ gtin: '', sku: '' }, existing).isValid).toBe(true)
  })

  it('falls back to "Product" when the existing product has no name', () => {
    const result = validateDuplicateProduct({ sku: 'ABC' }, [{ id: 'x', sku: 'ABC' }])
    expect(result.errors.sku).toContain('(Product)')
  })

  it('treats a missing product list as no products', () => {
    expect(validateDuplicateProduct({ sku: 'ABC' }).isValid).toBe(true)
  })
})

describe('findProductByCode', () => {
  it.each([
    ['GTIN', '06009876543210'],
    ['SKU', 'VOL-GEL'],
    ['Nappi code', '700456'],
  ])('finds a product by its %s', (_label, code) => {
    expect(findProductByCode(products, code)).toBe(products[1])
  })

  it('ignores surrounding whitespace in the search code', () => {
    expect(findProductByCode(products, '  PAN-500 ')).toBe(products[0])
  })

  it('returns null when nothing matches', () => {
    expect(findProductByCode(products, 'NOPE')).toBeNull()
  })

  it.each([undefined, null, '', '   '])('returns null for an empty search code (%s)', (code) => {
    expect(findProductByCode(products, code)).toBeNull()
  })

  it('returns null when there are no products', () => {
    expect(findProductByCode(undefined, 'PAN-500')).toBeNull()
  })
})
