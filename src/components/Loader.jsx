// src/components/Loader.jsx
import React from 'react'
import './Loader.css'

const Loader = () => {
  return (
    <div className="loader-overlay">
      <div className="loader">
        <div className="loader-ring"></div>
        <div className="loader-ring"></div>
        <div className="loader-ring"></div>
        <span className="loader-text">Fetching rates...</span>
      </div>
    </div>
  )
}

export default Loader