import { Navigate, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AppLayout } from './components/Layout'
import { useStore } from './data/store'
import type { Role } from './types'
import { AnalystCreateJob } from './pages/AnalystCreateJob'
import { AnalystHome } from './pages/AnalystHome'
import { ClientHome, ClientJobPage } from './pages/ClientPages'
import { InspectorHome } from './pages/InspectorHome'
import { InspectorItemForm } from './pages/InspectorItemForm'
import { InspectorJobPage } from './pages/InspectorJobPage'
import { JobDetailPage } from './pages/JobDetailPage'
import { LoginPage } from './pages/LoginPage'
import { QualityHome, QualityReviewPage } from './pages/QualityPages'

function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useStore()
  if (!user) return <Navigate to="/" replace />
  if (user.role !== role) {
    const map: Record<Role, string> = {
      analyst: '/analyst',
      inspector: '/inspector',
      quality: '/quality',
      client: '/client',
    }
    return <Navigate to={map[user.role]} replace />
  }
  return children
}

export default function App() {
  const { user } = useStore()

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route
          path="/"
          element={
            user ? (
              <Navigate
                to={
                  (
                    {
                      analyst: '/analyst',
                      inspector: '/inspector',
                      quality: '/quality',
                      client: '/client',
                    } as const
                  )[user.role]
                }
                replace
              />
            ) : (
              <LoginPage />
            )
          }
        />

        <Route
          path="/analyst"
          element={
            <RequireRole role="analyst">
              <AnalystHome />
            </RequireRole>
          }
        />
        <Route
          path="/analyst/jobs/new"
          element={
            <RequireRole role="analyst">
              <AnalystCreateJob />
            </RequireRole>
          }
        />
        <Route
          path="/analyst/jobs/:jobId"
          element={
            <RequireRole role="analyst">
              <JobDetailPage backTo="/analyst" />
            </RequireRole>
          }
        />

        <Route
          path="/inspector"
          element={
            <RequireRole role="inspector">
              <InspectorHome />
            </RequireRole>
          }
        />
        <Route
          path="/inspector/jobs/:jobId"
          element={
            <RequireRole role="inspector">
              <InspectorJobPage />
            </RequireRole>
          }
        />
        <Route
          path="/inspector/jobs/:jobId/items/new"
          element={
            <RequireRole role="inspector">
              <InspectorItemForm />
            </RequireRole>
          }
        />
        <Route
          path="/inspector/jobs/:jobId/items/:itemId"
          element={
            <RequireRole role="inspector">
              <InspectorItemForm />
            </RequireRole>
          }
        />

        <Route
          path="/quality"
          element={
            <RequireRole role="quality">
              <QualityHome />
            </RequireRole>
          }
        />
        <Route
          path="/quality/items/:itemId"
          element={
            <RequireRole role="quality">
              <QualityReviewPage />
            </RequireRole>
          }
        />

        <Route
          path="/client"
          element={
            <RequireRole role="client">
              <ClientHome />
            </RequireRole>
          }
        />
        <Route
          path="/client/jobs/:jobId"
          element={
            <RequireRole role="client">
              <ClientJobPage />
            </RequireRole>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
