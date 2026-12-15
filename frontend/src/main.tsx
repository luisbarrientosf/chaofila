import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { container } from '@/di/container'
import { AppRouter } from '@/presentation/AppRouter'
import { ContainerContext } from '@/presentation/providers/ContainerContext'
import '@/presentation/styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ContainerContext.Provider value={container}>
      <AppRouter />
    </ContainerContext.Provider>
  </StrictMode>,
)
