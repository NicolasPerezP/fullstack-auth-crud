import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import ErrorAlert from '../components/ErrorAlert'

const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).+$/

export default function Register() {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm()
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const password = watch('password')

  const fieldClass = (hasError) =>
    `w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
      hasError ? 'border-red-300 bg-red-50' : 'border-gray-300'
    }`

  const onSubmit = async ({ email, password, name }) => {
    setError('')
    try {
      const user = await registerUser(email, password, name)
      navigate(user.role === 'admin' ? '/users' : '/profile')
    } catch (err) {
      setError(err.response?.data?.errors?.[0] || 'Registration failed. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Create account</h1>
          <p className="mt-1 text-gray-500 text-sm">Join UserMgmt today</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <ErrorAlert message={error} />

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input id="name" type="text" autoComplete="name"
                className={fieldClass(errors.name)} aria-invalid={errors.name ? 'true' : 'false'}
                {...register('name', { required: 'Name is required', maxLength: { value: 150, message: 'Too long' } })}
              />
              {errors.name && <p role="alert" className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input id="email" type="email" autoComplete="email"
                className={fieldClass(errors.email)} aria-invalid={errors.email ? 'true' : 'false'}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^@]+@[^@]+\.[^@]+$/, message: 'Invalid email format' }
                })}
              />
              {errors.email && <p role="alert" className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input id="password" type="password" autoComplete="new-password"
                className={fieldClass(errors.password)} aria-invalid={errors.password ? 'true' : 'false'}
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'At least 8 characters' },
                  validate: (v) => PASSWORD_PATTERN.test(v) ||
                    'Must include uppercase, lowercase, number and special character (!@#$%^&*)'
                })}
              />
              {errors.password
                ? <p role="alert" className="mt-1 text-xs text-red-600">{errors.password.message}</p>
                : <p className="mt-1 text-xs text-gray-400">Min. 8 chars with uppercase, lowercase, number & special char</p>
              }
            </div>

            <div>
              <label htmlFor="confirm" className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
              <input id="confirm" type="password" autoComplete="new-password"
                className={fieldClass(errors.confirm)} aria-invalid={errors.confirm ? 'true' : 'false'}
                {...register('confirm', {
                  required: 'Please confirm your password',
                  validate: (v) => v === password || 'Passwords do not match'
                })}
              />
              {errors.confirm && <p role="alert" className="mt-1 text-xs text-red-600">{errors.confirm.message}</p>}
            </div>

            <button type="submit" disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-blue-600 text-white rounded-lg text-sm font-medium
                hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                disabled:opacity-60 disabled:cursor-not-allowed transition-colors mt-2"
            >
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
