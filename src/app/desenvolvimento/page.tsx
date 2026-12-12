'use client'

import { useMemo, useState } from 'react'

type PackageKey = 'mvp-enxuto' | 'saas-web-api' | 'produto-complexo'
type PlatformBand = 'web_only' | 'web_api_admin' | 'mobile_plus_api'
type ScopeSizeBand = 'mvp' | 'saas' | 'enterprise'
type DataClassBand = 'basic' | 'pii_docs' | 'sensitive_regulated'
type AuthModelBand = 'simple' | 'multi_role' | 'multi_tenant_sso'
type IntegrationBand = 'none' | 'webhooks_crm' | 'payment_checkout' | 'split_wallet_ai'
type HostingBand = 'client_vps' | 'client_cloud' | 'needs_setup'
type PostDeployBand = 'predeploy_only' | 'continuous_easm' | 'continuous_annual'
type UrgencyBand = 'standard' | 'accelerated'

interface BuildScopeFormState {
  name: string
  email: string
  company: string
  projectName: string
  selectedPackage: PackageKey
  platform: PlatformBand
  scopeSize: ScopeSizeBand
  dataClass: DataClassBand
  authModel: AuthModelBand
  integrations: IntegrationBand
  hosting: HostingBand
  postDeploy: PostDeployBand
  urgency: UrgencyBand
  appIdea: string
  apisPlanned: string
}

const CONTROL_AND_BIDI_RE = /[\u0000-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g
const MULTILINE_CONTROL_AND_BIDI_RE = /[\u0000-\u0009\u000B-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g
const EMAIL_BASIC_RE = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/

function sanitizeSingleLine(value: string, maxLen: number): string {
  return value.replace(CONTROL_AND_BIDI_RE, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen)
}

function sanitizeMultiline(value: string, maxLen: number): string {
  return value.replace(/\r\n?/g, '\n').replace(MULTILINE_CONTROL_AND_BIDI_RE, '').trim().slice(0, maxLen)
}

function safeLookup<T extends string>(map: Record<T, string>, key: string, fallback: string): string {
  return Object.prototype.hasOwnProperty.call(map, key) ? map[key as T] : fallback
}

function validateEmailInput(raw: string): { ok: boolean; normalized: string; error?: string } {
  const cleaned = sanitizeSingleLine(raw, 120)
  if (!cleaned) {
    return { ok: false, normalized: '', error: 'Informe um e-mail corporativo válido.' }
  }
  if (!EMAIL_BASIC_RE.test(cleaned)) {
    return { ok: false, normalized: cleaned, error: 'Formato de e-mail inválido.' }
  }
  return { ok: true, normalized: cleaned }
}

const PACKAGES: Array<{
  key: PackageKey
  icon: string
  tag: string
  title: string
  price: string
  priceNote: string
  timeline: string
  desc: string
  features: string[]
  highlight: boolean
}> = [
  {
    key: 'mvp-enxuto',
    icon: '🚀',
    tag: 'MVP Enxuto · Web + API simples',
    title: 'MVP Seguro de Entrada',
    price: 'R$4.500 – R$8.000',
    priceNote: '40% entrada · 30% homologação · 30% pós-pentest',
    timeline: '2–3 semanas',
    desc: 'Para validar uma ideia com base técnica limpa e segura: 1 aplicação web + API enxuta (até 8 módulos/endpoints), sem pagamentos complexos ou app mobile.',
    features: [
      'Arquitetura segura, validação de entrada e hardening inicial',
      'Até 8 telas/endpoints principais e 1–2 perfis simples',
      '1 rodada de Pentest Pré-Deploy inclusa antes do Go-Live',
      'Deploy assistido na VPS/Cloud do próprio cliente',
      'Garantia de 30 dias para correções do escopo entregue',
    ],
    highlight: false,
  },
  {
    key: 'saas-web-api',
    icon: '🛡️',
    tag: 'MAIS PROCURADO · SaaS B2B / Web + API',
    title: 'Aplicação SaaS / Portal Completo',
    price: 'R$10.000 – R$22.000',
    priceNote: '40% entrada · Pentest Web/API Pré-Deploy incluso',
    timeline: '4–8 semanas',
    desc: 'Sistema completo com múltiplos perfis, controle de acesso BOLA/IDOR, uploads seguros, webhooks e opção de gateway de checkout ou dados pessoais (LGPD).',
    features: [
      'Web App + API REST/GraphQL + Painel Administrativo',
      'Multi-tenant / 2–3 perfis com autorização rigorosa por objeto',
      'Integração com CRM/ERP, webhooks ou checkout simples',
      '1 rodada de Pentest Pré-Deploy Porte M inclusa + relatório',
      'Pronto para plugar no Programa de Segurança Contínua (EASM)',
    ],
    highlight: true,
  },
  {
    key: 'produto-complexo',
    icon: '📱',
    tag: 'Enterprise · Web + Mobile / Fintech / IA',
    title: 'Produto Complexo & Regulado',
    price: 'A partir de R$25.000',
    priceNote: '40% entrada · escopo fechado por marcos após arquitetura',
    timeline: '8+ semanas',
    desc: 'Para produtos com App Mobile (iOS/Android), split de pagamento/carteira/PIX, agentes de IA/LLM ou dados sensíveis LGPD (saúde, biometria, financeiro).',
    features: [
      'Web + App Mobile (iOS/Android) + múltiplas APIs',
      'Controles anti-fraude, idempotência de webhooks e trilhas de auditoria',
      '1 rodada de Pentest Pré-Deploy Porte G inclusa antes da loja/produção',
      'Setup CI/CD DevSecOps na conta cloud do cliente',
      'Recomendado combinar com Programa Anual (EASM + 2× Pentests)',
    ],
    highlight: false,
  },
]

const SAFEGUARDS = [
  {
    title: 'Pagamento em marcos (40 / 30 / 30)',
    desc: '40% na aprovação para iniciar arquitetura e código, 30% na entrega funcional em homologação e 30% após o Pentest Pré-Deploy e Go-Live.',
  },
  {
    title: 'Infraestrutura sempre em seu nome',
    desc: 'VPS, AWS/GCP/Azure, domínio, Cloudflare, contas de gateway e lojas Mobile ficam no CNPJ/cartão do cliente. Fazemos o setup com acesso autorizado.',
  },
  {
    title: 'Escopo fechado, zero surpresa',
    desc: 'Telas, APIs, tipos de dados e integrações são congelados no pré-escopo antes do kickoff. Novas features após o início entram como aditivo.',
  },
]

const LABELS = {
  selectedPackage: {
    'mvp-enxuto': 'MVP Seguro de Entrada',
    'saas-web-api': 'Aplicação SaaS / Portal Completo',
    'produto-complexo': 'Produto Complexo & Regulado',
  } satisfies Record<PackageKey, string>,
  platform: {
    web_only: 'Web App + API enxuta',
    web_api_admin: 'Web App + API REST/GraphQL + Painel Admin',
    mobile_plus_api: 'App Mobile (iOS/Android) + Web/API',
  } satisfies Record<PlatformBand, string>,
  scopeSize: {
    mvp: 'Enxuto (até 8 módulos/endpoints principais)',
    saas: 'Intermediário (9 a 25 módulos/endpoints)',
    enterprise: 'Amplo (25+ módulos, microserviços ou alto fluxo)',
  } satisfies Record<ScopeSizeBand, string>,
  dataClass: {
    basic: 'Dados cadastrais simples (sem docs ou dados sensíveis)',
    pii_docs: 'PII completa (CPF/CNPJ, endereço, uploads/documentos)',
    sensitive_regulated: 'Dados sensíveis LGPD (saúde, biometria, financeiro, menores)',
  } satisfies Record<DataClassBand, string>,
  authModel: {
    simple: 'Pública ou 1–2 perfis simples',
    multi_role: '2–3 perfis / painel admin + controle por objeto',
    multi_tenant_sso: 'Multi-tenant isolado + SSO/OAuth/MFA',
  } satisfies Record<AuthModelBand, string>,
  integrations: {
    none: 'Sem pagamentos ou integrações externas complexas',
    webhooks_crm: 'Webhooks, e-mail, WhatsApp, CRM/ERP simples',
    payment_checkout: 'Gateway de pagamento simples (Stripe/Asaas/Mercado Pago/PIX)',
    split_wallet_ai: 'Split financeiro, carteira/PIX D+0 ou Agentes IA/LLM',
  } satisfies Record<IntegrationBand, string>,
  hosting: {
    client_vps: 'VPS / servidor já contratado pelo cliente',
    client_cloud: 'AWS / GCP / Azure / Cloudflare em conta do cliente',
    needs_setup: 'Precisa recomendação + setup completo (na conta do cliente)',
  } satisfies Record<HostingBand, string>,
  postDeploy: {
    predeploy_only: 'Somente 1× Pentest Pré-Deploy (incluso no pacote)',
    continuous_easm: 'Pentest Pré-Deploy + EASM Shield Growth contínuo pós-launch',
    continuous_annual: 'Pentest Pré-Deploy + Programa Anual (EASM Growth + 2× Pentests)',
  } satisfies Record<PostDeployBand, string>,
  urgency: {
    standard: 'Cronograma padrão',
    accelerated: 'Entrega acelerada / prioridade dedicada (+20%)',
  } satisfies Record<UrgencyBand, string>,
} as const

function computeBuildEstimate(form: BuildScopeFormState) {
  let tier: 'MVP' | 'SAAS' | 'COMPLEX' = 'MVP'

  if (
    form.platform === 'mobile_plus_api' ||
    form.scopeSize === 'enterprise' ||
    form.dataClass === 'sensitive_regulated' ||
    form.authModel === 'multi_tenant_sso' ||
    form.integrations === 'split_wallet_ai'
  ) {
    tier = 'COMPLEX'
  } else if (
    form.platform === 'web_api_admin' ||
    form.scopeSize === 'saas' ||
    form.dataClass === 'pii_docs' ||
    form.authModel === 'multi_role' ||
    form.integrations === 'webhooks_crm' ||
    form.integrations === 'payment_checkout'
  ) {
    tier = 'SAAS'
  }

  let minPrice = tier === 'MVP' ? 4500 : tier === 'SAAS' ? 10000 : 25000
  let maxPrice = tier === 'MVP' ? 8000 : tier === 'SAAS' ? 16000 : 42000
  let minWeeks = tier === 'MVP' ? 2 : tier === 'SAAS' ? 4 : 8
  let maxWeeks = tier === 'MVP' ? 3 : tier === 'SAAS' ? 8 : 14

  if (tier === 'SAAS') {
    if (form.integrations === 'payment_checkout') {
      minPrice += 2500
      maxPrice += 4000
      minWeeks += 1
      maxWeeks += 1
    } else if (form.integrations === 'webhooks_crm') {
      minPrice += 1000
      maxPrice += 2000
    }
    if (form.dataClass === 'pii_docs') {
      minPrice += 1000
      maxPrice += 2000
    }
  } else if (tier === 'COMPLEX') {
    if (form.platform === 'mobile_plus_api' && form.integrations === 'split_wallet_ai') {
      minPrice += 7000
      maxPrice += 14000
      minWeeks += 2
      maxWeeks += 4
    } else if (form.platform === 'mobile_plus_api' || form.integrations === 'split_wallet_ai') {
      minPrice += 3000
      maxPrice += 6000
      minWeeks += 1
      maxWeeks += 2
    }
  }

  if (form.hosting === 'needs_setup') {
    minPrice += 1000
    maxPrice += 2000
  }

  if (form.urgency === 'accelerated') {
    minPrice = Math.round((minPrice * 1.2) / 100) * 100
    maxPrice = Math.round((maxPrice * 1.2) / 100) * 100
    minWeeks = Math.max(2, minWeeks - 1)
    maxWeeks = Math.max(3, maxWeeks - 1)
  }

  const entry40Min = Math.round(minPrice * 0.4)
  const entry40Max = Math.round(maxPrice * 0.4)

  const alerts: string[] = []
  let upgradedFromMvp = false

  if (form.selectedPackage === 'mvp-enxuto' && tier !== 'MVP') {
    upgradedFromMvp = true
    alerts.push(
      `Filtro anti-subdimensionamento: requisitos marcados (mobile, gateway/integrações, multi-tenant ou dados sensíveis) excedem o MVP Enxuto e foram reenquadrados para faixa ${tier === 'SAAS' ? 'SaaS / Portal' : 'Produto Complexo'}.`
    )
  }

  if (tier === 'MVP') {
    alerts.push('Inclui arquitetura segura, código validado e 1 rodada de Pentest Pré-Deploy (Porte P) antes de publicar.')
  } else if (tier === 'SAAS') {
    alerts.push('Inclui desenvolvimento Web/API seguro + 1 rodada de Pentest Pré-Deploy Porte M (BOLA/IDOR, auth e integrações) + relatório.')
  } else {
    alerts.push('Projeto complexo: requer revisão arquitetural prévia antes da proposta final; inclui Pentest Pré-Deploy Porte G antes do Go-Live.')
  }

  if (form.integrations === 'payment_checkout' || form.integrations === 'split_wallet_ai') {
    alerts.push('Pagamentos/PIX/split exigem validação de webhooks, idempotência e proteção contra race conditions; contas de gateway ficam no CNPJ do cliente.')
  }

  if (form.hosting === 'needs_setup') {
    alerts.push('Inclui dimensionamento e hardening inicial de VPS/Cloud + Cloudflare (assinaturas pagas direto na conta do cliente).')
  }

  let continuousAddonNote = 'Apenas 1× Pentest Pré-Deploy incluso (sem recorrência pós-launch)'
  if (form.postDeploy === 'continuous_easm') {
    continuousAddonNote = '+ EASM Shield Growth contínuo (R$998/mês após Go-Live para monitorar exposição 24/7)'
    alerts.push('Pós-deploy: inclui contratação recomendada do EASM Shield Growth (R$998/mês) para monitoramento contínuo após lançamento.')
  } else if (form.postDeploy === 'continuous_annual') {
    continuousAddonNote = '+ Programa Anual de Segurança (R$19.900/ano após Go-Live: EASM Growth 12m + 2× Pentests anuais)'
    alerts.push('Pós-deploy: inclui Programa Anual de Segurança (R$19.900/ano) para cobertura contínua + 2 ciclos de pentest no ano.')
  }

  alerts.push(`Condição comercial obrigatória: 40% na aprovação (R$${entry40Min.toLocaleString('pt-BR')}–R$${entry40Max.toLocaleString('pt-BR')}), 30% em homologação e 30% pós-pentest pré-deploy.`)

  return {
    tier,
    upgradedFromMvp,
    minPrice,
    maxPrice,
    entry40Min,
    entry40Max,
    minWeeks,
    maxWeeks,
    continuousAddonNote,
    recommendedLabel:
      tier === 'MVP'
        ? 'MVP Seguro de Entrada + Pentest Pré-Deploy'
        : tier === 'SAAS'
          ? 'Aplicação SaaS / Portal Completo + Pentest Pré-Deploy Porte M'
          : 'Produto Complexo / Regulado + Pentest Pré-Deploy Porte G',
    alerts,
  }
}

export default function DesenvolvimentoPage() {
  const [copied, setCopied] = useState<'idle' | 'ok' | 'err'>('idle')
  const [formError, setFormError] = useState('')
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState<BuildScopeFormState>({
    name: '',
    email: '',
    company: '',
    projectName: '',
    selectedPackage: 'saas-web-api',
    platform: 'web_api_admin',
    scopeSize: 'saas',
    dataClass: 'pii_docs',
    authModel: 'multi_role',
    integrations: 'webhooks_crm',
    hosting: 'client_cloud',
    postDeploy: 'predeploy_only',
    urgency: 'standard',
    appIdea: '',
    apisPlanned: '',
  })

  const estimate = useMemo(() => computeBuildEstimate(form), [form])

  const formattedSummary = useMemo(() => {
    const safeName = sanitizeSingleLine(form.name, 80) || '-'
    const safeCompany = sanitizeSingleLine(form.company, 100) || 'Sem empresa'
    const safeEmail = sanitizeSingleLine(form.email, 120) || '-'
    const safeProject = sanitizeSingleLine(form.projectName, 140) || 'A definir'
    const safeIdea = sanitizeMultiline(form.appIdea, 900) || '-'
    const safeApis = sanitizeMultiline(form.apisPlanned, 600) || '(a detalhar no kickoff)'

    const lines = [
      `=== PRÉ-ESCOPO DESENVOLVIMENTO SEGURO · SOLON.SEC ===`,
      `Cliente: ${safeName} (${safeCompany})`,
      `Email: ${safeEmail}`,
      `Projeto / Domínio: ${safeProject}`,
      `Pacote selecionado: ${safeLookup(LABELS.selectedPackage, form.selectedPackage, estimate.recommendedLabel)}`,
      ``,
      `--- Especificação Técnica & Risco ---`,
      `• Plataformas: ${safeLookup(LABELS.platform, form.platform, '-')}`,
      `• Porte funcional: ${safeLookup(LABELS.scopeSize, form.scopeSize, '-')}`,
      `• Dados armazenados (LGPD): ${safeLookup(LABELS.dataClass, form.dataClass, '-')}`,
      `• Autenticação e perfis: ${safeLookup(LABELS.authModel, form.authModel, '-')}`,
      `• Pagamentos & integrações: ${safeLookup(LABELS.integrations, form.integrations, '-')}`,
      `• Hospedagem / Infraestrutura: ${safeLookup(LABELS.hosting, form.hosting, '-')}`,
      `• Segurança pós-deploy: ${safeLookup(LABELS.postDeploy, form.postDeploy, '-')}`,
      `• Prazo / Urgência: ${safeLookup(LABELS.urgency, form.urgency, '-')}`,
      ``,
      `--- Estimativa & Condição Comercial ---`,
      `• Enquadramento: ${estimate.recommendedLabel}`,
      `• Investimento estimado (build + Pentest Pré-Deploy): R$${estimate.minPrice.toLocaleString('pt-BR')} – R$${estimate.maxPrice.toLocaleString('pt-BR')}`,
      `• Entrada mínima obrigatória (40% kickoff): R$${estimate.entry40Min.toLocaleString('pt-BR')} – R$${estimate.entry40Max.toLocaleString('pt-BR')}`,
      `• Saldo restante: 30% entrega em homologação + 30% pós-pentest e Go-Live`,
      `• Prazo estimado: ${estimate.minWeeks}–${estimate.maxWeeks} semanas`,
      `• Segurança contínua: ${estimate.continuousAddonNote}`,
      `• Observações para revisão:`,
      ...estimate.alerts.map(a => `  - ${a}`),
      ``,
      `--- Ideia da Aplicação e Fluxos Principais ---`,
      safeIdea,
      ``,
      `--- APIs, Relatórios e Integrações Previstas ---`,
      safeApis,
    ]
    return lines.join('\n')
  }, [form, estimate])

  const mailtoHref = useMemo(() => {
    const safeClient = sanitizeSingleLine(form.company || form.name, 80) || 'Novo Projeto'
    const subject = encodeURIComponent(`[Build Seguro · ${estimate.tier}] Pré-escopo de ${safeClient}`)
    const prefix = `mailto:suporte@solonsec.org?subject=${subject}&body=`
    const encodedBody = encodeURIComponent(formattedSummary)
    if (prefix.length + encodedBody.length <= 1900) {
      return prefix + encodedBody
    }
    const compactText =
      formattedSummary.slice(0, 700) +
      '\n\n[Resumo completo exibido na página — copie e cole caso o texto tenha sido truncado]'
    return prefix + encodeURIComponent(compactText)
  }, [estimate.tier, form.company, form.name, formattedSummary])

  const handleSelectPackage = (pkg: PackageKey) => {
    setForm(prev => {
      if (pkg === 'mvp-enxuto') {
        return {
          ...prev,
          selectedPackage: pkg,
          platform: 'web_only',
          scopeSize: 'mvp',
          dataClass: 'basic',
          authModel: 'simple',
          integrations: 'none',
          urgency: 'standard',
        }
      }
      if (pkg === 'saas-web-api') {
        return {
          ...prev,
          selectedPackage: pkg,
          platform: 'web_api_admin',
          scopeSize: 'saas',
          dataClass: 'pii_docs',
          authModel: 'multi_role',
          integrations: 'webhooks_crm',
        }
      }
      return {
        ...prev,
        selectedPackage: pkg,
        platform: 'mobile_plus_api',
        scopeSize: 'enterprise',
        dataClass: 'sensitive_regulated',
        authModel: 'multi_tenant_sso',
        integrations: 'split_wallet_ai',
      }
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = sanitizeSingleLine(form.name, 80)
    if (cleanName.length < 2) {
      setFormError('Informe seu nome completo ou identificação válida.')
      return
    }
    const emailCheck = validateEmailInput(form.email)
    if (!emailCheck.ok) {
      setFormError(emailCheck.error || 'E-mail inválido.')
      return
    }
    const cleanIdea = sanitizeMultiline(form.appIdea, 900)
    if (cleanIdea.length < 15) {
      setFormError('Descreva a ideia da aplicação e os principais fluxos (mín. 15 caracteres) para dimensionar o escopo.')
      return
    }
    setFormError('')
    setForm(prev => ({
      ...prev,
      name: cleanName,
      email: emailCheck.normalized,
      projectName: sanitizeSingleLine(prev.projectName, 140),
      appIdea: cleanIdea,
      apisPlanned: sanitizeMultiline(prev.apisPlanned, 600),
    }))
    window.location.href = mailtoHref
    setSent(true)
  }

  const handleCopySummary = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        setCopied('err')
        return
      }
      await navigator.clipboard.writeText(formattedSummary)
      setCopied('ok')
      setTimeout(() => setCopied('idle'), 2500)
    } catch {
      setCopied('err')
    }
  }

  return (
    <div className="min-h-screen bg-bg text-text">

      {/* ── NAV ── */}
      <nav className="fixed top-0 w-full z-50 border-b border-border bg-bg/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <a href="/" className="font-mono text-brand font-bold tracking-tight hover:opacity-80 transition-opacity">
            solon<span className="text-textSub">.sec</span>
          </a>
          <div className="hidden sm:flex items-center gap-6 text-sm text-textSub">
            <a href="/" className="hover:text-brand transition-colors">← Início</a>
            <a href="/pentest" className="hover:text-brand transition-colors">Pentest</a>
            <a href="#pacotes" className="hover:text-brand transition-colors">Faixas</a>
            <a href="#regras" className="hover:text-brand transition-colors">Regras & 40%</a>
            <a href="#escopo"
               className="px-4 py-1.5 rounded border border-brand text-brand text-xs font-mono
                          hover:bg-brand hover:text-bg transition-all">
              Dimensionar projeto
            </a>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]"
             style={{ backgroundImage: 'linear-gradient(#00ff9d 1px,transparent 1px),linear-gradient(90deg,#00ff9d 1px,transparent 1px)', backgroundSize: '40px 40px' }} />

        <div className="relative max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand/30 bg-brand/5 text-brand text-xs font-mono mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
            Secure-by-Design · Engenharia assistida por IA + curadoria AppSec (5 CVEs)
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight mb-4">
            Desenvolvimento Seguro<br />
            <span className="text-brand">Web, API &amp; Mobile</span>
          </h1>

          <p className="text-textSub text-lg max-w-2xl mb-8 leading-relaxed">
            Tiramos sua aplicação do papel já blindada contra falhas críticas (BOLA/IDOR, injeção, exposição de dados LGPD e fraudes em pagamento).
            Todo projeto sai com <span className="text-brand font-semibold">1 rodada de Pentest Pré-Deploy inclusa</span> e opção de monitoramento contínuo após o lançamento.
          </p>

          <div className="flex flex-wrap gap-3">
            <a href="#escopo"
               className="px-6 py-3 bg-brand text-bg font-bold rounded-lg hover:bg-brandDim transition-all text-sm">
              Descrever aplicação e estimar →
            </a>
            <a href="#pacotes"
               className="px-6 py-3 border border-border text-textSub rounded-lg hover:border-brand hover:text-brand transition-all text-sm">
              Ver faixas e prazos
            </a>
          </div>

          <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { value: '1×', label: 'Pentest Pré-Deploy incluso' },
              { value: '40%', label: 'entrada no kickoff (40/30/30)' },
              { value: 'LGPD', label: 'privacidade desde o design' },
              { value: '24/7', label: 'upgrade EASM contínuo' },
            ].map(s => (
              <div key={s.label} className="p-4 rounded-lg border border-border bg-surface">
                <div className="text-2xl font-bold text-brand font-mono">{s.value}</div>
                <div className="text-xs text-textSub mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PACKAGES ── */}
      <section id="pacotes" className="py-20 px-6 bg-surface">
        <div className="max-w-5xl mx-auto">
          <p className="text-brand text-xs font-mono mb-2">// arquitetura + código + pentest</p>
          <h2 className="text-3xl font-bold mb-3">Escolha o porte da aplicação</h2>
          <p className="text-textSub mb-10 max-w-2xl">
            Faixas dimensionadas conforme plataformas, sensibilidade de dados, pagamentos e integrações. O formulário abaixo aplica filtros automáticos para evitar subdimensionamento.
          </p>

          <div className="grid sm:grid-cols-3 gap-6">
            {PACKAGES.map(pkg => (
              <div key={pkg.key}
                   className={`p-6 rounded-xl border flex flex-col
                     ${pkg.highlight ? 'border-brand/50 bg-brand/5' : 'border-border bg-bg'}`}>
                <div className="text-xl mb-1">{pkg.icon}</div>
                <h3 className="text-lg font-bold mb-1">{pkg.title}</h3>
                <p className="text-[10px] font-mono text-textSub mb-3 uppercase tracking-wider">{pkg.tag}</p>
                <div className="text-xl font-bold text-brand font-mono mb-0.5">{pkg.price}</div>
                <div className="text-[11px] text-textSub mb-1">{pkg.priceNote}</div>
                <div className="text-xs font-mono text-brand mb-4">⏱ {pkg.timeline}</div>
                <p className="text-xs text-textSub leading-relaxed mb-4">{pkg.desc}</p>
                <ul className="space-y-1.5 mb-5 flex-1">
                  {pkg.features.map(f => (
                    <li key={f} className="flex gap-2 text-xs text-textSub">
                      <span className="text-brand shrink-0">✓</span>{f}
                    </li>
                  ))}
                </ul>
                <a href="#escopo"
                   onClick={() => handleSelectPackage(pkg.key)}
                   className={`block text-center py-2.5 rounded-lg text-xs font-medium transition-all
                     ${pkg.highlight
                       ? 'bg-brand text-bg hover:bg-brandDim'
                       : 'border border-border text-textSub hover:border-brand hover:text-brand'}`}>
                  Selecionar e estimar →
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SAFEGUARDS & COMMERCIAL TERMS ── */}
      <section id="regras" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-brand text-xs font-mono mb-2">// governança comercial &amp; técnica</p>
          <h2 className="text-3xl font-bold mb-10">Como trabalhamos sem surpresas</h2>

          <div className="grid sm:grid-cols-3 gap-6">
            {SAFEGUARDS.map(item => (
              <div key={item.title} className="p-6 rounded-xl border border-border bg-surface">
                <h3 className="font-bold mb-2 text-brand">{item.title}</h3>
                <p className="text-textSub text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ANTI-BUXA SCOPING FORM ── */}
      <section id="escopo" className="py-20 px-6 bg-surface">
        <div className="max-w-3xl mx-auto">
          <p className="text-brand text-xs font-mono mb-2">// pré-escopo obrigatório &amp; calculadora</p>
          <h2 className="text-3xl font-bold mb-3">Descreva sua aplicação e estime o investimento</h2>
          <p className="text-textSub mb-8">
            Detalhe ideia, dados armazenados, APIs e hospedagem. O sistema calcula a faixa realista com Pentest Pré-Deploy incluso e a entrada de 40% para avaliação arquitetural.
          </p>

          {sent ? (
            <div className="p-6 rounded-xl border border-brand bg-bg space-y-4">
              <div className="flex items-center gap-3">
                <div className="text-brand text-2xl">✓</div>
                <div>
                  <p className="font-semibold">Pré-escopo gerado e pronto para envio!</p>
                  <p className="text-textSub text-xs mt-0.5">
                    Se o seu cliente de e-mail não abriu automaticamente, copie o bloco abaixo e envie para{' '}
                    <span className="text-brand font-mono">suporte@solonsec.org</span>.
                  </p>
                </div>
              </div>

              <pre className="p-4 rounded-lg border border-border bg-surface text-xs text-textSub font-mono whitespace-pre-wrap overflow-x-auto">
                {formattedSummary}
              </pre>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="px-4 py-2 rounded-lg bg-brand text-bg text-xs font-bold hover:bg-brandDim transition-all">
                  {copied === 'ok'
                    ? '✓ Resumo copiado!'
                    : copied === 'err'
                      ? 'Selecione o texto acima para copiar'
                      : 'Copiar pré-escopo'}
                </button>
                <a
                  href={mailtoHref}
                  className="px-4 py-2 rounded-lg border border-brand text-brand text-xs font-mono hover:bg-brand hover:text-bg transition-all">
                  Reabrir cliente de e-mail →
                </a>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="px-4 py-2 rounded-lg border border-border text-textSub text-xs hover:border-brand transition-all">
                  Ajustar parâmetros
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-muted font-mono mb-1 block">Nome *</label>
                  <input required maxLength={80}
                    value={form.name}
                    onChange={e => {
                      setFormError('')
                      setForm(f => ({ ...f, name: e.target.value }))
                    }}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-muted focus:outline-none focus:border-brand transition-colors"
                    placeholder="Seu nome" />
                </div>
                <div>
                  <label className="text-xs text-muted font-mono mb-1 block">Email corporativo *</label>
                  <input required type="email" maxLength={120}
                    value={form.email}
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
                  <input maxLength={100}
                    value={form.company}
                    onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-muted focus:outline-none focus:border-brand transition-colors"
                    placeholder="Nome da empresa" />
                </div>
                <div>
                  <label className="text-xs text-muted font-mono mb-1 block">Nome do projeto ou domínio previsto</label>
                  <input maxLength={140}
                    value={form.projectName}
                    onChange={e => setForm(f => ({ ...f, projectName: e.target.value }))}
                    className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-muted focus:outline-none focus:border-brand transition-colors"
                    placeholder="Ex: Portal Clientes / app.empresa.com.br" />
                </div>
              </div>

              <div>
                <label className="text-xs text-muted font-mono mb-1 block">Pacote de referência</label>
                <select
                  value={form.selectedPackage}
                  onChange={e => handleSelectPackage(e.target.value as PackageKey)}
                  className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-brand transition-colors">
                  <option value="mvp-enxuto">MVP Seguro de Entrada (R$4.500 – R$8.000)</option>
                  <option value="saas-web-api">Aplicação SaaS / Portal Completo (R$10.000 – R$22.000)</option>
                  <option value="produto-complexo">Produto Complexo &amp; Regulado (A partir de R$25.000)</option>
                </select>
              </div>

              {/* ── FILTROS ANTI-SUBDIMENSIONAMENTO ── */}
              <div className="p-5 rounded-xl border border-border bg-bg space-y-4">
                <div className="text-xs font-mono text-brand">// filtros técnicos, dados LGPD, integrações &amp; pós-deploy</div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted font-mono mb-1 block">1. Plataformas</label>
                    <select
                      value={form.platform}
                      onChange={e => setForm(f => ({ ...f, platform: e.target.value as PlatformBand }))}
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:border-brand">
                      <option value="web_only">Web App + API enxuta</option>
                      <option value="web_api_admin">Web App + API REST/GraphQL + Painel Admin</option>
                      <option value="mobile_plus_api">App Mobile (iOS/Android) + Web/API</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-muted font-mono mb-1 block">2. Porte funcional</label>
                    <select
                      value={form.scopeSize}
                      onChange={e => setForm(f => ({ ...f, scopeSize: e.target.value as ScopeSizeBand }))}
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:border-brand">
                      <option value="mvp">Enxuto (até 8 módulos/endpoints)</option>
                      <option value="saas">Intermediário (9 a 25 módulos/endpoints)</option>
                      <option value="enterprise">Amplo (25+ módulos / microserviços)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-muted font-mono mb-1 block">3. Dados armazenados (LGPD)</label>
                    <select
                      value={form.dataClass}
                      onChange={e => setForm(f => ({ ...f, dataClass: e.target.value as DataClassBand }))}
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:border-brand">
                      <option value="basic">Cadastrais simples (nome, e-mail)</option>
                      <option value="pii_docs">PII completa (CPF/CNPJ, docs/uploads)</option>
                      <option value="sensitive_regulated">Dados sensíveis (saúde, biometria, financeiro)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-muted font-mono mb-1 block">4. Autenticação &amp; perfis</label>
                    <select
                      value={form.authModel}
                      onChange={e => setForm(f => ({ ...f, authModel: e.target.value as AuthModelBand }))}
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:border-brand">
                      <option value="simple">Pública ou 1–2 perfis simples</option>
                      <option value="multi_role">2–3 perfis / admin + controle de objeto</option>
                      <option value="multi_tenant_sso">Multi-tenant isolado + SSO/OAuth/MFA</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-muted font-mono mb-1 block">5. Pagamentos &amp; integrações</label>
                    <select
                      value={form.integrations}
                      onChange={e => setForm(f => ({ ...f, integrations: e.target.value as IntegrationBand }))}
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:border-brand">
                      <option value="none">Sem pagamentos ou APIs complexas</option>
                      <option value="webhooks_crm">Webhooks, WhatsApp, CRM/ERP simples</option>
                      <option value="payment_checkout">Gateway de pagamento (Stripe/Asaas/PIX)</option>
                      <option value="split_wallet_ai">Split financeiro / carteira / IA &amp; LLM</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-muted font-mono mb-1 block">6. Onde vai hospedar</label>
                    <select
                      value={form.hosting}
                      onChange={e => setForm(f => ({ ...f, hosting: e.target.value as HostingBand }))}
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:border-brand">
                      <option value="client_vps">Já tenho VPS / servidor (no meu nome)</option>
                      <option value="client_cloud">AWS / GCP / Azure / Cloudflare (minha conta)</option>
                      <option value="needs_setup">Preciso de recomendação + setup (na minha conta)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-muted font-mono mb-1 block">7. Segurança pós-deploy</label>
                    <select
                      value={form.postDeploy}
                      onChange={e => setForm(f => ({ ...f, postDeploy: e.target.value as PostDeployBand }))}
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:border-brand">
                      <option value="predeploy_only">Somente Pentest Pré-Deploy (incluso)</option>
                      <option value="continuous_easm">+ EASM Shield Growth contínuo pós-launch</option>
                      <option value="continuous_annual">+ Programa Anual (EASM + 2× Pentests/ano)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-muted font-mono mb-1 block">8. Cronograma</label>
                    <select
                      value={form.urgency}
                      onChange={e => setForm(f => ({ ...f, urgency: e.target.value as UrgencyBand }))}
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:border-brand">
                      <option value="standard">Cronograma padrão</option>
                      <option value="accelerated">Entrega acelerada / prioridade (+20%)</option>
                    </select>
                  </div>
                </div>

                {/* Estimativa ao vivo */}
                <div className={`p-4 rounded-lg border ${estimate.upgradedFromMvp ? 'border-orange-400/50 bg-orange-400/5' : 'border-brand/40 bg-brand/5'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className={`text-xs font-mono font-bold ${estimate.upgradedFromMvp ? 'text-orange-400' : 'text-brand'}`}>
                      ENQUADRAMENTO: {estimate.tier}
                    </span>
                    <span className="text-xs font-mono text-text">
                      R${estimate.minPrice.toLocaleString('pt-BR')}–R${estimate.maxPrice.toLocaleString('pt-BR')} · {estimate.minWeeks}–{estimate.maxWeeks} semanas
                    </span>
                  </div>
                  <div className="text-xs text-text font-medium mb-1">
                    {estimate.recommendedLabel} · Entrada 40%: R${estimate.entry40Min.toLocaleString('pt-BR')}–R${estimate.entry40Max.toLocaleString('pt-BR')}
                  </div>
                  <ul className="space-y-1">
                    {estimate.alerts.map(a => (
                      <li key={a} className="text-[11px] text-textSub">• {a}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <label className="text-xs text-muted font-mono mb-1 block">Ideia da aplicação, principais telas e regras de negócio * (máx. 900 caracteres)</label>
                <textarea required rows={4} maxLength={900}
                  value={form.appIdea}
                  onChange={e => {
                    setFormError('')
                    setForm(f => ({ ...f, appIdea: e.target.value }))
                  }}
                  className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-muted focus:outline-none focus:border-brand transition-colors resize-none"
                  placeholder="Ex: portal B2B para clínicas enviarem exames em PDF para pacientes, login por CPF + senha, painel de médicos e pagamento de assinatura via Asaas..." />
              </div>

              <div>
                <label className="text-xs text-muted font-mono mb-1 block">Quais APIs, integrações ou relatórios pretende criar? (opcional, máx. 600 caracteres)</label>
                <textarea rows={2} maxLength={600}
                  value={form.apisPlanned}
                  onChange={e => setForm(f => ({ ...f, apisPlanned: e.target.value }))}
                  className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-muted focus:outline-none focus:border-brand transition-colors resize-none"
                  placeholder="Ex: API REST para app mobile, webhook Stripe/PIX, disparo WhatsApp, exportação PDF..." />
              </div>

              {formError && (
                <p className="text-xs text-red-400 font-mono">{formError}</p>
              )}

              <p className="text-[11px] text-textSub leading-relaxed">
                O envio gera apenas um pré-escopo para análise arquitetural. Todo projeto inicia somente após aprovação formal do escopo, NDA e pagamento de 40% de entrada (contas cloud/domínio/gateways permanecem em nome do cliente).
              </p>

              <button type="submit"
                className="w-full py-3 bg-brand text-bg font-bold rounded-lg hover:bg-brandDim transition-all text-sm">
                Gerar pré-escopo e solicitar proposta →
              </button>
            </form>
          )}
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
