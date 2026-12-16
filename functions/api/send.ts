// Cloudflare Pages Function: POST /api/send
//
// A API key do Resend vive AQUI, nunca no bundle do navegador. Configure em
// Cloudflare > Workers & Pages > Pages > seu projeto > Settings >
// Environment variables (marque como "Encrypt" / Secret):
//
//   RESEND_API_KEY   obrigatório
//   RESEND_FROM      opcional, default: onboarding@resend.dev
//   CONTACT_TO       opcional, default: aetherhousecriative@gmail.com
//
// Localmente use `.dev.vars` (ignorado pelo git, ver .gitignore).
// Testar local: npx wrangler pages dev dist

interface Env {
  RESEND_API_KEY: string
  RESEND_FROM?: string
  CONTACT_TO?: string
}

interface PagesContext {
  request: Request
  env: Env
  waitUntil: (promise: Promise<unknown>) => void
}

const DEFAULT_FROM = 'onboarding@resend.dev'
const DEFAULT_TO = 'aetherhousecriative@gmail.com'

// Limites por campo. Corta abuso e mantém o email com tamanho razoável.
const LIMITS = { name: 120, company: 120, email: 200, message: 5000 } as const

// Loose check. Não é filtro de segurança, só evita mandar email com lixo.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c])

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

const asTrimmed = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

export const onRequestPost = async (context: PagesContext) => {
  const { request, env } = context

  if (!env.RESEND_API_KEY) {
    console.error('[contact] RESEND_API_KEY não configurada')
    return json(500, { ok: false, error: 'server_misconfigured' })
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return json(400, { ok: false, error: 'invalid_json' })
  }

  const name = asTrimmed(body.name, LIMITS.name)
  const company = asTrimmed(body.company, LIMITS.company)
  const email = asTrimmed(body.email, LIMITS.email)
  const message = asTrimmed(body.message, LIMITS.message)
  // Honeypot: humano algum preenche um campo invisível.
  const honeypot = asTrimmed(body.website, 200)

  if (honeypot) {
    // Responde sucesso para não avisar o bot.
    return json(200, { ok: true })
  }

  if (!name || !email || !message) {
    return json(400, { ok: false, error: 'missing_fields' })
  }

  if (!EMAIL_RE.test(email)) {
    return json(400, { ok: false, error: 'invalid_email' })
  }

  const from = env.RESEND_FROM || DEFAULT_FROM
  const to = env.CONTACT_TO || DEFAULT_TO

  const rows = [
    ['Nome', name],
    ['Empresa', company || '(não informada)'],
    ['Email', email],
  ] as const

  const html = `
    <div style="background:#0d0d0d;padding:32px;font-family:Helvetica,Arial,sans-serif">
      <div style="max-width:560px;margin:0 auto;background:#111111;border:1px solid rgba(244,241,236,0.07);padding:32px">
        <p style="font-family:monospace;font-size:11px;letter-spacing:0.25em;color:#d94e2a;margin:0 0 24px">
          NOVO CONTATO / AETHER HOUSE
        </p>
        <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
          ${rows
            .map(
              ([label, value]) => `
            <tr>
              <td style="font-family:monospace;font-size:10px;letter-spacing:0.15em;color:#6b6960;padding:6px 16px 6px 0;vertical-align:top;white-space:nowrap">
                ${escapeHtml(label)}
              </td>
              <td style="font-size:14px;color:#f4f1ec;padding:6px 0">${escapeHtml(value)}</td>
            </tr>`,
            )
            .join('')}
        </table>
        <div style="border-top:1px solid rgba(244,241,236,0.07);padding-top:24px">
          <p style="font-family:monospace;font-size:10px;letter-spacing:0.15em;color:#6b6960;margin:0 0 12px">
            SOBRE O PROJETO
          </p>
          <p style="font-size:14px;line-height:1.8;color:#f4f1ec;margin:0;white-space:pre-wrap">${escapeHtml(
            message,
          )}</p>
        </div>
      </div>
    </div>`

  const text = [
    'NOVO CONTATO / AETHER HOUSE',
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    'SOBRE O PROJETO',
    message,
  ].join('\n')

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Novo contato: ${name}${company ? ` / ${company}` : ''}`,
        html,
        text,
      }),
    })

    if (!res.ok) {
      // Log completo no servidor; para o cliente devolve erro genérico
      // para não vazar detalhes da conta do Resend.
      console.error('[contact] Resend', res.status, await res.text())
      return json(502, { ok: false, error: 'send_failed' })
    }

    return json(200, { ok: true })
  } catch (err) {
    console.error('[contact] exceção', err)
    return json(502, { ok: false, error: 'send_failed' })
  }
}
