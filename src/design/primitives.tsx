import type { ButtonHTMLAttributes } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost'
}

export function Button({ variant = 'primary', className = '', ...rest }: Props) {
  const base =
    'press inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-5 py-2.5 font-code text-xs font-bold tracking-widest transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval disabled:cursor-not-allowed disabled:opacity-40'
  const styles =
    variant === 'primary'
      ? 'bg-retrieval text-on-accent hover:brightness-110 active:bg-retrieval/90'
      : 'border border-line bg-raised text-mid hover:border-mid hover:text-hi'
  return <button className={`${base} ${styles} ${className}`} {...rest} />
}
export function LabNote({ children }: { children: React.ReactNode }) {
  return <div className="rounded-sm border border-dashed border-line bg-base px-3 py-2.5 font-code text-xs leading-relaxed text-mid">{children}</div>
}
export function Kicker({ children }: { children: React.ReactNode }) {
  return <p className="font-code text-[11px] uppercase tracking-widest text-mid">{children}</p>
}
