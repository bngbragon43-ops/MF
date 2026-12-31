import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'
import AuthVisual from '../components/AuthVisual'
import PasswordField from '../components/PasswordField'

function TextField({ name, label, type = 'text', autoComplete, placeholder, value, onChange, error, inputMode, helper }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-semibold tracking-[0.2px] text-[#191c1a]">{label}</span>
      <input
        className={`w-full px-3.5 py-3 bg-[#f2f4f1] text-[#191c1a] text-sm rounded border-[1.5px] ${error ? 'border-[#ba1a1a]' : 'border-[#bfc9c2]'} placeholder:text-[#6f7974] focus:bg-white focus:border-[#004331] focus:ring-1 focus:ring-[#004331] outline-none transition-colors`}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder={placeholder}
        inputMode={inputMode}
      />
      {helper && <span className="text-xs text-[#6f7974]">{helper}</span>}
      {error && <span className="text-[#ba1a1a] text-sm">{error}</span>}
    </label>
  )
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [generalError, setGeneralError] = useState('')

  const change = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setErrors({})
    setGeneralError('')
    try {
      const { data } = await api.post('/register', form)
      localStorage.setItem('myfinance_token', data.token)
      localStorage.setItem('myfinance_user', JSON.stringify(data.user))
      navigate('/dashboard', { replace: true })
    } catch (error) {
      const response = error.response
      if (response?.status === 422) setErrors(response.data.errors || {})
      else setGeneralError('Inscription impossible pour le moment. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  const fieldError = (name) => errors[name]?.[0]

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      <AuthVisual
        headline="Prenez la maîtrise de votre argent."
        description="Créez votre espace MYFINANCE pour suivre vos revenus, vos dépenses et vos encaissements."
        register
      />

      <section className="min-h-[650px] bg-[#f2f4f1] p-4 sm:p-8 lg:p-12 flex items-center justify-center">
        <div className="w-full max-w-lg bg-white border-[1.5px] border-[#bfc9c2] border-b-2 rounded-md p-5 sm:p-8 flex flex-col gap-5">
          <header className="flex flex-col gap-1">
            <h2 className="font-display text-[28px] leading-[34px] font-bold tracking-tight text-[#191c1a]">Créer un compte</h2>
            <p className="text-sm leading-5 text-[#3f4944]">Renseignez vos informations pour rejoindre MYFINANCE.</p>
          </header>

          <form className="flex flex-col gap-3" onSubmit={submit} noValidate>
            {generalError && (
              <div role="alert" className="p-3 rounded border-[1.5px] border-[#004331] bg-[#dbe5de] text-sm text-[#191c1a]">
                {generalError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextField name="first_name" label="Prénom" autoComplete="given-name" placeholder="Jean" value={form.first_name} onChange={change} error={fieldError('first_name')} />
              <TextField name="last_name" label="Nom" autoComplete="family-name" placeholder="Kouassi" value={form.last_name} onChange={change} error={fieldError('last_name')} />
            </div>
            <TextField name="email" label="Adresse e-mail" type="email" autoComplete="email" placeholder="jean.kouassi@gmail.com" value={form.email} onChange={change} error={fieldError('email')} />
            <TextField name="phone" label="Téléphone" type="tel" autoComplete="tel" inputMode="tel" placeholder="6XXXXXXXX" value={form.phone} onChange={change} error={fieldError('phone')} />

            <PasswordField
              label="Mot de passe"
              name="password"
              value={form.password}
              onChange={change}
              error={fieldError('password')}
              autoComplete="new-password"
            />
            <PasswordField
              label="Confirmation du mot de passe"
              name="password_confirmation"
              value={form.password_confirmation}
              onChange={change}
              error={fieldError('password_confirmation')}
              autoComplete="new-password"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-12 mt-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#004331] text-white rounded border-[1.5px] border-[#004331] border-b-2 hover:bg-[#0d5c46] focus:outline-none focus:ring-2 focus:ring-[#004331] focus:ring-offset-2 active:translate-y-px disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? <span className="h-5 w-5 rounded-full border-2 border-white/40 border-t-white animate-spin" /> : null}
              <span className="text-sm font-semibold">S'inscrire</span>
            </button>
          </form>

          <footer className="pt-4 border-t border-[#bfc9c2] flex flex-wrap items-center justify-center gap-1">
            <span className="text-sm text-[#3f4944]">Déjà inscrit ?</span>
            <Link className="text-sm font-semibold text-[#004331] hover:underline rounded focus:outline-none focus:ring-2 focus:ring-[#004331]" to="/login">
              Se connecter
            </Link>
          </footer>
        </div>
      </section>
    </main>
  )
}
