import { hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource/bodoni-moda/latin-500-italic.css'
import './classic.css'
import './shared.css'
import App from './App'

hydrateRoot(document.getElementById('root')!, <App classic />)
