// src/components/ExchangeRate.jsx (add isFallback prop)
import React from 'react'
import './ExchangeRate.css'

const ExchangeRate = ({ fromCurrency, toCurrency, rate, isLoading, lastUpdated, isFallback }) => {
  return (
    <div className={`exchange-rate ${isFallback ? 'fallback' : ''}`}>
      <div className="rate-container">
        {isLoading ? (
          <div className="rate-skeleton">
            <div className="skeleton-line"></div>
          </div>
        ) : (
          <>
            <div className="rate-info">
              <span className="rate-label">
                Exchange Rate {isFallback && <span className="fallback-badge">(Approximate)</span>}
              </span>
              <div className="rate-value-wrapper">
                <span className="rate-value">
                  1 {fromCurrency} = <strong>{rate?.toFixed(4) || '—'}</strong> {toCurrency}
                </span>
                <span className="rate-arrow">→</span>
                <span className="rate-value">
                  1 {toCurrency} = <strong>{(1 / rate)?.toFixed(4) || '—'}</strong> {fromCurrency}
                </span>
              </div>
            </div>
            {lastUpdated && !isFallback && (
              <div className="rate-updated">
                <span className="update-icon">🕐</span>
                Last updated: {lastUpdated}
              </div>
            )}
            {isFallback && (
              <div className="rate-updated fallback-note">
                <span className="update-icon">📡</span>
                Offline mode - rates are approximate
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default ExchangeRate