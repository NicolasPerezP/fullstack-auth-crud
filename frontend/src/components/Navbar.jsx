import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => { logout(); navigate('/login') }

  const isActive = (path) => location.pathname.startsWith(path)
    ? 'text-blue-600 font-medium'
    : 'text-gray-600 hover:text-blue-600'

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-lg font-bold text-blue-600 tracking-tight">
              UserMgmt
            </Link>
            {user?.role === 'admin' && (
              <Link to="/users" className={`text-sm transition-colors ${isActive('/users')}`}>
                Users
              </Link>
            )}
            <Link to="/profile" className={`text-sm transition-colors ${isActive('/profile')}`}>
              Profile
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:flex items-center gap-2 text-sm text-gray-600">
              {user?.name}
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                user?.role === 'admin'
                  ? 'bg-purple-100 text-purple-700'
                  : 'bg-blue-100 text-blue-700'
              }`}>
                {user?.role}
              </span>
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-500 hover:text-red-600 transition-colors px-2 py-1 rounded"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
