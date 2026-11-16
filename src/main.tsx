import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Design system, in cascade order: tokens → base → shared components.
import './guide/design/tokens.css'
import './guide/design/base.css'
import './guide/design/components.css'
import { checkTokenDrift } from './guide/design/tokens'
import App from './App.tsx'

checkTokenDrift()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
