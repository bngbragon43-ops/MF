import { useState } from 'react'

export default function PasswordField({ label, name, value, onChange, error, autoComplete }) {
  const [visible, setVisible] = useState(false)
  return (
    <label className="flex flex-col gap-1 w-full">
      <span className="text-sm font-semibold tracking-[0.2px] text-[#191c1a]">{label}</span>
      <div className="relative">
        <input
          className={`auth-field w-full h-12 pl-10 pr-12 py-2.5 text-base rounded-lg border ${error ? '!border-[#ba1a1a] !shadow-[0_0_0_3px_rgba(186,26,26,0.10)]' : ''} transition-colors`}
          type={visible ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder="Votre mot de passe"
          aria-invalid={Boolean(error)}
        />
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#6f7974]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="4" y="10" width="16" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 018 0v3" />
        </svg>
        <button
          type="button"
          className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 rounded text-[#6f7974] hover:bg-[#ecefeb] hover:text-[#191c1a] focus:outline-none focus:ring-2 focus:ring-[#004331]"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        >
          {visible ? (
            <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M3 3l18 18M10.7 10.7a2 2 0 002.6 2.6M9.9 4.2A11 11 0 0121 12a12.7 12.7 0 01-2.1 3M6.6 6.6A12.3 12.3 0 003 12s3.3 6 9 6a9.7 9.7 0 003.4-.6" />
            </svg>
          ) : (
            <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
      {error && <span className="text-[#ba1a1a] text-sm">{error}</span>}
    </label>
  )
}
