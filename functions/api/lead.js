// Cloudflare Pages Function: Meta Conversions API, подія Lead (дублює браузерний піксель, дедуп по event_id).
// Токен НЕ в репозиторії: Pages → Settings → Variables and Secrets → FB_CAPI_TOKEN (Secret).
const PIXEL_ID = '1503882901846263';

async function sha256(v) {
  if (!v) return undefined;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function cookie(req, name) {
  const m = (req.headers.get('Cookie') || '').match(new RegExp('(?:^|; )' + name + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : undefined;
}

export async function onRequestPost({ request, env }) {
  const token = env.FB_CAPI_TOKEN;
  if (!token) return Response.json({ ok: false, error: 'no_token' }, { status: 200 });
  let body;
  try { body = await request.json(); } catch { return Response.json({ ok: false }, { status: 400 }); }

  const email = String(body.email || '').trim().toLowerCase();
  let phone = String(body.phone || '').replace(/\D/g, '');
  if (phone.length === 10 && phone.startsWith('0')) phone = '38' + phone;

  const user_data = {
    em: email ? [await sha256(email)] : undefined,
    ph: phone ? [await sha256(phone)] : undefined,
    client_ip_address: request.headers.get('CF-Connecting-IP') || undefined,
    client_user_agent: request.headers.get('User-Agent') || undefined,
    fbp: cookie(request, '_fbp'),
    fbc: cookie(request, '_fbc'),
    country: [await sha256('ua')]
  };

  const payload = {
    data: [{
      event_name: 'Lead',
      event_time: Math.floor(Date.now() / 1000),
      event_id: String(body.event_id || '').slice(0, 100),
      action_source: 'website',
      event_source_url: String(body.url || '').slice(0, 500),
      user_data,
      custom_data: { content_name: 'VSHO webinar 22.12' }
    }]
  };
  if (env.FB_TEST_EVENT_CODE) payload.test_event_code = env.FB_TEST_EVENT_CODE;

  const r = await fetch(`https://graph.facebook.com/v21.0/${PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
  });
  const txt = await r.text();
  return Response.json({ ok: r.ok, fb: r.ok ? undefined : txt.slice(0, 300) });
}
