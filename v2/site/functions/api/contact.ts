/**
 * Cloudflare Pages Function — POST /api/contact
 * Valida Cloudflare Turnstile (CAPTCHA) e envia o lead via Resend API.
 *
 * Variáveis de ambiente necessárias na Cloudflare Pages (Settings > Environment variables):
 *  - RESEND_API_KEY         (chave da conta Resend: re_...)
 *  - TURNSTILE_SECRET_KEY   (chave secreta do widget Turnstile na Cloudflare)
 *  - CONTACT_TO_EMAIL       (opcional, padrão: contato@lguedes.com.br)
 *  - RESEND_FROM_EMAIL      (opcional, padrão: Guedes.AI Site <contato@lguedes.com.br>)
 */

interface Env {
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  RESEND_FROM_EMAIL?: string;
}

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  const { request, env } = context;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const whatsapp = String(body.whatsapp || '').trim();
    const type = String(body.type || '').trim();
    const consent = Boolean(body.consent);
    const turnstileToken = String(body.turnstileToken || '').trim();

    if (name.length < 2 || !email.includes('@') || whatsapp.length < 8 || !type || !consent) {
      return Response.json({ ok: false, error: 'Preencha todos os campos obrigatórios.' }, { status: 400 });
    }

    // 1. Validação Cloudflare Turnstile (se chave secreta configurada)
    if (env.TURNSTILE_SECRET_KEY) {
      if (!turnstileToken) {
        return Response.json({ ok: false, error: 'Confirme a verificação de segurança (CAPTCHA).' }, { status: 400 });
      }
      const ip = request.headers.get('CF-Connecting-IP') || '';
      const verifyForm = new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: turnstileToken,
        remoteip: ip,
      });
      const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: verifyForm,
      });
      const verifyData = (await verifyRes.json()) as { success?: boolean };
      if (!verifyData.success) {
        return Response.json({ ok: false, error: 'Falha na verificação anti-spam. Tente novamente.' }, { status: 403 });
      }
    }

    // 2. Envio de e-mail via Resend
    if (!env.RESEND_API_KEY) {
      return Response.json(
        { ok: false, error: 'Serviço de e-mail (RESEND_API_KEY) ainda não configurado na Cloudflare Pages.' },
        { status: 503 }
      );
    }

    const toEmail = env.CONTACT_TO_EMAIL || 'contato@lguedes.com.br';
    const fromEmail = env.RESEND_FROM_EMAIL || 'Guedes.AI Site <contato@lguedes.com.br>';

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #14141f; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 10px;">
        <p style="font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #4f46e5; font-weight: 700; margin: 0 0 8px;">Novo contato · lguedes.com.br</p>
        <h2 style="margin: 0 0 20px; font-size: 20px;">Assunto: ${esc(type)}</h2>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px 0; color: #6b7280; width: 140px;">Nome</td><td style="padding: 8px 0; font-weight: 600;">${esc(name)}</td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;">E-mail corporativo</td><td style="padding: 8px 0;"><a href="mailto:${esc(email)}" style="color: #4f46e5;">${esc(email)}</a></td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;">WhatsApp</td><td style="padding: 8px 0;">${esc(whatsapp)}</td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;">Interesse</td><td style="padding: 8px 0;">${esc(type)}</td></tr>
        </table>
      </div>
    `;

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `[lguedes.com.br] ${type} — ${name}`,
        html,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      console.error('[Resend error]', errText);
      return Response.json({ ok: false, error: 'Não foi possível enviar o e-mail no momento.' }, { status: 502 });
    }

    return Response.json({ ok: true });
  } catch (err) {
    console.error('[Contact API error]', err);
    return Response.json({ ok: false, error: 'Erro interno ao processar contato.' }, { status: 500 });
  }
};
