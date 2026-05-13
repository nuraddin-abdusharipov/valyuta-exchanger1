// src/pages/Home.jsx (updated error handling)
import React, { useReducer, useEffect, useCallback, useRef } from 'react'
import CurrencyInput from '../components/CurrencyInput'
import ExchangeRate from '../components/ExchangeRate'
import Loader from '../components/Loader'
import SwapButton from '../components/SwapButton'
import { currencyReducer, initialState } from '../reducers/currencyReducer'
import { fetchExchangeRates, fetchCurrencies, CURRENCY_LIST } from '../services/currencyApi'
import './Home.css'

const Home = () => {
  const [state, dispatch] = useReducer(currencyReducer, initialState)
  const { 
    amount, 
    fromCurrency, 
    toCurrency, 
    convertedAmount, 
    rate, 
    isLoading, 
    error, 
    lastUpdated,
    usingFallback 
  } = state
  
  const isInitialMount = useRef(true)
  const retryCount = useRef(0)

  // Fetch available currencies on mount
  useEffect(() => {
    const loadCurrencies = async () => {
      const currencies = await fetchCurrencies()
      if (currencies) {
        dispatch({ type: 'SET_CURRENCIES', payload: currencies })
      }
    }
    loadCurrencies()
  }, [])

  // Fetch exchange rates when fromCurrency or toCurrency changes
  const fetchRates = useCallback(async () => {
    if (!fromCurrency || !toCurrency) return
    
    dispatch({ type: 'SET_LOADING', payload: true })
    dispatch({ type: 'SET_ERROR', payload: null })
    
    try {
      const data = await fetchExchangeRates(fromCurrency, toCurrency)
      
      if (data && data.rates) {
        const rateValue = data.rates[toCurrency]
        if (rateValue) {
          dispatch({ type: 'SET_RATE', payload: rateValue })
          dispatch({ type: 'SET_LAST_UPDATED', payload: new Date().toLocaleTimeString() })
          dispatch({ type: 'SET_USING_FALLBACK', payload: data.isFallback || false })
          
          // Calculate converted amount
          const converted = amount * rateValue
          dispatch({ type: 'SET_CONVERTED_AMOUNT', payload: parseFloat(converted.toFixed(2)) })
          
          // Reset retry count on success
          retryCount.current = 0
        } else {
          throw new Error('Rate not available')
        }
      }
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: 'Unable to fetch live rates. Using approximate values.' })
      console.error('API Error:', err)
      retryCount.current++
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }, [fromCurrency, toCurrency, amount])

  // Trigger fetch when currencies change or amount changes
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }
    
    const debounceTimer = setTimeout(() => {
      fetchRates()
    }, 500)

    return () => clearTimeout(debounceTimer)
  }, [fromCurrency, toCurrency, amount, fetchRates])

  const handleAmountChange = (e) => {
    const value = parseFloat(e.target.value) || 0
    dispatch({ type: 'SET_AMOUNT', payload: value })
  }

  const handleFromCurrencyChange = (e) => {
    dispatch({ type: 'SET_FROM_CURRENCY', payload: e.target.value })
  }

  const handleToCurrencyChange = (e) => {
    dispatch({ type: 'SET_TO_CURRENCY', payload: e.target.value })
  }

  const handleSwapCurrencies = () => {
    dispatch({ type: 'SWAP_CURRENCIES' })
  }

  const handleRetry = () => {
    retryCount.current = 0
    fetchRates()
  }

  return (
    <div className="home">
      <div className="converter-card">
        <div className="card-header">
          <h1 className="title">
            <span className="title-icon">💱</span>
            Currency Converter
          </h1>
          <p className="subtitle">Real-time exchange rates</p>
        </div>

        {error && (
          <div className={`error-message ${usingFallback ? 'warning' : ''}`}>
            <span className="error-icon">{usingFallback ? '⚠️' : '❌'}</span>
            {error}
            {!usingFallback && (
              <button onClick={handleRetry} className="retry-btn">
                Retry
              </button>
            )}
          </div>
        )}

        {usingFallback && !error && (
          <div className="info-message">
            <span className="info-icon">ℹ️</span>
            Using approximate rates (offline mode)
          </div>
        )}

        <div className="converter-container">
          <CurrencyInput
            label="Amount"
            value={amount}
            onChange={handleAmountChange}
            currency={fromCurrency}
            onCurrencyChange={handleFromCurrencyChange}
            currencies={CURRENCY_LIST}
            disabled={isLoading}
          />

          <div className="swap-wrapper">
            <SwapButton onSwap={handleSwapCurrencies} disabled={isLoading} />
          </div>

          <CurrencyInput
            label="Converted to"
            value={convertedAmount}
            onChange={() => {}}
            currency={toCurrency}
            onCurrencyChange={handleToCurrencyChange}
            currencies={CURRENCY_LIST}
            disabled={true}
            readOnly={true}
          />
        </div>

        <ExchangeRate
          fromCurrency={fromCurrency}
          toCurrency={toCurrency}
          rate={rate}
          isLoading={isLoading}
          lastUpdated={lastUpdated}
          isFallback={usingFallback}
        />

        {isLoading && <Loader />}

        <div className="card-footer">
          <p className="footer-note">
            {usingFallback 
              ? "⚠️ Using approximate rates. Connect to internet for live rates." 
              : "✅ Live rates from financial data sources"}
          </p>
        </div>
      </div>
    </div>
  )
}

export default Home