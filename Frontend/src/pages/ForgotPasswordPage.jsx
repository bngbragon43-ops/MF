import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import AuthVisual from '../components/AuthVisual'

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState(localStorage.getItem('myfinance_login_identifier') || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      localStorage.setItem('myfinance_login_identifier', identifier)
      await api.post('/forgot-password', { email: identifier })
      setSent(true)
    } catch (requestError) {
      const response = requestError.response
      if (response?.status === 422) {
        setError('Veuillez saisir votre téléphone ou adresse e-mail.')
      } else {
        setError('Impossible d’envoyer le lien pour le moment. Veuillez réessayer.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid grid-cols-1 lg:h-screen lg:grid-cols-2 lg:overflow-hidden">
      <AuthVisual />
      <section className="bg-[#f2f4f1] px-4 py-6 md:min-h-screen md:px-6 md:py-8 lg:h-screen lg:min-h-0 lg:px-8 lg:py-6 flex items-center justify-center">
        <div className="w-full max-w-md md:max-w-[440px] bg-white border-[1.5px] border-[#bfc9c2] rounded-md p-5 sm:p-6 flex flex-col gap-5">
          <header className="flex flex-col gap-1">
            <h1 className="font-display text-2xl leading-8 font-bold text-[#191c1a]">Mot de passe oublié</h1>
            <p className="text-sm leading-5 text-[#3f4944]">Entrez votre téléphone ou votre adresse e-mail.</p>
          </header>
          {sent ? (
            <div role="status" className="p-3 rounded border-[1.5px] border-[#15803d] bg-[#dbe5de] text-sm text-[#191c1a]">
              Si ce compte existe, un lien de réinitialisation a été envoyé par e-mail.
            </div>
          ) : (
            <form className="flex flex-col gap-4" onSubmit={submit}>
              {error && <div role="alert" className="p-3 rounded border-[1.5px] border-[#ba1a1a] bg-[#ffdad6] text-sm text-[#93000a]">{error}</div>}
              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-[#191c1a]">Téléphone ou adresse e-mail</span>
                <input
                  type="text"
                  value={identifier}
                  onChange={(event) => {
                    setIdentifier(event.target.value)
                    localStorage.setItem('myfinance_login_identifier', event.target.value)
                  }}
                  required
                  className="w-full min-h-11 px-3.5 py-2.5 text-base bg-[#f2f4f1] border-[1.5px] border-[#bfc9c2] rounded focus:bg-white focus:border-[#004331] focus:ring-2 focus:ring-[#004331] outline-none"
                />
              </label>
              <button type="submit" disabled={loading} className="w-full min-h-12 inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#004331] text-white rounded border-[1.5px] border-[#004331] font-semibold disabled:opacity-60">
                {loading ? <span className="h-5 w-5 rounded-full border-2 border-white/40 border-t-white animate-spin" /> : null}
                Envoyer le lien
              </button>
            </form>
          )}
          <Link to="/login" className="text-sm font-semibold text-[#004331] text-center hover:underline">Retour à la connexion</Link>
        </div>
      </section>
    </main>
  )
}
