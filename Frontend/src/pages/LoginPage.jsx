import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../api'
import AuthVisual from '../components/AuthVisual'
import PasswordField from '../components/PasswordField'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({
    email: localStorage.getItem('myfinance_login_identifier') || '',
    password: '',
    remember: false,
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [generalError, setGeneralError] = useState('')
  const [wakeMessage, setWakeMessage] = useState('')

  const change = (event) => {
    const { name, value, checked, type } = event.target
    if (name === 'email') localStorage.setItem('myfinance_login_identifier', value)
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setErrors({})
    setGeneralError('')
    setWakeMessage('')
    const wakeTimer = window.setTimeout(() => {
      setWakeMessage('Connexion en cours, patientez…')
    }, 10000)
    try {
      const { data } = await api.post('/login', form)
      localStorage.setItem('myfinance_token', data.token)
      localStorage.setItem('myfinance_user', JSON.stringify(data.user))
      const queryReturnTo = new URLSearchParams(location.search).get('returnTo')
      const requestedFrom = location.state?.from
      const destination = queryReturnTo || requestedFrom || '/dashboard'
      navigate(destination.startsWith('/') ? destination : '/dashboard', { replace: true })
    } catch (error) {
      const response = error.response
      if (response?.status === 422) setErrors(response.data.errors || {})
      else if (response?.status === 429) setGeneralError(response.data?.message || 'Trop de tentatives. Veuillez patienter avant de réessayer.')
      else if (response?.status === 403) setGeneralError(response.data?.message || 'Ce compte est actuellement indisponible.')
      else if (response?.status === 401) setGeneralError(response.data?.message || 'Adresse e-mail ou mot de passe incorrect.')
      else setGeneralError('Impossible de contacter le service. Vérifiez votre connexion.')
    } finally {
      window.clearTimeout(wakeTimer)
      setWakeMessage('')
      setLoading(false)
    }
  }

  return (
    <main className="grid grid-cols-1 lg:h-screen lg:grid-cols-2 lg:overflow-hidden">
      <AuthVisual />

      <section className="bg-[#f2f4f1] px-4 py-6 md:min-h-screen md:px-6 md:py-8 lg:h-screen lg:min-h-0 lg:px-8 lg:py-6 flex items-center justify-center">
        <div className="auth-card-enter w-full max-w-md bg-white border border-[#dfe4e1] rounded-xl p-8 shadow-[0_12px_32px_rgba(25,28,26,0.08)] flex flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h2 className="font-display text-[28px] leading-9 font-bold tracking-tight text-[#191c1a]">Se connecter</h2>
            <p className="text-sm leading-5 text-[#3f4944]">Accédez à votre espace MYFINANCE.</p>
          </header>

          <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
            {generalError && (
              <div role="alert" className="p-3 rounded border-[1.5px] border-[#004331] bg-[#dbe5de] text-sm text-[#191c1a]">
                {generalError}
              </div>
            )}
            {wakeMessage && (
              <div role="status" className="p-3 rounded border-[1.5px] border-[#004331] bg-[#dbe5de] text-sm text-[#191c1a]">
                {wakeMessage}
              </div>
            )}

            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold tracking-[0.2px] text-[#191c1a]">Téléphone ou adresse e-mail</span>
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#6f7974]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3 7l9 6 9-6" />
                </svg>
                <input
                  className={`auth-field w-full h-12 pl-10 pr-3.5 py-2.5 text-base rounded-lg border ${errors.email ? '!border-[#ba1a1a] !shadow-[0_0_0_3px_rgba(186,26,26,0.10)]' : ''} transition-colors`}
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={change}
                  autoComplete="email"
                  inputMode="email"
                  placeholder="Téléphone ou adresse e-mail"
                  aria-invalid={Boolean(errors.email)}
                />
              </div>
              {errors.email && <span className="text-[#ba1a1a] text-sm">{errors.email[0]}</span>}
            </label>

            <PasswordField
              label="Mot de passe"
              name="password"
              value={form.password}
              onChange={change}
              error={errors.password?.[0]}
              autoComplete="current-password"
            />

            <div className="flex min-h-11 items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="remember"
                  checked={form.remember}
                  onChange={change}
                  className="auth-checkbox"
                />
                <span className="text-sm text-[#3f4944]">Rester connecté</span>
              </label>
              <Link className="text-sm font-semibold text-[#004331] hover:underline rounded focus:outline-none focus:ring-2 focus:ring-[#004331]" to="/forgot-password">
                Mot de passe oublié ?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#004331] text-white text-sm font-semibold rounded-lg border border-[#004331] shadow-sm hover:bg-[#0d5c46] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#004331] focus-visible:ring-offset-2 active:translate-y-px disabled:bg-[#aeb7b2] disabled:border-[#aeb7b2] disabled:shadow-none disabled:opacity-100 disabled:cursor-not-allowed transition-all duration-150"
            >
              {loading ? <span className="h-5 w-5 rounded-full border-2 border-white/40 border-t-white animate-spin" /> : null}
              <span className="text-sm font-semibold">Se connecter</span>
            </button>
          </form>

          <footer className="pt-4 border-t border-[#bfc9c2] flex flex-wrap items-center justify-center gap-1">
            <span className="text-sm text-[#3f4944]">Pas encore de compte ?</span>
            <Link className="text-sm font-semibold text-[#004331] hover:underline rounded focus:outline-none focus:ring-2 focus:ring-[#004331]" to="/register">
              Créer un compte
            </Link>
          </footer>
        </div>
      </section>
    </main>
  )
}
