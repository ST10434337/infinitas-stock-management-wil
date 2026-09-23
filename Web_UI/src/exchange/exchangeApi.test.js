import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { getLatestExchangeRate, getDatedExchangeRate, currencies } from './exchangeApi'

// exchangeApi calls axios.create() when it loads, so the fake get() has to exist
// before the import runs. vi.hoisted() makes it available to the vi.mock factory.
// axios.create() runs once, at import, so its config is saved here rather than read
// from mock call history (which is cleared between tests).
const { get, axiosConfig } = vi.hoisted(() => ({ get: vi.fn(), axiosConfig: {} }))
vi.mock('axios', () => ({
  default: {
    create: (config) => {
      Object.assign(axiosConfig, config)
      return { get }
    },
  },
}))

const url = (version, from) => `currency-api@${version}/v1/currencies/${from}.json`
const response = (from, zar) => ({ data: { date: '2026-09-23', [from]: { zar } } })
const notFound = () => Object.assign(new Error('Request failed with status code 404'), { response: { status: 404 } })

beforeEach(() => {
  get.mockReset()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-09-23T10:00:00.000Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('axios setup', () => {
  it('uses the fawazahmed0 currency API on jsDelivr', () => {
    expect(axiosConfig.baseURL).toBe('https://cdn.jsdelivr.net/npm/@fawazahmed0/')
  })
})

describe('getLatestExchangeRate', () => {
  it("returns today's rates when they are available", async () => {
    get.mockResolvedValueOnce(response('usd', 18.4))

    await expect(getLatestExchangeRate('usd')).resolves.toEqual(response('usd', 18.4))
    expect(get).toHaveBeenCalledTimes(1)
    expect(get).toHaveBeenCalledWith(url('2026-09-23', 'usd'))
  })

  it("falls back to yesterday's rates when today's are not published yet", async () => {
    get.mockRejectedValueOnce(notFound()).mockResolvedValueOnce(response('usd', 18.3))

    await expect(getLatestExchangeRate('usd')).resolves.toEqual(response('usd', 18.3))
    expect(get.mock.calls.map(([u]) => u)).toEqual([url('2026-09-23', 'usd'), url('2026-09-22', 'usd')])
  })

  it('falls back to "latest" when today and yesterday both fail', async () => {
    get
      .mockRejectedValueOnce(notFound())
      .mockRejectedValueOnce(notFound())
      .mockResolvedValueOnce(response('usd', 18.2))

    await expect(getLatestExchangeRate('usd')).resolves.toEqual(response('usd', 18.2))
    expect(get.mock.calls.map(([u]) => u)).toEqual([
      url('2026-09-23', 'usd'),
      url('2026-09-22', 'usd'),
      url('latest', 'usd'),
    ])
  })

  it('rejects with the last error when every attempt fails', async () => {
    get
      .mockRejectedValueOnce(notFound())
      .mockRejectedValueOnce(notFound())
      .mockRejectedValueOnce(new Error('Network Error'))

    await expect(getLatestExchangeRate('usd')).rejects.toThrow('Network Error')
    expect(get).toHaveBeenCalledTimes(3)
  })

  it('gets yesterday right across a month boundary', async () => {
    vi.setSystemTime(new Date('2026-10-01T10:00:00.000Z'))
    get.mockRejectedValueOnce(notFound()).mockResolvedValueOnce(response('eur', 20.1))

    await getLatestExchangeRate('eur')
    expect(get).toHaveBeenLastCalledWith(url('2026-09-30', 'eur'))
  })
})

describe('getDatedExchangeRate', () => {
  it('requests the rates for the given date and currency', async () => {
    get.mockResolvedValueOnce(response('gbp', 23.5))

    await expect(getDatedExchangeRate('2026-09-01', 'gbp')).resolves.toEqual(response('gbp', 23.5))
    expect(get).toHaveBeenCalledWith(url('2026-09-01', 'gbp'))
  })

  it('rejects when the request fails, without retrying', async () => {
    get.mockRejectedValueOnce(notFound())

    await expect(getDatedExchangeRate('2026-09-01', 'gbp')).rejects.toThrow('404')
    expect(get).toHaveBeenCalledTimes(1)
  })
})

describe('currencies', () => {
  it('has unique, upper-case three-letter codes', () => {
    const codes = currencies.map((c) => c.code)
    expect(new Set(codes).size).toBe(codes.length)
    codes.forEach((code) => expect(code).toMatch(/^[A-Z]{3}$/))
  })
})
