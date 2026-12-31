import { Link } from 'react-router-dom'
import financeImage from '../assets/vecteezy_stacks-of-coins-on-chart_65781493.jpeg'
import accountImage from '../assets/vecteezy_executive-and-accountant-are-holding-company-financial_8572676.jpg'

function BrandMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="3" y="13" width="3.5" height="10" rx="1.2" fill="#004331" />
      <rect x="9" y="9" width="3.5" height="14" rx="1.2" fill="#0D5C46" />
      <rect x="15" y="12" width="3.5" height="11" rx="1.2" fill="#004331" />
      <rect x="21" y="5" width="3.5" height="18" rx="1.2" fill="#0D5C46" />
      <path d="M4.5 10.5L10.75 5.5L16.75 8.5L23.5 3" stroke="#D97707" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="23.5" cy="3" r="1.8" fill="#D97707" />
    </svg>
  )
}

export default function AuthVisual({ headline = "Votre clarté financière commence ici.", description, register = false }) {
  return (
    <>
      <header className="md:hidden min-h-20 bg-[#004331] px-4 py-3 flex items-center gap-3">
        <Link to="/" className="inline-flex items-center gap-2 w-fit shrink-0 rounded-md focus:outline-none focus:ring-2 focus:ring-white">
          <span className="w-10 h-10 rounded-md bg-white border-[1.5px] border-[#8cd2b6] flex items-center justify-center">
            <BrandMark />
          </span>
          <span className="font-display text-lg font-bold tracking-tight leading-none text-white">
            <span className="text-[#8cd2b6]">MY</span>FINANCE
          </span>
        </Link>
        <p className="ml-auto max-w-36 text-right text-xs leading-4 text-white">
          Votre clarté financière commence ici.
        </p>
      </header>

      <section className="hidden lg:relative lg:h-screen lg:flex flex-col justify-between overflow-hidden bg-[#004331] p-12">
        <img
          src={register ? accountImage : financeImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#004331] via-[#004331]/88 to-[#004331]/65" />

        <Link to="/" className="relative z-10 inline-flex items-center gap-2 w-fit rounded-md focus:outline-none focus:ring-2 focus:ring-white">
          <span className="w-11 h-11 rounded-md bg-white border-[1.5px] border-[#8cd2b6] flex items-center justify-center">
            <BrandMark />
          </span>
          <span className="font-display text-[22px] font-bold tracking-tight leading-none text-white">
            <span className="text-[#8cd2b6]">MY</span>FINANCE
          </span>
        </Link>

        <div className="relative z-10 max-w-lg flex flex-col gap-4 mb-12">
          <h1 className="font-display text-[40px] leading-[48px] font-bold uppercase text-white">
            {headline}
          </h1>
          <span className="block h-1 w-16 rounded-full bg-[#d97707]" aria-hidden="true" />
          <p className="text-base leading-6 text-white max-w-lg">
            {description || "Centralisez vos revenus, vos budgets et vos encaissements Mobile Money. La maîtrise de votre trésorerie n'est plus un hasard."}
          </p>
        </div>
      </section>
    </>
  )
}
