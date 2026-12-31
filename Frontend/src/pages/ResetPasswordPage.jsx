import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../api'
import AuthVisual from '../components/AuthVisual'
import PasswordField from '../components/PasswordField'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState({
    email: searchParams.get('email') || '',
    token: searchParams.get('token') || '',
    password: '',
    password_confirmation: '',
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const change = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setErrors({})
    setError('')
    try {
      await api.post('/reset-password', form)
      setSuccess(true)
    } catch (requestError) {
      const response = requestError.response
      if (response?.status === 422) {
        setErrors(response.data.errors || {})
        setError(response.data.errors ? 'Vérifiez les informations saisies.' : (response.data.message || 'Le lien est invalide ou a expiré.'))
      } else {
        setError('Impossible de réinitialiser le mot de passe pour le moment.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid grid-cols-1 lg:h-screen lg:grid-cols-2 lg:overflow-hidden">
      <AuthVisual register />
      <section className="bg-[#f2f4f1] px-4 py-6 md:min-h-screen md:px-6 md:py-8 lg:h-screen lg:min-h-0 lg:px-8 lg:py-6 flex items-center justify-center">
        <div className="w-full max-w-md md:max-w-[440px] bg-white border-[1.5px] border-[#bfc9c2] rounded-md p-5 sm:p-6 flex flex-col gap-5">
          <header className="flex flex-col gap-1">
            <h1 className="font-display text-2xl leading-8 font-bold text-[#191c1a]">Nouveau mot de passe</h1>
            <p className="text-sm leading-5 text-[#3f4944]">Choisissez un mot de passe de 8 caractères minimum.</p>
          </header>
          {success ? (
            <div className="flex flex-col gap-4">
              <div role="status" className="p-3 rounded border-[1.5px] border-[#15803d] bg-[#dbe5de] text-sm text-[#191c1a]">
                Votre mot de passe a été réinitialisé.
              </div>
              <Link to="/login" className="w-full min-h-12 inline-flex items-center justify-center px-6 py-3 bg-[#004331] text-white rounded font-semibold">
                Se connecter
              </Link>
            </div>
          ) : (
            <form className="flex flex-col gap-4" onSubmit={submit}>
              {error && <div role="alert" className="p-3 rounded border-[1.5px] border-[#ba1a1a] bg-[#ffdad6] text-sm text-[#93000a]">{error}</div>}
              <PasswordField
                label="Nouveau mot de passe"
                name="password"
                value={form.password}
                onChange={change}
                error={errors.password?.[0]}
                autoComplete="new-password"
              />
              <PasswordField
                label="Confirmation"
                name="password_confirmation"
                value={form.password_confirmation}
                onChange={change}
                error={errors.password_confirmation?.[0]}
                autoComplete="new-password"
              />
              <button type="submit" disabled={loading} className="w-full min-h-12 inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#004331] text-white rounded border-[1.5px] border-[#004331] font-semibold disabled:opacity-60">
                {loading ? <span className="h-5 w-5 rounded-full border-2 border-white/40 border-t-white animate-spin" /> : null}
                Réinitialiser
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  )
}
