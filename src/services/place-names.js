const cityNamesUk = require('~/data/city-names-uk.json')
const countryCodes = require('~/data/country-codes.json')
const uaCities = require('~/data/ua-cities.json')

const englishRegions = new Intl.DisplayNames(['en'], { type: 'region' })
const ukrainianRegions = new Intl.DisplayNames(['uk'], { type: 'region' })
const RUSSIAN_LETTERS = /[ыэъё]/i

const normalizePlaceKey = (value) =>
  String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['\u2019\u02BC\u02B9`]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')

const regionName = (names, code) => {
  if (!/^[A-Z]{2}$/.test(code)) {
    return ''
  }

  try {
    const value = names.of(code)

    if (!value || value.toUpperCase() === code || RUSSIAN_LETTERS.test(value)) {
      return ''
    }

    return value
  } catch {
    return ''
  }
}

const ukrainianCityName = (englishName) => {
  const value = cityNamesUk[normalizePlaceKey(englishName)]

  if (!value || RUSSIAN_LETTERS.test(value)) {
    return ''
  }

  return value
}

const withCountryNames = (country) => {
  const english = country?.name || ''
  const nameUk = regionName(ukrainianRegions, String(country?.iso2 || '').toUpperCase())

  if (!nameUk || nameUk.toLowerCase() === english.toLowerCase()) {
    return country
  }

  return { ...country, nameUk }
}

const withCityNames = (city, countryCode) => {
  if (countryCode !== 'UA' || !city?.name) {
    return city
  }

  const nameUk = ukrainianCityName(city.name)

  if (!nameUk || nameUk === city.name) {
    return city
  }

  return { ...city, nameUk }
}

const localCountries = countryCodes
  .map((iso2) => {
    const name = regionName(englishRegions, iso2)

    if (!name) {
      return null
    }

    return withCountryNames({ id: iso2, name, iso2 })
  })
  .filter(Boolean)
  .sort((left, right) => left.name.localeCompare(right.name))

const localUaCities = uaCities.filter((city) => city?.name && city.nameUk && !RUSSIAN_LETTERS.test(city.nameUk))

module.exports = {
  withCountryNames,
  withCityNames,
  localCountries: () => localCountries,
  localUaCities: () => localUaCities
}
