import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'
import { AuthProvider } from './context/AuthContext.jsx'
import { LanguageProvider } from './context/LanguageContext.jsx'
import RequireRole from './components/RequireRole.jsx'
import AppLayout from './components/AppLayout.jsx'
import Landing from './pages/Landing.jsx'

const Login = lazy(() => import('./pages/Login.jsx'))
const Register = lazy(() => import('./pages/Register.jsx'))
const Trainee = lazy(() => import('./pages/Trainee.jsx'))
const TraineePlan = lazy(() => import('./pages/TraineePlan.jsx'))
const LinkAccount = lazy(() => import('./pages/LinkAccount.jsx'))
const Coach = lazy(() => import('./pages/Coach.jsx'))
const Admin = lazy(() => import('./pages/Admin.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route
                element={
                  <RequireRole role="trainee">
                    <AppLayout />
                  </RequireRole>
                }
              >
                <Route path="/trainee" element={<Trainee />} />
                <Route path="/trainee/plan" element={<TraineePlan />} />
                <Route path="/trainee/link" element={<LinkAccount />} />
              </Route>

              <Route
                element={
                  <RequireRole role="coach">
                    <AppLayout />
                  </RequireRole>
                }
              >
                <Route path="/coach" element={<Coach />} />
              </Route>

              <Route
                element={
                  <RequireRole role="admin">
                    <AppLayout />
                  </RequireRole>
                }
              >
                <Route path="/admin" element={<Admin />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  )
}

export default App
