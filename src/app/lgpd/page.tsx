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

type LgpdServiceKey = '' | 'diagnostico-lgpd' | 'dpo-externo' | 'bundle-easm' | 'duvida'

const SERVICE_LABELS: Record<Exclude<LgpdServiceKey, ''>, string> = {
  'diagnostico-lgpd': 'Projeto de Adequação LGPD (R$2.500 – R$4.000)',
  'dpo-externo': 'DPO Externo — Retainer (R$1.500 – R$2.500/mês)',
  'bundle-easm': 'Bundle LGPD + EASM Starter 3 meses (a partir de R$3.200)',
  duvida: 'Dúvida / Outro',
}

const PRODUCTS: Array<{
  icon: string
  serviceKey: Exclude<LgpdServiceKey, ''>
  title: string
  tag: string
  price: string
  priceNote: string
  timeline: string
  highlight: boolean
  deliverables: string[]
}> = [
  {
    icon: '🔍',
    serviceKey: 'diagnostico-lgpd',
    title: 'Projeto de Adequação LGPD',
    tag: 'entrega única · prazo definido',
    price: 'R$2.500 – R$4.000',
    priceNote: 'conforme tamanho e complexidade da empresa',
    timeline: '4–8 semanas',
    highlight: false,
    deliverables: [
      'Gap assessment LGPD — diagnóstico de conformidade atual',
      'Mapeamento de dados pessoais (RoPA — Record of Processing Activities)',
      'Relatório de lacunas com grau de risco e priorização',
      'Política de Privacidade e Aviso de Cookies adequados à LGPD',
      'Procedimentos para atendimento de direitos dos titulares (DSAR)',
      'Modelo de formulário de consentimento',
      'Plano de resposta a incidentes de dados pessoais (72h ANPD)',
    ],
  },
  {
    icon: '🛡️',
    serviceKey: 'dpo-externo',
    title: 'DPO Externo — Retainer',
    tag: 'recorrente mensal · sem CLT',
    price: 'R$1.500 – R$2.500',
    priceNote: '/mês · conforme volume de demandas',
    timeline: 'início imediato',
    highlight: true,
    deliverables: [
      'Atuação como Encarregado (DPO) perante a ANPD',
      'Ponto de contato oficial para titulares de dados',
      'Atendimento de requisições de titulares (acesso, correção, exclusão)',
      'Resposta a notificações da ANPD',
      'Relatório trimestral de conformidade',
      'Orientação em alterações regulatórias',
      'Canal de privacidade disponível no seu site',
    ],
  },
]

const EASM_HOOK = [
  'Subdomínios e painéis administrativos expostos com dados de cadastro',
  'Formulários sem HTTPS que coletam dados pessoais',
  'Buckets S3/GCS públicos com arquivos de clientes',
  'Portais desativados que ainda processam dados',
  'Shadow IT (sistemas não catalogados que coletam dados)',
]

const FAQS = [
  {
    q: 'Minha empresa é obrigada a ter um DPO?',
    a: 'A LGPD exige que controladores de dados pessoais indiquem um Encarregado (DPO). Na prática, toda empresa que coleta CPF, email, telefone ou qualquer dado de pessoa natural é controladora. O DPO pode ser interno (colaborador) ou externo (terceiro contratado) — a lei não faz distinção.',
  },
  {
    q: 'O projeto de adequação substitui o DPO contínuo?',
    a: 'Não — são complementares. O projeto mapeia e estrutura a conformidade inicial (entrega única). O DPO externo mantém a conformidade ao longo do tempo, atende titulares e responde à ANPD. O recomendado é fazer o projeto primeiro e contratar o retainer DPO em seguida.',
  },
  {
    q: 'A ANPD já está multando empresas brasileiras?',
    a: 'Sim. Desde 2023 a ANPD tem aplicado sanções administrativas. As multas chegam a 2% do faturamento, limitadas a R$50 milhões por infração. Empresas pequenas também estão no radar — especialmente por violações de dados e ausência de DPO indicado.',
  },
  {
    q: 'Por que contratar LGPD com especialista em segurança ofensiva?',
    a: 'A maioria dos consultores LGPD tem perfil jurídico — entregam políticas e processos, mas não sabem o que está tecnicamente exposto. Um especialista em segurança ofensiva mapeia o que está vazando na internet ANTES de fazer o diagnóstico LGPD, o que torna o relatório muito mais preciso e útil.',
  },
  {
    q: 'O relatório serve para auditoria ou certificação?',
    a: 'O diagnóstico LGPD serve como evidência de due diligence para auditorias internas, due diligence de M&A e contratos com parceiros que exigem conformidade. Para certificações formais (ISO 27701), é necessário processo adicional.',
  },
]

export default function LGPDPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [copied, setCopied] = useState<'idle' | 'ok' | 'err'>('idle')
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState<{
    name: string
    email: string
    company: string
    service: LgpdServiceKey
    message: string
  }>({ name: '', email: '', company: '', service: '', message: '' })
  const [sent, setSent] = useState(false)

  const summaryText = useMemo(() => {
    const safeName = sanitizeSingleLine(form.name, 80) || '-'
    const safeCompany = sanitizeSingleLine(form.company, 100) || 'Sem empresa'
    const safeEmail = sanitizeSingleLine(form.email, 120) || '-'
    const safeService = form.service ? safeLookup(SERVICE_LABELS, form.service, 'A definir') : 'A definir'
    const safeMessage = sanitizeMultiline(form.message, 900) || '-'
    return [
      '=== SOLICITAÇÃO LGPD / DPO · SOLON.SEC ===',
      `Nome: ${safeName}`,
      `Empresa: ${safeCompany}`,
      `Email: ${safeEmail}`,
      `Serviço de interesse: ${safeService}`,
      '',
      safeMessage,
    ].join('\n')
  }, [form])

  const mailtoHref = useMemo(() => {
    const safeClient = sanitizeSingleLine(form.company || form.name, 80) || 'Novo Cliente'
    return buildSafeMailto(`[LGPD/DPO] Solicitação de ${safeClient}`, summaryText)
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
      setFormError('Descreva brevemente o contexto ou dúvida.')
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

      <SiteNav current="lgpd" ctaHref="#contato" ctaLabel="Solicitar proposta" />

      {/* ── HERO ── */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]"
             style={{ backgroundImage: 'linear-gradient(#00ff9d 1px,transparent 1px),linear-gradient(90deg,#00ff9d 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
        <div className="relative max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand/30 bg-brand/5 text-brand text-xs font-mono mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
            DPO certificado LGPD + GDPR · 18+ anos em segurança da informação
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight mb-4">
            LGPD & DPO Externo<br />
            <span className="text-brand">Adequação com quem entende de segurança</span>
          </h1>

          <p className="text-textSub text-lg max-w-2xl mb-8 leading-relaxed">
            A maioria das consultorias LGPD entrega políticas — mas não sabe o que está
            tecnicamente exposto. Combinamos mapeamento de dados com análise real da
            superfície de ataque para uma adequação que vai além do papel.
          </p>

          <div className="flex flex-wrap gap-3">
            <a href="#servicos"
               className="px-6 py-3 bg-brand text-bg font-bold rounded-lg hover:bg-brandDim transition-all text-sm">
              Ver serviços e preços →
            </a>
            <a href="#easm"
               className="px-6 py-3 border border-border text-textSub rounded-lg
                          hover:border-brand hover:text-brand transition-all text-sm">
              Por que EASM + LGPD?
            </a>
          </div>

          <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { value: 'DPO', label: 'certificado LGPD + GDPR' },
              { value: 'ISO', label: '27001 · 27005 certificado' },
              { value: 'ANPD', label: 'ponto de contato oficial' },
              { value: '18+', label: 'anos em segurança da informação' },
            ].map(s => (
              <div key={s.label} className="p-4 rounded-lg border border-border bg-surface">
                <div className="text-2xl font-bold text-brand font-mono">{s.value}</div>
                <div className="text-xs text-textSub mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── EASM HOOK ── */}
      <section id="easm" className="py-16 px-6 bg-surface">
        <div className="max-w-5xl mx-auto">
          <p className="text-brand text-xs font-mono mb-2">// o diferencial técnico</p>
          <h2 className="text-2xl font-bold mb-3">Antes de adequar, você precisa saber o que está exposto</h2>
          <p className="text-textSub mb-8 max-w-2xl leading-relaxed">
            O mapeamento de dados pessoais da LGPD começa pela superfície externa da empresa.
            O <span className="text-brand font-semibold">EASM Shield</span> varre automaticamente
            seus domínios e encontra dados pessoais expostos que a maioria das consultorias jurídicas não detecta:
          </p>

          <div className="grid sm:grid-cols-2 gap-3 mb-8">
            {EASM_HOOK.map(item => (
              <div key={item} className="flex gap-3 items-start p-4 rounded-lg border border-border bg-bg">
                <span className="text-critical shrink-0 mt-0.5">⚠</span>
                <span className="text-sm text-textSub">{item}</span>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-xl border border-brand/30 bg-brand/5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                <div className="text-[10px] font-mono text-brand font-bold mb-1">&#127919; BUNDLE RECOMENDADO</div>
                <div className="font-bold mb-1">Diagnóstico LGPD + EASM Starter (3 meses)</div>
                <p className="text-textSub text-sm">
                  Inclua o EASM Shield no diagnóstico e identifique dados pessoais expostos na internet antes de criar o RoPA.
                  O relatório LGPD fica muito mais preciso e completo.
                  <span className="text-brand font-semibold"> A partir de R$3.200 o bundle</span> (economia vs contratação separada).
                </p>
              </div>
              <a href="#contato"
                 onClick={() => {
                   setSent(false)
                   setForm(f => ({ ...f, service: 'bundle-easm' }))
                 }}
                 className="shrink-0 px-5 py-2.5 bg-brand text-bg text-sm font-medium rounded-lg hover:bg-brandDim transition-all text-center">
                Solicitar bundle →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVIÇOS ── */}
      <section id="servicos" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-brand text-xs font-mono mb-2">// serviços e preços</p>
          <h2 className="text-3xl font-bold mb-3">Dois produtos, um objetivo</h2>
          <p className="text-textSub mb-10 max-w-xl">
            O projeto estrutura sua conformidade. O retainer DPO a mantém. O recomendado é contratar os dois em sequência.
          </p>

          <div className="grid sm:grid-cols-2 gap-6">
            {PRODUCTS.map(p => (
              <div key={p.title}
                   className={`p-6 rounded-xl border flex flex-col
                     ${p.highlight ? 'border-brand/50 bg-brand/5' : 'border-border bg-surface'}`}>
                {p.highlight && (
                  <div className="text-[10px] font-mono text-brand font-bold mb-3">★ RECORRENTE</div>
                )}
                <div className="text-2xl mb-2">{p.icon}</div>
                <h3 className="text-lg font-bold mb-1">{p.title}</h3>
                <p className="text-[10px] font-mono text-textSub uppercase tracking-wider mb-3">{p.tag}</p>
                <div className="text-2xl font-bold text-brand font-mono mb-0.5">{p.price}</div>
                <div className="text-xs text-textSub mb-1">{p.priceNote}</div>
                <div className="text-xs font-mono text-brand mb-5">⏱ {p.timeline}</div>
                <ul className="space-y-2 mb-6 flex-1">
                  {p.deliverables.map(d => (
                    <li key={d} className="flex gap-2 text-sm text-textSub">
                      <span className="text-brand shrink-0">✓</span>{d}
                    </li>
                  ))}
                </ul>
                <a href="#contato"
                   onClick={() => {
                     setSent(false)
                     setForm(f => ({ ...f, service: p.serviceKey }))
                   }}
                   className={`block text-center py-2.5 rounded-lg text-sm font-medium transition-all
                     ${p.highlight
                       ? 'bg-brand text-bg hover:bg-brandDim'
                       : 'border border-border text-textSub hover:border-brand hover:text-brand'}`}>
                  Solicitar proposta →
                </a>
              </div>
            ))}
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
            Resposta em até 24h. Se quiser, já informe se prefere o projeto, o retainer DPO ou o bundle com EASM.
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
                  Editar mensagem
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
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-muted font-mono mb-1 block">Empresa</label>
                  <input maxLength={100} value={form.company}
                    onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-muted focus:outline-none focus:border-brand transition-colors"
                    placeholder="Nome da empresa" />
                </div>
                <div>
                  <label className="text-xs text-muted font-mono mb-1 block">Serviço de interesse</label>
                  <select value={form.service}
                    onChange={e => setForm(f => ({ ...f, service: e.target.value as LgpdServiceKey }))}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-brand transition-colors">
                    <option value="">Selecionar…</option>
                    <option value="diagnostico-lgpd">Projeto de Adequação LGPD</option>
                    <option value="dpo-externo">DPO Externo — Retainer</option>
                    <option value="bundle-easm">Bundle LGPD + EASM (a partir de R$3.200)</option>
                    <option value="duvida">Dúvida / Outro</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted font-mono mb-1 block">Contexto ou dúvida * (máx. 900 caracteres)</label>
                <textarea required rows={4} maxLength={900} value={form.message}
                  onChange={e => {
                    setFormError('')
                    setForm(f => ({ ...f, message: e.target.value }))
                  }}
                  className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-muted focus:outline-none focus:border-brand transition-colors resize-none"
                  placeholder="Ex: somos uma fintech com ~5.000 clientes, nunca fizemos diagnóstico LGPD, precisamos de DPO para responder à ANPD…" />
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
