import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router'
import { SessionGate } from './auth/SessionGate'
import { Layout } from './components/Layout'
import { ToastProvider } from './components/Toast'
import { ContactDetailPage } from './pages/ContactDetailPage'
import { ContactsPage } from './pages/ContactsPage'
import { DashboardPage } from './pages/DashboardPage'
import { DealDetailPage } from './pages/DealDetailPage'
import { DealsPage } from './pages/DealsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OrganizationDetailPage } from './pages/OrganizationDetailPage'
import { OrganizationsPage } from './pages/OrganizationsPage'
import { PipelinePage } from './pages/PipelinePage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { ProductsPage } from './pages/ProductsPage'
import { SettingsPage } from './pages/SettingsPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 10_000, retry: 1, refetchOnWindowFocus: false },
  },
})

/** Every screen, apart from the router, so the tests can render the same routes. */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="organizaciones" element={<OrganizationsPage />} />
        <Route path="organizaciones/:id" element={<OrganizationDetailPage />} />
        <Route path="contactos" element={<ContactsPage />} />
        <Route path="contactos/:id" element={<ContactDetailPage />} />
        <Route path="acuerdos" element={<DealsPage />} />
        <Route path="acuerdos/:id" element={<DealDetailPage />} />
        <Route path="pipeline" element={<PipelinePage />} />
        <Route path="productos" element={<ProductsPage />} />
        <Route path="productos/:id" element={<ProductDetailPage />} />
        <Route path="ajustes" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <BrowserRouter>
          <SessionGate>
            <AppRoutes />
          </SessionGate>
        </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  )
}
