const {
  config: { CSC_API_KEY }
} = require('~/configs/config')
const { createError } = require('~/utils/errorsHelper')
const { withCityNames, withCountryNames, localCountries, localUaCities } = require('~/services/place-names')
const {
  CSC_API_KEY_NOT_CONFIGURED,
  LOCATION_PROVIDER_UNAVAILABLE,
  LOCATION_PROVIDER_TIMEOUT,
  INVALID_COUNTRY_CODE
} = require('~/consts/errors')

const COUNTRIES_API_URL = 'https://api.countrystatecity.in/v1/countries'
const REQUEST_TIMEOUT_MS = 5000
const COUNTRY_CODE_REGEX = /^[A-Za-z]{2}$/

const getRequestError = (error) => {
  if (error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
    return createError(504, LOCATION_PROVIDER_TIMEOUT)
  }

  return createError(502, LOCATION_PROVIDER_UNAVAILABLE)
}

const readProvider = async (url) => {
  if (!CSC_API_KEY) {
    throw createError(500, CSC_API_KEY_NOT_CONFIGURED)
  }

  let response
  try {
    response = await fetch(url, {
      headers: {
        'X-CSCAPI-KEY': CSC_API_KEY
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    })
  } catch (error) {
    throw getRequestError(error)
  }

  if (response.status === 429) {
    return { quota: true }
  }

  if (response.status === 403) {
    return { restricted: true }
  }

  if (!response.ok) {
    throw createError(502, LOCATION_PROVIDER_UNAVAILABLE)
  }

  let data
  try {
    data = await response.json()
  } catch (error) {
    throw getRequestError(error)
  }

  if (!Array.isArray(data)) {
    throw createError(502, LOCATION_PROVIDER_UNAVAILABLE)
  }

  return { restricted: false, data }
}

const requestProvider = async (url) => {
  const result = await readProvider(url)

  if (result.quota || result.restricted) {
    const error = createError(502, LOCATION_PROVIDER_UNAVAILABLE)
    error.quota = Boolean(result.quota)
    throw error
  }

  return result.data
}

const getCitiesThroughStates = async (countryCode) => {
  const states = await requestProvider(`${COUNTRIES_API_URL}/${countryCode}/states`)
  const cityLists = await Promise.all(
    states.map(async (state) => {
      if (!state?.iso2) {
        return []
      }

      try {
        return await requestProvider(
          `${COUNTRIES_API_URL}/${countryCode}/states/${encodeURIComponent(state.iso2)}/cities`
        )
      } catch {
        return null
      }
    })
  )

  if (cityLists.length && cityLists.every((list) => list === null)) {
    throw createError(502, LOCATION_PROVIDER_UNAVAILABLE)
  }

  const cities = new Map()

  cityLists
    .flatMap((list) => list || [])
    .forEach((city) => {
      if (city?.id == null || !city.name || cities.has(String(city.id))) {
        return
      }

      cities.set(String(city.id), city)
    })

  return [...cities.values()].sort((left, right) => left.name.localeCompare(right.name))
}

const getCountries = async () => {
  try {
    const countries = await requestProvider(COUNTRIES_API_URL)

    return countries.map(withCountryNames)
  } catch (error) {
    if (error.quota) {
      return localCountries()
    }

    throw error
  }
}

const getCities = async (countryCode) => {
  if (!COUNTRY_CODE_REGEX.test(countryCode)) {
    throw createError(400, INVALID_COUNTRY_CODE)
  }

  const code = countryCode.toUpperCase()
  const direct = await readProvider(`${COUNTRIES_API_URL}/${code}/cities`)

  if (direct.quota) {
    if (code === 'UA') {
      return localUaCities()
    }

    throw createError(502, LOCATION_PROVIDER_UNAVAILABLE)
  }

  if (!direct.restricted) {
    return direct.data.map((city) => withCityNames(city, code))
  }

  try {
    const cities = await getCitiesThroughStates(code)

    return cities.map((city) => withCityNames(city, code))
  } catch (error) {
    if (error.quota && code === 'UA') {
      return localUaCities()
    }

    throw error
  }
}

module.exports = { getCountries, getCities }
