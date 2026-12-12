const CONTROL_AND_BIDI_RE = /[\u0000-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g
const MULTILINE_CONTROL_AND_BIDI_RE = /[\u0000-\u0009\u000B-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g
const HOSTNAME_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i
const EMAIL_BASIC_RE = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/

export const CONTACT_EMAIL = 'suporte@solonsec.org'
export const MAX_MAILTO_LENGTH = 1900

export function sanitizeSingleLine(value: string, maxLen: number): string {
  return value.replace(CONTROL_AND_BIDI_RE, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen)
}

export function sanitizeMultiline(value: string, maxLen: number): string {
  return value.replace(/\r\n?/g, '\n').replace(MULTILINE_CONTROL_AND_BIDI_RE, '').trim().slice(0, maxLen)
}

export function safeLookup<T extends string>(map: Record<T, string>, key: string, fallback: string): string {
  return Object.prototype.hasOwnProperty.call(map, key) ? map[key as T] : fallback
}

export function validateEmailInput(raw: string): { ok: boolean; normalized: string; error?: string } {
  const cleaned = sanitizeSingleLine(raw, 120)
  if (!cleaned) {
    return { ok: false, normalized: '', error: 'Informe um e-mail corporativo válido.' }
  }
  if (!EMAIL_BASIC_RE.test(cleaned)) {
    return { ok: false, normalized: cleaned, error: 'Formato de e-mail inválido.' }
  }
  return { ok: true, normalized: cleaned }
}

export function validateTargetInput(raw: string): { ok: boolean; normalized: string; error?: string } {
  const cleaned = sanitizeSingleLine(raw, 200)
  if (!cleaned) {
    return { ok: false, normalized: '', error: 'Informe o domínio ou URL principal do alvo.' }
  }
  if (/^(?:javascript|data|vbscript|file):/i.test(cleaned) || cleaned.includes('@') || cleaned.includes('\\') || /\s/.test(cleaned)) {
    return { ok: false, normalized: cleaned, error: 'URL ou domínio inválido. Use apenas http://, https:// ou domínio (ex: app.empresa.com.br).' }
  }
  const hasExplicitScheme = /^https?:\/\//i.test(cleaned)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(cleaned) && !hasExplicitScheme) {
    return { ok: false, normalized: cleaned, error: 'Esquema inválido. Use apenas http:// ou https://.' }
  }
  try {
    const parsed = new URL(hasExplicitScheme ? cleaned : `https://${cleaned}`)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, normalized: cleaned, error: 'Use apenas http:// ou https://.' }
    }
    if (parsed.username || parsed.password) {
      return { ok: false, normalized: cleaned, error: 'Não inclua credenciais na URL.' }
    }
    const labels = parsed.hostname.split('.').filter(Boolean)
    if (labels.length < 2 || !labels.every(l => HOSTNAME_LABEL_RE.test(l)) || /^\d+$/.test(labels[labels.length - 1])) {
      return { ok: false, normalized: cleaned, error: 'Informe um domínio ou URL válido (ex: https://app.suaempresa.com.br).' }
    }
    return { ok: true, normalized: cleaned }
  } catch {
    return { ok: false, normalized: cleaned, error: 'Informe um domínio ou URL válido (ex: https://app.suaempresa.com.br).' }
  }
}

export function buildSafeMailto(subject: string, bodyText: string): string {
  const safeSubject = encodeURIComponent(sanitizeSingleLine(subject, 140) || 'Solicitação')
  const prefix = `mailto:${CONTACT_EMAIL}?subject=${safeSubject}&body=`
  const safeBody = sanitizeMultiline(bodyText, 4000)
  const encodedBody = encodeURIComponent(safeBody)
  if (prefix.length + encodedBody.length <= MAX_MAILTO_LENGTH) {
    return prefix + encodedBody
  }
  const compactText =
    safeBody.slice(0, 700) +
    '\n\n[Resumo completo exibido na página — copie e cole caso o texto tenha sido truncado]'
  return prefix + encodeURIComponent(compactText)
}
