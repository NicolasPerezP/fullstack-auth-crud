import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { userService } from '../services/userService'
import Layout from '../components/Layout'
import Spinner from '../components/Spinner'
import ErrorAlert from '../components/ErrorAlert'

export default function Users() {
  const [result, setResult] = useState({ items: [], totalCount: 0, totalPages: 1 })
  const [search, setSearch]     = useState('')
  const [inputVal, setInputVal] = useState('')
  const [page, setPage]         = useState(1)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [deleting, setDeleting] = useState(null)

  const fetchUsers = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const data = await userService.getUsers(search, page, 10)
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.errors?.[0] || 'Failed to load users. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }, [search, page])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const handleSearch = (e) => {
    e.preventDefault()
    setSearch(inputVal.trim())
    setPage(1)
  }

  const clearSearch = () => { setSearch(''); setInputVal(''); setPage(1) }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    setDeleting(id)
    try {
      await userService.deleteUser(id)
      await fetchUsers()
    } catch (err) {
      setError(err.response?.data?.errors?.[0] || 'Failed to delete user.')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <Link to="/users/new"
          className="inline-flex items-center gap-1 px-4 py-2 bg-blue-600 text-white text-sm
            rounded-lg font-medium hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2
            focus:ring-blue-500 focus:ring-offset-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New User
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
        {/* Search bar */}
        <div className="p-4 border-b border-gray-100">
          <form onSubmit={handleSearch} role="search" className="flex gap-2">
            <input
              type="search"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Search by name or email…"
              aria-label="Search users"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button type="submit"
              className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200 transition-colors font-medium">
              Search
            </button>
            {search && (
              <button type="button" onClick={clearSearch}
                className="px-3 py-2 text-gray-500 text-sm rounded-lg hover:bg-gray-100 transition-colors">
                Clear
              </button>
            )}
          </form>
        </div>

        {error && <div className="p-4"><ErrorAlert message={error} /></div>}

        {loading ? (
          <div className="py-20"><Spinner /></div>
        ) : result.items.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-gray-400 text-sm">
              {search ? `No users found for "${search}"` : 'No users yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" aria-label="Users table">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-left">
                  <th scope="col" className="px-4 py-3 font-medium text-gray-500">Name</th>
                  <th scope="col" className="px-4 py-3 font-medium text-gray-500">Email</th>
                  <th scope="col" className="px-4 py-3 font-medium text-gray-500">Role</th>
                  <th scope="col" className="px-4 py-3 font-medium text-gray-500">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium text-gray-500">Created</th>
                  <th scope="col" className="px-4 py-3 font-medium text-gray-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((u) => (
                  <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        u.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        u.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>{u.isActive ? 'Active' : 'Inactive'}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Link to={`/users/${u.id}/edit`}
                          className="px-3 py-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-xs font-medium">
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(u.id, u.name)}
                          disabled={deleting === u.id}
                          className="px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors
                            disabled:opacity-40 text-xs font-medium"
                        >
                          {deleting === u.id ? '…' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && result.totalPages > 1 && (
          <div className="px-4 py-3 flex items-center justify-between border-t border-gray-100">
            <p className="text-xs text-gray-500">
              {((page - 1) * 10) + 1}–{Math.min(page * 10, result.totalCount)} of {result.totalCount} users
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 text-xs border border-gray-200 rounded-lg hover:bg-gray-50
                  disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                ← Prev
              </button>
              <span className="px-3 py-1 text-xs text-gray-600">
                {page} / {result.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(result.totalPages, p + 1))}
                disabled={page === result.totalPages}
                className="px-3 py-1 text-xs border border-gray-200 rounded-lg hover:bg-gray-50
                  disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
