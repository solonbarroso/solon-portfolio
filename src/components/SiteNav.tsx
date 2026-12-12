'use client'

import { useState } from 'react'

export type NavSection = 'home' | 'pentest' | 'desenvolvimento' | 'vciso' | 'lgpd'

interface SiteNavProps {
  current: NavSection
  ctaHref: string
  ctaLabel: string
}

const LINKS: Array<{ key: NavSection; label: string; href: string }> = [
  { key: 'home', label: 'Início', href: '/' },
  { key: 'pentest', label: 'Pentest', href: '/pentest' },
  { key: 'desenvolvimento', label: 'Dev Seguro', href: '/desenvolvimento' },
  { key: 'vciso', label: 'vCISO', href: '/vciso' },
  { key: 'lgpd', label: 'LGPD/DPO', href: '/lgpd' },
]

export function SiteNav({ current, ctaHref, ctaLabel }: SiteNavProps) {
  const [open, setOpen] = useState(false)

  return (
    <nav className="fixed top-0 w-full z-50 border-b border-border bg-bg/85 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between gap-4">
        <a href="/" className="font-mono text-brand font-bold tracking-tight hover:opacity-80 transition-opacity shrink-0">
          solon<span className="text-textSub">.sec</span>
        </a>

        <div className="hidden md:flex items-center gap-5 text-sm text-textSub">
          {LINKS.map(link => (
            <a
              key={link.key}
              href={link.href}
              className={link.key === current ? 'text-brand font-medium' : 'hover:text-brand transition-colors'}>
              {link.label}
            </a>
          ))}
          <a
            href="https://easm.solonsec.org"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand transition-colors">
            EASM Shield ↗
          </a>
          <a
            href={ctaHref}
            className="px-4 py-1.5 rounded border border-brand text-brand text-xs font-mono hover:bg-brand hover:text-bg transition-all">
            {ctaLabel}
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          aria-expanded={open}
          aria-label="Alternar menu de navegação"
          className="md:hidden px-3 py-1.5 rounded border border-border text-xs font-mono text-textSub hover:border-brand hover:text-brand transition-colors">
          {open ? 'Fechar ✕' : 'Menu ☰'}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-bg px-6 py-4 space-y-2.5 text-sm">
          {LINKS.map(link => (
            <a
              key={link.key}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`block py-1 ${link.key === current ? 'text-brand font-medium' : 'text-textSub hover:text-brand'}`}>
              {link.label}
            </a>
          ))}
          <a
            href="https://easm.solonsec.org"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="block py-1 text-textSub hover:text-brand">
            EASM Shield ↗
          </a>
          <a
            href={ctaHref}
            onClick={() => setOpen(false)}
            className="block text-center mt-2 px-4 py-2 rounded border border-brand text-brand text-xs font-mono hover:bg-brand hover:text-bg transition-all">
            {ctaLabel}
          </a>
        </div>
      )}
    </nav>
  )
}
