// src/components/CurrencyInput.jsx
import React from 'react'
import './CurrencyInput.css'

const CurrencyInput = ({ 
  label, 
  value, 
  onChange, 
  currency, 
  onCurrencyChange, 
  currencies,
  disabled = false,
  readOnly = false
}) => {
  // Get currency flag emoji
  const getCurrencyFlag = (currencyCode) => {
    const flags = {
      USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧', JPY: '🇯🇵', AUD: '🇦🇺',
      CAD: '🇨🇦', CHF: '🇨🇭', CNY: '🇨🇳', INR: '🇮🇳', BRL: '🇧🇷',
      MXN: '🇲🇽', SGD: '🇸🇬', NZD: '🇳🇿', KRW: '🇰🇷', RUB: '🇷🇺'
    }
    return flags[currencyCode] || '🏦'
  }

  return (
    <div className={`currency-input ${disabled ? 'disabled' : ''}`}>
      <label className="input-label">{label}</label>
      <div className="input-container">
        <div className="currency-select-wrapper">
          <span className="currency-flag">{getCurrencyFlag(currency)}</span>
          <select
            value={currency}
            onChange={onCurrencyChange}
            className="currency-select"
            disabled={disabled}
          >
            {currencies.map((curr) => (
              <option key={curr.code} value={curr.code}>
                {curr.code} - {curr.name}
              </option>
            ))}
          </select>
        </div>
        <input
          type="number"
          value={value}
          onChange={onChange}
          className={`amount-input ${readOnly ? 'readonly' : ''}`}
          placeholder="0.00"
          disabled={disabled}
          readOnly={readOnly}
          step="any"
        />
      </div>
    </div>
  )
}

export default CurrencyInput