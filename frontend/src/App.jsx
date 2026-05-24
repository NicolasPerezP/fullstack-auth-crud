import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login    from './pages/Login'
import Register from './pages/Register'
import Users    from './pages/Users'
import UserForm from './pages/UserForm'
import Profile  from './pages/Profile'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public */}
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin only */}
        <Route path="/users" element={
          <ProtectedRoute requiredRole="admin"><Users /></ProtectedRoute>
        } />
        <Route path="/users/new" element={
          <ProtectedRoute requiredRole="admin"><UserForm /></ProtectedRoute>
        } />

        {/* Any authenticated user */}
        <Route path="/users/:id/edit" element={
          <ProtectedRoute><UserForm /></ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute><Profile /></ProtectedRoute>
        } />

        {/* Redirects */}
        <Route path="/"   element={<Navigate to="/profile" replace />} />
        <Route path="*"   element={<Navigate to="/login"   replace />} />
      </Routes>
    </AuthProvider>
  )
}
