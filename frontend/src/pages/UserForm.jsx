import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { userService } from '../services/userService'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'
import Spinner from '../components/Spinner'
import ErrorAlert from '../components/ErrorAlert'

const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).+$/

export default function UserForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { user: me } = useAuth()
  const isAdmin = me?.role === 'admin'

  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm()
  const [loadingUser, setLoadingUser] = useState(isEdit)
  const [error, setError] = useState('')

  const newPassword = watch('password', '')

  useEffect(() => {
    if (!isEdit) return
    userService.getUserById(id)
      .then((u) => reset({
        name: u.name,
        email: u.email,
        role: u.role,
        isActive: String(u.isActive),
      }))
      .catch(() => setError('Failed to load user data.'))
      .finally(() => setLoadingUser(false))
  }, [id, isEdit, reset])

  const onSubmit = async (data) => {
    setError('')
    try {
      const payload = {
        name: data.name,
        email: data.email,
        ...(data.password ? { password: data.password } : {}),
        ...(isAdmin ? {
          role: data.role,
          isActive: data.isActive === 'true',
        } : {}),
      }

      if (isEdit) {
        await userService.updateUser(id, payload)
      } else {
        await userService.createUser({ ...payload, password: data.password, isActive: true })
      }

      navigate(isAdmin ? '/users' : '/profile')
    } catch (err) {
      setError(err.response?.data?.errors?.[0] || 'Operation failed. Please try again.')
    }
  }

  const field = (hasError) =>
    `w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500
    focus:border-transparent transition ${hasError ? 'border-red-300 bg-red-50' : 'border-gray-300'}`

  if (loadingUser) return (
    <Layout>
      <div className="py-20"><Spinner /></div>
    </Layout>
  )

  return (
    <Layout>
      <div className="max-w-lg mx-auto">
        <div className="mb-6 flex items-center gap-3">
          <button onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'Edit User' : 'New User'}
          </h1>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <ErrorAlert message={error} />

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input id="name" type="text"
                className={field(errors.name)} aria-invalid={errors.name ? 'true' : 'false'}
                {...register('name', { required: 'Name is required', maxLength: { value: 150, message: 'Too long' } })}
              />
              {errors.name && <p role="alert" className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input id="email" type="email" autoComplete="email"
                className={field(errors.email)} aria-invalid={errors.email ? 'true' : 'false'}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^@]+@[^@]+\.[^@]+$/, message: 'Invalid email format' }
                })}
              />
              {errors.email && <p role="alert" className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password{' '}
                {isEdit && <span className="text-gray-400 font-normal text-xs">(blank = no change)</span>}
              </label>
              <input id="password" type="password" autoComplete="new-password"
                className={field(errors.password)} aria-invalid={errors.password ? 'true' : 'false'}
                {...register('password', {
                  ...(isEdit ? {} : { required: 'Password is required' }),
                  validate: (v) =>
                    !v || (v.length >= 8 && PASSWORD_PATTERN.test(v)) ||
                    'Min 8 chars with uppercase, lowercase, number & special char (!@#$%^&*)'
                })}
              />
              {errors.password
                ? <p role="alert" className="mt-1 text-xs text-red-600">{errors.password.message}</p>
                : !isEdit && (
                  <p className="mt-1 text-xs text-gray-400">
                    Min 8 chars with uppercase, lowercase, number & special char
                  </p>
                )
              }
            </div>

            {isAdmin && (
              <>
                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                  <select id="role"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white
                      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    {...register('role', { required: 'Role is required' })}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                {isEdit && (
                  <div>
                    <label htmlFor="isActive" className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select id="isActive"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white
                        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      {...register('isActive')}
                    >
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>
                  </div>
                )}
              </>
            )}

            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={isSubmitting}
                className="flex-1 py-2.5 px-4 bg-blue-600 text-white rounded-lg text-sm font-medium
                  hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                  disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create User'}
              </button>
              <button type="button" onClick={() => navigate(-1)}
                className="flex-1 py-2.5 px-4 border border-gray-300 text-gray-700 rounded-lg text-sm
                  font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300
                  transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}
