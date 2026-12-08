import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { container } from '@/di/container'
import { App } from '@/presentation/App'
import { ContainerContext } from '@/presentation/providers/ContainerContext'
import '@/presentation/styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ContainerContext.Provider value={container}>
      <App />
    </ContainerContext.Provider>
  </StrictMode>,
)
