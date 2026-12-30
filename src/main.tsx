import { createRoot, hydrateRoot } from 'react-dom/client'
import './journey.css'
import './worlds.css'
import { Sky } from './components/Sky'
import './shared.css'
import App from './App'

const root = document.getElementById('root')!
if (root.hasChildNodes()) hydrateRoot(root, <App Scene={Sky} />)
else createRoot(root).render(<App Scene={Sky} />)
