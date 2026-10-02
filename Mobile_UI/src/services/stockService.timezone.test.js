/**
 * @jest-environment ./test/newYorkTimezoneEnvironment.js
 */
import { isBatchUsable } from './stockService'

// Regression for date-only expiry dates read as UTC midnight, kept in its own file so only this test runs behind UTC

// Today is 23 Sep 2026, noon in New York
beforeEach(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date(2026, 8, 23, 12, 0))
})

afterEach(() => {
  jest.useRealTimers()
})

describe('isBatchUsable in a timezone behind UTC', () => {
  it('runs in New York time', () => {
    // Guards the test environment, otherwise the next test could pass without testing anything
    expect(new Date(2026, 8, 23).getTimezoneOffset()).toBe(240)
  })

  it('is still usable on its expiry date', () => {
    expect(isBatchUsable({ status: 'AVAILABLE', expiryDate: '2026-09-23' })).toBe(true)
  })
})
