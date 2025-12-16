import React from 'react'
import { createRoot } from 'react-dom/client' // ✅ Change this line
import App from './App.jsx'
import './index.css' 

// ✅ Use createRoot directly, not ReactDOM.createRoot
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)