import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import '@fontsource-variable/montserrat'
import '@fontsource-variable/montserrat/wght-italic.css'
import '@flaticon/flaticon-uicons/css/regular/rounded.css'
import './index.css'
import './styles/etudiant.css'
import './styles/entreprise.css'
import './styles/dashboard.css'
import './styles/forms.css'
import './styles/statuses.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
