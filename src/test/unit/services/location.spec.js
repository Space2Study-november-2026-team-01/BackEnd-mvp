const {
  CSC_API_KEY_NOT_CONFIGURED,
  LOCATION_PROVIDER_UNAVAILABLE,
  LOCATION_PROVIDER_TIMEOUT,
  INVALID_COUNTRY_CODE
} = require('~/consts/errors')

describe('Location service', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue([])
    })
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(() => {
    global.fetch = originalFetch
  })

  const loadLocationService = () => {
    jest.resetModules()
    jest.doMock('~/configs/config', () => ({ config: { CSC_API_KEY: 'test-csc-api-key' } }))
    return require('~/services/location')
  }

  it('fetches and returns countries using the configured API key and a timeout signal', async () => {
    const countries = [{ id: 101, name: 'India', iso2: 'IN' }]
    global.fetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue(countries)
    })

    const result = await loadLocationService().getCountries()

    expect(result).toEqual([{ id: 101, name: 'India', iso2: 'IN', nameUk: 'Індія' }])
    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.countrystatecity.in/v1/countries',
      expect.objectContaining({
        headers: { 'X-CSCAPI-KEY': 'test-csc-api-key' },
        signal: expect.any(AbortSignal)
      })
    )
  })

  it('fails explicitly without making a request when the API key is missing', async () => {
    jest.resetModules()
    let locationService
    jest.isolateModules(() => {
      jest.doMock('~/configs/config', () => ({ config: { CSC_API_KEY: '' } }))
      locationService = require('~/services/location')
    })

    await expect(locationService.getCountries()).rejects.toMatchObject({
      status: 500,
      code: CSC_API_KEY_NOT_CONFIGURED.code
    })
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it('maps upstream non-success responses to a sanitized provider error', async () => {
    global.fetch.mockResolvedValue({ ok: false, status: 401 })

    await expect(loadLocationService().getCountries()).rejects.toMatchObject({
      status: 502,
      code: LOCATION_PROVIDER_UNAVAILABLE.code,
      message: LOCATION_PROVIDER_UNAVAILABLE.message
    })
  })

  it('maps network failures without exposing the API key', async () => {
    global.fetch.mockRejectedValue(new Error('Request failed for test-csc-api-key'))

    await expect(loadLocationService().getCountries()).rejects.toMatchObject({
      status: 502,
      code: LOCATION_PROVIDER_UNAVAILABLE.code,
      message: LOCATION_PROVIDER_UNAVAILABLE.message
    })
  })

  it('maps request timeouts to a gateway timeout', async () => {
    global.fetch.mockRejectedValue(Object.assign(new Error('Timed out'), { name: 'TimeoutError' }))

    await expect(loadLocationService().getCountries()).rejects.toMatchObject({
      status: 504,
      code: LOCATION_PROVIDER_TIMEOUT.code
    })
  })

  it('rejects invalid provider response bodies', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({ countries: [] })
    })

    await expect(loadLocationService().getCountries()).rejects.toMatchObject({
      status: 502,
      code: LOCATION_PROVIDER_UNAVAILABLE.code
    })
  })

  it('fetches cities for a country code in upper case using the configured API key', async () => {
    const cities = [{ id: 1, name: 'Kyiv' }]
    global.fetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue(cities)
    })

    const result = await loadLocationService().getCities('ua')

    expect(result).toEqual([{ id: 1, name: 'Kyiv', nameUk: 'Київ' }])
    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.countrystatecity.in/v1/countries/UA/cities',
      expect.objectContaining({
        headers: { 'X-CSCAPI-KEY': 'test-csc-api-key' },
        signal: expect.any(AbortSignal)
      })
    )
  })

  it.each(['', 'U', 'UKR', 'U1', '../x', 'UA/cities'])(
    'rejects the invalid country code "%s" without calling the provider',
    async (countryCode) => {
      await expect(loadLocationService().getCities(countryCode)).rejects.toMatchObject({
        status: 400,
        code: INVALID_COUNTRY_CODE.code
      })
      expect(global.fetch).not.toHaveBeenCalled()
    }
  )

  it('loads cities through states when cities by country are outside the plan', async () => {
    global.fetch.mockImplementation(async (url) => {
      const address = String(url)

      if (address.endsWith('/countries/UA/cities')) {
        return { ok: false, status: 403, json: jest.fn().mockResolvedValue({}) }
      }

      if (address.endsWith('/countries/UA/states')) {
        return {
          ok: true,
          status: 200,
          json: jest.fn().mockResolvedValue([
            { iso2: '30', name: 'Kyiv' },
            { iso2: '46', name: 'Lviv' }
          ])
        }
      }

      if (address.endsWith('/states/30/cities')) {
        return {
          ok: true,
          status: 200,
          json: jest.fn().mockResolvedValue([
            { id: 2, name: 'Brovary' },
            { id: 1, name: 'Kyiv' },
            { id: 1, name: 'Kyiv' }
          ])
        }
      }

      if (address.endsWith('/states/46/cities')) {
        return {
          ok: true,
          status: 200,
          json: jest.fn().mockResolvedValue([{ id: 3, name: 'Lviv' }])
        }
      }

      throw new Error(`Unexpected provider URL ${address}`)
    })

    const result = await loadLocationService().getCities('UA')

    expect(result).toEqual([
      { id: 2, name: 'Brovary', nameUk: 'Бровари' },
      { id: 1, name: 'Kyiv', nameUk: 'Київ' },
      { id: 3, name: 'Lviv', nameUk: 'Львів' }
    ])
  })

  it('keeps Ukrainian city names for Ukraine and leaves other countries in English', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue([{ id: 1, name: 'Kyiv' }])
    })

    const result = await loadLocationService().getCities('PL')

    expect(result).toEqual([{ id: 1, name: 'Kyiv' }])
  })

  it('uses Ukrainian spellings and does not keep Russian ones', () => {
    const names = require('~/data/city-names-uk.json')
    const banned = ['Киев', 'Одесса', 'Харьков', 'Львов', 'Днепр', 'Краматорск', 'Кропивницкий']

    expect(names.kyiv).toBe('Київ')
    expect(names.odesa).toBe('Одеса')
    expect(names.kramatorsk).toBe('Краматорськ')
    expect(Object.values(names).some((name) => banned.includes(name) || /[ыэъё]/.test(name))).toBe(false)
  })

  it('uses the local bilingual lists when the provider quota is spent', async () => {
    global.fetch.mockResolvedValue({ ok: false, status: 429 })

    const countries = await loadLocationService().getCountries()
    const ukraine = countries.find((country) => country.iso2 === 'UA')

    expect(ukraine).toEqual(expect.objectContaining({ name: 'Ukraine', nameUk: 'Україна' }))
    expect(global.fetch).toHaveBeenCalledTimes(1)

    global.fetch.mockClear()
    const cities = await loadLocationService().getCities('UA')

    expect(cities.find((city) => city.name === 'Kyiv')).toEqual(
      expect.objectContaining({ name: 'Kyiv', nameUk: 'Київ' })
    )
    expect(cities.some((city) => /[ыэъё]|Киев|Одесса/.test(city.nameUk))).toBe(false)
    expect(global.fetch).toHaveBeenCalledTimes(1)
    await expect(loadLocationService().getCities('PL')).rejects.toMatchObject({
      status: 502,
      code: LOCATION_PROVIDER_UNAVAILABLE.code
    })
  })

  it('maps upstream failures for cities to a sanitized provider error', async () => {
    global.fetch.mockResolvedValue({ ok: false, status: 500 })

    await expect(loadLocationService().getCities('UA')).rejects.toMatchObject({
      status: 502,
      code: LOCATION_PROVIDER_UNAVAILABLE.code
    })
  })
})
