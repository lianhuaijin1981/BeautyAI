import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router'
import { AuthProvider } from './contexts/AuthContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import LoginModal from './components/LoginModal'
import { Spinner } from './components/ui/spinner'

// ─── Route-level Code Splitting ──────────────────────────────────────────────
// Each page is lazy-loaded as a separate chunk to reduce initial bundle size.
// Vite handles the chunk splitting automatically via dynamic import().

const Home = lazy(() => import('./pages/Home'))
const ClientPortal = lazy(() => import('./pages/ClientPortal'))
const BeauticianPortal = lazy(() => import('./pages/BeauticianPortal'))
const AdminPortal = lazy(() => import('./pages/AdminPortal'))
const BossPortal = lazy(() => import('./pages/BossPortal'))

// ─── Page Loader Fallback ────────────────────────────────────────────────────

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <Spinner className="w-10 h-10 text-[#e04496] mb-4" />
        <p className="text-gray-500">加载中...</p>
      </div>
    </div>
  )
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <AuthProvider>
      <Layout>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route
              path="/login"
              element={
                <LoginModal
                  open={true}
                  onOpenChange={() => {
                    window.location.hash = '/'
                  }}
                />
              }
            />

            {/* Client Portal - CLIENT, ADMIN, BOSS */}
            <Route
              path="/client"
              element={
                <ProtectedRoute requiredRoles={['CLIENT', 'ADMIN', 'BOSS']}>
                  <ClientPortal />
                </ProtectedRoute>
              }
            />

            {/* Beautician Portal - BEAUTICIAN, ADMIN, BOSS */}
            <Route
              path="/beautician"
              element={
                <ProtectedRoute requiredRoles={['BEAUTICIAN', 'ADMIN', 'BOSS']}>
                  <BeauticianPortal />
                </ProtectedRoute>
              }
            />

            {/* Admin Portal - ADMIN, BOSS */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRoles={['ADMIN', 'BOSS']}>
                  <AdminPortal />
                </ProtectedRoute>
              }
            />

            {/* Boss Portal - BOSS only */}
            <Route
              path="/boss"
              element={
                <ProtectedRoute requiredRoles={['BOSS']}>
                  <BossPortal />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
      </Layout>
    </AuthProvider>
  )
}
