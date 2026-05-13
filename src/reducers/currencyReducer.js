// src/reducers/currencyReducer.js (add usingFallback)
export const initialState = {
  amount: 1,
  fromCurrency: 'USD',
  toCurrency: 'EUR',
  convertedAmount: 0,
  rate: null,
  isLoading: false,
  error: null,
  lastUpdated: null,
  availableCurrencies: [],
  usingFallback: false
}

export const currencyReducer = (state, action) => {
  switch (action.type) {
    case 'SET_AMOUNT':
      return {
        ...state,
        amount: action.payload,
      }
    
    case 'SET_FROM_CURRENCY':
      return {
        ...state,
        fromCurrency: action.payload,
        convertedAmount: 0
      }
    
    case 'SET_TO_CURRENCY':
      return {
        ...state,
        toCurrency: action.payload,
        convertedAmount: 0
      }
    
    case 'SWAP_CURRENCIES':
      return {
        ...state,
        fromCurrency: state.toCurrency,
        toCurrency: state.fromCurrency,
        convertedAmount: 0
      }
    
    case 'SET_RATE':
      return {
        ...state,
        rate: action.payload
      }
    
    case 'SET_CONVERTED_AMOUNT':
      return {
        ...state,
        convertedAmount: action.payload
      }
    
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload
      }
    
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload
      }
    
    case 'SET_LAST_UPDATED':
      return {
        ...state,
        lastUpdated: action.payload
      }
    
    case 'SET_CURRENCIES':
      return {
        ...state,
        availableCurrencies: action.payload
      }
    
    case 'SET_USING_FALLBACK':
      return {
        ...state,
        usingFallback: action.payload
      }
    
    default:
      return state
  }
}