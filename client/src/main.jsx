import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import "leaflet/dist/leaflet.css"
import App from './App.jsx'
import pharmEasyStore from "./store/pharmEasyStore.jsx"
import { Provider } from 'react-redux';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={pharmEasyStore}>
      <App />
    </Provider>
  </StrictMode>,
)
