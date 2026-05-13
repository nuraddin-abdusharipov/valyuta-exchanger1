// src/services/currencyApi.js
// Using ExchangeRate-API (CORS-friendly, free tier available)

// Free API key for demonstration - replace with your own for production
// Get your free key at: https://app.exchangerate-api.com/sign-up
const API_KEY = '94c5feb77f98c6f7fde76056' // Sign up for free at exchangerate-api.com
const FREE_API_URL = 'https://api.exchangerate-api.com/v4/latest'

// Alternative: Using a CORS proxy with Frankfurter API
const CORS_PROXY = 'https://cors-anywhere.herokuapp.com/'
const FRANKFURTER_API = 'https://api.frankfurter.app'

// Fallback rates in case API fails (approx values)
const FALLBACK_RATES = {
  USD: 1, EUR: 0.92, GBP: 0.79, JPY: 150.2, AUD: 1.51,
  CAD: 1.36, CHF: 0.88, CNY: 7.22, INR: 83.4, BRL: 5.02,
  MXN: 16.8, SGD: 1.34, NZD: 1.63, KRW: 1335, RUB: 92.5
}

// List of supported currencies with names and codes
export const CURRENCY_LIST = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'CHF', name: 'Swiss Franc' },
  { code: 'CNY', name: 'Chinese Yuan' },
  { code: 'INR', name: 'Indian Rupee' },
  { code: 'BRL', name: 'Brazilian Real' },
  { code: 'MXN', name: 'Mexican Peso' },
  { code: 'SGD', name: 'Singapore Dollar' },
  { code: 'NZD', name: 'New Zealand Dollar' },
  { code: 'KRW', name: 'South Korean Won' },
  { code: 'RUB', name: 'Russian Ruble' }
]

/**
 * Fetch exchange rates using ExchangeRate-API (CORS-friendly)
 * @param {string} from - Base currency code
 * @param {string} to - Target currency code
 * @returns {Promise<Object>} Exchange rate data
 */
export const fetchExchangeRates = async (from, to) => {
  // Try multiple API endpoints in order of preference
  const apis = [
    () => fetchExchangeRateAPI(from, to),
    () => fetchFrankfurterWithProxy(from, to),
    () => fetchFallbackRates(from, to)
  ]
  
  for (const api of apis) {
    try {
      const result = await api()
      if (result && result.rates && result.rates[to]) {
        console.log(`Successfully fetched rates using ${result.source}`)
        return result
      }
    } catch (error) {
      console.warn(`API attempt failed:`, error.message)
      continue
    }
  }
  
  throw new Error('All API sources failed. Please check your connection.')
}

/**
 * API 1: ExchangeRate-API (CORS enabled, requires free API key)
 */
const fetchExchangeRateAPI = async (from, to) => {
  // Try without API key first (limited)
  try {
    const response = await fetch(`${FREE_API_URL}/${from}`)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    
    const data = await response.json()
    
    if (data && data.rates) {
      return {
        rates: { [to]: data.rates[to] || calculateRate(to, data.rates) },
        source: 'ExchangeRate-API',
        timestamp: Date.now()
      }
    }
    throw new Error('Invalid response format')
  } catch (error) {
    throw new Error('ExchangeRate-API failed')
  }
}

/**
 * API 2: Frankfurter API with CORS proxy
 */
const fetchFrankfurterWithProxy = async (from, to) => {
  // Try multiple proxy services
  const proxies = [
    `https://corsproxy.io/?${encodeURIComponent(`${FRANKFURTER_API}/latest?from=${from}&to=${to}`)}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(`${FRANKFURTER_API}/latest?from=${from}&to=${to}`)}`,
    `${CORS_PROXY}${FRANKFURTER_API}/latest?from=${from}&to=${to}`
  ]
  
  for (const proxyUrl of proxies) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000)
      
      const response = await fetch(proxyUrl, {
        signal: controller.signal,
        headers: {
          'Origin': window.location.origin
        }
      })
      
      clearTimeout(timeoutId)
      
      if (response.ok) {
        const data = await response.json()
        if (data && data.rates) {
          return {
            rates: data.rates,
            source: 'Frankfurter (via Proxy)',
            timestamp: Date.now()
          }
        }
      }
    } catch (error) {
      continue
    }
  }
  
  throw new Error('All proxies failed')
}

/**
 * API 3: Fallback mock data (works offline)
 */
const fetchFallbackRates = async (from, to) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300))
  
  // Calculate rate from fallback data
  const fromRate = FALLBACK_RATES[from] || 1
  const toRate = FALLBACK_RATES[to] || 1
  const calculatedRate = toRate / fromRate
  
  return {
    rates: { [to]: calculatedRate },
    source: 'Fallback (Offline)',
    timestamp: Date.now(),
    isFallback: true
  }
}

/**
 * Helper function to calculate rate from available data
 */
const calculateRate = (targetCode, rates) => {
  // If direct rate exists
  if (rates[targetCode]) return rates[targetCode]
  
  // Try to calculate via USD
  if (rates.USD && FALLBACK_RATES[targetCode]) {
    return (1 / rates.USD) * FALLBACK_RATES[targetCode]
  }
  
  return FALLBACK_RATES[targetCode] || 1
}

/**
 * Fetch all available currencies from the API
 * @returns {Promise<Array>} List of currency objects
 */
export const fetchCurrencies = async () => {
  try {
    const response = await fetch(`${FREE_API_URL}/USD`)
    
    if (response.ok) {
      const data = await response.json()
      if (data && data.rates) {
        const currencies = Object.keys(data.rates).slice(0, 30).map(code => ({
          code,
          name: getCurrencyName(code)
        }))
        return currencies
      }
    }
  } catch (error) {
    console.warn('Could not fetch fresh currency list, using default')
  }
  
  return CURRENCY_LIST
}

/**
 * Get currency name by code
 */
const getCurrencyName = (code) => {
  const currency = CURRENCY_LIST.find(c => c.code === code)
  return currency ? currency.name : code
}

/**
 * Fetch historical exchange rates for chart (bonus feature)
 * @param {string} from - Base currency
 * @param {string} to - Target currency
 * @param {number} days - Number of days to fetch
 * @returns {Promise<Object>} Historical rates
 */
export const fetchHistoricalRates = async (from, to, days = 7) => {
  try {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    
    const startStr = startDate.toISOString().split('T')[0]
    const endStr = endDate.toISOString().split('T')[0]
    
    // Try proxy with historical endpoint
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(
      `${FRANKFURTER_API}/${startStr}..${endStr}?from=${from}&to=${to}`
    )}`
    
    const response = await fetch(proxyUrl)
    
    if (response.ok) {
      return await response.json()
    }
  } catch (error) {
    console.error('Error fetching historical rates:', error)
  }
  
  return null
}