import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'

export default function Profile() {
  const { user } = useAuth()

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?'

  return (
    <Layout>
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-8 py-8 flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center
              text-white text-xl font-bold backdrop-blur-sm">
              {initials}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">{user?.name}</h2>
              <p className="text-blue-100 text-sm">{user?.email}</p>
            </div>
          </div>

          {/* Info */}
          <div className="px-8 py-6 space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <span className="text-sm text-gray-500">Role</span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                user?.role === 'admin'
                  ? 'bg-purple-100 text-purple-700'
                  : 'bg-blue-100 text-blue-700'
              }`}>{user?.role}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <span className="text-sm text-gray-500">User ID</span>
              <code className="text-xs text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded">
                {user?.id?.slice(0, 8)}…
              </code>
            </div>

            <Link to={`/users/${user?.id}/edit`}
              className="block text-center py-2.5 px-4 bg-blue-600 text-white rounded-lg text-sm
                font-medium hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2
                focus:ring-blue-500 focus:ring-offset-2 mt-2"
            >
              Edit Profile
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  )
}
