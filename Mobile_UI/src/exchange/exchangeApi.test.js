import { getLatestExchangeRate, getDatedExchangeRate } from './exchangeApi'

// exchangeApi creates its axios instance when it loads, so get() is looked up at call time to reach this stand-in
const mockGet = jest.fn()
jest.mock('axios', () => ({
  __esModule: true,
  default: { create: () => ({ get: (...args) => mockGet(...args) }) },
}))

const url = (version, from) => `currency-api@${version}/v1/currencies/${from}.json`
const response = (from, zar) => ({ data: { date: '2026-09-23', [from]: { zar } } })
const notFound = () => Object.assign(new Error('Request failed with status code 404'), { response: { status: 404 } })

// Today for every test is 23 Sep 2026, 10:00 UTC
beforeEach(() => {
  mockGet.mockReset()
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-09-23T10:00:00.000Z'))
})

afterEach(() => {
  jest.useRealTimers()
})

describe('getLatestExchangeRate', () => {
  it("returns today's rates when they are available", async () => {
    mockGet.mockResolvedValueOnce(response('usd', 18.4))

    await expect(getLatestExchangeRate('usd')).resolves.toEqual(response('usd', 18.4))
    expect(mockGet).toHaveBeenCalledTimes(1)
    expect(mockGet).toHaveBeenCalledWith(url('2026-09-23', 'usd'))
  })

  it("falls back to yesterday's rates when today's are not published yet", async () => {
    mockGet.mockRejectedValueOnce(notFound()).mockResolvedValueOnce(response('usd', 18.3))

    await expect(getLatestExchangeRate('usd')).resolves.toEqual(response('usd', 18.3))
    expect(mockGet.mock.calls.map(([u]) => u)).toEqual([url('2026-09-23', 'usd'), url('2026-09-22', 'usd')])
  })

  it('falls back to "latest" when today and yesterday both fail', async () => {
    mockGet
      .mockRejectedValueOnce(notFound())
      .mockRejectedValueOnce(notFound())
      .mockResolvedValueOnce(response('usd', 18.2))

    await expect(getLatestExchangeRate('usd')).resolves.toEqual(response('usd', 18.2))
    expect(mockGet.mock.calls.map(([u]) => u)).toEqual([
      url('2026-09-23', 'usd'),
      url('2026-09-22', 'usd'),
      url('latest', 'usd'),
    ])
  })

  it('rejects with the last error when every attempt fails', async () => {
    mockGet
      .mockRejectedValueOnce(notFound())
      .mockRejectedValueOnce(notFound())
      .mockRejectedValueOnce(new Error('Network Error'))

    await expect(getLatestExchangeRate('usd')).rejects.toThrow('Network Error')
    expect(mockGet).toHaveBeenCalledTimes(3)
  })

  it('gets yesterday right across a month boundary', async () => {
    jest.setSystemTime(new Date('2026-10-01T10:00:00.000Z'))
    mockGet.mockRejectedValueOnce(notFound()).mockResolvedValueOnce(response('eur', 20.1))

    await getLatestExchangeRate('eur')
    expect(mockGet).toHaveBeenLastCalledWith(url('2026-09-30', 'eur'))
  })
})

describe('getDatedExchangeRate', () => {
  it('requests the rates for the given date and currency', async () => {
    mockGet.mockResolvedValueOnce(response('gbp', 23.5))

    await expect(getDatedExchangeRate('2026-09-01', 'gbp')).resolves.toEqual(response('gbp', 23.5))
    expect(mockGet).toHaveBeenCalledWith(url('2026-09-01', 'gbp'))
  })

  it('rejects when the request fails, without retrying', async () => {
    mockGet.mockRejectedValueOnce(notFound())

    await expect(getDatedExchangeRate('2026-09-01', 'gbp')).rejects.toThrow('404')
    expect(mockGet).toHaveBeenCalledTimes(1)
  })
})
