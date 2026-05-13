// src/components/SwapButton.jsx
import React from 'react'
import './SwapButton.css'

const SwapButton = ({ onSwap, disabled }) => {
  return (
    <button 
      className={`swap-button ${disabled ? 'disabled' : ''}`}
      onClick={onSwap}
      disabled={disabled}
      aria-label="Swap currencies"
    >
      <svg 
        className="swap-icon" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      >
        <path d="M7 10l5-5 5 5M17 14l-5 5-5-5" />
      </svg>
    </button>
  )
}

export default SwapButton