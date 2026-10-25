/**
 * @jest-environment ./test/newYorkTimezoneEnvironment.js
 */
import { fromDateOnly, toDateOnly } from './captureService'

// The file-specific environment is selected by Jest's testEnvironment docblock (Jest, n.d.).
// Date parsing and local/UTC component expectations follow the Date API (MDN Web Docs, n.d.).
// Date-only values read as UTC midnight land on the previous day behind UTC, so this file runs in New York time
describe('capture dates in a timezone behind UTC', () => {
  it('runs in New York time', () => {
    // Guards the test environment, otherwise the next tests could pass without testing anything
    expect(new Date(2028, 6, 29).getTimezoneOffset()).toBe(240)
  })

  it('opens the picker on the same day as the saved date', () => {
    const date = fromDateOnly('2028-07-29')

    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2028, 6, 29])
  })

  it('keeps a date picked late in the evening on that day', () => {
    expect(toDateOnly(new Date(2028, 6, 29, 22, 0))).toBe('2028-07-29')
  })
})

// Jest, n.d. Configuring Jest: testEnvironment. [online] Available at: <https://jestjs.io/docs/29.7/configuration#testenvironment-string> [Accessed 25 October 2026].
// MDN Web Docs, n.d. Date. [online] Available at: <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date> [Accessed 25 October 2026].
