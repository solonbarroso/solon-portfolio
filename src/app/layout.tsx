import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://solonsec.org'),
  title: 'Solon Barroso | Red Team, AppSec, Pentest & Desenvolvimento Seguro',
  description:
    '18+ anos de experiência em cibersegurança e 5 CVEs publicados no MITRE. EASM Shield, Pentest Web/API/Mobile, Desenvolvimento Seguro, Automações SecOps, vCISO e LGPD/DPO.',
  keywords: [
    'consultor cibersegurança Manaus',
    'pentest Web API Mobile Brasil',
    'desenvolvimento seguro Secure by Design',
    'LGPD DPO externo',
    'EASM attack surface management Brasil',
    'vCISO fracional Brasil',
    'automações SecOps GVUL',
  ],
  openGraph: {
    title: 'Solon Barroso | Red Team · AppSec · EASM · Desenvolvimento Seguro',
    description:
      '18+ anos · 5 CVEs no MITRE · EASM Shield · Pentest · Desenvolvimento Seguro · vCISO · LGPD/DPO',
    type: 'website',
    url: 'https://solonsec.org',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  )
}
