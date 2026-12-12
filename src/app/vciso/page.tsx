'use client'

import { useMemo, useState } from 'react'
import { SiteNav } from '../../components/SiteNav'
import {
  buildSafeMailto,
  safeLookup,
  sanitizeMultiline,
  sanitizeSingleLine,
  validateEmailInput,
} from '../../lib/form-security'

type VCISOPlanKey = 'vciso-essencial' | 'vciso-easm' | 'bundle-lgpd-dpo'

const PLAN_LABELS: Record<VCISOPlanKey, string> = {
  'vciso-essencial': 'vCISO Essencial (R$3.000/mês)',
  'vciso-easm': 'vCISO + EASM Shield Growth (R$3.500/mês)',
  'bundle-lgpd-dpo': 'Bundle vCISO + LGPD/DPO Externo (sob proposta)',
}

const DELIVERABLES = [
  {
    freq: 'Mensal',
    color: '#00ff9d',
    items: [
      'Reunião de revisão de riscos com diretoria/gestão (1h)',
      'Relatório executivo de segurança para board',
      'Atualização do registro de riscos (risk register)',
      'Revisão de alertas e eventos de segurança do período',
    ],
  },
  {
    freq: 'Sob demanda',
    color: '#60a5fa',
    items: [
      'Criação e revisão de políticas (PSI, senhas, acesso remoto, uso aceitável)',
      'Orientação em incidentes de segurança via WhatsApp/email',
      'Avaliação de risco de fornecedores e terceiros críticos',
      'Revisão de contratos com cláusulas de segurança',
      'Suporte a auditorias e certificações (ISO 27001, SOC2, PCI-DSS)',
    ],
  },
  {
    freq: 'Trimestral',
    color: '#f97316',
    items: [
      'Revisão do programa de segurança (maturidade)',
      'Atualização do plano de resposta a incidentes',
      'Gap assessment contra framework de referência (NIST CSF ou ISO 27001)',
    ],
  },
]

const PLANS: Array<{
  key: VCISOPlanKey
  title: string
  price: string
  period: string
  note: string
  features: string[]
  highlight: boolean
  cta: string
}> = [
  {
    key: 'vciso-essencial',
    title: 'vCISO Essencial',
    price: 'R$3.000',
    period: '/mês',
    note: 'standalone',
    features: [
      '2 reuniões mensais com diretoria',
      'Relatório executivo mensal',
      'Registro de riscos atualizado',
      'Políticas de segurança (criação/revisão)',
      'Orientação em incidentes (horário comercial)',
      'Avaliação trimestral de maturidade',
    ],
    highlight: false,
    cta: 'Solicitar proposta',
  },
  {
    key: 'vciso-easm',
    title: 'vCISO + EASM Shield',
    price: 'R$3.500',
    period: '/mês',
    note: 'EASM Growth incluso — economia de R$498/mês',
    features: [
      'Tudo do vCISO Essencial',
      'EASM Shield Growth incluso (R$998/mês de valor)',
      'Visibilidade contínua da superfície de ataque',
      'Alertas críticos integrados às reuniões mensais',
      '10 domínios monitorados · 4 scans/dia',
      'Análise IA de vulnerabilidades em PT-BR',
    ],
    highlight: true,
    cta: 'Solicitar proposta',
  },
]

const FAQS = [
  {
    q: 'O que NÃO está incluído no retainer vCISO?',
    a: 'Operações de SOC 24/7, implementação e gestão de SIEM/EDR, pentest (disponível como serviço separado com desconto), forense digital e resposta a incidentes presencial. O vCISO é estratégico e consultivo — execução de infra de segurança é serviço distinto.',
  },
  {
    q: 'Qual é o tempo de resposta para incidentes?',
    a: 'Em horário comercial (seg–sex, 9h–18h), resposta via WhatsApp/email em até 2h para orientação inicial. O vCISO orienta e coordena — a execução técnica é da equipe interna ou de um parceiro de IR designado.',
  },
  {
    q: 'A empresa precisa ter equipe de TI?',
    a: 'Não obrigatoriamente, mas é recomendável ter pelo menos uma pessoa técnica interna para executar as recomendações. Para empresas sem TI interna, o vCISO foca em políticas, fornecedores e gestão de risco — sem dependência de execução técnica.',
  },
  {
    q: 'Por quanto tempo devo contratar?',
    a: 'O mínimo recomendado é 3 meses para o programa ter impacto real. O contrato é mensal com aviso de 30 dias para cancelamento.',
  },
  {
    q: 'Por que o plano com EASM custa só R$500 a mais?',
    a: 'Porque um vCISO sem visibilidade da superfície de ataque trabalha às cegas. O EASM Shield Growth (R$998/mês separado) entra como ferramenta de trabalho do próprio vCISO — o custo é compartilhado e você economiza R$498/mês vs contratar os dois separados.',
  },
]

export default function VCISOPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [copied, setCopied] = useState<'idle' | 'ok' | 'err'>('idle')
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState<{
    name: string
    email: string
    company: string
    employees: string
    plan: VCISOPlanKey
    message: string
  }>({ name: '', email: '', company: '', employees: '', plan: 'vciso-easm', message: '' })
  const [sent, setSent] = useState(false)

  const summaryText = useMemo(() => {
    const safeName = sanitizeSingleLine(form.name, 80) || '-'
    const safeCompany = sanitizeSingleLine(form.company, 100) || 'Sem empresa'
    const safeEmail = sanitizeSingleLine(form.email, 120) || '-'
    const safeEmployees = sanitizeSingleLine(form.employees, 20) || 'Não informado'
    const safePlan = safeLookup(PLAN_LABELS, form.plan, PLAN_LABELS['vciso-easm'])
    const safeMessage = sanitizeMultiline(form.message, 900) || '-'
    return [
      '=== SOLICITAÇÃO VCISO FRACIONAL · SOLON.SEC ===',
      `Nome: ${safeName}`,
      `Empresa: ${safeCompany}`,
      `Email: ${safeEmail}`,
      `Funcionários: ${safeEmployees}`,
      `Plano de interesse: ${safePlan}`,
      '',
      safeMessage,
    ].join('\n')
  }, [form])

  const mailtoHref = useMemo(() => {
    const safeClient = sanitizeSingleLine(form.company || form.name, 80) || 'Novo Cliente'
    return buildSafeMailto(`[vCISO] Solicitação de ${safeClient}`, summaryText)
  }, [form.company, form.name, summaryText])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = sanitizeSingleLine(form.name, 80)
    if (cleanName.length < 2) {
      setFormError('Informe seu nome.')
      return
    }
    const emailCheck = validateEmailInput(form.email)
    if (!emailCheck.ok) {
      setFormError(emailCheck.error || 'E-mail inválido.')
      return
    }
    const cleanMsg = sanitizeMultiline(form.message, 900)
    if (cleanMsg.length < 5) {
      setFormError('Descreva brevemente o desafio ou dúvida.')
      return
    }
    setFormError('')
    setForm(prev => ({
      ...prev,
      name: cleanName,
      email: emailCheck.normalized,
      company: sanitizeSingleLine(prev.company, 100),
      message: cleanMsg,
    }))
    window.location.href = mailtoHref
    setSent(true)
  }

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        setCopied('err')
        return
      }
      await navigator.clipboard.writeText(summaryText)
      setCopied('ok')
      setTimeout(() => setCopied('idle'), 2500)
    } catch {
      setCopied('err')
    }
  }

  return (
    <div className="min-h-screen bg-bg text-text">

      <SiteNav current="vciso" ctaHref="#contato" ctaLabel="Solicitar proposta" />

      {/* ── HERO ── */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]"
             style={{ backgroundImage: 'linear-gradient(#00ff9d 1px,transparent 1px),linear-gradient(90deg,#00ff9d 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
        <div className="relative max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand/30 bg-brand/5 text-brand text-xs font-mono mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
            CISO fracional · estratégia de segurança para PMEs
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight mb-4">
            vCISO Fracional<br />
            <span className="text-brand">Segurança estratégica sem CISO full-time</span>
          </h1>

          <p className="text-textSub text-lg max-w-2xl mb-8 leading-relaxed">
            Um CISO sênior custa R$25.000–R$40.000/mês CLT. O vCISO fracional entrega a estratégia,
            as políticas e a gestão de riscos que sua empresa precisa — por uma fração do custo,
            sem vínculo empregatício.
          </p>

          <div className="flex flex-wrap gap-3">
            <a href="#planos"
               className="px-6 py-3 bg-brand text-bg font-bold rounded-lg hover:bg-brandDim transition-all text-sm">
              Ver planos →
            </a>
            <a href="#entregas"
               className="px-6 py-3 border border-border text-textSub rounded-lg
                          hover:border-brand hover:text-brand transition-all text-sm">
              O que está incluso
            </a>
          </div>

          <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { value: '18+', label: 'anos em segurança' },
              { value: 'ISO', label: '27001 · 27005 certificado' },
              { value: 'NIST', label: 'CSF framework' },
              { value: 'DPO', label: 'LGPD & GDPR certificado' },
            ].map(s => (
              <div key={s.label} className="p-4 rounded-lg border border-border bg-surface">
                <div className="text-2xl font-bold text-brand font-mono">{s.value}</div>
                <div className="text-xs text-textSub mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── O QUE ESTÁ INCLUSO ── */}
      <section id="entregas" className="py-20 px-6 bg-surface">
        <div className="max-w-5xl mx-auto">
          <p className="text-brand text-xs font-mono mb-2">// entregas por retainer</p>
          <h2 className="text-3xl font-bold mb-3">O que você recebe todo mês</h2>
          <p className="text-textSub mb-10 max-w-xl">
            Sem surpresas. Escopo claro desde o início — o que está incluso e o que não está.
          </p>

          <div className="grid sm:grid-cols-3 gap-6">
            {DELIVERABLES.map(d => (
              <div key={d.freq} className="p-6 rounded-xl border border-border bg-bg">
                <div className="text-xs font-mono font-bold mb-4 px-2 py-1 rounded inline-block"
                     style={{ color: d.color, background: `${d.color}15`, border: `1px solid ${d.color}30` }}>
                  {d.freq}
                </div>
                <ul className="space-y-3">
                  {d.items.map(item => (
                    <li key={item} className="flex gap-2 text-sm text-textSub">
                      <span style={{ color: d.color }} className="shrink-0 mt-0.5">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 rounded-xl border border-border bg-bg/50">
            <p className="text-sm text-textSub">
              <span className="text-text font-semibold">O que NÃO está incluso:</span>{' '}
              SOC 24/7, gestão de SIEM/EDR, pentest (disponível com 25% OFF nos Portes M e G para clientes vCISO + EASM Shield),
              forense digital, resposta a incidentes presencial. O vCISO é estratégico e consultivo.
            </p>
          </div>
        </div>
      </section>

      {/* ── PLANOS ── */}
      <section id="planos" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-brand text-xs font-mono mb-2">// planos</p>
          <h2 className="text-3xl font-bold mb-3">Escolha o retainer</h2>
          <p className="text-textSub mb-10 max-w-xl">
            Contrato mensal, aviso de 30 dias para cancelamento. Sem multa de fidelidade.
          </p>

          <div className="grid sm:grid-cols-2 gap-6 max-w-3xl">
            {PLANS.map(p => (
              <div key={p.title}
                   className={`p-6 rounded-xl border flex flex-col
                     ${p.highlight ? 'border-brand/50 bg-brand/5' : 'border-border bg-surface'}`}>
                {p.highlight && (
                  <div className="text-[10px] font-mono text-brand font-bold mb-3">★ RECOMENDADO</div>
                )}
                <h3 className="text-lg font-bold mb-1">{p.title}</h3>
                <div className="text-3xl font-bold text-brand font-mono mt-1">{p.price}
                  <span className="text-sm text-textSub font-normal">{p.period}</span>
                </div>
                <div className="text-xs text-textSub mb-5">{p.note}</div>
                <ul className="space-y-2 mb-6 flex-1">
                  {p.features.map(f => (
                    <li key={f} className="flex gap-2 text-sm text-textSub">
                      <span className="text-brand shrink-0">✓</span>{f}
                    </li>
                  ))}
                </ul>
                <a href="#contato"
                   onClick={() => {
                     setSent(false)
                     setForm(f => ({ ...f, plan: p.key }))
                   }}
                   className={`block text-center py-2.5 rounded-lg text-sm font-medium transition-all
                     ${p.highlight
                       ? 'bg-brand text-bg hover:bg-brandDim'
                       : 'border border-border text-textSub hover:border-brand hover:text-brand'}`}>
                  {p.cta} →
                </a>
              </div>
            ))}
          </div>

          <div className="mt-8 p-5 rounded-xl border border-blue-500/20 bg-blue-500/5 max-w-3xl">
            <p className="text-sm text-textSub leading-relaxed">
              <span className="text-blue-400 font-semibold">Bundle com LGPD/DPO:</span>{' '}
              Cliente que precisa de vCISO + DPO externo tem desconto no retainer combinado.
              Entre em contato para proposta personalizada.
            </p>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-20 px-6 bg-surface">
        <div className="max-w-3xl mx-auto">
          <p className="text-brand text-xs font-mono mb-2">// perguntas frequentes</p>
          <h2 className="text-3xl font-bold mb-10">FAQ</h2>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div key={i} className="border border-border rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-bg/50 transition-colors">
                  <span className="font-medium text-sm">{faq.q}</span>
                  <span className="text-brand font-mono shrink-0">{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4">
                    <p className="text-textSub text-sm leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contato" className="py-20 px-6">
        <div className="max-w-2xl mx-auto">
          <p className="text-brand text-xs font-mono mb-2">// contato</p>
          <h2 className="text-3xl font-bold mb-3">Solicite uma proposta</h2>
          <p className="text-textSub mb-8">
            Resposta em até 24h com proposta de escopo e plano recomendado. Sem compromisso.
          </p>

          {sent ? (
            <div className="p-6 rounded-xl border border-brand bg-brand/5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="text-brand text-2xl">✓</div>
                <div>
                  <p className="font-semibold">Solicitação pronta para envio!</p>
                  <p className="text-textSub text-xs mt-0.5">
                    Se o aplicativo de e-mail não abriu, copie o resumo abaixo e envie para{' '}
                    <span className="text-brand font-mono">suporte@solonsec.org</span>.
                  </p>
                </div>
              </div>
              <pre className="p-4 rounded-lg border border-border bg-surface text-xs text-textSub font-mono whitespace-pre-wrap overflow-x-auto">
                {summaryText}
              </pre>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={handleCopy}
                  className="px-4 py-2 rounded-lg bg-brand text-bg text-xs font-bold hover:bg-brandDim transition-all">
                  {copied === 'ok' ? '✓ Copiado!' : copied === 'err' ? 'Selecione o texto acima' : 'Copiar resumo'}
                </button>
                <a href={mailtoHref}
                  className="px-4 py-2 rounded-lg border border-brand text-brand text-xs font-mono hover:bg-brand hover:text-bg transition-all">
                  Reabrir e-mail →
                </a>
                <button type="button" onClick={() => setSent(false)}
                  className="px-4 py-2 rounded-lg border border-border text-textSub text-xs hover:border-brand transition-all">
                  Editar solicitação
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-muted font-mono mb-1 block">Nome *</label>
                  <input required maxLength={80} value={form.name}
                    onChange={e => {
                      setFormError('')
                      setForm(f => ({ ...f, name: e.target.value }))
                    }}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-muted focus:outline-none focus:border-brand transition-colors"
                    placeholder="Seu nome" />
                </div>
                <div>
                  <label className="text-xs text-muted font-mono mb-1 block">Email *</label>
                  <input required type="email" maxLength={120} value={form.email}
                    onChange={e => {
                      setFormError('')
                      setForm(f => ({ ...f, email: e.target.value }))
                    }}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-muted focus:outline-none focus:border-brand transition-colors"
                    placeholder="voce@empresa.com" />
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-muted font-mono mb-1 block">Empresa</label>
                  <input maxLength={100} value={form.company}
                    onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-muted focus:outline-none focus:border-brand transition-colors"
                    placeholder="Nome da empresa" />
                </div>
                <div>
                  <label className="text-xs text-muted font-mono mb-1 block">Nº de funcionários</label>
                  <select value={form.employees}
                    onChange={e => setForm(f => ({ ...f, employees: e.target.value }))}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-brand transition-colors">
                    <option value="">Selecionar…</option>
                    <option value="1-20">1–20</option>
                    <option value="21-50">21–50</option>
                    <option value="51-200">51–200</option>
                    <option value="200+">200+</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted font-mono mb-1 block">Plano de interesse</label>
                  <select value={form.plan}
                    onChange={e => setForm(f => ({ ...f, plan: e.target.value as VCISOPlanKey }))}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-brand transition-colors">
                    <option value="vciso-easm">vCISO + EASM Shield (R$3.500/mês)</option>
                    <option value="vciso-essencial">vCISO Essencial (R$3.000/mês)</option>
                    <option value="bundle-lgpd-dpo">Bundle vCISO + LGPD/DPO</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted font-mono mb-1 block">Descreva o desafio ou dúvida * (máx. 900 caracteres)</label>
                <textarea required rows={4} maxLength={900} value={form.message}
                  onChange={e => {
                    setFormError('')
                    setForm(f => ({ ...f, message: e.target.value }))
                  }}
                  className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-muted focus:outline-none focus:border-brand transition-colors resize-none"
                  placeholder="Ex: precisamos de alguém para apresentar um relatório de segurança mensal para nosso conselho e criar nossas políticas de TI…" />
              </div>
              {formError && (
                <p className="text-xs text-red-400 font-mono">{formError}</p>
              )}
              <button type="submit"
                className="w-full py-3 bg-brand text-bg font-bold rounded-lg hover:bg-brandDim transition-all text-sm">
                Enviar solicitação →
              </button>
            </form>
          )}

          <div className="mt-8 pt-8 border-t border-border flex flex-wrap gap-6 text-sm text-textSub">
            <a href="mailto:suporte@solonsec.org" className="hover:text-brand transition-colors">suporte@solonsec.org</a>
            <a href="https://www.linkedin.com/in/solon-barroso-da-silva-28400543/"
               target="_blank" rel="noopener noreferrer" className="hover:text-brand transition-colors">LinkedIn ↗</a>
            <span>Manaus, AM · Brasil · atendimento remoto</span>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-border py-6 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-mono text-sm text-muted">
            solon<span className="text-brand">.sec</span> — Solon Barroso da Silva
          </span>
          <a href="/" className="text-xs text-muted hover:text-brand transition-colors">
            ← Voltar ao portfolio
          </a>
        </div>
      </footer>

    </div>
  )
}
