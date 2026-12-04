import { ShieldCheck } from 'lucide-react'

export function Button({ variant = 'primary', className = '', children, ...props }) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold text-base transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]'
  const styles = {
    primary: 'bg-gov-blue text-white hover:bg-gov-blue-dark',
    secondary: 'bg-white text-gov-blue border-2 border-gov-blue hover:bg-gov-blue-soft',
    ghost: 'text-gov-blue hover:bg-gov-blue-soft',
    green: 'bg-gov-green text-white hover:bg-[#0f6418]',
  }
  return (
    <button className={`${base} ${styles[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}

export function Field({ label, id, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="block font-semibold text-gov-navy mb-1.5">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-sm text-gray-600 mt-1">{hint}</p>}
      {error && (
        <p id={`${id}-err`} role="alert" className="text-sm text-[#B3261E] font-medium mt-1">
          {error}
        </p>
      )}
    </div>
  )
}

export const inputCls = (err) =>
  `w-full rounded-lg border px-4 py-3 text-base text-gov-navy bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gov-blue ${
    err ? 'border-[#B3261E]' : 'border-gray-400'
  }`

export function SecureBadge({ children = 'AMBIENTE SEGURO • SERVIÇO GRATUITO' }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gov-green-soft text-gov-green px-3 py-1 text-xs font-bold tracking-wide">
      <ShieldCheck size={14} aria-hidden="true" /> {children}
    </span>
  )
}

export function PageHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="bg-gov-gray border-b border-gray-200 print:hidden">
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-10">
        {eyebrow && <p className="text-gov-blue font-semibold text-sm uppercase tracking-wider mb-2">{eyebrow}</p>}
        <h1 className="text-3xl md:text-4xl font-extrabold text-gov-navy">{title}</h1>
        {subtitle && <p className="mt-2 text-lg text-body max-w-3xl">{subtitle}</p>}
      </div>
    </div>
  )
}
